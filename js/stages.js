/**
 * MathForge Stage Aggregator
 * Combines Stage 1..6 modules cleanly for both Browser (window.MathForge.Stages) and Node.js.
 */
(function (root) {
  'use strict';

  const STAGES =
    typeof module !== 'undefined' && module.exports
      ? [
          require('./stages/stage1.js'),
          require('./stages/stage2.js'),
          require('./stages/stage3.js'),
          require('./stages/stage4.js'),
          require('./stages/stage5.js'),
          require('./stages/stage6.js'),
        ]
      : (root.MathForge && root.MathForge.StageModules) || [];

  STAGES.sort((a, b) => a.number - b.number);

  const SKILL_MAP = {};
  STAGES.forEach((stage) => {
    stage.skills.forEach((skill) => {
      SKILL_MAP[skill.id] = Object.assign({}, skill, { stage });
    });
  });

  function generateProblem(skillId, tier = 1) {
    const skill = SKILL_MAP[skillId];
    if (!skill) throw new Error('Unknown skill: ' + skillId);
    const clampedTier = Math.max(1, Math.min(4, tier));
    return skill.gen(clampedTier);
  }

  const Stages = {
    STAGES,
    SKILL_MAP,
    generateProblem,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Stages;
  } else {
    root.MathForge = root.MathForge || {};
    root.MathForge.Stages = Stages;
  }
})(typeof window !== 'undefined' ? window : globalThis);
