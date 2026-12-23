/**
 * MathForge Adaptive SmartScore Engine & Persistence
 * Models IXL-style 0..100 SmartScore, Challenge Zone (90-99), Mastery Medals, and Tier selection.
 */
(function (root) {
  'use strict';

  const STORAGE_KEY = 'mathforge_progress_v1';

  function defaultProgress() {
    return {
      skills: {},
      xp: 0,
      theme: 'light',
      history: [],
      blitzBest: 0,
      practiceMode: 'smart',
      chillTier: 1,
      scratchpads: {},
      lastDiagnostic: null,
    };
  }

  function defaultSkillState() {
    return {
      smartScore: 0,
      bestScore: 0,
      streak: 0,
      bestStreak: 0,
      attempted: 0,
      correct: 0,
      mastered: false,
      lastPracticed: null,
    };
  }

  function normalizePracticeMode(mode) {
    return mode === 'chill' ? 'chill' : 'smart';
  }

  function normalizeChillTier(tier) {
    const n = Number(tier);
    return Number.isInteger(n) && n >= 1 && n <= 4 ? n : 1;
  }

  function sanitizeHistoryText(value) {
    return typeof value === 'string' ? value.slice(0, 200) : null;
  }

  function normalizeScratchpads(pads) {
    if (!pads || typeof pads !== 'object' || Array.isArray(pads)) return {};
    const clean = {};
    for (const key of Object.keys(pads)) {
      if (typeof pads[key] === 'string' && pads[key].length > 0) clean[key] = pads[key];
    }
    return clean;
  }

  function normalizeDiagnosticItem(item) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return null;
    const stageNumber = Number(item.stageNumber);
    const skillId = typeof item.skillId === 'string' ? item.skillId.trim() : '';
    if (!Number.isInteger(stageNumber) || stageNumber < 1 || stageNumber > 6 || !skillId) return null;
    return {
      stageNumber,
      stageTitle: typeof item.stageTitle === 'string' ? item.stageTitle.slice(0, 120) : '',
      skillId: skillId.slice(0, 64),
      skillCode: typeof item.skillCode === 'string' ? item.skillCode.slice(0, 20) : '',
      correct: !!item.correct,
      skipped: !!item.skipped,
      question: typeof item.question === 'string' ? item.question.slice(0, 200) : '',
      answer: typeof item.answer === 'string' ? item.answer.slice(0, 120) : '',
    };
  }

  function normalizeLastDiagnostic(diag) {
    if (!diag || typeof diag !== 'object' || Array.isArray(diag)) return null;
    const ts = Number(diag.ts);
    if (!Number.isFinite(ts) || ts <= 0) return null;
    const results = Array.isArray(diag.results)
      ? diag.results.map(normalizeDiagnosticItem).filter(Boolean).slice(0, 12)
      : [];
    if (results.length === 0) return null;
    const score = results.filter((r) => r.correct).length;
    const recStage = Number(diag.recommendedStageNumber);
    return {
      ts,
      total: results.length,
      score,
      allSharp: score === results.length,
      recommendedStageNumber: Number.isInteger(recStage) && recStage >= 1 && recStage <= 6 ? recStage : null,
      recommendedSkillId:
        typeof diag.recommendedSkillId === 'string' && diag.recommendedSkillId.trim()
          ? diag.recommendedSkillId.trim().slice(0, 64)
          : null,
      results,
    };
  }

  function loadProgress(storage) {
    const store = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
    if (!store) return defaultProgress();
    try {
      const raw = store.getItem(STORAGE_KEY);
      if (!raw) return defaultProgress();
      const parsed = JSON.parse(raw);
      return {
        skills: parsed.skills || {},
        xp: parsed.xp || 0,
        theme: parsed.theme || 'light',
        history: Array.isArray(parsed.history) ? parsed.history : [],
        blitzBest: Number(parsed.blitzBest) || 0,
        practiceMode: normalizePracticeMode(parsed.practiceMode),
        chillTier: normalizeChillTier(parsed.chillTier),
        scratchpads: normalizeScratchpads(parsed.scratchpads),
        lastDiagnostic: normalizeLastDiagnostic(parsed.lastDiagnostic),
      };
    } catch (_) {
      return defaultProgress();
    }
  }

  function saveProgress(data, storage) {
    const store = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
    if (!store) return;
    try {
      store.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch (_) {
      return false;
    }
  }

  /**
   * Determine problem difficulty tier (1..4) from current SmartScore.
   */
  function getTierForScore(smartScore) {
    if (smartScore < 30) return 1;
    if (smartScore < 60) return 2;
    if (smartScore < 85) return 3;
    return 4;
  }

  /**
   * Compute SmartScore delta after an attempt.
   * - Below 50: generous gains (+10 to +14), gentle losses (-3 to -4)
   * - 50..89: steady gains (+6 to +9), moderate losses (-5 to -6)
   * - 90..99 (Challenge Zone): +2 to +3 per correct, -6 on miss (encourages precision!)
   */
  function applyAttempt(skillState, isCorrect, usedHint = false) {
    const s = Object.assign({}, defaultSkillState(), skillState);
    const prevScore = s.smartScore;
    s.attempted += 1;
    s.lastPracticed = Date.now();

    let delta = 0;
    if (isCorrect) {
      s.correct += 1;
      s.streak += 1;
      s.bestStreak = Math.max(s.bestStreak, s.streak);

      const streakBonus = Math.min(4, Math.floor(s.streak / 3));
      if (prevScore < 40) {
        delta = 10 + streakBonus;
      } else if (prevScore < 75) {
        delta = 7 + Math.min(3, streakBonus);
      } else if (prevScore < 90) {
        delta = 5 + Math.min(2, streakBonus);
      } else if (prevScore < 100) {
        delta = s.streak >= 3 ? 3 : 2;
      }

      // Using a hint still rewards learning, just slightly smaller jump
      if (usedHint && delta > 2) {
        delta = Math.max(2, Math.floor(delta * 0.6));
      }

      s.smartScore = Math.min(100, prevScore + delta);
    } else {
      s.streak = 0;
      if (prevScore === 0) {
        delta = 0;
      } else if (prevScore < 40) {
        delta = -3;
      } else if (prevScore < 75) {
        delta = -5;
      } else if (prevScore < 90) {
        delta = -6;
      } else {
        delta = -7;
      }
      s.smartScore = Math.max(0, prevScore + delta);
    }

    s.bestScore = Math.max(s.bestScore, s.smartScore);
    if (s.smartScore >= 100) s.mastered = true;

    const xpEarned = isCorrect ? (usedHint ? 8 : 15 + Math.min(15, s.streak * 2)) : 3;

    return {
      nextState: s,
      delta: s.smartScore - prevScore,
      xpEarned,
      inChallengeZone: s.smartScore >= 90 && s.smartScore < 100,
      justMastered: prevScore < 100 && s.smartScore === 100,
    };
  }

  /**
   * Record a Chill Mode attempt: updates accuracy, attempt count & recency
   * without touching SmartScore, streaks, or mastery.
   */
  function applyChillAttempt(skillState, isCorrect) {
    const s = Object.assign({}, defaultSkillState(), skillState);
    s.attempted += 1;
    if (isCorrect) s.correct += 1;
    s.lastPracticed = Date.now();
    return {
      nextState: s,
      inChallengeZone: s.smartScore >= 90 && s.smartScore < 100,
    };
  }

  function getMedal(score) {
    if (score >= 100) return { id: 'gold', label: 'Mastered', icon: '★' };
    if (score >= 80) return { id: 'silver', label: 'Excellence', icon: '◆' };
    if (score >= 50) return { id: 'bronze', label: 'Warming Up', icon: '●' };
    if (score > 0) return { id: 'progress', label: 'Getting Started', icon: '◐' };
    return { id: 'none', label: 'Unstarted', icon: '○' };
  }

  function recordHistory(progress, entry) {
    const list = Array.isArray(progress.history) ? progress.history.slice(-199) : [];
    list.push({
      skillId: entry.skillId,
      correct: !!entry.correct,
      tag: entry.tag || null,
      question: sanitizeHistoryText(entry.question),
      answer: sanitizeHistoryText(entry.answer),
      ts: Date.now(),
    });
    progress.history = list;
  }

  function getWeakestSkills(progress, skillMap, limit = 3) {
    const candidates = [];
    for (const [id, st] of Object.entries(progress.skills || {})) {
      if (!skillMap[id] || !st || st.attempted === 0) continue;
      const acc = st.correct / st.attempted;
      if (st.smartScore < 100 || acc < 0.85) {
        candidates.push({
          skillId: id,
          skill: skillMap[id],
          accuracy: Math.round(acc * 100),
          attempted: st.attempted,
          smartScore: st.smartScore,
        });
      }
    }
    candidates.sort((a, b) => a.accuracy - b.accuracy || a.smartScore - b.smartScore);
    return candidates.slice(0, limit);
  }

  /**
   * Summarize recent attempt history for the dashboard:
   * accuracy, most common mistake tags, and the latest missed skills.
   */
  function getRecentInsights(progress, skillMap, options = {}) {
    const windowSize = options.windowSize || 50;
    const missLimit = options.missLimit || 4;
    const hist = Array.isArray(progress.history) ? progress.history.slice(-windowSize) : [];
    const correct = hist.filter((h) => h && h.correct).length;
    const tagCounts = {};
    for (const h of hist) {
      if (!h || h.correct) continue;
      const tag = h.tag || 'Review Steps';
      tagCounts[tag] = (tagCounts[tag] || 0) + 1;
    }
    const tags = Object.keys(tagCounts)
      .map((tag) => ({ tag, count: tagCounts[tag] }))
      .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
      .slice(0, 3);

    const misses = [];
    for (let i = hist.length - 1; i >= 0 && misses.length < missLimit; i--) {
      const h = hist[i];
      if (!h || h.correct) continue;
      const skill = skillMap ? skillMap[h.skillId] : null;
      if (skillMap && !skill) continue;
      misses.push({
        skillId: h.skillId,
        skill,
        tag: h.tag || 'Review Steps',
        question: typeof h.question === 'string' ? h.question : null,
        answer: typeof h.answer === 'string' ? h.answer : null,
        ts: h.ts || null,
      });
    }

    return {
      total: hist.length,
      correct,
      accuracy: hist.length ? Math.round((correct / hist.length) * 100) : 0,
      tags,
      misses,
    };
  }

  function validateImportedProgress(rawJson) {
    let parsed;
    try {
      parsed = typeof rawJson === 'string' ? JSON.parse(rawJson) : rawJson;
    } catch (_) {
      throw new Error('Invalid MathForge backup file.');
    }
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      Array.isArray(parsed) ||
      !parsed.skills ||
      typeof parsed.skills !== 'object' ||
      Array.isArray(parsed.skills)
    ) {
      throw new Error('Invalid MathForge backup file.');
    }
    return {
      skills: parsed.skills,
      xp: Number(parsed.xp) || 0,
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      history: Array.isArray(parsed.history) ? parsed.history.slice(-200) : [],
      blitzBest: Number(parsed.blitzBest) || 0,
      practiceMode: normalizePracticeMode(parsed.practiceMode),
      chillTier: normalizeChillTier(parsed.chillTier),
      scratchpads: normalizeScratchpads(parsed.scratchpads),
      lastDiagnostic: normalizeLastDiagnostic(parsed.lastDiagnostic),
    };
  }

  const Adaptive = {
    defaultProgress,
    defaultSkillState,
    loadProgress,
    saveProgress,
    getTierForScore,
    applyAttempt,
    applyChillAttempt,
    getMedal,
    recordHistory,
    getWeakestSkills,
    getRecentInsights,
    validateImportedProgress,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Adaptive;
  } else {
    root.MathForge = root.MathForge || {};
    root.MathForge.Adaptive = Adaptive;
  }
})(typeof window !== 'undefined' ? window : globalThis);
