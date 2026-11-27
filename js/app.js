/**
 * MathForge UI Controller
 */
(function () {
  'use strict';

  const { Core, Adaptive, Tutor, Stages } = window.MathForge;

  const state = {
    progress: Adaptive.loadProgress(),
    stageFilter: 'all',
    activeSkillId: null,
    rustyMixMode: false,
    currentProblem: null,
    revealedHints: 0,
    awaitingNext: false,
  };

  // DOM Cache
  const els = {
    dashboardView: document.getElementById('dashboard-view'),
    practiceView: document.getElementById('practice-view'),
    totalXp: document.getElementById('total-xp'),
    masteredCount: document.getElementById('mastered-count'),
    stageFilterBar: document.getElementById('stage-filter-bar'),
    stagesGrid: document.getElementById('stages-grid'),
    brandBtn: document.getElementById('brand-btn'),
    rustyMixBtn: document.getElementById('rusty-mix-btn'),
    continueBtn: document.getElementById('continue-btn'),
    resetProgressBtn: document.getElementById('reset-progress-btn'),
    themeToggle: document.getElementById('theme-toggle'),
    backToDash: document.getElementById('back-to-dash'),
    practiceStageBadge: document.getElementById('practice-stage-badge'),
    practiceSkillTitle: document.getElementById('practice-skill-title'),
    practiceTierBadge: document.getElementById('practice-tier-badge'),
    problemConceptPill: document.getElementById('problem-concept-pill'),
    challengeBanner: document.getElementById('challenge-banner'),
    problemPrompt: document.getElementById('problem-prompt'),
    answerForm: document.getElementById('answer-form'),
    answerInput: document.getElementById('answer-input'),
    submitBtn: document.getElementById('submit-btn'),
    hintBtn: document.getElementById('hint-btn'),
    hintsLeft: document.getElementById('hints-left'),
    hintsBox: document.getElementById('hints-box'),
    feedbackBox: document.getElementById('feedback-box'),
    smartscoreVal: document.getElementById('smartscore-val'),
    smartscoreBar: document.getElementById('smartscore-bar'),
    medalBadge: document.getElementById('medal-badge'),
    statAnswered: document.getElementById('stat-answered'),
    statAccuracy: document.getElementById('stat-accuracy'),
    statStreak: document.getElementById('stat-streak'),
    statBest: document.getElementById('stat-best'),
  };

  function getSkillState(skillId) {
    return state.progress.skills[skillId] || Adaptive.defaultSkillState();
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    els.themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
  }

  function updateHeaderStats() {
    els.totalXp.textContent = state.progress.xp;
    const totalSkills = Object.keys(Stages.SKILL_MAP).length;
    const mastered = Object.values(state.progress.skills).filter((s) => s.smartScore >= 100 || s.mastered).length;
    els.masteredCount.textContent = `${mastered}/${totalSkills}`;
  }

  function renderDashboard() {
    updateHeaderStats();

    // Filter pills
    const filters = [{ id: 'all', label: 'All Stages' }].concat(
      Stages.STAGES.map((st) => ({ id: st.id, label: `Stage ${st.number}: ${st.title}` }))
    );
    els.stageFilterBar.innerHTML = filters
      .map(
        (f) =>
          `<button class="filter-pill ${state.stageFilter === f.id ? 'active' : ''}" data-filter="${f.id}" type="button">${f.label}</button>`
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
                  <span class="skill-medal ${medal.id}">${medal.icon} ${sk.smartScore}/100</span>
                </div>
                <div class="skill-name">${skill.name}</div>
                <div class="skill-desc">${skill.desc}</div>
                <div class="mini-bar"><div class="mini-bar-fill" style="width:${sk.smartScore}%"></div></div>
              </button>
            `;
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
          </div>
        `;
      })
      .join('');
  }

  function showDashboard() {
    state.rustyMixMode = false;
    state.activeSkillId = null;
    els.practiceView.classList.add('hidden');
    els.dashboardView.classList.remove('hidden');
    renderDashboard();
  }

  function pickRustySkill() {
    const allIds = Object.keys(Stages.SKILL_MAP);
    const unmastered = allIds.filter((id) => getSkillState(id).smartScore < 100);
    const pool = unmastered.length > 0 ? unmastered : allIds;
    return Core.pick(pool);
  }

  function startSkill(skillId, isRustyMix = false) {
    state.rustyMixMode = isRustyMix;
    state.activeSkillId = skillId;
    els.dashboardView.classList.add('hidden');
    els.practiceView.classList.remove('hidden');
    loadNextProblem();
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
    els.challengeBanner.classList.toggle('hidden', !(sk.smartScore >= 90 && sk.smartScore < 100));
  }

  function loadNextProblem() {
    if (state.rustyMixMode) {
      state.activeSkillId = pickRustySkill();
    }
    const skill = Stages.SKILL_MAP[state.activeSkillId];
    const sk = getSkillState(state.activeSkillId);
    const tier = Adaptive.getTierForScore(sk.smartScore);
    const prob = Stages.generateProblem(state.activeSkillId, tier);

    state.currentProblem = prob;
    state.revealedHints = 0;
    state.awaitingNext = false;

    els.practiceStageBadge.textContent = state.rustyMixMode
      ? `⚡ Rusty Mix · Stage ${skill.stage.number}`
      : `Stage ${skill.stage.number}`;
    els.practiceSkillTitle.textContent = `${skill.code} ${skill.name}`;
    els.practiceTierBadge.textContent = `Tier ${tier}`;
    els.problemConceptPill.textContent = prob.concept;
    els.problemPrompt.innerHTML = prob.promptHtml;

    els.answerInput.value = '';
    els.answerInput.placeholder = prob.placeholder || 'Enter answer...';
    els.answerInput.disabled = false;
    els.submitBtn.textContent = 'Submit';
    els.hintBtn.disabled = false;
    els.hintsLeft.textContent = String(prob.hints.length);
    els.hintsBox.innerHTML = '';
    els.hintsBox.classList.add('hidden');
    els.feedbackBox.innerHTML = '';
    els.feedbackBox.className = 'feedback-box hidden';

    updateTelemetry();
    els.answerInput.focus();
  }

  function revealNextHint() {
    const prob = state.currentProblem;
    if (!prob || state.awaitingNext) return;
    if (state.revealedHints >= prob.hints.length) return;

    const hintText = prob.hints[state.revealedHints];
    state.revealedHints += 1;
    els.hintsLeft.textContent = String(prob.hints.length - state.revealedHints);
    if (state.revealedHints >= prob.hints.length) {
      els.hintBtn.disabled = true;
    }

    const div = document.createElement('div');
    div.className = 'hint-item';
    div.innerHTML = `<strong>Hint ${state.revealedHints}:</strong> ${hintText}`;
    els.hintsBox.appendChild(div);
    els.hintsBox.classList.remove('hidden');
  }

  function renderStepsHtml(prob) {
    const stepsHtml = prob.steps
      .map(
        (st, idx) => `
        <div class="tutor-step">
          <div class="tutor-step-title">Step ${idx + 1}: ${st.title}</div>
          <div class="tutor-step-math">${st.math}</div>
          <div class="tutor-step-explain">${st.explain}</div>
        </div>`
      )
      .join('');

    const visualSvg = prob.visual ? `<div class="tutor-visual">${Tutor.renderVisualSVG(prob.visual)}</div>` : '';
    return `${visualSvg}<div class="tutor-steps">${stepsHtml}</div>`;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (state.awaitingNext) {
      loadNextProblem();
      return;
    }

    const raw = els.answerInput.value;
    const prob = state.currentProblem;
    const check = Core.checkAnswer(raw, prob);

    if (!check.valid) {
      const diag = Tutor.diagnoseError(raw, check, prob);
      els.feedbackBox.className = 'feedback-box wrong';
      els.feedbackBox.innerHTML = `
        <div class="diag-box"><span class="diag-tag">${diag.tag}</span>${diag.message}</div>
      `;
      els.feedbackBox.classList.remove('hidden');
      els.answerInput.focus();
      return;
    }

    const usedHint = state.revealedHints > 0;
    const prevSk = getSkillState(state.activeSkillId);
    const outcome = Adaptive.applyAttempt(prevSk, check.correct, usedHint);

    state.progress.skills[state.activeSkillId] = outcome.nextState;
    state.progress.xp += outcome.xpEarned;
    Adaptive.saveProgress(state.progress);
    updateHeaderStats();
    updateTelemetry();

    state.awaitingNext = true;
    els.answerInput.disabled = true;
    els.hintBtn.disabled = true;
    els.submitBtn.textContent = 'Next Problem →';

    if (check.correct) {
      const deltaStr = outcome.delta >= 0 ? `+${outcome.delta}` : String(outcome.delta);
      const masteryMsg = outcome.justMastered ? ' 🎉 SKILL MASTERED (100/100)!' : '';
      els.feedbackBox.className = 'feedback-box correct';
      els.feedbackBox.innerHTML = `
        <div class="feedback-head">
          <span class="feedback-title">✓ Correct!${masteryMsg}</span>
          <span>SmartScore ${deltaStr} · +${outcome.xpEarned} XP</span>
        </div>
        <details>
          <summary style="cursor:pointer;font-size:0.88rem;font-weight:600;">View Offline Tutor Derivation</summary>
          ${renderStepsHtml(prob)}
        </details>
      `;
    } else {
      const diag = Tutor.diagnoseError(raw, check, prob);
      els.feedbackBox.className = 'feedback-box wrong';
      els.feedbackBox.innerHTML = `
        <div class="feedback-head">
          <span class="feedback-title">✗ Not quite — Correct answer: <code>${prob.displayAnswer}</code></span>
          <span>SmartScore ${outcome.delta}</span>
        </div>
        <div class="diag-box"><span class="diag-tag">${diag.tag}</span>${diag.message}</div>
        ${renderStepsHtml(prob)}
        <button id="next-after-wrong" class="btn btn-primary btn-sm" type="button">Got it, Next Problem →</button>
      `;
      const nextBtn = document.getElementById('next-after-wrong');
      if (nextBtn) nextBtn.addEventListener('click', loadNextProblem);
    }

    els.feedbackBox.classList.remove('hidden');
  }

  // Event Listeners
  els.stageFilterBar.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-filter]');
    if (!btn) return;
    state.stageFilter = btn.dataset.filter;
    renderDashboard();
  });

  els.stagesGrid.addEventListener('click', (e) => {
    const tile = e.target.closest('[data-skill]');
    if (!tile) return;
    startSkill(tile.dataset.skill, false);
  });

  els.brandBtn.addEventListener('click', showDashboard);
  els.backToDash.addEventListener('click', showDashboard);
  els.rustyMixBtn.addEventListener('click', () => startSkill(pickRustySkill(), true));
  els.continueBtn.addEventListener('click', () => {
    const entries = Object.entries(state.progress.skills).sort(
      (a, b) => (b[1].lastPracticed || 0) - (a[1].lastPracticed || 0)
    );
    const target = entries.length > 0 ? entries[0][0] : 's1_place_neg';
    startSkill(target, false);
  });

  els.resetProgressBtn.addEventListener('click', () => {
    if (!window.confirm('Reset all SmartScores and XP?')) return;
    state.progress = { skills: {}, xp: 0, theme: state.progress.theme, history: [] };
    Adaptive.saveProgress(state.progress);
    renderDashboard();
  });

  els.themeToggle.addEventListener('click', () => {
    state.progress.theme = state.progress.theme === 'dark' ? 'light' : 'dark';
    Adaptive.saveProgress(state.progress);
    applyTheme(state.progress.theme);
  });

  els.answerForm.addEventListener('submit', handleSubmit);
  els.hintBtn.addEventListener('click', revealNextHint);

  document.addEventListener('keydown', (e) => {
    if (els.practiceView.classList.contains('hidden')) return;
    const inTextarea = document.activeElement && document.activeElement.tagName === 'TEXTAREA';
    if (inTextarea) return;

    if (e.key === 'Escape') {
      showDashboard();
    } else if ((e.key === 'h' || e.key === 'H') && document.activeElement !== els.answerInput) {
      e.preventDefault();
      revealNextHint();
    } else if (e.key === 'Enter' && state.awaitingNext) {
      e.preventDefault();
      loadNextProblem();
    }
  });

  // Init
  applyTheme(state.progress.theme || 'light');
  renderDashboard();
})();
