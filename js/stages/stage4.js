/**
 * Stage 4: Algebra Foundations (4 skills × 4 distinct tiers)
 */
(function (root) {
  'use strict';

  const Core =
    typeof module !== 'undefined' && module.exports
      ? require('../math-core.js')
      : root.MathForge.Core;

  const { randInt, randNonZero, pick, fmtCoeff, fmtConst } = Core;

  let uid = 0;
  const nextId = (s) => `${s}_${++uid}_${Date.now().toString(36)}`;

  function genSimplify(tier) {
    if (tier <= 2) {
      const a = tier === 1 ? randInt(2, 7) : randNonZero(-7, 7);
      const b = randNonZero(-9, 9);
      const x = tier === 1 ? randInt(1, 7) : randInt(-6, 6);
      const ans = a * x + b;
      return {
        id: nextId('s4_simplify'),
        skillId: 's4_simplify',
        tier,
        promptHtml: `Evaluate <span class="math-expr">${fmtCoeff(a, 'x', true)}${fmtConst(b)}</span> when <span class="math-expr">x = ${x}</span>.`,
        promptText: `Evaluate ${fmtCoeff(a, 'x', true)}${fmtConst(b)} when x = ${x}`,
        answerType: 'number',
        answer: ans,
        displayAnswer: String(ans),
        placeholder: 'Numeric value',
        concept: 'Substitute the given value for x, then follow PEMDAS.',
        hints: [`Plug in (${x}): ${a}(${x})${fmtConst(b)}.`, `Multiply first: ${a * x}${fmtConst(b)}.`],
        steps: [
          { title: 'Substitute', math: `${a}(${x})${fmtConst(b)}`, explain: `Replace x with ${x}.` },
          { title: 'Compute', math: `${a * x}${fmtConst(b)} = ${ans}`, explain: 'Multiply, then add/subtract.' },
        ],
      };
    }

    const a = randInt(2, 5);
    const b = randNonZero(-6, 6);
    const c = randNonZero(-5, 5);
    const d = tier === 4 ? randNonZero(-8, 8) : 0;
    const coeffX = a + c;
    const constTerm = a * b + d;
    const expr = `${fmtCoeff(coeffX, 'x', true)}${fmtConst(constTerm)}`.trim() || '0';
    const promptExpr = `${a}(x${fmtConst(b)}) ${fmtCoeff(c, 'x')}${d ? fmtConst(d) : ''}`;

    return {
      id: nextId('s4_simplify'),
      skillId: 's4_simplify',
      tier,
      promptHtml: `Simplify: <span class="math-expr">${promptExpr}</span>`,
      promptText: promptExpr,
      answerType: 'expr',
      answer: expr,
      acceptableAnswers: [expr, `${fmtConst(constTerm, true)}${fmtCoeff(coeffX, 'x')}`],
      displayAnswer: expr,
      placeholder: 'e.g. 5x + 6',
      concept: 'Distribute the outside multiplier to every term inside parentheses, then combine like terms.',
      hints: [
        `Distribute ${a}: ${a}x${fmtConst(a * b)}.`,
        `Combine x-terms (${a}x ${fmtCoeff(c, 'x')})${d ? ` and constants (${a * b}${fmtConst(d)})` : ''}.`,
      ],
      steps: [
        { title: 'Distribute', math: `${a}x${fmtConst(a * b)} ${fmtCoeff(c, 'x')}${d ? fmtConst(d) : ''}`, explain: `Multiply ${a} across parentheses.` },
        { title: 'Combine like terms', math: `${expr}`, explain: 'Group x-terms and constants.' },
      ],
    };
  }

  function genLinear1(tier) {
    const x = tier === 1 ? randInt(1, 12) : randNonZero(-10, 12);
    const a = tier === 1 ? 1 : (tier === 4 ? -randInt(2, 6) : randInt(2, 7));
    const b = randNonZero(-12, 12);
    const c = a * x + b;
    const lhs = `${fmtCoeff(a, 'x', true)}${fmtConst(b)}`;

    return {
      id: nextId('s4_linear1'),
      skillId: 's4_linear1',
      tier,
      promptHtml: `Solve for <span class="math-expr">x</span>: <span class="math-expr">${lhs} = ${c}</span>`,
      promptText: `${lhs} = ${c}`,
      answerType: 'number',
      answer: x,
      displayAnswer: `x = ${x}`,
      placeholder: 'Value of x',
      concept: 'Keep the balance: undo addition/subtraction first, then undo multiplication.',
      hints: [
        `Undo ${b >= 0 ? `+ ${b}` : `− ${Math.abs(b)}`} on both sides.`,
        `${fmtCoeff(a, 'x', true)} = ${c - b}.`,
      ],
      steps: [
        { title: 'Isolate x-term', math: `${fmtCoeff(a, 'x', true)} = ${c - b}`, explain: 'Move constant to the right.' },
        ...(a === 1 ? [] : [{ title: 'Divide', math: `x = ${c - b} / ${a} = ${x}`, explain: `Divide both sides by ${a}.` }]),
      ],
      visual: { type: 'balance', left: lhs, right: String(c) },
      misconceptions: [
        (parsed) => parsed && parsed.equals(-x) ? `Sign flip! Check the sign when dividing ${c - b} by ${a}.` : null,
      ],
    };
  }

  function genLinear2(tier) {
    if (tier <= 2) {
      const x = tier === 1 ? randInt(1, 8) : randNonZero(-8, 9);
      const a = randInt(3, 8);
      let c = randInt(1, 6);
      while (c === a) c = randInt(1, 6);
      const b = randNonZero(-10, 10);
      const d = (a - c) * x + b;
      const lhs = `${a}x${fmtConst(b)}`;
      const rhs = `${fmtCoeff(c, 'x', true)}${fmtConst(d)}`;
      return {
        id: nextId('s4_linear2'),
        skillId: 's4_linear2',
        tier,
        promptHtml: `Solve for <span class="math-expr">x</span>: <span class="math-expr">${lhs} = ${rhs}</span>`,
        promptText: `${lhs} = ${rhs}`,
        answerType: 'number',
        answer: x,
        displayAnswer: `x = ${x}`,
        placeholder: 'Value of x',
        concept: 'Gather all x-terms on one side and all constants on the other.',
        hints: [`Subtract ${c}x from both sides: ${a - c}x${fmtConst(b)} = ${d}.`, `Now solve ${a - c}x = ${d - b}.`],
        steps: [
          { title: 'Gather x-terms', math: `${a - c}x${fmtConst(b)} = ${d}`, explain: `Subtract ${c}x from both sides.` },
          { title: 'Solve', math: `${a - c}x = ${d - b}  ⇒  x = ${x}`, explain: `Divide by ${a - c}.` },
        ],
        visual: { type: 'balance', left: lhs, right: rhs },
      };
    }

    // Tier 3-4: Equations with parentheses: a(x + b) = cx + d
    const x = randNonZero(-7, 8);
    const a = randInt(2, 5);
    const b = randNonZero(-5, 5);
    let c = tier === 3 ? 0 : randInt(1, 4);
    while (c === a) c = randInt(1, 4);
    const d = a * (x + b) - c * x;
    const lhs = `${a}(x${fmtConst(b)})`;
    const rhs = c === 0 ? String(d) : `${fmtCoeff(c, 'x', true)}${fmtConst(d)}`;
    return {
      id: nextId('s4_linear2'),
      skillId: 's4_linear2',
      tier,
      promptHtml: `Solve for <span class="math-expr">x</span>: <span class="math-expr">${lhs} = ${rhs}</span>`,
      promptText: `${lhs} = ${rhs}`,
      answerType: 'number',
      answer: x,
      displayAnswer: `x = ${x}`,
      placeholder: 'Value of x',
      concept: 'Expand parentheses using distribution first, then isolate x.',
      hints: [
        `Distribute ${a}: ${a}x${fmtConst(a * b)} = ${rhs}.`,
        `Solve for x: (${a - c})x = ${d - a * b}.`,
      ],
      steps: [
        { title: 'Distribute', math: `${a}x${fmtConst(a * b)} = ${rhs}`, explain: `Multiply ${a} by both x and ${b}.` },
        { title: 'Isolate & solve', math: `${a - c}x = ${d - a * b}  ⇒  x = ${x}`, explain: 'Collect terms and divide.' },
      ],
      visual: { type: 'balance', left: lhs, right: rhs },
    };
  }

  function genIneq(tier) {
    const negCoeff = tier >= 3;
    const a = negCoeff ? -randInt(2, 6) : (tier === 1 ? 1 : randInt(2, 6));
    const xVal = randInt(-6, 6);
    const b = randNonZero(-10, 10);
    const c = a * xVal + b;
    const op = pick(['>', '<', '>=', '<=']);
    const flipMap = { '>': '<', '<': '>', '>=': '<=', '<=': '>=' };
    const finalOp = a < 0 ? flipMap[op] : op;
    const lhs = `${fmtCoeff(a, 'x', true)}${fmtConst(b)}`;

    return {
      id: nextId('s4_ineq'),
      skillId: 's4_ineq',
      tier,
      promptHtml: `Solve: <span class="math-expr">${lhs} ${op.replace('>=', '≥').replace('<=', '≤')} ${c}</span>`,
      promptText: `${lhs} ${op} ${c}`,
      answerType: 'ineq',
      answer: `x ${finalOp} ${xVal}`,
      displayAnswer: `x ${finalOp.replace('>=', '≥').replace('<=', '≤')} ${xVal}`,
      placeholder: 'e.g. x > 3 or x <= -2',
      concept: 'Golden rule: dividing or multiplying by a NEGATIVE flips the inequality sign!',
      hints: [
        `Isolate x-term: ${fmtCoeff(a, 'x', true)} ${op} ${c - b}.`,
        a < 0 ? `Divide by ${a} and FLIP ${op} to ${finalOp}!` : `Divide by ${a} and keep ${op}.`,
      ],
      steps: [
        { title: 'Isolate x-term', math: `${fmtCoeff(a, 'x', true)} ${op} ${c - b}`, explain: 'Move constant.' },
        { title: 'Solve', math: `x ${finalOp} ${xVal}`, explain: a < 0 ? 'Flipped sign because we divided by a negative!' : 'Divide cleanly.' },
      ],
    };
  }

  const stage4 = {
    id: 'stage4',
    number: 4,
    title: 'Algebra Foundations',
    subtitle: 'Symbols, balance scales, equations & inequalities',
    color: '#f59e0b',
    skills: [
      { id: 's4_simplify', code: '4.1', name: 'Expressions & Simplifying', desc: 'Substitution, distribution & combining like terms', gen: genSimplify },
      { id: 's4_linear1', code: '4.2', name: 'One- & Two-Step Equations', desc: 'Balance-scale intuition for solving ax + b = c', gen: genLinear1 },
      { id: 's4_linear2', code: '4.3', name: 'Multi-Step Equations', desc: 'Variables on both sides & distributive equations', gen: genLinear2 },
      { id: 's4_ineq', code: '4.4', name: 'Linear Inequalities', desc: 'Solving inequalities & negative-division sign flips', gen: genIneq },
    ],
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = stage4;
  } else {
    root.MathForge = root.MathForge || {};
    root.MathForge.StageModules = root.MathForge.StageModules || [];
    root.MathForge.StageModules.push(stage4);
  }
})(typeof window !== 'undefined' ? window : globalThis);
