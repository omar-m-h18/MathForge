'use strict';

const assert = require('assert');
const Core = require('../js/math-core.js');
const Adaptive = require('../js/adaptive.js');
const Tutor = require('../js/tutor.js');
const Stages = require('../js/stages.js');

// 1. Exact rational arithmetic tests
{
  const sum = Core.Frac.from(0.1).add(Core.Frac.from(0.2));
  assert.strictEqual(sum.toString(), '3/10', '0.1 + 0.2 must equal 3/10 exactly');

  const mixed = Core.parseFractionString('-1 3/4');
  assert.strictEqual(mixed.toString(), '-7/4');

  const decCheck = Core.checkAnswer('0.75', { answerType: 'frac', answer: new Core.Frac(3, 4) });
  assert.strictEqual(decCheck.correct, true, '0.75 should equal 3/4');

  const listCheck = Core.checkAnswer('-5, 2', { answerType: 'list', answer: [2, -5] });
  assert.strictEqual(listCheck.correct, true, 'Order-independent list check');

  const pairCheck = Core.checkAnswer('(3, -1)', { answerType: 'pair', answer: [3, -1] });
  assert.strictEqual(pairCheck.correct, true, 'Ordered pair check');

  const ineqCheck = Core.checkAnswer('x >= -4', { answerType: 'ineq', answer: 'x >= -4' });
  assert.strictEqual(ineqCheck.correct, true, 'Inequality check');
}

// 2. Exhaustive generator fuzzing across all 24 skills & 4 tiers
{
  const skillIds = Object.keys(Stages.SKILL_MAP);
  assert.strictEqual(skillIds.length, 24, 'Expected 24 skills across 6 stages');

  let totalGenerated = 0;
  for (const skillId of skillIds) {
    for (let tier = 1; tier <= 4; tier++) {
      for (let i = 0; i < 40; i++) {
        const prob = Stages.generateProblem(skillId, tier);
        totalGenerated++;

        assert.ok(prob.promptHtml && !prob.promptHtml.includes('NaN') && !prob.promptHtml.includes('undefined'),
          `Bad promptHtml in ${skillId} tier ${tier}: ${prob.promptHtml}`);
        assert.ok(Array.isArray(prob.hints) && prob.hints.length >= 2, `Missing hints in ${skillId}`);
        assert.ok(Array.isArray(prob.steps) && prob.steps.length >= 1, `Missing steps in ${skillId}`);

        // Self-check: canonical answer must pass checkAnswer!
        let canonicalInput;
        if (prob.answerType === 'pair') {
          canonicalInput = `(${prob.answer[0]}, ${prob.answer[1]})`;
        } else if (prob.answerType === 'list') {
          canonicalInput = prob.answer.join(', ');
        } else {
          canonicalInput = String(prob.answer);
        }
        const res = Core.checkAnswer(canonicalInput, prob);
        assert.strictEqual(res.correct, true,
          `Self-check failed for ${skillId} tier ${tier}: input="${canonicalInput}" expected="${prob.displayAnswer}"`);

        if (prob.visual) {
          const svg = Tutor.renderVisualSVG(prob.visual);
          assert.ok(svg.startsWith('<svg') || svg.trim().startsWith('<svg'), `Invalid SVG in ${skillId}`);
        }
      }
    }
  }
  console.log(`✓ Verified ${totalGenerated} procedural problems across ${skillIds.length} skills × 4 tiers.`);
}

// 3. Offline Tutor Misconception Engine tests
{
  const p = Stages.generateProblem('s1_pemdas', 1);
  // Extract numbers from promptText "a + b × c"
  const m = p.promptText.match(/^(\d+)\s*\+\s*(\d+)\s*×\s*(\d+)$/);
  assert.ok(m, 'PEMDAS tier 1 format');
  const wrongLtr = (Number(m[1]) + Number(m[2])) * Number(m[3]);
  const chk = Core.checkAnswer(String(wrongLtr), p);
  assert.strictEqual(chk.correct, false);
  const diag = Tutor.diagnoseError(String(wrongLtr), chk, p);
  assert.strictEqual(diag.tag, 'Misconception Spotted');
  assert.ok(diag.message.toLowerCase().includes('left-to-right'));

  // Sign flip diagnostic
  const signProb = { answerType: 'number', answer: 7 };
  const signChk = Core.checkAnswer('-7', signProb);
  const signDiag = Tutor.diagnoseError('-7', signChk, signProb);
  assert.strictEqual(signDiag.tag, 'Sign Flip');

  // Reciprocal diagnostic
  const recProb = { answerType: 'frac', answer: new Core.Frac(3, 5) };
  const recChk = Core.checkAnswer('5/3', recProb);
  const recDiag = Tutor.diagnoseError('5/3', recChk, recProb);
  assert.strictEqual(recDiag.tag, 'Reciprocal');
  console.log('✓ Offline Tutor misconception diagnostics verified.');
}

