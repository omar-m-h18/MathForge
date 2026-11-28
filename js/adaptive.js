/**
 * MathForge Adaptive SmartScore Engine & Persistence
 * Models IXL-style 0..100 SmartScore, Challenge Zone (90-99), Mastery Medals, and Tier selection.
 */
(function (root) {
  'use strict';

  const STORAGE_KEY = 'mathforge_progress_v1';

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

  function loadProgress(storage) {
    const store = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
    if (!store) return { skills: {}, xp: 0, theme: 'light', history: [], blitzBest: 0 };
    try {
      const raw = store.getItem(STORAGE_KEY);
      if (!raw) return { skills: {}, xp: 0, theme: 'light', history: [], blitzBest: 0 };
      const parsed = JSON.parse(raw);
      return {
        skills: parsed.skills || {},
        xp: parsed.xp || 0,
        theme: parsed.theme || 'light',
        history: Array.isArray(parsed.history) ? parsed.history : [],
        blitzBest: Number(parsed.blitzBest) || 0,
      };
    } catch (_) {
      return { skills: {}, xp: 0, theme: 'light', history: [], blitzBest: 0 };
    }
  }

  function saveProgress(data, storage) {
    const store = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
    if (!store) return;
    try {
      store.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (_) {
      // Ignore storage quota errors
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

  function getMedal(score) {
    if (score >= 100) return { id: 'gold', label: 'Mastered', icon: '★' };
    if (score >= 80) return { id: 'silver', label: 'Excellence', icon: '◆' };
    if (score >= 50) return { id: 'bronze', label: 'Warming Up', icon: '●' };
    return { id: 'none', label: 'Unstarted', icon: '○' };
  }

  function recordHistory(progress, entry) {
    const list = Array.isArray(progress.history) ? progress.history.slice(-199) : [];
    list.push({
      skillId: entry.skillId,
      correct: !!entry.correct,
      tag: entry.tag || null,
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

  function validateImportedProgress(rawJson) {
    const parsed = typeof rawJson === 'string' ? JSON.parse(rawJson) : rawJson;
    if (!parsed || typeof parsed !== 'object' || typeof parsed.skills !== 'object') {
      throw new Error('Invalid MathForge backup file.');
    }
    return {
      skills: parsed.skills || {},
      xp: Number(parsed.xp) || 0,
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      history: Array.isArray(parsed.history) ? parsed.history.slice(-200) : [],
      blitzBest: Number(parsed.blitzBest) || 0,
    };
  }

  const Adaptive = {
    defaultSkillState,
    loadProgress,
    saveProgress,
    getTierForScore,
    applyAttempt,
    getMedal,
    recordHistory,
    getWeakestSkills,
    validateImportedProgress,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Adaptive;
  } else {
    root.MathForge = root.MathForge || {};
    root.MathForge.Adaptive = Adaptive;
  }
})(typeof window !== 'undefined' ? window : globalThis);
