/**
 * MathForge UI Controller
 * Supports SmartScore Mode, Chill Mode (manual Tier 1-4), 60s Blitz,
 * 6-Question Diagnostic Quiz, Weak-Spot Tracker, Quick Math Keypad, and JSON Backup.
 */
(function () {
  'use strict';

  const { Core, Adaptive, Tutor, Stages } = window.MathForge;

  const savedProgress = Adaptive.loadProgress();

  const state = {
    progress: savedProgress,
    stageFilter: 'all',
    activeSkillId: null,
    rustyMixMode: false,
    practiceMode: savedProgress.practiceMode || 'smart', // 'smart' | 'chill' | 'blitz'
    chillTier: savedProgress.chillTier || 1,
    currentProblem: null,
    revealedHints: 0,
    awaitingNext: false,
    retrying: false,
    firstMissDiag: null,
    wrongDeltaText: '',
    blitz: { timerId: null, timeLeft: 60, score: 0, active: false },
    diag: { index: 0, problems: [], results: [] },
  };

  const els = {
    dashboardView: document.getElementById('dashboard-view'),
    diagnosticView: document.getElementById('diagnostic-view'),
    practiceView: document.getElementById('practice-view'),
    totalXp: document.getElementById('total-xp'),
    masteredCount: document.getElementById('mastered-count'),
    placementCard: document.getElementById('placement-card'),
    placementSub: document.getElementById('placement-sub'),
    placementSummary: document.getElementById('placement-summary'),
    placementActions: document.getElementById('placement-actions'),
    weakSpotsCard: document.getElementById('weak-spots-card'),
    weakSpotsList: document.getElementById('weak-spots-list'),
    slipUpsCard: document.getElementById('slip-ups-card'),
    slipUpsSub: document.getElementById('slip-ups-sub'),
    slipUpsTags: document.getElementById('slip-ups-tags'),
    slipUpsList: document.getElementById('slip-ups-list'),
    stageFilterBar: document.getElementById('stage-filter-bar'),
    stagesGrid: document.getElementById('stages-grid'),
    brandBtn: document.getElementById('brand-btn'),
    diagOpenBtn: document.getElementById('diag-open-btn'),
    rustyMixBtn: document.getElementById('rusty-mix-btn'),
    blitzOpenBtn: document.getElementById('blitz-open-btn'),
    continueBtn: document.getElementById('continue-btn'),
    exportBtn: document.getElementById('export-btn'),
    importBtn: document.getElementById('import-btn'),
    importInput: document.getElementById('import-input'),
    resetProgressBtn: document.getElementById('reset-progress-btn'),
    backupStatus: document.getElementById('backup-status'),
    themeToggle: document.getElementById('theme-toggle'),
    storageWarning: document.getElementById('storage-warning'),
    // Diagnostic
    diagBackBtn: document.getElementById('diag-back-btn'),
    diagProgressWrap: document.getElementById('diag-progress-wrap'),
    diagStepLabel: document.getElementById('diag-step-label'),
    diagStageLabel: document.getElementById('diag-stage-label'),
    diagProgressBar: document.getElementById('diag-progress-bar'),
    diagQuestionArea: document.getElementById('diag-question-area'),
    diagResultsArea: document.getElementById('diag-results-area'),
    diagPrompt: document.getElementById('diag-prompt'),
    diagForm: document.getElementById('diag-form'),
    diagInput: document.getElementById('diag-input'),
    diagEmptyMsg: document.getElementById('diag-empty-msg'),
    diagSkipBtn: document.getElementById('diag-skip-btn'),
    // Practice
    backToDash: document.getElementById('back-to-dash'),
    practiceStageBadge: document.getElementById('practice-stage-badge'),
    practiceSkillTitle: document.getElementById('practice-skill-title'),
    practiceTierBadge: document.getElementById('practice-tier-badge'),
    chillBar: document.getElementById('chill-bar'),
    blitzBar: document.getElementById('blitz-bar'),
    blitzTimer: document.getElementById('blitz-timer'),
    blitzScore: document.getElementById('blitz-score'),
    blitzBest: document.getElementById('blitz-best'),
    blitzRestartBtn: document.getElementById('blitz-restart-btn'),
    problemConceptPill: document.getElementById('problem-concept-pill'),
    challengeBanner: document.getElementById('challenge-banner'),
    problemPrompt: document.getElementById('problem-prompt'),
    answerForm: document.getElementById('answer-form'),
    answerInput: document.getElementById('answer-input'),
    submitBtn: document.getElementById('submit-btn'),
    hintBtn: document.getElementById('hint-btn'),
    hintsLeft: document.getElementById('hints-left'),
    keypadStrip: document.getElementById('keypad-strip'),
    hintsBox: document.getElementById('hints-box'),
    feedbackBox: document.getElementById('feedback-box'),
    scratchpadArea: document.getElementById('scratchpad-area'),
    clearScratchpadBtn: document.getElementById('clear-scratchpad-btn'),
    scratchpadStatus: document.getElementById('scratchpad-status'),
    smartscoreVal: document.getElementById('smartscore-val'),
    smartscoreBar: document.getElementById('smartscore-bar'),
    medalBadge: document.getElementById('medal-badge'),
    statAnswered: document.getElementById('stat-answered'),
    statAccuracy: document.getElementById('stat-accuracy'),
    statStreak: document.getElementById('stat-streak'),
    statBest: document.getElementById('stat-best'),
  };

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function persistProgress() {
    const ok = Adaptive.saveProgress(state.progress);
    if (els.storageWarning) els.storageWarning.classList.toggle('hidden', ok);
    return ok;
  }

  function isOnboardingDone() {
    try {
      return localStorage.getItem('mathforge_onboarding_done') === 'true';
    } catch (_) {
      return false;
    }
  }

  function markOnboardingDone() {
    try {
      localStorage.setItem('mathforge_onboarding_done', 'true');
    } catch (_) {
      // Storage unavailable; the app still works for this session.
    }
  }

  function getSkillState(skillId) {
    return state.progress.skills[skillId] || Adaptive.defaultSkillState();
  }

  // Last non-Blitz mode the learner chose (persisted across reloads).
  function preferredMode() {
    return state.progress.practiceMode === 'chill' ? 'chill' : 'smart';
  }

  function getScratchpads() {
    const pads = state.progress.scratchpads;
    if (!pads || typeof pads !== 'object' || Array.isArray(pads)) {
      state.progress.scratchpads = {};
    }
    return state.progress.scratchpads;
  }

  function hasScratchpadNote() {
    if (!state.activeSkillId) return false;
    const pad = getScratchpads()[state.activeSkillId] || '';
    return pad.length > 0;
  }

  function updateScratchpadClearState() {
    if (els.clearScratchpadBtn) els.clearScratchpadBtn.disabled = !hasScratchpadNote();
  }

  function syncScratchpadForSkill() {
    els.scratchpadArea.value = state.activeSkillId ? getScratchpads()[state.activeSkillId] || '' : '';
    updateScratchpadClearState();
  }

  let scratchSaveTimer = null;
  function scheduleScratchpadSave() {
    if (scratchSaveTimer) clearTimeout(scratchSaveTimer);
    scratchSaveTimer = setTimeout(() => {
      scratchSaveTimer = null;
      persistProgress();
    }, 250);
  }

  function cancelScratchpadSave() {
    if (scratchSaveTimer) {
      clearTimeout(scratchSaveTimer);
      scratchSaveTimer = null;
    }
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const isDark = theme === 'dark';
    els.themeToggle.textContent = isDark ? '☀️' : '🌙';
    const label = isDark ? 'Switch to light theme' : 'Switch to dark theme';
    els.themeToggle.setAttribute('aria-label', label);
    els.themeToggle.setAttribute('title', label);
    els.themeToggle.setAttribute('aria-pressed', String(isDark));
  }

  function updateHeaderStats() {
    els.totalXp.textContent = state.progress.xp;
    const totalSkills = Object.keys(Stages.SKILL_MAP).length;
    const mastered = Object.values(state.progress.skills).filter((s) => s.smartScore >= 100 || s.mastered).length;
    els.masteredCount.textContent = `${mastered}/${totalSkills}`;
  }

  function stopBlitzTimer() {
    if (state.blitz.timerId) {
      clearInterval(state.blitz.timerId);
      state.blitz.timerId = null;
    }
    if (state.blitz.nextTimeoutId) {
      clearTimeout(state.blitz.nextTimeoutId);
      state.blitz.nextTimeoutId = null;
    }
    state.blitz.locked = false;
    state.blitz.active = false;
  }

  function showView(viewEl) {
    stopBlitzTimer();
    els.dashboardView.classList.add('hidden');
    els.diagnosticView.classList.add('hidden');
    els.practiceView.classList.add('hidden');
    viewEl.classList.remove('hidden');
  }

  function hydrateStoredDiagnosticResults(diag) {
    if (!diag || !Array.isArray(diag.results)) return [];
    return diag.results
      .map((r) => {
        const stage = Stages.STAGES.find((s) => s.number === r.stageNumber);
        const skill = Stages.SKILL_MAP[r.skillId];
        if (!stage || !skill) return null;
        const question = r.question || r.answer || '';
        return {
          stage,
          skill,
          correct: !!r.correct,
          skipped: !!r.skipped,
          prob: {
            promptHtml: question
              ? `<span class="math-expr">${escapeHtml(question)}</span>`
              : '',
            displayAnswer: r.answer || '',
          },
        };
      })
      .filter(Boolean);
  }

  function renderPlacementCard() {
    const diag = state.progress.lastDiagnostic;
    const results = hydrateStoredDiagnosticResults(diag);
    if (!diag || results.length === 0) {
      els.placementCard.classList.add('hidden');
      return;
    }
    els.placementCard.classList.remove('hidden');

    const score = results.filter((r) => r.correct).length;
    const total = results.length;
    const allSharp = score === total;
    const recStage = Stages.STAGES.find((s) => s.number === diag.recommendedStageNumber);
    const recSkill = allSharp
      ? null
      : Stages.SKILL_MAP[diag.recommendedSkillId] || (recStage ? recStage.skills[0] : null);
    const when = formatRelativeTime(diag.ts);

    els.placementSub.textContent = `${when ? `Taken ${when}` : 'Saved check'} · ${score}/${total} Sharp`;
    els.placementSummary.innerHTML = allSharp
      ? '<strong>All Sharp!</strong> You aced every placement check — pick any stage to keep going.'
      : recStage
      ? `Recommended starting point: <strong>Stage ${recStage.number} — ${escapeHtml(
          recStage.title
        )}</strong>${recSkill ? ` (${escapeHtml(recSkill.code)} ${escapeHtml(recSkill.name)})` : ''}.`
      : 'Review the questions you missed or retake the placement check.';

    const actions = [];
    if (recSkill) {
      actions.push(
        `<button id="placement-start" class="btn btn-primary btn-sm" type="button">Practice ${escapeHtml(
          recSkill.code
        )} ${escapeHtml(recSkill.name)} →</button>`
      );
    }
    actions.push(
      `<button id="placement-review" class="btn btn-secondary btn-sm" type="button">Review Results</button>`
    );
    actions.push(
      `<button id="placement-retake" class="btn btn-ghost btn-sm" type="button">Retake Check</button>`
    );
    els.placementActions.innerHTML = actions.join('');

    const startBtn = document.getElementById('placement-start');
    if (startBtn) {
      startBtn.addEventListener('click', () => startSkill(recSkill.id, false, preferredMode()));
    }
    document.getElementById('placement-review').addEventListener('click', () => {
      showView(els.diagnosticView);
      state.diag = { index: 0, problems: [], results: hydrateStoredDiagnosticResults(diag) };
      showDiagnosticResults(false);
    });
    document.getElementById('placement-retake').addEventListener('click', startDiagnostic);
  }

  function renderWeakSpots() {
    const weak = Adaptive.getWeakestSkills(state.progress, Stages.SKILL_MAP, 3);
    if (weak.length === 0) {
      els.weakSpotsCard.classList.add('hidden');
      return;
    }
    els.weakSpotsCard.classList.remove('hidden');
    els.weakSpotsList.innerHTML = weak
      .map(
        (w) => `
        <div class="weak-spot-item">
          <div>
            <div class="weak-spot-title">${w.skill.code} ${w.skill.name}</div>
            <div class="weak-spot-meta">${w.accuracy}% accuracy · SmartScore ${w.smartScore}/100</div>
          </div>
          <button class="btn btn-secondary btn-sm" data-weak-skill="${w.skillId}" type="button">Practice →</button>
        </div>`
      )
      .join('');
  }

  function formatRelativeTime(ts) {
    if (!ts) return '';
    const diff = Math.max(0, Date.now() - ts);
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  }

  function renderSlipUps() {
    const insights = Adaptive.getRecentInsights(state.progress, Stages.SKILL_MAP, {
      windowSize: 50,
      missLimit: 4,
    });
    if (insights.total === 0) {
      els.slipUpsCard.classList.add('hidden');
      return;
    }
    els.slipUpsCard.classList.remove('hidden');
    els.slipUpsSub.textContent = `Last ${insights.total} answers: ${insights.accuracy}% correct${
      insights.tags.length ? ' · common slip-up patterns below' : ''
    }.`;

    if (insights.tags.length === 0) {
      els.slipUpsTags.classList.add('hidden');
      els.slipUpsTags.innerHTML = '';
    } else {
      els.slipUpsTags.classList.remove('hidden');
      els.slipUpsTags.innerHTML = insights.tags
        .map((t) => `<span class="slip-tag"><strong>${t.count}×</strong> ${escapeHtml(t.tag)}</span>`)
        .join('');
    }

    if (insights.misses.length === 0) {
      els.slipUpsList.innerHTML = `
        <div class="weak-spot-item">
          <div>
            <div class="weak-spot-title">✓ No recent misses</div>
            <div class="weak-spot-meta">All of your last ${insights.total} answers were correct.</div>
          </div>
        </div>`;
      return;
    }

    els.slipUpsList.innerHTML = insights.misses
      .filter((m) => m.skill)
      .map(
        (m) => `
        <div class="weak-spot-item">
          <div>
            <div class="weak-spot-title">${m.skill.code} ${m.skill.name}</div>
            <div class="weak-spot-meta">${escapeHtml(m.tag)}${m.ts ? ` · ${formatRelativeTime(m.ts)}` : ''}</div>
            ${m.question ? `<div class="slip-question">${escapeHtml(m.question)}</div>` : ''}
            ${m.answer ? `<div class="slip-answer">Answer: <strong>${escapeHtml(m.answer)}</strong></div>` : ''}
          </div>
          <button class="btn btn-secondary btn-sm" data-slip-skill="${m.skillId}" type="button">Practice →</button>
        </div>`
      )
      .join('');
  }

  function getContinueTarget() {
    const entries = Object.entries(state.progress.skills)
      .filter(
        ([skillId, st]) =>
          Stages.SKILL_MAP[skillId] && st && (st.lastPracticed || st.attempted > 0)
      )
      .sort((a, b) => (b[1].lastPracticed || 0) - (a[1].lastPracticed || 0));
    if (entries.length > 0) {
      const [skillId, sk] = entries[0];
      return { skillId, lastPracticed: sk.lastPracticed || 0, isResume: true };
    }
    const firstSkillId =
      (Stages.STAGES[0] && Stages.STAGES[0].skills[0] && Stages.STAGES[0].skills[0].id) ||
      Object.keys(Stages.SKILL_MAP)[0] ||
      's1_place_neg';
    return { skillId: firstSkillId, lastPracticed: 0, isResume: false };
  }

  function renderDashboard() {
    updateHeaderStats();
    renderPlacementCard();
    renderWeakSpots();
    renderSlipUps();

    const cont = getContinueTarget();
    const contSkill = Stages.SKILL_MAP[cont.skillId];
    if (cont.isResume && contSkill) {
      const recency = formatRelativeTime(cont.lastPracticed);
      els.continueBtn.textContent = `Continue ${contSkill.code} ${contSkill.name}${recency ? ` · ${recency}` : ''}`;
    } else if (contSkill) {
      els.continueBtn.textContent = `Start ${contSkill.code} ${contSkill.name}`;
    } else {
      els.continueBtn.textContent = cont.isResume ? 'Continue Where You Left Off' : 'Start Practicing';
    }

    const filters = [{ id: 'all', label: 'All Stages' }].concat(
      Stages.STAGES.map((st) => ({ id: st.id, label: `Stage ${st.number}: ${st.title}` }))
    );
    els.stageFilterBar.innerHTML = filters
      .map(
        (f) =>
          `<button class="filter-pill ${state.stageFilter === f.id ? 'active' : ''}" data-filter="${f.id}" type="button" aria-pressed="${state.stageFilter === f.id}">${f.label}</button>`
      )
      .join('');

    const visibleStages =
      state.stageFilter === 'all'
        ? Stages.STAGES
        : Stages.STAGES.filter((s) => s.id === state.stageFilter);

    els.stagesGrid.innerHTML = visibleStages
      .map((stage) => {
        const tiles = stage.skills
          .map((skill) => {
            const sk = getSkillState(skill.id);
            const medal = Adaptive.getMedal(sk.smartScore);
            return `
              <button class="skill-tile" data-skill="${skill.id}" type="button">
                <div class="skill-tile-top">
                  <span class="skill-code">${skill.code}</span>
                  <span class="skill-medal ${medal.id}" title="${medal.label} — reach 100 to master">${medal.icon} ${sk.smartScore}/100</span>
                </div>
                <div class="skill-name">${skill.name}</div>
                <div class="skill-desc">${skill.desc}</div>
                <div class="mini-bar"><div class="mini-bar-fill" style="width:${sk.smartScore}%"></div></div>
              </button>`;
          })
          .join('');

        return `
          <div class="card stage-card">
            <div class="stage-header">
              <div class="stage-title-wrap">
                <div class="stage-num-dot" style="background:${stage.color}">${stage.number}</div>
                <div>
                  <h3>${stage.title}</h3>
                  <p>${stage.subtitle}</p>
                </div>
              </div>
            </div>
            <div class="skills-grid">${tiles}</div>
          </div>`;
      })
      .join('');
  }

  function showDashboard() {
    document.body.classList.remove('onboarding-minimal');
    markOnboardingDone();
    state.rustyMixMode = false;
    state.activeSkillId = null;
    showView(els.dashboardView);
    renderDashboard();
  }

  function pickRustySkill() {
    const allIds = Object.keys(Stages.SKILL_MAP);
    const unmastered = allIds.filter((id) => getSkillState(id).smartScore < 100);
    return Core.pick(unmastered.length > 0 ? unmastered : allIds);
  }

  function startSkill(skillId, isRustyMix = false, mode = preferredMode()) {
    state.rustyMixMode = isRustyMix;
    state.activeSkillId = skillId;
    showView(els.practiceView);
    setPracticeMode(mode, false);
    loadNextProblem();
  }

  function setPracticeMode(mode, reload = true) {
    state.practiceMode = mode;
    document.querySelectorAll('.mode-pill').forEach((btn) => {
      const active = btn.dataset.mode === mode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    document.querySelectorAll('.tier-btn').forEach((btn) => {
      const active = Number(btn.dataset.tier) === state.chillTier;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    els.chillBar.classList.toggle('hidden', mode !== 'chill');
    els.blitzBar.classList.toggle('hidden', mode !== 'blitz');

    stopBlitzTimer();
    if (mode === 'blitz') {
      startBlitzSprint();
    } else if (reload && state.activeSkillId) {
      loadNextProblem();
    }
  }

  function startBlitzSprint() {
    stopBlitzTimer();
    state.blitz = { timerId: null, timeLeft: 60, score: 0, active: true, locked: false, nextTimeoutId: null };
    els.blitzTimer.textContent = '60s';
    els.blitzScore.textContent = '0';
    els.blitzBest.textContent = String(state.progress.blitzBest || 0);

    state.blitz.timerId = setInterval(() => {
      state.blitz.timeLeft -= 1;
      els.blitzTimer.textContent = `${Math.max(0, state.blitz.timeLeft)}s`;
      if (state.blitz.timeLeft <= 0) {
        stopBlitzTimer();
        finishBlitzSprint();
      }
    }, 1000);

    loadNextProblem();
  }

  function finishBlitzSprint() {
    state.blitz.locked = false;
    els.answerInput.disabled = true;
    els.submitBtn.disabled = true;
    els.hintBtn.disabled = true;
    const isNewBest = state.blitz.score > (state.progress.blitzBest || 0);
    if (isNewBest) {
      state.progress.blitzBest = state.blitz.score;
      persistProgress();
      els.blitzBest.textContent = String(state.blitz.score);
    }
    els.feedbackBox.className = 'feedback-box correct';
    els.feedbackBox.innerHTML = `
      <div class="feedback-head">
        <span class="feedback-title">⏱️ Time's Up! Final Blitz Score: ${state.blitz.score}</span>
        <span>${isNewBest ? '🏆 New Personal Best!' : `Best: ${state.progress.blitzBest || 0}`}</span>
      </div>
      <button id="blitz-again-inline" class="btn btn-primary btn-sm" type="button">Play 60s Blitz Again</button>
    `;
    els.feedbackBox.classList.remove('hidden');
    const btn = document.getElementById('blitz-again-inline');
    if (btn) btn.addEventListener('click', startBlitzSprint);
  }

  function updateTelemetry() {
    const sk = getSkillState(state.activeSkillId);
    const medal = Adaptive.getMedal(sk.smartScore);
    els.smartscoreVal.textContent = sk.smartScore;
    els.smartscoreBar.style.width = `${sk.smartScore}%`;
    els.medalBadge.textContent = `${medal.icon} ${medal.label}`;
    els.statAnswered.textContent = sk.attempted;
    els.statAccuracy.textContent = sk.attempted > 0 ? `${Math.round((sk.correct / sk.attempted) * 100)}%` : '—';
    els.statStreak.textContent = sk.streak;
    els.statBest.textContent = sk.bestScore;
    els.challengeBanner.classList.toggle(
      'hidden',
      !(state.practiceMode === 'smart' && sk.smartScore >= 90 && sk.smartScore < 100)
    );
  }

  function renderKeypad(answerType) {
    const symbols = Tutor.getKeypadSymbols(answerType);
    els.keypadStrip.innerHTML =
      '<span class="keypad-label">Quick symbols:</span>' +
      symbols
        .map((sym) => {
          const label = sym === ' ' ? 'Space' : sym.trim() || sym;
          return `<button class="keypad-chip" data-insert="${sym}" type="button">${label}</button>`;
        })
        .join('');
  }

  function loadNextProblem() {
    if (state.practiceMode === 'blitz' && !state.blitz.active && state.blitz.timeLeft <= 0) return;

    if (state.practiceMode === 'blitz') {
      state.activeSkillId = pickRustySkill();
    } else if (state.rustyMixMode) {
      state.activeSkillId = pickRustySkill();
    } else if (!state.activeSkillId) {
      state.activeSkillId = Stages.STAGES[0].skills[0].id;
    }

    const skill = Stages.SKILL_MAP[state.activeSkillId];
    const sk = getSkillState(state.activeSkillId);
    const tier =
      state.practiceMode === 'chill'
        ? state.chillTier
        : state.practiceMode === 'blitz'
        ? 1
        : Adaptive.getTierForScore(sk.smartScore);

    const prob = Stages.generateProblem(state.activeSkillId, tier);
    state.currentProblem = prob;
    state.revealedHints = 0;
    state.awaitingNext = false;
    state.retrying = false;
    state.firstMissDiag = null;
    state.wrongDeltaText = '';
    state.blitz.locked = false;

    els.practiceStageBadge.textContent =
      state.practiceMode === 'blitz'
        ? `⏱️ Blitz · Stage ${skill.stage.number}`
        : state.rustyMixMode
        ? `⚡ Rusty Mix · Stage ${skill.stage.number}`
        : `Stage ${skill.stage.number}`;
    els.practiceSkillTitle.textContent = `${skill.code} ${skill.name}`;
    els.practiceTierBadge.textContent = `Tier ${tier}`;
    els.problemConceptPill.textContent = prob.concept;
    els.problemPrompt.innerHTML = prob.promptHtml;

    els.answerInput.value = '';
    els.answerInput.placeholder = prob.placeholder || 'Enter answer...';
    els.answerInput.disabled = false;
    syncScratchpadForSkill();
    els.submitBtn.disabled = false;
    els.submitBtn.textContent = 'Submit';
    els.hintBtn.disabled = state.practiceMode === 'blitz';
    els.hintsLeft.textContent = String(prob.hints.length);
    els.hintsBox.innerHTML = '';
    els.hintsBox.classList.add('hidden');
    els.feedbackBox.innerHTML = '';
    els.feedbackBox.className = 'feedback-box hidden';

    renderKeypad(prob.answerType);
    updateTelemetry();
    els.answerInput.focus();
  }

  function revealNextHint() {
    const prob = state.currentProblem;
    if (!prob || state.awaitingNext || state.practiceMode === 'blitz') return;
    if (state.revealedHints >= prob.hints.length) return;

    const hintText = prob.hints[state.revealedHints];
    state.revealedHints += 1;
    els.hintsLeft.textContent = String(prob.hints.length - state.revealedHints);
    if (state.revealedHints >= prob.hints.length) els.hintBtn.disabled = true;

    const div = document.createElement('div');
    div.className = 'hint-item';
    div.innerHTML = `<strong>Hint ${state.revealedHints}:</strong> ${hintText}`;
    els.hintsBox.appendChild(div);
    els.hintsBox.classList.remove('hidden');
    // Return focus to the answer field so the learner can keep typing.
    if (!els.answerInput.disabled) els.answerInput.focus();
  }

  function renderStepsHtml(prob, interactive = false) {
    const visualSvg = prob.visual ? `<div class="tutor-visual">${Tutor.renderVisualSVG(prob.visual)}</div>` : '';
    const stepsHtml = prob.steps
      .map(
        (st, idx) => `
        <div class="tutor-step ${interactive && idx > 0 ? 'hidden' : ''}" data-step-idx="${idx}">
          <div class="tutor-step-title">Step ${idx + 1}: ${st.title}</div>
          <div class="tutor-step-math">${st.math}</div>
          <div class="tutor-step-explain">${st.explain}</div>
        </div>`
      )
      .join('');
    const walkBtn =
      interactive && prob.steps.length > 1
        ? `<button id="reveal-next-step-btn" class="btn btn-secondary btn-sm step-walk-btn" type="button">Reveal Next Step (1/${prob.steps.length})</button>`
        : '';
    return `${visualSvg}${walkBtn}<div class="tutor-steps">${stepsHtml}</div>`;
  }

  function wireStepWalker(totalSteps) {
    let shown = 1;
    const btn = document.getElementById('reveal-next-step-btn');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const nextEl = els.feedbackBox.querySelector(`[data-step-idx="${shown}"]`);
      if (nextEl) nextEl.classList.remove('hidden');
      shown += 1;
      if (shown >= totalSteps) {
        btn.remove();
      } else {
        btn.textContent = `Reveal Next Step (${shown}/${totalSteps})`;
      }
    });
  }

  function renderWrongOffer(diag, deltaText, isRetry = false) {
    state.awaitingNext = false;
    els.answerInput.disabled = true;
    els.submitBtn.disabled = true;
    els.hintBtn.disabled =
      state.practiceMode === 'blitz' ||
      state.revealedHints >= (state.currentProblem ? state.currentProblem.hints.length : 0);
    els.feedbackBox.className = 'feedback-box wrong';
    els.feedbackBox.innerHTML = `
      <div class="feedback-head">
        <span class="feedback-title">${isRetry ? 'Still not quite — keep working on it' : 'Not quite — give it another go'}</span>
        <span>${escapeHtml(deltaText)}</span>
      </div>
      <div class="diag-box"><span class="diag-tag">${escapeHtml(diag.tag)}</span>${escapeHtml(diag.message)}</div>
      <p class="retry-note">${
        isRetry
          ? 'Your first attempt already counted. This retry is practice only.'
          : 'The correct answer is hidden for now. Try again or show the full solution.'
      }</p>
      <div class="retry-actions">
        <button id="retry-btn" class="btn btn-primary btn-sm" type="button">Try Again</button>
        <button id="show-solution-btn" class="btn btn-ghost btn-sm" type="button">Show Answer &amp; Steps</button>
      </div>`;
    els.feedbackBox.classList.remove('hidden');
    const retryBtn = document.getElementById('retry-btn');
    const solutionBtn = document.getElementById('show-solution-btn');
    retryBtn.addEventListener('click', beginRetry);
    solutionBtn.addEventListener('click', showSolution);
    // The answer input is disabled now, so place keyboard focus on Try Again.
    retryBtn.focus();
  }

  function beginRetry() {
    if (!state.currentProblem || state.practiceMode === 'blitz') return;
    state.retrying = true;
    state.awaitingNext = false;
    els.feedbackBox.className = 'feedback-box hidden';
    els.feedbackBox.innerHTML = '';
    els.answerInput.disabled = false;
    els.answerInput.value = '';
    els.submitBtn.disabled = false;
    els.submitBtn.textContent = 'Check Answer';
    els.hintBtn.disabled = state.revealedHints >= state.currentProblem.hints.length;
    els.answerInput.focus();
  }

  function showSolution() {
    const prob = state.currentProblem;
    if (!prob) return;
    const diag = state.firstMissDiag || {
      tag: 'Review Steps',
      message: 'Walk through the step-by-step breakdown below.',
    };
    state.retrying = false;
    state.awaitingNext = true;
    els.answerInput.disabled = true;
    els.answerInput.value = '';
    els.submitBtn.disabled = false;
    els.submitBtn.textContent = 'Next Problem →';
    els.hintBtn.disabled = true;
    els.feedbackBox.className = 'feedback-box wrong';
    els.feedbackBox.innerHTML = `
      <div class="feedback-head">
        <span class="feedback-title">✗ Not quite — Correct answer: <code>${prob.displayAnswer}</code></span>
        <span>${escapeHtml(state.wrongDeltaText)}</span>
      </div>
      <div class="diag-box"><span class="diag-tag">${escapeHtml(diag.tag)}</span>${escapeHtml(diag.message)}</div>
      ${renderStepsHtml(prob, true)}
      <button id="next-after-wrong" class="btn btn-primary btn-sm" type="button">Got it, Next Problem →</button>`;
    els.feedbackBox.classList.remove('hidden');
    wireStepWalker(prob.steps.length);
    const nextBtn = document.getElementById('next-after-wrong');
    if (nextBtn) {
      nextBtn.addEventListener('click', loadNextProblem);
      // The trigger button was replaced by the solution; focus the way forward.
      nextBtn.focus();
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (state.awaitingNext) {
      loadNextProblem();
      return;
    }
    if (state.practiceMode === 'blitz' && state.blitz.locked) return;

    const raw = els.answerInput.value;
    const prob = state.currentProblem;
    const check = Core.checkAnswer(raw, prob);

    if (!check.valid) {
      const diag = Tutor.diagnoseError(raw, check, prob);
      els.feedbackBox.className = 'feedback-box wrong';
      els.feedbackBox.innerHTML = `<div class="diag-box"><span class="diag-tag">${diag.tag}</span>${diag.message}</div>`;
      els.feedbackBox.classList.remove('hidden');
      els.answerInput.focus();
      return;
    }

    // Blitz mode fast flow
    if (state.practiceMode === 'blitz') {
      if (check.correct) {
        state.blitz.score += 1;
        state.progress.xp += 10;
        els.blitzScore.textContent = String(state.blitz.score);
        Adaptive.recordHistory(state.progress, {
          skillId: state.activeSkillId,
          correct: true,
          question: prob.promptText || null,
          answer: prob.displayAnswer || null,
        });
        persistProgress();
        updateHeaderStats();
        loadNextProblem();
      } else {
        state.blitz.locked = true;
        els.answerInput.disabled = true;
        els.submitBtn.disabled = true;
        const diag = Tutor.diagnoseError(raw, check, prob);
        els.feedbackBox.className = 'feedback-box wrong';
        els.feedbackBox.innerHTML = `<div class="diag-box"><span class="diag-tag">${diag.tag}</span>Answer was <code>${prob.displayAnswer}</code>. ${diag.message}</div>`;
        els.feedbackBox.classList.remove('hidden');
        if (state.blitz.nextTimeoutId) clearTimeout(state.blitz.nextTimeoutId);
        state.blitz.nextTimeoutId = setTimeout(() => {
          state.blitz.nextTimeoutId = null;
          if (state.practiceMode === 'blitz' && state.blitz.active) loadNextProblem();
        }, 1200);
      }
      return;
    }

    const usedHint = state.revealedHints > 0;
    const diagIfWrong = check.correct ? null : Tutor.diagnoseError(raw, check, prob);

    if (state.retrying) {
      if (check.correct) {
        state.retrying = false;
        state.awaitingNext = true;
        els.answerInput.disabled = true;
        els.submitBtn.disabled = false;
        els.submitBtn.textContent = 'Next Problem →';
        els.hintBtn.disabled = true;
        els.feedbackBox.className = 'feedback-box correct';
        els.feedbackBox.innerHTML = `
          <div class="feedback-head">
            <span class="feedback-title">✓ Corrected — nice recovery!</span>
            <span>Retry practice · no score change</span>
          </div>`;
        els.feedbackBox.classList.remove('hidden');
        els.submitBtn.focus();
      } else {
        renderWrongOffer(diagIfWrong, 'Retry practice · no score change', true);
      }
      return;
    }

    Adaptive.recordHistory(state.progress, {
      skillId: state.activeSkillId,
      correct: check.correct,
      tag: diagIfWrong ? diagIfWrong.tag : null,
      question: prob.promptText || null,
      answer: prob.displayAnswer || null,
    });

    let deltaText = '';
    let xpEarned = check.correct ? 10 : 3;
    let justMastered = false;

    if (state.practiceMode === 'smart') {
      const prevSk = getSkillState(state.activeSkillId);
      const outcome = Adaptive.applyAttempt(prevSk, check.correct, usedHint);
      state.progress.skills[state.activeSkillId] = outcome.nextState;
      xpEarned = outcome.xpEarned;
      justMastered = outcome.justMastered;
      deltaText = `SmartScore ${outcome.delta >= 0 ? '+' + outcome.delta : outcome.delta}`;
    } else {
      const prevSk = getSkillState(state.activeSkillId);
      const outcome = Adaptive.applyChillAttempt(prevSk, check.correct);
      state.progress.skills[state.activeSkillId] = outcome.nextState;
      deltaText = '☕ Chill Mode (no score penalty)';
    }

    state.progress.xp += xpEarned;
    persistProgress();
    document.body.classList.remove('onboarding-minimal');
    markOnboardingDone();
    updateHeaderStats();
    updateTelemetry();

    els.answerInput.disabled = true;
    els.hintBtn.disabled = true;
    els.submitBtn.textContent = 'Next Problem →';

    if (check.correct) {
      state.retrying = false;
      state.awaitingNext = true;
      els.submitBtn.disabled = false;
      const masteryMsg = justMastered ? ' 🎉 SKILL MASTERED (100/100)!' : '';
      els.feedbackBox.className = 'feedback-box correct';
      els.feedbackBox.innerHTML = `
        <div class="feedback-head">
          <span class="feedback-title">✓ Correct!${masteryMsg}</span>
          <span>${deltaText} · +${xpEarned} XP</span>
        </div>
        <details>
          <summary style="cursor:pointer;font-size:0.88rem;font-weight:600;">View Offline Tutor Derivation</summary>
          ${renderStepsHtml(prob, false)}
        </details>`;
      els.feedbackBox.classList.remove('hidden');
      els.submitBtn.focus();
    } else {
      state.retrying = false;
      state.firstMissDiag = diagIfWrong;
      state.wrongDeltaText = deltaText;
      renderWrongOffer(diagIfWrong, deltaText, false);
    }
  }

  // =========================================================================
  // DIAGNOSTIC QUIZ ("FIND MY RUST")
  // =========================================================================

  function startDiagnostic() {
    showView(els.diagnosticView);
    const problems = Stages.STAGES.map((st) => {
      const skill = st.skills[0];
      return { stage: st, skill, prob: Stages.generateProblem(skill.id, 2) };
    });
    state.diag = { index: 0, problems, results: [] };
    els.diagProgressWrap.classList.remove('hidden');
    els.diagQuestionArea.classList.remove('hidden');
    els.diagResultsArea.classList.add('hidden');
    renderDiagnosticStep();
  }

  function renderDiagnosticStep() {
    const { index, problems } = state.diag;
    const item = problems[index];
    els.diagStepLabel.textContent = `Question ${index + 1} of ${problems.length}`;
    els.diagStageLabel.textContent = `Stage ${item.stage.number}: ${item.stage.title}`;
    els.diagProgressBar.style.width = `${Math.round(((index + 1) / problems.length) * 100)}%`;
    els.diagPrompt.innerHTML = item.prob.promptHtml;
    els.diagInput.value = '';
    els.diagInput.placeholder = item.prob.placeholder || 'Type your answer...';
    els.diagInput.setCustomValidity('');
    els.diagInput.removeAttribute('aria-invalid');
    els.diagEmptyMsg.classList.add('hidden');
    els.diagInput.focus();
  }

  function advanceDiagnostic(skipped = false) {
    const { index, problems, results } = state.diag;
    const item = problems[index];
    const raw = els.diagInput.value;
    if (!skipped && !raw.trim()) {
      const msg = 'Type an answer, or choose “Not sure (Skip)” to mark this stage rusty.';
      els.diagInput.setCustomValidity(msg);
      els.diagInput.setAttribute('aria-invalid', 'true');
      els.diagEmptyMsg.classList.remove('hidden');
      els.diagInput.reportValidity();
      els.diagInput.focus();
      return;
    }
    els.diagInput.setCustomValidity('');
    els.diagInput.removeAttribute('aria-invalid');
    els.diagEmptyMsg.classList.add('hidden');
    const correct = skipped ? false : Core.checkAnswer(raw, item.prob).correct;
    results.push({ stage: item.stage, skill: item.skill, correct, skipped, prob: item.prob, raw });

    if (index + 1 < problems.length) {
      state.diag.index += 1;
      renderDiagnosticStep();
    } else {
      showDiagnosticResults();
    }
  }

  function showDiagnosticResults(persist = true) {
    els.diagProgressWrap.classList.add('hidden');
    els.diagQuestionArea.classList.add('hidden');
    els.diagResultsArea.classList.remove('hidden');
    const firstMiss = state.diag.results.find((r) => !r.correct);
    const recStage = firstMiss ? firstMiss.stage : Stages.STAGES[Stages.STAGES.length - 1];
    const score = state.diag.results.filter((r) => r.correct).length;
    const allSharp = score === state.diag.results.length;

    if (persist) {
      state.progress.lastDiagnostic = {
        ts: Date.now(),
        total: state.diag.results.length,
        score,
        allSharp,
        recommendedStageNumber: allSharp ? null : recStage.number,
        recommendedSkillId: allSharp ? null : recStage.skills[0].id,
        results: state.diag.results.map((r) => ({
          stageNumber: r.stage.number,
          stageTitle: r.stage.title,
          skillId: r.skill.id,
          skillCode: r.skill.code,
          correct: !!r.correct,
          skipped: !!r.skipped,
          question: r.prob.promptText || '',
          answer: r.prob.displayAnswer || '',
        })),
      };
      persistProgress();
    }

    const cards = state.diag.results
      .map((r) => {
        const status = r.correct ? '✓ Sharp' : r.skipped ? '⏭ Skipped (Rusty)' : '✗ Rusty';
        const review = r.correct
          ? ''
          : `
            <div class="diag-res-review">
              <div class="diag-res-problem">${r.prob.promptHtml}</div>
              <div class="diag-res-answer">Correct answer: <code>${r.prob.displayAnswer}</code></div>
              <button class="btn btn-secondary btn-sm" data-diag-practice="${r.skill.id}" type="button">Practice ${r.skill.code} →</button>
            </div>`;
        return `
        <div class="diag-res-item ${r.correct ? 'pass' : 'miss'}">
          <div class="diag-res-top">
            <div class="diag-res-stage">Stage ${r.stage.number}: ${r.stage.title}</div>
            <div class="diag-res-status">${status}</div>
          </div>
          ${review}
        </div>`;
      })
      .join('');

    els.diagResultsArea.innerHTML = `
      <h3>${allSharp ? `All ${score} Sharp — Nothing Rusty!` : `Diagnostic Complete: ${score} / 6 Sharp`}</h3>
      <p class="diag-res-intro">
        ${
          allSharp
            ? 'You aced every placement check — pick any stage to keep going.'
            : `Recommended starting point: <strong>Stage ${recStage.number} — ${recStage.title}</strong> (${recStage.skills[0].name}).`
        }
      </p>
      <div class="diag-results-grid">${cards}</div>
      <div class="diag-res-actions">
        <button id="diag-start-rec" class="btn btn-primary" type="button">${
          allSharp ? 'Pick a Stage' : `Start Stage ${recStage.number} →`
        }</button>
        <button id="diag-done-dash" class="btn btn-secondary" type="button">Back to All Stages</button>
      </div>`;

    document.getElementById('diag-start-rec').addEventListener('click', () => {
      if (allSharp) showDashboard();
      else startSkill(recStage.skills[0].id, false, preferredMode());
    });
    els.diagResultsArea.querySelectorAll('[data-diag-practice]').forEach((btn) => {
      btn.addEventListener('click', () => startSkill(btn.dataset.diagPractice, false, preferredMode()));
    });
    document.getElementById('diag-done-dash').addEventListener('click', showDashboard);
  }

  // =========================================================================
  // EVENT LISTENERS
  // =========================================================================

  els.stageFilterBar.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-filter]');
    if (!btn) return;
    state.stageFilter = btn.dataset.filter;
    renderDashboard();
  });

  els.stagesGrid.addEventListener('click', (e) => {
    const tile = e.target.closest('[data-skill]');
    if (!tile) return;
    startSkill(tile.dataset.skill, false, preferredMode());
  });

  els.weakSpotsList.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-weak-skill]');
    if (!btn) return;
    startSkill(btn.dataset.weakSkill, false, preferredMode());
  });

  els.slipUpsList.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-slip-skill]');
    if (!btn) return;
    startSkill(btn.dataset.slipSkill, false, preferredMode());
  });

  els.brandBtn.addEventListener('click', showDashboard);
  els.backToDash.addEventListener('click', showDashboard);
  els.diagBackBtn.addEventListener('click', showDashboard);
  els.diagOpenBtn.addEventListener('click', startDiagnostic);
  els.rustyMixBtn.addEventListener('click', () => startSkill(pickRustySkill(), true, preferredMode()));
  els.blitzOpenBtn.addEventListener('click', () => startSkill(Stages.STAGES[0].skills[0].id, false, 'blitz'));
  els.blitzRestartBtn.addEventListener('click', startBlitzSprint);

  els.continueBtn.addEventListener('click', () => {
    const cont = getContinueTarget();
    startSkill(cont.skillId, false, preferredMode());
  });

  let backupStatusTimer = null;
  function showBackupStatus(message, isError = false) {
    if (!els.backupStatus) return;
    els.backupStatus.textContent = message;
    els.backupStatus.classList.toggle('error', isError);
    if (backupStatusTimer) clearTimeout(backupStatusTimer);
    backupStatusTimer = setTimeout(() => {
      backupStatusTimer = null;
      els.backupStatus.textContent = '';
      els.backupStatus.classList.remove('error');
    }, 4000);
  }

  els.exportBtn.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state.progress, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mathforge-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 0);
    showBackupStatus('Save downloaded.');
  });

  els.importBtn.addEventListener('click', () => {
    els.importInput.click();
  });

  els.importInput.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        state.progress = Adaptive.validateImportedProgress(reader.result);
        state.practiceMode = preferredMode();
        state.chillTier = state.progress.chillTier;
        cancelScratchpadSave();
        els.scratchpadArea.value = '';
        persistProgress();
        applyTheme(state.progress.theme);
        renderDashboard();
        showBackupStatus('Backup restored.');
      } catch (err) {
        const message = err.message || 'Could not import backup file.';
        showBackupStatus(message, true);
        window.alert(message);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  });

  els.resetProgressBtn.addEventListener('click', () => {
    if (!window.confirm('Reset all SmartScores, XP, history, scratchpads, and settings?')) return;
    const fresh = Adaptive.defaultProgress();
    fresh.theme = state.progress.theme;
    state.progress = fresh;
    state.practiceMode = fresh.practiceMode;
    state.chillTier = fresh.chillTier;
    cancelScratchpadSave();
    els.scratchpadArea.value = '';
    persistProgress();
    renderDashboard();
    showBackupStatus('Progress reset.');
  });

  els.themeToggle.addEventListener('click', () => {
    state.progress.theme = state.progress.theme === 'dark' ? 'light' : 'dark';
    persistProgress();
    applyTheme(state.progress.theme);
  });

  document.querySelectorAll('.mode-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.mode;
      setPracticeMode(mode, true);
      if (mode !== 'blitz') {
        state.progress.practiceMode = mode;
        persistProgress();
      }
    });
  });

  document.querySelectorAll('.tier-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.chillTier = Number(btn.dataset.tier);
      state.progress.chillTier = state.chillTier;
      persistProgress();
      document.querySelectorAll('.tier-btn').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      loadNextProblem();
    });
  });

  els.keypadStrip.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-insert]');
    if (!chip || els.answerInput.disabled) return;
    const sym = chip.dataset.insert;
    const start = els.answerInput.selectionStart || els.answerInput.value.length;
    const end = els.answerInput.selectionEnd || els.answerInput.value.length;
    const v = els.answerInput.value;
    els.answerInput.value = v.slice(0, start) + sym + v.slice(end);
    els.answerInput.focus();
    els.answerInput.setSelectionRange(start + sym.length, start + sym.length);
  });

  els.answerForm.addEventListener('submit', handleSubmit);
  els.hintBtn.addEventListener('click', revealNextHint);
  els.scratchpadArea.addEventListener('input', () => {
    if (!state.activeSkillId) return;
    const pads = getScratchpads();
    const val = els.scratchpadArea.value;
    if (val) pads[state.activeSkillId] = val;
    else delete pads[state.activeSkillId];
    updateScratchpadClearState();
    scheduleScratchpadSave();
  });

  let scratchStatusTimer = null;
  function showScratchpadStatus(message) {
    if (!els.scratchpadStatus) return;
    els.scratchpadStatus.textContent = message;
    if (scratchStatusTimer) clearTimeout(scratchStatusTimer);
    scratchStatusTimer = setTimeout(() => {
      scratchStatusTimer = null;
      els.scratchpadStatus.textContent = '';
    }, 3000);
  }

  if (els.clearScratchpadBtn) {
    els.clearScratchpadBtn.addEventListener('click', () => {
      if (!state.activeSkillId) return;
      const pads = getScratchpads();
      if (!pads[state.activeSkillId]) return;
      delete pads[state.activeSkillId];
      els.scratchpadArea.value = '';
      cancelScratchpadSave();
      persistProgress();
      updateScratchpadClearState();
      showScratchpadStatus('Scratchpad cleared.');
      els.scratchpadArea.focus();
    });
  }
  els.diagForm.addEventListener('submit', (e) => {
    e.preventDefault();
    advanceDiagnostic(false);
  });
  els.diagInput.addEventListener('input', () => {
    els.diagInput.setCustomValidity('');
    els.diagInput.removeAttribute('aria-invalid');
    els.diagEmptyMsg.classList.add('hidden');
  });
  els.diagSkipBtn.addEventListener('click', () => advanceDiagnostic(true));

  document.addEventListener('keydown', (e) => {
    // Diagnostic view: Esc returns to the stage map.
    if (!els.diagnosticView.classList.contains('hidden')) {
      if (e.key === 'Escape') {
        e.preventDefault();
        showDashboard();
      }
      return;
    }

    if (els.practiceView.classList.contains('hidden')) return;
    if (document.activeElement && document.activeElement.tagName === 'TEXTAREA') return;

    if (e.key === 'Escape') {
      showDashboard();
    } else if ((e.key === 'h' || e.key === 'H') && !e.ctrlKey && !e.metaKey && !e.altKey) {
      // Works even while the answer input is focused (auto-focused on every problem).
      e.preventDefault();
      revealNextHint();
    } else if (e.key === 'Enter' && state.awaitingNext) {
      e.preventDefault();
      loadNextProblem();
    }
  });

  // Init
  applyTheme(state.progress.theme || 'light');
  const isFirstTime = state.progress.xp === 0 &&
    Object.keys(state.progress.skills).length === 0 &&
    !isOnboardingDone();
  if (isFirstTime) {
    // R1/R2: Drop straight into a live Stage 1 warm-up problem instead of a 24-card dashboard
    const firstSkillId = (Stages.STAGES[0] && Stages.STAGES[0].skills[0] && Stages.STAGES[0].skills[0].id) || Object.keys(Stages.SKILL_MAP)[0];
    if (firstSkillId) {
      document.body.classList.add('onboarding-minimal');
      updateHeaderStats();
      startSkill(firstSkillId, false, 'smart');
    } else {
      renderDashboard();
    }
  } else {
    renderDashboard();
  }
})();