// 4. Adaptive SmartScore Engine tests
{
  let st = Adaptive.defaultSkillState();
  for (let i = 0; i < 20; i++) {
    st = Adaptive.applyAttempt(st, true, false).nextState;
  }
  assert.strictEqual(st.smartScore, 100, '20-streak should reach mastery 100');
  assert.strictEqual(st.mastered, true);

  const drop = Adaptive.applyAttempt(st, false, false);
  assert.ok(drop.nextState.smartScore < 100 && drop.delta < 0, 'Wrong answer deducts points');

  // Weakest skills, history & backup validation
  const prog = { skills: { s1_pemdas: { smartScore: 20, attempted: 5, correct: 2 } }, xp: 50, history: [], blitzBest: 7 };
  Adaptive.recordHistory(prog, { skillId: 's1_pemdas', correct: false, tag: 'Misconception Spotted' });
  assert.strictEqual(prog.history.length, 1);
  const weak = Adaptive.getWeakestSkills(prog, Stages.SKILL_MAP, 3);
  assert.strictEqual(weak.length, 1);
  assert.strictEqual(weak[0].skillId, 's1_pemdas');
  assert.strictEqual(weak[0].accuracy, 40);

  const imported = Adaptive.validateImportedProgress(JSON.stringify(prog));
  assert.strictEqual(imported.blitzBest, 7);
  assert.strictEqual(imported.practiceMode, 'smart');
  assert.strictEqual(imported.chillTier, 1);

  // Chill attempts update accuracy & recency without moving SmartScore
  const chill = Adaptive.applyChillAttempt({ smartScore: 42, attempted: 2, correct: 1 }, true);
  assert.strictEqual(chill.nextState.smartScore, 42, 'Chill must not change SmartScore');
  assert.strictEqual(chill.nextState.attempted, 3);
  assert.strictEqual(chill.nextState.correct, 2);
  assert.ok(chill.nextState.lastPracticed > 0);

  const importedPrefs = Adaptive.validateImportedProgress(
    JSON.stringify({ skills: {}, xp: 0, practiceMode: 'chill', chillTier: 3 })
  );
  assert.strictEqual(importedPrefs.practiceMode, 'chill');
  assert.strictEqual(importedPrefs.chillTier, 3);

  const importedPads = Adaptive.validateImportedProgress(
    JSON.stringify({ skills: {}, xp: 0, scratchpads: { s1_pemdas: '12+8', bad: 5 } })
  );
  assert.deepStrictEqual(importedPads.scratchpads, { s1_pemdas: '12+8' });

  // Last placement check persists with recomputed score and drops malformed rows
  const savedDiag = {
    ts: 123456,
    score: 99,
    allSharp: true,
    recommendedStageNumber: 2,
    recommendedSkillId: 's2_fractions',
    results: [
      { stageNumber: 1, stageTitle: 'Mental Warm-Up', skillId: 's1_pemdas', skillCode: '1.4', correct: true },
      { stageNumber: 2, stageTitle: 'Fractions', skillId: 's2_fractions', skillCode: '2.1', correct: false, question: '1/2 + 1/3', answer: '5/6' },
      { stageNumber: 99, skillId: 'bad', correct: true },
    ],
  };
  const importedDiag = Adaptive.validateImportedProgress(JSON.stringify({ skills: {}, lastDiagnostic: savedDiag }));
  assert.strictEqual(importedDiag.lastDiagnostic.total, 2);
  assert.strictEqual(importedDiag.lastDiagnostic.score, 1);
  assert.strictEqual(importedDiag.lastDiagnostic.allSharp, false);
  assert.strictEqual(importedDiag.lastDiagnostic.results[1].question, '1/2 + 1/3');
  assert.strictEqual(importedDiag.lastDiagnostic.results[1].answer, '5/6');
  const fakeStore = {
    getItem: () => JSON.stringify({ skills: {}, lastDiagnostic: savedDiag }),
  };
  const loadedDiag = Adaptive.loadProgress(fakeStore);
  assert.strictEqual(loadedDiag.lastDiagnostic.score, 1);
  assert.strictEqual(loadedDiag.lastDiagnostic.recommendedStageNumber, 2);
  const badDiag = Adaptive.validateImportedProgress(
    JSON.stringify({ skills: {}, lastDiagnostic: { ts: 1, results: [{ stageNumber: 99, skillId: 'x' }] } })
  );
  assert.strictEqual(badDiag.lastDiagnostic, null);

  // Save reports storage failures instead of silently swallowing them
  const brokenStore = { setItem: () => { throw new Error('quota'); } };
  assert.strictEqual(Adaptive.saveProgress({ skills: {} }, brokenStore), false);
  const memory = { value: null, setItem(k, v) { this.value = v; } };
  assert.strictEqual(Adaptive.saveProgress({ skills: { s1_pemdas: {} } }, memory), true);
  assert.ok(memory.value.includes('s1_pemdas'));
  assert.throws(() => Adaptive.validateImportedProgress('{bad json'), /Invalid MathForge backup file/);
  assert.throws(() => Adaptive.validateImportedProgress('{"xp": 3}'), /Invalid MathForge backup file/);
  assert.strictEqual(Adaptive.getMedal(0).label, 'Unstarted');
  assert.strictEqual(Adaptive.getMedal(34).label, 'Getting Started');
  assert.strictEqual(Adaptive.getMedal(50).label, 'Warming Up');

  // Recent insights aggregate accuracy, misconception tags & latest misses
  const histProg = {
    skills: {},
    history: [
      { skillId: 's1_pemdas', correct: true, tag: null, ts: 1 },
      { skillId: 's1_pemdas', correct: false, tag: 'Sign Flip', ts: 2 },
      { skillId: 's2_fractions', correct: false, tag: 'Sign Flip', ts: 3 },
      { skillId: 's2_fractions', correct: false, tag: 'Reciprocal', ts: 4 },
    ],
  };
  const insights = Adaptive.getRecentInsights(histProg, Stages.SKILL_MAP, { missLimit: 2 });
  assert.strictEqual(insights.total, 4);
  assert.strictEqual(insights.accuracy, 25);
  assert.deepStrictEqual(insights.tags[0], { tag: 'Sign Flip', count: 2 });
  assert.strictEqual(insights.misses.length, 2);

  // Recent miss cards retain the question and correct answer for review
  const recordProg = { skills: {}, history: [] };
  const longQuestion = 'x'.repeat(250);
  Adaptive.recordHistory(recordProg, {
    skillId: 's2_fractions',
    correct: false,
    tag: 'Sign Flip',
    question: 'Add 1/2 + 1/3',
    answer: '5/6',
  });
  Adaptive.recordHistory(recordProg, {
    skillId: 's2_fractions',
    correct: false,
    question: longQuestion,
    answer: '1/2',
  });
  assert.strictEqual(recordProg.history[0].question, 'Add 1/2 + 1/3');
  assert.strictEqual(recordProg.history[0].answer, '5/6');
  assert.strictEqual(recordProg.history[1].question.length, 200);
  const recordInsights = Adaptive.getRecentInsights(recordProg, Stages.SKILL_MAP);
  assert.strictEqual(recordInsights.misses[0].question, longQuestion.slice(0, 200));
  assert.strictEqual(recordInsights.misses[1].answer, '5/6');
  assert.strictEqual(recordInsights.misses[1].skillId, 's2_fractions');
  assert.strictEqual(insights.misses[0].skillId, 's2_fractions');
  assert.ok(Tutor.getKeypadSymbols('ineq').includes('<='));
  console.log('✓ Adaptive SmartScore, Weak-Spot Tracker, Backup & Keypad verified.');
}
