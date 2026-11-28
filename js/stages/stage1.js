/**
 * Stage 1: Mental Warm-Up (4 skills × 4 distinct tiers)
 */
(function (root) {
  'use strict';

  const Core =
    typeof module !== 'undefined' && module.exports
      ? require('../math-core.js')
      : root.MathForge.Core;

  const { randInt, randNonZero, pick } = Core;

  let uid = 0;
  const nextId = (s) => `${s}_${++uid}_${Date.now().toString(36)}`;

  function genPlaceNeg(tier) {
    if (tier === 1) {
      const a = randInt(-12, 12);
      const b = randNonZero(-9, 9);
      const ans = a + b;
      const opStr = b >= 0 ? `+ ${b}` : `− ${Math.abs(b)}`;
      return {
        id: nextId('s1_place_neg'),
        skillId: 's1_place_neg',
        tier,
        promptHtml: `Compute: <span class="math-expr">${a} ${opStr}</span>`,
        promptText: `${a} ${opStr}`,
        answerType: 'number',
        answer: ans,
        displayAnswer: String(ans),
        placeholder: 'Enter an integer',
        concept: 'Adding and subtracting integers on the number line.',
        hints: [
          `Start at ${a} on the number line.`,
          b >= 0 ? `Move ${b} steps to the right.` : `Move ${Math.abs(b)} steps to the left.`,
          `From ${a}, ${b >= 0 ? 'adding' : 'subtracting'} ${Math.abs(b)} lands at ${ans}.`,
        ],
        steps: [
          { title: 'Locate start', math: `Start = ${a}`, explain: `Begin at ${a} on the number line.` },
          { title: 'Apply jump', math: `${a} ${opStr} = ${ans}`, explain: `Move ${Math.abs(b)} units ${b >= 0 ? 'right' : 'left'}.` },
        ],
        visual: {
          type: 'numberline',
          min: Math.min(a, ans) - 3,
          max: Math.max(a, ans) + 3,
          start: a,
          jump: b,
          target: ans,
        },
      };
    }

    if (tier === 2) {
      const a = randInt(-15, 15);
      const b = randInt(2, 15);
      const ans = a + b;
      return {
        id: nextId('s1_place_neg'),
        skillId: 's1_place_neg',
        tier,
        promptHtml: `Compute: <span class="math-expr">${a} − (−${b})</span>`,
        promptText: `${a} - (-${b})`,
        answerType: 'number',
        answer: ans,
        displayAnswer: String(ans),
        placeholder: 'Enter an integer',
        concept: 'Subtracting a negative is equivalent to adding its positive opposite.',
        hints: [
          `Two minus signs in a row (− −) turn into addition (+).`,
          `Rewrite the expression as ${a} + ${b}.`,
          `Now compute ${a} + ${b}.`,
        ],
        steps: [
          { title: 'Flip double negative', math: `${a} − (−${b}) = ${a} + ${b}`, explain: 'Subtracting a negative becomes addition.' },
          { title: 'Add', math: `${a} + ${b} = ${ans}`, explain: `Combine ${a} and ${b}.` },
        ],
        misconceptions: [
          (parsed) => parsed && parsed.equals(a - b) ? `It looks like you subtracted ${b} instead of adding. Remember: − (−${b}) becomes +${b}!` : null,
        ],
      };
    }

    if (tier === 3) {
      const n = randInt(120, 980) * 10 + randInt(1, 9);
      const place = pick([10, 100]);
      const ans = Math.round(n / place) * place;
      return {
        id: nextId('s1_place_neg'),
        skillId: 's1_place_neg',
        tier,
        promptHtml: `Round <span class="math-expr">${n}</span> to the nearest <span class="math-expr">${place}</span>.`,
        promptText: `Round ${n} to nearest ${place}`,
        answerType: 'number',
        answer: ans,
        displayAnswer: String(ans),
        placeholder: 'Rounded number',
        concept: 'Inspect the digit immediately to the right of the target place value.',
        hints: [
          `Identify the ${place === 10 ? 'tens' : 'hundreds'} digit in ${n}.`,
          `If the remainder mod ${place} is ≥ ${place / 2}, round up; else round down.`,
        ],
        steps: [
          { title: 'Check neighbor', math: `${n} mod ${place} = ${n % place}`, explain: `Compare ${n % place} to ${place / 2}.` },
          { title: 'Round', math: `${ans}`, explain: `Rounded to nearest ${place}.` },
        ],
      };
    }

    const a = randInt(-18, -3);
    const b = randInt(4, 15);
    const c = randInt(-10, -2);
    const ans = Math.abs(a + b) - Math.abs(c);
    return {
      id: nextId('s1_place_neg'),
      skillId: 's1_place_neg',
      tier,
      promptHtml: `Evaluate: <span class="math-expr">|${a} + ${b}| − |${c}|</span>`,
      promptText: `|${a} + ${b}| - |${c}|`,
      answerType: 'number',
      answer: ans,
      displayAnswer: String(ans),
      placeholder: 'Enter an integer',
      concept: 'Absolute value |x| measures distance from 0, so it is always non-negative.',
      hints: [
        `Evaluate inside each pair of absolute value bars first.`,
        `|${a} + ${b}| = ${Math.abs(a + b)}, and |${c}| = ${Math.abs(c)}.`,
      ],
      steps: [
        { title: 'Simplify inside bars', math: `|${a + b}| − |${c}|`, explain: `Compute ${a} + ${b} = ${a + b}.` },
        { title: 'Subtract', math: `${Math.abs(a + b)} − ${Math.abs(c)} = ${ans}`, explain: 'Both absolute values are positive.' },
      ],
    };
  }

  function genAddSub(tier) {
    if (tier === 1) {
      const a = randInt(14, 85);
      const b = randInt(12, 68);
      const isAdd = Math.random() < 0.6;
      const left = isAdd ? a : Math.max(a, b);
      const right = isAdd ? b : Math.min(a, b);
      const ans = isAdd ? left + right : left - right;
      const sym = isAdd ? '+' : '−';
      return {
        id: nextId('s1_add_sub'),
        skillId: 's1_add_sub',
        tier,
        promptHtml: `Compute: <span class="math-expr">${left} ${sym} ${right}</span>`,
        promptText: `${left} ${sym} ${right}`,
        answerType: 'number',
        answer: ans,
        displayAnswer: String(ans),
        placeholder: 'Enter result',
        concept: 'Break 2-digit numbers into tens and ones for fast mental math.',
        hints: [
          `Split ${right} into ${Math.floor(right / 10) * 10} and ${right % 10}.`,
          `Handle the tens first, then the ones.`,
        ],
        steps: [
          { title: 'Tens first', math: `${left} ${sym} ${Math.floor(right / 10) * 10} = ${isAdd ? left + Math.floor(right / 10) * 10 : left - Math.floor(right / 10) * 10}`, explain: 'Add or subtract the tens.' },
          { title: 'Ones next', math: `Result = ${ans}`, explain: `Apply the remaining ${right % 10} ones.` },
        ],
      };
    }

    if (tier === 2) {
      const target = pick([100, 1000]);
      const a = target === 100 ? randInt(17, 89) : randInt(125, 875);
      const ans = target - a;
      return {
        id: nextId('s1_add_sub'),
        skillId: 's1_add_sub',
        tier,
        promptHtml: `Find the missing number: <span class="math-expr">${a} + ? = ${target}</span>`,
        promptText: `${a} + ? = ${target}`,
        answerType: 'number',
        answer: ans,
        displayAnswer: String(ans),
        placeholder: 'Missing number',
        concept: `Complements to ${target}: invert addition by subtracting from ${target}.`,
        hints: [
          `Compute ${target} − ${a}.`,
          `Make the last digit sum to 10, earlier digits sum to 9.`,
        ],
        steps: [
          { title: 'Invert addition', math: `? = ${target} − ${a} = ${ans}`, explain: `Check: ${a} + ${ans} = ${target}.` },
        ],
      };
    }

    if (tier === 3) {
      const a = randInt(245, 789);
      const b = randInt(138, 495);
      const ans = a + b;
      return {
        id: nextId('s1_add_sub'),
        skillId: 's1_add_sub',
        tier,
        promptHtml: `Compute: <span class="math-expr">${a} + ${b}</span>`,
        promptText: `${a} + ${b}`,
        answerType: 'number',
        answer: ans,
        displayAnswer: String(ans),
        placeholder: 'Sum',
        concept: 'Use compensation (round to a nearby hundred, then adjust) for 3-digit mental addition.',
        hints: [
          `Round ${b} to ${Math.round(b / 100) * 100} and adjust.`,
          `Ones digit will be ${(a + b) % 10}.`,
        ],
        steps: [
          { title: 'Add hundreds, tens, ones', math: `${a} + ${b} = ${ans}`, explain: 'Combine place values cleanly.' },
        ],
      };
    }

    // Tier 4: 4-digit subtraction with borrowing
    const b = randInt(1240, 3890);
    const ans = randInt(1120, 4500);
    const a = b + ans;
    return {
      id: nextId('s1_add_sub'),
      skillId: 's1_add_sub',
      tier,
      promptHtml: `Compute: <span class="math-expr">${a} − ${b}</span>`,
      promptText: `${a} - ${b}`,
      answerType: 'number',
      answer: ans,
      displayAnswer: String(ans),
      placeholder: 'Difference',
      concept: 'Count up from the smaller number to the larger, or round to thousands and compensate.',
      hints: [
        `Think: what do you add to ${b} to reach ${a}?`,
        `Subtract thousands first (${Math.floor(a / 1000) * 1000} − ${Math.floor(b / 1000) * 1000}), then adjust.`,
      ],
      steps: [
        { title: 'Subtract', math: `${a} − ${b} = ${ans}`, explain: `Check: ${b} + ${ans} = ${a}.` },
      ],
    };
  }

  function genMulDiv(tier) {
    if (tier === 1) {
      const a = randInt(3, 12);
      const b = randInt(3, 12);
      const isMul = Math.random() < 0.65;
      if (isMul) {
        return {
          id: nextId('s1_mul_div'),
          skillId: 's1_mul_div',
          tier,
          promptHtml: `Compute: <span class="math-expr">${a} × ${b}</span>`,
          promptText: `${a} × ${b}`,
          answerType: 'number',
          answer: a * b,
          displayAnswer: String(a * b),
          placeholder: 'Product',
          concept: 'Multiplication is repeated addition; bridge from ×5 or ×10.',
          hints: [`Think of ${a} groups of ${b}.`, `${a} × ${b} = ${a * b}.`],
          steps: [{ title: 'Multiply', math: `${a} × ${b} = ${a * b}`, explain: 'Basic times table fact.' }],
        };
      }
      return {
        id: nextId('s1_mul_div'),
        skillId: 's1_mul_div',
        tier,
        promptHtml: `Compute: <span class="math-expr">${a * b} ÷ ${a}</span>`,
        promptText: `${a * b} ÷ ${a}`,
        answerType: 'number',
        answer: b,
        displayAnswer: String(b),
        placeholder: 'Quotient',
        concept: 'Division is inverse multiplication.',
        hints: [`Ask: ${a} × ? = ${a * b}.`, `${a} × ${b} = ${a * b}.`],
        steps: [{ title: 'Invert multiplication', math: `${a} × ${b} = ${a * b}`, explain: `So quotient is ${b}.` }],
      };
    }

    if (tier === 2) {
      const a = randInt(12, 24);
      const b = randInt(4, 15);
      return {
        id: nextId('s1_mul_div'),
        skillId: 's1_mul_div',
        tier,
        promptHtml: `Compute: <span class="math-expr">${a} × ${b}</span>`,
        promptText: `${a} × ${b}`,
        answerType: 'number',
        answer: a * b,
        displayAnswer: String(a * b),
        placeholder: 'Product',
        concept: 'Distributive property: split a 2-digit number into (tens + ones).',
        hints: [
          `Split ${a} into ${Math.floor(a / 10) * 10} + ${a % 10}.`,
          `Compute (${Math.floor(a / 10) * 10} × ${b}) + (${a % 10} × ${b}).`,
        ],
        steps: [
          { title: 'Split & distribute', math: `${Math.floor(a / 10) * 10 * b} + ${(a % 10) * b} = ${a * b}`, explain: 'Sum the two partial products.' },
        ],
      };
    }

    if (tier === 3) {
      const a = randNonZero(-14, 14);
      const b = randNonZero(-12, 12);
      const prod = a * b;
      return {
        id: nextId('s1_mul_div'),
        skillId: 's1_mul_div',
        tier,
        promptHtml: `Find the missing factor: <span class="math-expr">${a} × ? = ${prod}</span>`,
        promptText: `${a} × ? = ${prod}`,
        answerType: 'number',
        answer: b,
        displayAnswer: String(b),
        placeholder: 'Missing factor',
        concept: 'Same signs multiply/divide to positive; opposite signs give negative.',
        hints: [
          `Divide ${prod} by ${a}.`,
          `Check the sign carefully.`,
        ],
        steps: [
          { title: 'Divide', math: `? = ${prod} ÷ ${a} = ${b}`, explain: `${a} × ${b} = ${prod}.` },
        ],
      };
    }

    // Tier 4: 2-digit × 2-digit mental multiplication (difference of squares or near-round)
    const mid = pick([20, 25, 30, 40, 50]);
    const d = randInt(1, 6);
    const a = mid - d;
    const b = mid + d;
    const ans = a * b;
    return {
      id: nextId('s1_mul_div'),
      skillId: 's1_mul_div',
      tier,
      promptHtml: `Compute: <span class="math-expr">${a} × ${b}</span>`,
      promptText: `${a} × ${b}`,
      answerType: 'number',
      answer: ans,
      displayAnswer: String(ans),
      placeholder: 'Product',
      concept: 'Difference of squares trick: (m − d)(m + d) = m² − d²!',
      hints: [
        `Notice both numbers are ${d} away from ${mid}: (${mid} − ${d}) × (${mid} + ${d}).`,
        `Use ${mid}² − ${d}² = ${mid * mid} − ${d * d}.`,
      ],
      steps: [
        { title: 'Spot symmetry', math: `(${mid} − ${d})(${mid} + ${d})`, explain: `Midpoint is ${mid}, offset is ${d}.` },
        { title: 'Difference of squares', math: `${mid * mid} − ${d * d} = ${ans}`, explain: 'Square the midpoint and subtract d².' },
      ],
    };
  }

  function genPemdas(tier) {
    if (tier === 1) {
      const a = randInt(2, 9);
      const b = randInt(2, 8);
      const c = randInt(2, 7);
      const ans = a + b * c;
      const ltr = (a + b) * c;
      return {
        id: nextId('s1_pemdas'),
        skillId: 's1_pemdas',
        tier,
        promptHtml: `Evaluate: <span class="math-expr">${a} + ${b} × ${c}</span>`,
        promptText: `${a} + ${b} × ${c}`,
        answerType: 'number',
        answer: ans,
        displayAnswer: String(ans),
        placeholder: 'Enter result',
        concept: 'Order of Operations (PEMDAS): Multiply before adding.',
        hints: [`Do NOT go left-to-right!`, `First multiply ${b} × ${c} = ${b * c}.`, `Then add ${a}.`],
        steps: [
          { title: 'Multiply first', math: `${b} × ${c} = ${b * c}`, explain: 'Multiplication precedes addition.' },
          { title: 'Add', math: `${a} + ${b * c} = ${ans}`, explain: 'Finish with addition.' },
        ],
        misconceptions: [
          (parsed) => parsed && parsed.equals(ltr) ? `You evaluated left-to-right ((${a}+${b})×${c} = ${ltr}). Multiply ${b}×${c} first!` : null,
        ],
      };
    }

    if (tier === 2) {
      const a = randInt(2, 6);
      const b = randInt(3, 9);
      const c = randInt(1, 5);
      const d = randInt(2, 10);
      const ans = a * (b - c) + d;
      return {
        id: nextId('s1_pemdas'),
        skillId: 's1_pemdas',
        tier,
        promptHtml: `Evaluate: <span class="math-expr">${a}(${b} − ${c}) + ${d}</span>`,
        promptText: `${a}(${b} - ${c}) + ${d}`,
        answerType: 'number',
        answer: ans,
        displayAnswer: String(ans),
        placeholder: 'Enter result',
        concept: 'Parentheses first, then multiplication, then addition.',
        hints: [`Inside parentheses: ${b} − ${c} = ${b - c}.`, `Multiply ${a} × ${b - c}, then add ${d}.`],
        steps: [
          { title: 'Parentheses', math: `${b} − ${c} = ${b - c}`, explain: 'Evaluate inside parentheses first.' },
          { title: 'Multiply & add', math: `${a} × ${b - c} + ${d} = ${ans}`, explain: 'Multiply before adding.' },
        ],
      };
    }

    if (tier === 3) {
      const base = randInt(2, 5);
      const pow = base * base;
      const k = randInt(2, 5);
      const m = randInt(1, 8);
      const sub = randInt(1, 6);
      const ans = pow + k * m - sub;
      return {
        id: nextId('s1_pemdas'),
        skillId: 's1_pemdas',
        tier,
        promptHtml: `Evaluate: <span class="math-expr">${base}<sup>2</sup> + ${k} × ${m} − ${sub}</span>`,
        promptText: `${base}^2 + ${k} × ${m} - ${sub}`,
        answerType: 'number',
        answer: ans,
        displayAnswer: String(ans),
        placeholder: 'Enter result',
        concept: 'Order: Exponents → Multiplication/Division → Addition/Subtraction.',
        hints: [`Compute ${base}² = ${pow} first.`, `Next multiply ${k} × ${m} = ${k * m}.`],
        steps: [
          { title: 'Exponents', math: `${base}² = ${pow}`, explain: 'Powers come before multiplication.' },
          { title: 'Multiply & combine', math: `${pow} + ${k * m} − ${sub} = ${ans}`, explain: 'Finish left to right.' },
        ],
      };
    }

    // Tier 4: Nested brackets + division + exponent
    const x = randInt(2, 5);
    const y = randInt(2, 6);
    const d = randInt(2, 4);
    const inner = x * x + y;
    const mult = randInt(2, 4);
    const num = d * randInt(2, 5);
    const ans = mult * inner - num / d;
    return {
      id: nextId('s1_pemdas'),
      skillId: 's1_pemdas',
      tier,
      promptHtml: `Evaluate: <span class="math-expr">${mult}(${x}<sup>2</sup> + ${y}) − ${num} ÷ ${d}</span>`,
      promptText: `${mult}(${x}^2 + ${y}) - ${num} ÷ ${d}`,
      answerType: 'number',
      answer: ans,
      displayAnswer: String(ans),
      placeholder: 'Enter result',
      concept: 'Evaluate exponents inside parentheses, then multiply and divide before subtracting.',
      hints: [
        `Inside parentheses: ${x}² + ${y} = ${x * x} + ${y} = ${inner}.`,
        `Compute ${mult} × ${inner} = ${mult * inner} and ${num} ÷ ${d} = ${num / d}.`,
      ],
      steps: [
        { title: 'Parentheses & exponent', math: `${x}² + ${y} = ${inner}`, explain: 'Square first, then add inside parentheses.' },
        { title: 'Multiply & divide', math: `${mult * inner} − ${num / d} = ${ans}`, explain: 'Subtract last.' },
      ],
    };
  }

  const stage1 = {
    id: 'stage1',
    number: 1,
    title: 'Mental Warm-Up',
    subtitle: 'Shake off the rust with fast number sense & PEMDAS',
    color: '#3b82f6',
    skills: [
      { id: 's1_place_neg', code: '1.1', name: 'Number Sense & Negatives', desc: 'Number line jumps, double negatives, rounding, absolute value', gen: genPlaceNeg },
      { id: 's1_add_sub', code: '1.2', name: 'Fast Addition & Subtraction', desc: 'Mental complements, 3-digit bridging & 4-digit subtraction', gen: genAddSub },
      { id: 's1_mul_div', code: '1.3', name: 'Multiplication & Division Fluency', desc: 'Times tables, distributive splits, missing factors & squares trick', gen: genMulDiv },
      { id: 's1_pemdas', code: '1.4', name: 'Order of Operations (PEMDAS)', desc: 'Parentheses, exponents, multiplication & division priority', gen: genPemdas },
    ],
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = stage1;
  } else {
    root.MathForge = root.MathForge || {};
    root.MathForge.StageModules = root.MathForge.StageModules || [];
    root.MathForge.StageModules.push(stage1);
  }
})(typeof window !== 'undefined' ? window : globalThis);
