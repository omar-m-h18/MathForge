/**
 * MathForge Curriculum & Procedural Problem Generators
 * 6 Stages × 4 Skills = 24 Skills, each scaling across Tiers 1..4
 * Every generator returns: promptHtml, answerType, answer, displayAnswer, concept, hints[3], steps[], visual?, misconceptions[]
 */
(function (root) {
  'use strict';

  const Core =
    typeof module !== 'undefined' && module.exports
      ? require('./math-core.js')
      : root.MathForge.Core;

  const {
    Frac,
    gcd,
    lcm,
    randInt,
    randNonZero,
    pick,
    formatPrimeFactors,
    nCr,
    nPr,
    fmtCoeff,
    fmtConst,
  } = Core;

  function fracHtml(n, d) {
    return `<span class="frac"><span class="num">${n}</span><span class="den">${d}</span></span>`;
  }

  let uidCounter = 0;
  function nextId(skillId) {
    uidCounter += 1;
    return `${skillId}_${uidCounter}_${Date.now().toString(36)}`;
  }

  // =========================================================================
  // STAGE 1: MENTAL WARM-UP
  // =========================================================================

  function genPlaceNeg(tier) {
    if (tier === 1) {
      const a = randInt(-12, 12);
      const b = randNonZero(-9, 9);
      const ans = a + b;
      const opStr = b >= 0 ? `+ ${b}` : `- ${Math.abs(b)}`;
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
      // Double negative subtraction: a - (-b)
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
          { title: 'Flip double negative', math: `${a} − (−${b}) = ${a} + ${b}`, explain: 'Subtracting a negative removes debt, which is addition.' },
          { title: 'Add', math: `${a} + ${b} = ${ans}`, explain: `Combine ${a} and ${b} to get ${ans}.` },
        ],
        misconceptions: [
          (parsed) => parsed && parsed.equals(a - b) ? `It looks like you subtracted ${b} instead of adding. Remember: subtracting a negative (− −${b}) becomes +${b}!` : null,
        ],
      };
    }

    // Tier 3-4: Rounding or absolute value expressions
    if (tier === 3) {
      const base = randInt(120, 980);
      const extra = randInt(1, 9);
      const n = base * 10 + extra;
      const place = pick([10, 100]);
      const ans = Math.round(n / place) * place;
      return {
        id: nextId('s1_place_neg'),
        skillId: 's1_place_neg',
        tier,
        promptHtml: `Round <span class="math-expr">${n}</span> to the nearest <span class="math-expr">${place}</span>.`,
        promptText: `Round ${n} to the nearest ${place}`,
        answerType: 'number',
        answer: ans,
        displayAnswer: String(ans),
        placeholder: 'Rounded number',
        concept: 'Look at the digit immediately to the right of the target place value.',
        hints: [
          `Identify the ${place === 10 ? 'tens' : 'hundreds'} digit in ${n}.`,
          `Check the digit to its right: if 5 or more, round up; otherwise round down.`,
          `The rounded value is a multiple of ${place}.`,
        ],
        steps: [
          { title: 'Inspect neighbor digit', math: `${n} → nearest ${place}`, explain: `Check whether ${n % place} is at least ${place / 2}.` },
          { title: 'Round', math: `${ans}`, explain: `Since ${n % place} ${n % place >= place / 2 ? '≥' : '<'} ${place / 2}, round to ${ans}.` },
        ],
      };
    }

    // Tier 4: Absolute value arithmetic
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
        `|${a} + ${b}| = |${a + b}| = ${Math.abs(a + b)}, and |${c}| = ${Math.abs(c)}.`,
        `Subtract the two non-negative values.`,
      ],
      steps: [
        { title: 'Simplify inside bars', math: `|${a + b}| − |${c}|`, explain: `Compute ${a} + ${b} = ${a + b}.` },
        { title: 'Take absolute values', math: `${Math.abs(a + b)} − ${Math.abs(c)} = ${ans}`, explain: 'Both absolute values are positive before subtracting.' },
      ],
    };
  }

  function genAddSub(tier) {
    if (tier === 1) {
      const a = randInt(14, 85);
      const b = randInt(12, 68);
      const isAdd = Math.random() < 0.6;
      const ans = isAdd ? a + b : Math.max(a, b) - Math.min(a, b);
      const left = isAdd ? a : Math.max(a, b);
      const right = isAdd ? b : Math.min(a, b);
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
          `Split ${right} into tens (${Math.floor(right / 10) * 10}) and ones (${right % 10}).`,
          `${left} ${sym} ${Math.floor(right / 10) * 10} = ${isAdd ? left + Math.floor(right / 10) * 10 : left - Math.floor(right / 10) * 10}.`,
          `Now ${isAdd ? 'add' : 'subtract'} the remaining ${right % 10}.`,
        ],
        steps: [
          { title: 'Tens first', math: `${left} ${sym} ${Math.floor(right / 10) * 10} = ${isAdd ? left + Math.floor(right / 10) * 10 : left - Math.floor(right / 10) * 10}`, explain: 'Handle the tens digit cleanly.' },
          { title: 'Ones next', math: `Result = ${ans}`, explain: `Apply the remaining ${right % 10} ones.` },
        ],
      };
    }

    if (tier === 2) {
      // Complement to 100 or 1000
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
        concept: `Complements to ${target}: make the last digit(s) sum to 10, and earlier digits sum to 9.`,
        hints: [
          `How much do you add to ${a} to reach the next ten?`,
          `Compute ${target} − ${a}.`,
          `Check: ${a} + ${ans} = ${target}.`,
        ],
        steps: [
          { title: 'Invert addition', math: `? = ${target} − ${a}`, explain: 'Subtract the known part from the total.' },
          { title: 'Result', math: `? = ${ans}`, explain: `${a} + ${ans} = ${target}.` },
        ],
      };
    }

    // Tier 3-4: 3-digit mental bridging
    const a = randInt(245, 789);
    const b = randInt(138, 495);
    const isAdd = tier === 3 ? true : Math.random() < 0.5;
    const ans = isAdd ? a + b : a + b - b; // ensure clean
    const left = isAdd ? a : a + b;
    const right = b;
    const realAns = isAdd ? a + b : a;
    const sym = isAdd ? '+' : '−';
    return {
      id: nextId('s1_add_sub'),
      skillId: 's1_add_sub',
      tier,
      promptHtml: `Compute: <span class="math-expr">${left} ${sym} ${right}</span>`,
      promptText: `${left} ${sym} ${right}`,
      answerType: 'number',
      answer: realAns,
      displayAnswer: String(realAns),
      placeholder: 'Enter result',
      concept: 'Use compensation (round to a nearby hundred, then adjust) for 3-digit mental math.',
      hints: [
        `Round ${right} to the nearest hundred (${Math.round(right / 100) * 100}).`,
        `Add/subtract that hundred first, then adjust by the difference.`,
        `Double-check the ones digit: (${left % 10} ${sym} ${right % 10}).`,
      ],
      steps: [
        { title: 'Place-value sum/diff', math: `${left} ${sym} ${right}`, explain: 'Combine hundreds, tens, and ones.' },
        { title: 'Exact result', math: `${realAns}`, explain: `Final value is ${realAns}.` },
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
          concept: 'Multiplication is repeated addition; use known anchor facts (×5, ×10) to bridge.',
          hints: [
            `Think of ${a} groups of ${b}.`,
            b > 5 ? `Split ${b} into 5 + ${b - 5}: (${a} × 5) + (${a} × ${b - 5}).` : `Double or add ${a} repeatedly ${b} times.`,
            `${a} × ${b} = ${a * b}.`,
          ],
          steps: [
            { title: 'Multiply', math: `${a} × ${b} = ${a * b}`, explain: 'Recall or split into friendly products.' },
          ],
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
        concept: 'Division asks: what number multiplied by the divisor gives the dividend?',
        hints: [
          `Rewrite as: ${a} × ? = ${a * b}.`,
          `Try multiplying ${a} by numbers around ${b > 5 ? 6 : 3}.`,
          `${a} × ${b} = ${a * b}.`,
        ],
        steps: [
          { title: 'Inverse multiplication', math: `${a} × ${b} = ${a * b}`, explain: `So ${a * b} ÷ ${a} = ${b}.` },
        ],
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
          `${Math.floor(a / 10) * 10 * b} + ${(a % 10) * b} = ${a * b}.`,
        ],
        steps: [
          { title: 'Split into tens & ones', math: `(${Math.floor(a / 10) * 10} + ${a % 10}) × ${b}`, explain: 'Use the distributive property.' },
          { title: 'Sum partial products', math: `${Math.floor(a / 10) * 10 * b} + ${(a % 10) * b} = ${a * b}`, explain: 'Add the two parts.' },
        ],
      };
    }

    // Tier 3-4: Missing factor or division with negative numbers
    const a = randNonZero(-14, 14);
    const b = randNonZero(-12, 12);
    const prod = a * b;
    return {
      id: nextId('s1_mul_div'),
      skillId: 's1_mul_div',
      tier,
      promptHtml: `Find the missing number: <span class="math-expr">${a} × ? = ${prod}</span>`,
      promptText: `${a} × ? = ${prod}`,
      answerType: 'number',
      answer: b,
      displayAnswer: String(b),
      placeholder: 'Missing factor',
      concept: 'Same signs multiply/divide to positive; opposite signs give negative.',
      hints: [
        `Divide ${prod} by ${a}.`,
        `Check the sign: ${prod < 0 ? 'negative' : 'positive'} ÷ ${a < 0 ? 'negative' : 'positive'} = ${b < 0 ? 'negative' : 'positive'}.`,
        `|${prod}| ÷ |${a}| = ${Math.abs(b)}.`,
      ],
      steps: [
        { title: 'Divide both sides', math: `? = ${prod} ÷ ${a}`, explain: 'Undo multiplication with division.' },
        { title: 'Determine sign & value', math: `? = ${b}`, explain: `${a} × ${b} = ${prod}.` },
      ],
    };
  }

  function genPemdas(tier) {
    if (tier === 1) {
      const a = randInt(2, 9);
      const b = randInt(2, 8);
      const c = randInt(2, 7);
      const ans = a + b * c;
      const leftToRight = (a + b) * c;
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
        concept: 'Order of Operations (PEMDAS): Multiply and divide before adding or subtracting.',
        hints: [
          `Do NOT go strictly left-to-right! Multiplication comes before addition.`,
          `First multiply: ${b} × ${c} = ${b * c}.`,
          `Now add ${a} + ${b * c}.`,
        ],
        steps: [
          { title: 'Multiply first', math: `${b} × ${c} = ${b * c}`, explain: 'Multiplication has higher priority than addition.' },
          { title: 'Add', math: `${a} + ${b * c} = ${ans}`, explain: 'Finish with addition.' },
        ],
        misconceptions: [
          (parsed) => parsed && parsed.equals(leftToRight)
            ? `You evaluated left-to-right ((${a} + ${b}) × ${c} = ${leftToRight}). Remember PEMDAS: multiply ${b} × ${c} first!`
            : null,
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
        hints: [
          `Start inside the parentheses: ${b} − ${c}.`,
          `Multiply ${a} by (${b - c}).`,
          `Add ${d} to get the final answer.`,
        ],
        steps: [
          { title: 'Parentheses', math: `${b} − ${c} = ${b - c}`, explain: 'Always evaluate inside parentheses first.' },
          { title: 'Multiply', math: `${a} × ${b - c} = ${a * (b - c)}`, explain: 'Multiply before adding.' },
          { title: 'Add', math: `${a * (b - c)} + ${d} = ${ans}`, explain: 'Add the remaining term.' },
        ],
      };
    }

    // Tier 3-4: Exponents + brackets + division
    const base = randInt(2, 5);
    const exp = tier === 3 ? 2 : 3;
    const pow = Math.pow(base, exp);
    const k = randInt(2, 5);
    const m = randInt(1, 8);
    const ans = pow + k * m - randInt(1, 6);
    const sub = pow + k * m - ans;
    return {
      id: nextId('s1_pemdas'),
      skillId: 's1_pemdas',
      tier,
      promptHtml: `Evaluate: <span class="math-expr">${base}<sup>${exp}</sup> + ${k} × ${m} − ${sub}</span>`,
      promptText: `${base}^${exp} + ${k} × ${m} - ${sub}`,
      answerType: 'number',
      answer: ans,
      displayAnswer: String(ans),
      placeholder: 'Enter result',
      concept: 'Order: Parentheses → Exponents → Multiplication/Division → Addition/Subtraction.',
      hints: [
        `Compute the exponent first: ${base}^${exp}.`,
        `Next compute the multiplication: ${k} × ${m} = ${k * m}.`,
        `Finally add and subtract from left to right: ${pow} + ${k * m} − ${sub}.`,
      ],
      steps: [
        { title: 'Exponents', math: `${base}^${exp} = ${pow}`, explain: 'Evaluate powers before multiplying or adding.' },
        { title: 'Multiplication', math: `${k} × ${m} = ${k * m}`, explain: 'Multiply next.' },
        { title: 'Add & Subtract', math: `${pow} + ${k * m} − ${sub} = ${ans}`, explain: 'Work left to right for + and −.' },
      ],
      misconceptions: [
        (parsed) => parsed && parsed.equals(base * exp + k * m - sub)
          ? `Watch out: ${base}^${exp} means ${base} multiplied by itself ${exp} times (${pow}), not ${base} × ${exp}!`
          : null,
      ],
    };
  }

  // =========================================================================
  // STAGE 2: FRACTIONS, DECIMALS & PERCENTS
  // =========================================================================

  function genFractions(tier) {
    if (tier === 1) {
      const d = pick([4, 5, 6, 8, 10]);
      const n1 = randInt(1, d - 1);
      const n2 = randInt(1, d - 1);
      const f1 = new Frac(n1, d);
      const f2 = new Frac(n2, d);
      const ans = f1.add(f2);
      return {
        id: nextId('s2_fractions'),
        skillId: 's2_fractions',
        tier,
        promptHtml: `Add and simplify: <span class="math-expr">${fracHtml(n1, d)} + ${fracHtml(n2, d)}</span>`,
        promptText: `${n1}/${d} + ${n2}/${d}`,
        answerType: 'frac',
        answer: ans,
        displayAnswer: ans.toString(),
        placeholder: 'e.g. 3/4 or 1 1/2',
        concept: 'With a common denominator, add the numerators and keep the denominator.',
        hints: [
          `Both fractions already share denominator ${d}.`,
          `Add numerators: ${n1} + ${n2} = ${n1 + n2}, giving ${n1 + n2}/${d}.`,
          `Simplify ${n1 + n2}/${d} by dividing top and bottom by their GCD.`,
        ],
        steps: [
          { title: 'Add numerators', math: `(${n1} + ${n2}) / ${d} = ${n1 + n2}/${d}`, explain: 'Keep the shared denominator.' },
          { title: 'Simplify', math: `${ans.toString()}`, explain: `Reduce to lowest terms.` },
        ],
        visual: {
          type: 'fractionBar',
          bars: [
            { num: n1, den: d, label: `${n1}/${d}`, color: 'var(--accent)' },
            { num: n2, den: d, label: `${n2}/${d}`, color: '#10b981' },
          ],
        },
        misconceptions: [
          (parsed) => parsed && parsed.equals(new Frac(n1 + n2, d + d))
            ? `Don't add the denominators! Keep ${d} on the bottom and only add the numerators.`
            : null,
        ],
      };
    }

    if (tier === 2) {
      const d1 = pick([2, 3, 4, 5, 6]);
      let d2 = pick([3, 4, 5, 6, 8]);
      while (d2 === d1) d2 = pick([3, 4, 5, 6, 8]);
      const n1 = randInt(1, d1 - 1);
      const n2 = randInt(1, d2 - 1);
      const f1 = new Frac(n1, d1);
      const f2 = new Frac(n2, d2);
      const ans = f1.add(f2);
      const common = lcm(d1, d2);
      const m1 = common / d1;
      const m2 = common / d2;
      return {
        id: nextId('s2_fractions'),
        skillId: 's2_fractions',
        tier,
        promptHtml: `Add: <span class="math-expr">${fracHtml(n1, d1)} + ${fracHtml(n2, d2)}</span>`,
        promptText: `${n1}/${d1} + ${n2}/${d2}`,
        answerType: 'frac',
        answer: ans,
        displayAnswer: ans.toString(),
        placeholder: 'e.g. 5/6',
        concept: 'Find the Least Common Denominator (LCD) before adding fractions.',
        hints: [
          `Find a common denominator for ${d1} and ${d2}: LCD = ${common}.`,
          `Convert: ${n1}/${d1} = ${n1 * m1}/${common} and ${n2}/${d2} = ${n2 * m2}/${common}.`,
          `Add numerators: ${n1 * m1 + n2 * m2}/${common}, then simplify.`,
        ],
        steps: [
          { title: 'Find LCD', math: `LCM(${d1}, ${d2}) = ${common}`, explain: 'Use the least common multiple of the denominators.' },
          { title: 'Rewrite fractions', math: `${n1 * m1}/${common} + ${n2 * m2}/${common}`, explain: 'Scale each fraction so both have denominator ' + common + '.' },
          { title: 'Add & simplify', math: `${n1 * m1 + n2 * m2}/${common} = ${ans.toString()}`, explain: 'Combine numerators and reduce.' },
        ],
        misconceptions: [
          (parsed) => parsed && parsed.equals(new Frac(n1 + n2, d1 + d2))
            ? `You added numerators and denominators directly (${n1}+${n2})/(${d1}+${d2}). Always find a common denominator first!`
            : null,
        ],
      };
    }

    // Tier 3-4: Multiplication or Division of fractions
    const d1 = randInt(2, 7);
    const n1 = randInt(1, d1 + 2);
    const d2 = randInt(2, 7);
    const n2 = randInt(1, d2 + 2);
    const f1 = new Frac(n1, d1);
    const f2 = new Frac(n2, d2);
    const isDiv = tier === 4 || Math.random() < 0.5;
    const ans = isDiv ? f1.div(f2) : f1.mul(f2);
    const sym = isDiv ? '÷' : '×';

    return {
      id: nextId('s2_fractions'),
      skillId: 's2_fractions',
      tier,
      promptHtml: `Compute: <span class="math-expr">${fracHtml(f1.n, f1.d)} ${sym} ${fracHtml(f2.n, f2.d)}</span>`,
      promptText: `${f1.toString()} ${sym} ${f2.toString()}`,
      answerType: 'frac',
      answer: ans,
      displayAnswer: ans.toString(),
      placeholder: 'Simplified fraction',
      concept: isDiv
        ? 'Dividing by a fraction is multiplying by its reciprocal (Keep-Change-Flip).'
        : 'Multiply numerators together and denominators together, then simplify.',
      hints: isDiv
        ? [
            `Flip the second fraction: the reciprocal of ${f2.toString()} is ${f2.d}/${f2.n}.`,
            `Multiply: (${f1.n}/${f1.d}) × (${f2.d}/${f2.n}).`,
            `Simplify ${(f1.n * f2.d)}/${(f1.d * f2.n)}.`,
          ]
        : [
            `Multiply top × top: ${f1.n} × ${f2.n} = ${f1.n * f2.n}.`,
            `Multiply bottom × bottom: ${f1.d} × ${f2.d} = ${f1.d * f2.d}.`,
            `Reduce ${(f1.n * f2.n)}/${(f1.d * f2.d)} to lowest terms.`,
          ],
      steps: isDiv
        ? [
            { title: 'Multiply by reciprocal', math: `${f1.toString()} × ${f2.d}/${f2.n}`, explain: 'Keep the first fraction, flip the second.' },
            { title: 'Multiply & reduce', math: `${f1.n * f2.d}/${f1.d * f2.n} = ${ans.toString()}`, explain: 'Simplify to lowest terms.' },
          ]
        : [
            { title: 'Multiply across', math: `(${f1.n}×${f2.n}) / (${f1.d}×${f2.d}) = ${f1.n * f2.n}/${f1.d * f2.d}`, explain: 'Multiply numerators and denominators.' },
            { title: 'Reduce', math: `${ans.toString()}`, explain: 'Divide by common factors.' },
          ],
    };
  }

  function genDecimals(tier) {
    if (tier <= 2) {
      const a = randInt(12, 95) / 10;
      const b = randInt(11, 89) / 10;
      const fA = new Frac(Math.round(a * 10), 10);
      const fB = new Frac(Math.round(b * 10), 10);
      const isAdd = tier === 1 || Math.random() < 0.5;
      const ans = isAdd ? fA.add(fB) : fA.mul(fB);
      const sym = isAdd ? '+' : '×';
      return {
        id: nextId('s2_decimals'),
        skillId: 's2_decimals',
        tier,
        promptHtml: `Compute: <span class="math-expr">${a.toFixed(1)} ${sym} ${b.toFixed(1)}</span>`,
        promptText: `${a.toFixed(1)} ${sym} ${b.toFixed(1)}`,
        answerType: 'number',
        answer: ans,
        displayAnswer: String(ans.toNumber()),
        placeholder: 'Decimal answer',
        concept: isAdd ? 'Align decimal points vertically when adding.' : 'Multiply as whole numbers, then count total decimal places.',
        hints: isAdd
          ? [`Align the tenths digits: ${a.toFixed(1)} + ${b.toFixed(1)}.`, `Add tenths, then ones.`]
          : [`Multiply ${Math.round(a * 10)} × ${Math.round(b * 10)} = ${Math.round(a * 10) * Math.round(b * 10)}.`, `There are 2 decimal places total, so divide by 100.`],
        steps: [
          { title: 'Compute', math: `${a.toFixed(1)} ${sym} ${b.toFixed(1)} = ${ans.toNumber()}`, explain: isAdd ? 'Line up decimal places.' : 'Multiply integers and place the decimal point.' },
        ],
      };
    }

    // Tier 3-4: Decimal division or power of 10 shifting
    const q = randInt(4, 25);
    const d = pick([0.2, 0.4, 0.5, 0.25, 0.8]);
    const dividend = new Frac(q, 1).mul(new Frac(d));
    return {
      id: nextId('s2_decimals'),
      skillId: 's2_decimals',
      tier,
      promptHtml: `Compute: <span class="math-expr">${dividend.toNumber()} ÷ ${d}</span>`,
      promptText: `${dividend.toNumber()} ÷ ${d}`,
      answerType: 'number',
      answer: q,
      displayAnswer: String(q),
      placeholder: 'Enter number',
      concept: 'Multiply both dividend and divisor by 10 or 100 to make the divisor a whole number.',
      hints: [
        `Shift the decimal point right in both numbers so ${d} becomes a whole number.`,
        `For example, dividing by 0.5 is the same as multiplying by 2!`,
        `Compute the whole-number division.`,
      ],
      steps: [
        { title: 'Clear decimal in divisor', math: `(${dividend.toNumber()} × 100) ÷ (${d} × 100)`, explain: 'Scaling both numbers preserves the quotient.' },
        { title: 'Divide', math: `Quotient = ${q}`, explain: `Exact answer is ${q}.` },
      ],
    };
  }

  function genPercents(tier) {
    if (tier === 1) {
      const pct = pick([10, 20, 25, 50, 75]);
      const base = pick([20, 40, 60, 80, 100, 120, 200]);
      const ans = new Frac(pct * base, 100);
      return {
        id: nextId('s2_percents'),
        skillId: 's2_percents',
        tier,
        promptHtml: `What is <span class="math-expr">${pct}%</span> of <span class="math-expr">${base}</span>?`,
        promptText: `${pct}% of ${base}`,
        answerType: 'number',
        answer: ans,
        displayAnswer: String(ans.toNumber()),
        placeholder: 'Enter number',
        concept: 'Percent means "per 100". Convert p% to p/100 and multiply.',
        hints: [
          `${pct}% = ${pct}/100.`,
          `Multiply (${pct}/100) × ${base}.`,
          `Tip: 10% of ${base} is ${base / 10}.`,
        ],
        steps: [
          { title: 'Convert to fraction/decimal', math: `${pct}% = ${pct / 100}`, explain: 'Divide the percent by 100.' },
          { title: 'Multiply', math: `${pct / 100} × ${base} = ${ans.toNumber()}`, explain: 'Multiply by the base amount.' },
        ],
      };
    }

    if (tier === 2) {
      const pct = pick([15, 20, 30, 35, 40]);
      const price = pick([40, 50, 60, 80, 100, 120]);
      const discount = (pct * price) / 100;
      const ans = price - discount;
      return {
        id: nextId('s2_percents'),
        skillId: 's2_percents',
        tier,
        promptHtml: `An item costs <span class="math-expr">$${price}</span> and is <span class="math-expr">${pct}% off</span>. What is the sale price?`,
        promptText: `$${price} with ${pct}% off`,
        answerType: 'number',
        answer: ans,
        displayAnswer: String(ans),
        placeholder: 'Sale price',
        concept: 'Discounted price = Original × (1 − discount rate).',
        hints: [
          `Find ${pct}% of ${price} first.`,
          `Discount = ${discount}. Subtract that from ${price}.`,
          `Alternatively, compute ${100 - pct}% of ${price}.`,
        ],
        steps: [
          { title: 'Compute discount', math: `${pct}% × ${price} = ${discount}`, explain: 'Calculate the amount taken off.' },
          { title: 'Subtract', math: `${price} − ${discount} = ${ans}`, explain: 'Subtract discount from original price.' },
        ],
        misconceptions: [
          (parsed) => parsed && parsed.equals(discount)
            ? `You found the discount amount ($${discount}), not the final sale price! Subtract ${discount} from ${price}.`
            : null,
          (parsed) => parsed && parsed.equals(price + discount)
            ? `You added the ${pct}% instead of subtracting it!`
            : null,
        ],
      };
    }

    // Tier 3-4: Reverse percent or percent change
    const orig = pick([40, 50, 80, 100, 120]);
    const pct = pick([15, 20, 25, 30, 50]);
    const isInc = Math.random() < 0.5;
    const nextVal = isInc ? orig * (1 + pct / 100) : orig * (1 - pct / 100);
    return {
      id: nextId('s2_percents'),
      skillId: 's2_percents',
      tier,
      promptHtml: `A value changes from <span class="math-expr">${orig}</span> to <span class="math-expr">${nextVal}</span>. What is the percentage ${isInc ? 'increase' : 'decrease'}?`,
      promptText: `Percent ${isInc ? 'increase' : 'decrease'} from ${orig} to ${nextVal}`,
      answerType: 'number',
      answer: pct,
      displayAnswer: `${pct}%`,
      placeholder: 'Enter % (e.g. 25)',
      concept: 'Percent Change = (|New − Old| / Old) × 100%.',
      hints: [
        `Find the absolute difference: |${nextVal} − ${orig}| = ${Math.abs(nextVal - orig)}.`,
        `Divide the difference by the ORIGINAL value (${orig}).`,
        `Multiply by 100 to express as a percentage.`,
      ],
      steps: [
        { title: 'Difference', math: `|${nextVal} − ${orig}| = ${Math.abs(nextVal - orig)}`, explain: 'Find how much it changed.' },
        { title: 'Divide by original', math: `${Math.abs(nextVal - orig)} / ${orig} = ${pct / 100}`, explain: 'Always divide by the starting value.' },
        { title: 'To percent', math: `${pct}%`, explain: 'Multiply by 100.' },
      ],
    };
  }

  function genRatios(tier) {
    const a = randInt(2, 7);
    const b = randInt(2, 9);
    const k = randInt(2, tier <= 2 ? 5 : 9);
    const c = a * k;
    const ans = b * k;
    return {
      id: nextId('s2_ratios'),
      skillId: 's2_ratios',
      tier,
      promptHtml: `Solve the proportion: <span class="math-expr">${fracHtml(a, b)} = ${fracHtml(c, 'x')}</span>`,
      promptText: `${a}/${b} = ${c}/x`,
      answerType: 'number',
      answer: ans,
      displayAnswer: String(ans),
      placeholder: 'Value of x',
      concept: 'Equivalent ratios scale numerator and denominator by the same factor.',
      hints: [
        `Look at the numerators: what do you multiply ${a} by to get ${c}?`,
        `${a} × ${k} = ${c}.`,
        `Multiply the denominator ${b} by ${k} as well.`,
      ],
      steps: [
        { title: 'Find scale factor', math: `${c} ÷ ${a} = ${k}`, explain: `The ratio scales up by ${k}.` },
        { title: 'Scale denominator', math: `x = ${b} × ${k} = ${ans}`, explain: 'Apply the same factor to the bottom.' },
      ],
    };
  }

  // =========================================================================
  // STAGE 3: NUMBER THEORY & PATTERNS
  // =========================================================================

  function genGcdLcm(tier) {
    const isGcd = tier <= 2 ? Math.random() < 0.6 : Math.random() < 0.5;
    const base = pick([2, 3, 4, 5, 6]);
    const a = base * randInt(2, tier <= 2 ? 6 : 10);
    const b = base * randInt(2, tier <= 2 ? 6 : 10);
    const ans = isGcd ? gcd(a, b) : lcm(a, b);
    const fnName = isGcd ? 'GCD' : 'LCM';

    return {
      id: nextId('s3_gcd_lcm'),
      skillId: 's3_gcd_lcm',
      tier,
      promptHtml: `Find <span class="math-expr">${fnName}(${a}, ${b})</span>`,
      promptText: `${fnName}(${a}, ${b})`,
      answerType: 'number',
      answer: ans,
      displayAnswer: String(ans),
      placeholder: `Enter ${fnName}`,
      concept: isGcd
        ? 'GCD is the largest integer that divides both numbers.'
        : 'LCM is the smallest positive integer divisible by both numbers: (a × b) / GCD(a, b).',
      hints: [
        `Prime factorize both numbers: ${a} = ${formatPrimeFactors(a)}, ${b} = ${formatPrimeFactors(b)}.`,
        isGcd
          ? `Take the common prime factors with the smallest exponents.`
          : `Take all prime factors with the largest exponents (or compute (${a}×${b}) ÷ GCD).`,
        `GCD(${a}, ${b}) = ${gcd(a, b)}.`,
      ],
      steps: [
        { title: 'Prime factorize', math: `${a} = ${formatPrimeFactors(a)};  ${b} = ${formatPrimeFactors(b)}`, explain: 'Break each number into prime building blocks.' },
        { title: `Compute ${fnName}`, math: `${fnName}(${a}, ${b}) = ${ans}`, explain: isGcd ? 'Multiply shared prime powers.' : `(${a} × ${b}) ÷ ${gcd(a, b)} = ${ans}.` },
      ],
    };
  }

  function genExponents(tier) {
    if (tier === 1) {
      const b = randInt(2, 12);
      const exp = b <= 5 ? pick([2, 3]) : 2;
      const ans = Math.pow(b, exp);
      return {
        id: nextId('s3_exponents'),
        skillId: 's3_exponents',
        tier,
        promptHtml: `Evaluate: <span class="math-expr">${b}<sup>${exp}</sup></span>`,
        promptText: `${b}^${exp}`,
        answerType: 'number',
        answer: ans,
        displayAnswer: String(ans),
        placeholder: 'Enter integer',
        concept: 'An exponent tells how many times to multiply the base by itself.',
        hints: [
          `${b}^${exp} means ${Array(exp).fill(b).join(' × ')}.`,
          `Compute the product step by step.`,
        ],
        steps: [
          { title: 'Expand power', math: `${Array(exp).fill(b).join(' × ')} = ${ans}`, explain: `Multiply ${b} by itself ${exp} times.` },
        ],
      };
    }

    if (tier === 2) {
      const r = randInt(4, 15);
      return {
        id: nextId('s3_exponents'),
        skillId: 's3_exponents',
        tier,
        promptHtml: `Evaluate: <span class="math-expr">√${r * r}</span>`,
        promptText: `sqrt(${r * r})`,
        answerType: 'number',
        answer: r,
        displayAnswer: String(r),
        placeholder: 'Square root',
        concept: '√n asks: what non-negative number squared equals n?',
        hints: [
          `Find a number x such that x × x = ${r * r}.`,
          `Check 10² = 100 and 5² = 25 to narrow down the range.`,
        ],
        steps: [
          { title: 'Perfect square', math: `${r} × ${r} = ${r * r}`, explain: `Therefore √${r * r} = ${r}.` },
        ],
      };
    }

    // Tier 3-4: Exponent laws or negative exponents
    if (tier === 3) {
      const b = randInt(2, 5);
      const e1 = randInt(2, 4);
      const e2 = randInt(1, 3);
      const ans = Math.pow(b, e1 + e2);
      return {
        id: nextId('s3_exponents'),
        skillId: 's3_exponents',
        tier,
        promptHtml: `Evaluate: <span class="math-expr">${b}<sup>${e1}</sup> × ${b}<sup>${e2}</sup></span>`,
        promptText: `${b}^${e1} × ${b}^${e2}`,
        answerType: 'number',
        answer: ans,
        displayAnswer: String(ans),
        placeholder: 'Numeric value',
        concept: 'Product rule: when multiplying same bases, add the exponents: bᵃ × bᵇ = bᵃ⁺ᵇ.',
        hints: [
          `Add the exponents: ${e1} + ${e2} = ${e1 + e2}.`,
          `Now evaluate ${b}^${e1 + e2}.`,
        ],
        steps: [
          { title: 'Add exponents', math: `${b}^(${e1}+${e2}) = ${b}^${e1 + e2}`, explain: 'Same base multiplication adds exponents.' },
          { title: 'Evaluate', math: `${ans}`, explain: `Compute ${b}^${e1 + e2}.` },
        ],
      };
    }

    // Tier 4: Negative exponent -> exact fraction
    const b = randInt(2, 6);
    const e = randInt(1, 3);
    const ans = new Frac(1, Math.pow(b, e));
    return {
      id: nextId('s3_exponents'),
      skillId: 's3_exponents',
      tier,
      promptHtml: `Evaluate as a fraction: <span class="math-expr">${b}<sup>−${e}</sup></span>`,
      promptText: `${b}^(-${e})`,
      answerType: 'frac',
      answer: ans,
      displayAnswer: ans.toString(),
      placeholder: 'e.g. 1/8',
      concept: 'A negative exponent means reciprocal: b⁻ⁿ = 1 / bⁿ.',
      hints: [
        `Rewrite ${b}^(−${e}) as 1 / ${b}^${e}.`,
        `Compute ${b}^${e} = ${Math.pow(b, e)}.`,
      ],
      steps: [
        { title: 'Reciprocal rule', math: `${b}^(−${e}) = 1 / ${b}^${e}`, explain: 'Negative exponent moves the power to the denominator.' },
        { title: 'Evaluate', math: `1/${Math.pow(b, e)}`, explain: `${b}^${e} = ${Math.pow(b, e)}.` },
      ],
      misconceptions: [
        (parsed) => parsed && parsed.equals(-Math.pow(b, e))
          ? `Negative exponents do NOT make the number negative! b⁻ⁿ means 1 / bⁿ.`
          : null,
      ],
    };
  }

  function genSequences(tier) {
    if (tier <= 2) {
      const a0 = randInt(2, 15);
      const d = randNonZero(-7, 9);
      const seq = [0, 1, 2, 3].map((i) => a0 + i * d);
      const ans = a0 + 4 * d;
      return {
        id: nextId('s3_sequences'),
        skillId: 's3_sequences',
        tier,
        promptHtml: `Find the next term: <span class="math-expr">${seq.join(', ')}, ?</span>`,
        promptText: `${seq.join(', ')}, ?`,
        answerType: 'number',
        answer: ans,
        displayAnswer: String(ans),
        placeholder: 'Next number',
        concept: 'Arithmetic sequence: check the constant difference between consecutive terms.',
        hints: [
          `Subtract consecutive terms: ${seq[1]} − ${seq[0]} = ${d}.`,
          `Add ${d} to the last term (${seq[3]}).`,
        ],
        steps: [
          { title: 'Find common difference', math: `d = ${d}`, explain: 'Each step changes by the same amount.' },
          { title: 'Next term', math: `${seq[3]} + (${d}) = ${ans}`, explain: 'Add the difference to the 4th term.' },
        ],
      };
    }

    if (tier === 3) {
      // Geometric sequence
      const a0 = randInt(2, 5);
      const r = randInt(2, 4);
      const seq = [0, 1, 2, 3].map((i) => a0 * Math.pow(r, i));
      const ans = a0 * Math.pow(r, 4);
      return {
        id: nextId('s3_sequences'),
        skillId: 's3_sequences',
        tier,
        promptHtml: `Find the next term: <span class="math-expr">${seq.join(', ')}, ?</span>`,
        promptText: `${seq.join(', ')}, ?`,
        answerType: 'number',
        answer: ans,
        displayAnswer: String(ans),
        placeholder: 'Next number',
        concept: 'Geometric sequence: each term is multiplied by a constant ratio r.',
        hints: [
          `Divide a term by the one before it: ${seq[1]} ÷ ${seq[0]} = ${r}.`,
          `Multiply ${seq[3]} by ${r}.`,
        ],
        steps: [
          { title: 'Find common ratio', math: `r = ${r}`, explain: 'Each term is ' + r + '× the previous term.' },
          { title: 'Next term', math: `${seq[3]} × ${r} = ${ans}`, explain: 'Multiply the 4th term by r.' },
        ],
      };
    }

    // Tier 4: Second-difference sequence (n^2 + c)
    const c = randInt(1, 6);
    const seq = [1, 2, 3, 4].map((n) => n * n + c);
    const ans = 25 + c;
    return {
      id: nextId('s3_sequences'),
      skillId: 's3_sequences',
      tier,
      promptHtml: `Find the next term: <span class="math-expr">${seq.join(', ')}, ?</span>`,
      promptText: `${seq.join(', ')}, ?`,
      answerType: 'number',
      answer: ans,
      displayAnswer: String(ans),
      placeholder: 'Next number',
      concept: 'When first differences grow steadily (+3, +5, +7...), look at the second differences!',
      hints: [
        `First differences: ${seq[1] - seq[0]}, ${seq[2] - seq[1]}, ${seq[3] - seq[2]}.`,
        `Notice the differences increase by +2 each time!`,
        `The next difference is ${(seq[3] - seq[2]) + 2}. Add it to ${seq[3]}.`,
      ],
      steps: [
        { title: 'Difference table', math: `Δ₁ = 3, 5, 7 → next Δ = 9`, explain: 'Second differences are constant (+2).' },
        { title: 'Next term', math: `${seq[3]} + 9 = ${ans}`, explain: 'Add 9 to the 4th term.' },
      ],
    };
  }

  function genModular(tier) {
    const m = pick([5, 6, 7, 8, 9, 12]);
    if (tier <= 2) {
      const a = randInt(m + 2, m * 5 + m - 1);
      const ans = a % m;
      return {
        id: nextId('s3_modular'),
        skillId: 's3_modular',
        tier,
        promptHtml: `Find the remainder: <span class="math-expr">${a} mod ${m}</span>`,
        promptText: `${a} mod ${m}`,
        answerType: 'number',
        answer: ans,
        displayAnswer: String(ans),
        placeholder: `0 to ${m - 1}`,
        concept: 'a mod m is the remainder when a is divided by m.',
        hints: [
          `Find the largest multiple of ${m} less than or equal to ${a}.`,
          `That multiple is ${Math.floor(a / m) * m}.`,
          `Subtract: ${a} − ${Math.floor(a / m) * m}.`,
        ],
        steps: [
          { title: 'Divide', math: `${a} = ${Math.floor(a / m)} × ${m} + ${ans}`, explain: `Quotient is ${Math.floor(a / m)} with remainder ${ans}.` },
        ],
      };
    }

    // Tier 3-4: Modular addition/multiplication
    const a = randInt(10, 35);
    const b = randInt(10, 35);
    const ans = (a * b) % m;
    return {
      id: nextId('s3_modular'),
      skillId: 's3_modular',
      tier,
      promptHtml: `Compute: <span class="math-expr">(${a} × ${b}) mod ${m}</span>`,
      promptText: `(${a} × ${b}) mod ${m}`,
      answerType: 'number',
      answer: ans,
      displayAnswer: String(ans),
      placeholder: `0 to ${m - 1}`,
      concept: 'Modular shortcut: reduce each factor mod m BEFORE multiplying!',
      hints: [
        `First reduce ${a} mod ${m} = ${a % m}, and ${b} mod ${m} = ${b % m}.`,
        `Multiply the small remainders: ${a % m} × ${b % m} = ${(a % m) * (b % m)}.`,
        `Take ${(a % m) * (b % m)} mod ${m}.`,
      ],
      steps: [
        { title: 'Reduce factors first', math: `${a} ≡ ${a % m},  ${b} ≡ ${b % m} (mod ${m})`, explain: 'Replace big numbers with their remainders.' },
        { title: 'Multiply & reduce', math: `${a % m} × ${b % m} = ${(a % m) * (b % m)} ≡ ${ans} (mod ${m})`, explain: 'Much faster than multiplying ' + a + ' × ' + b + '!' },
      ],
    };
  }

  // =========================================================================
  // STAGE 4: ALGEBRA FOUNDATIONS
  // =========================================================================

  function genSimplify(tier) {
    if (tier <= 2) {
      const a = randNonZero(-6, 8);
      const b = randNonZero(-9, 9);
      const x = randInt(-5, 7);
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
        concept: 'Substitute the given number in place of x, then follow PEMDAS.',
        hints: [
          `Replace x with (${x}): ${a}(${x})${fmtConst(b)}.`,
          `Multiply first: ${a} × ${x} = ${a * x}.`,
          `Now compute ${a * x}${fmtConst(b)}.`,
        ],
        steps: [
          { title: 'Substitute', math: `${a}(${x})${fmtConst(b)}`, explain: `Plug in x = ${x}.` },
          { title: 'Multiply & combine', math: `${a * x}${fmtConst(b)} = ${ans}`, explain: 'Compute the final value.' },
        ],
      };
    }

    // Tier 3-4: Distribute & combine like terms -> expr answer
    const a = randInt(2, 5);
    const b = randNonZero(-6, 6);
    const c = randNonZero(-5, 5);
    const coeffX = a + c;
    const constTerm = a * b;
    const expr = `${fmtCoeff(coeffX, 'x', true)}${fmtConst(constTerm)}`.trim() || '0';
    return {
      id: nextId('s4_simplify'),
      skillId: 's4_simplify',
      tier,
      promptHtml: `Simplify: <span class="math-expr">${a}(x${fmtConst(b)}) ${fmtCoeff(c, 'x')}</span>`,
      promptText: `${a}(x${fmtConst(b)}) ${fmtCoeff(c, 'x')}`,
      answerType: 'expr',
      answer: expr,
      acceptableAnswers: [expr, `${fmtConst(constTerm, true)}${fmtCoeff(coeffX, 'x')}`],
      displayAnswer: expr,
      placeholder: 'e.g. 5x + 6',
      concept: 'Distribute the outside multiplier to every term inside parentheses, then combine like terms.',
      hints: [
        `Distribute ${a}: ${a}·x + ${a}·(${b}) = ${a}x${fmtConst(a * b)}.`,
        `Now combine the x-terms: ${a}x ${fmtCoeff(c, 'x')}.`,
        `Put it together as ax + b.`,
      ],
      steps: [
        { title: 'Distribute', math: `${a}x${fmtConst(a * b)} ${fmtCoeff(c, 'x')}`, explain: `Multiply ${a} by both x and ${b}.` },
        { title: 'Combine like terms', math: `${expr}`, explain: `Combine ${a}x and ${c}x.` },
      ],
    };
  }

  function genLinear1(tier) {
    const x = tier === 1 ? randInt(1, 12) : randNonZero(-10, 12);
    const a = tier === 1 ? 1 : randInt(2, 7);
    const b = randNonZero(-12, 12);
    const c = a * x + b;
    const lhs = a === 1 ? `x${fmtConst(b)}` : `${a}x${fmtConst(b)}`;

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
      concept: 'Keep the equation balanced: undo addition/subtraction first, then undo multiplication.',
      hints: [
        `Undo ${b >= 0 ? `+ ${b}` : `− ${Math.abs(b)}`} on both sides.`,
        `${a === 1 ? 'x' : a + 'x'} = ${c - b}.`,
        a === 1 ? `You already have x = ${x}!` : `Divide both sides by ${a}.`,
      ],
      steps: [
        { title: 'Isolate x-term', math: `${a === 1 ? 'x' : a + 'x'} = ${c} − (${b}) = ${c - b}`, explain: `${b >= 0 ? 'Subtract ' + b : 'Add ' + Math.abs(b)} on both sides.` },
        ...(a === 1 ? [] : [{ title: 'Divide', math: `x = ${c - b} / ${a} = ${x}`, explain: `Divide both sides by ${a}.` }]),
      ],
      visual: { type: 'balance', left: lhs, right: String(c) },
      misconceptions: [
        (parsed) => parsed && parsed.equals(-x)
          ? `Sign flip! Check the sign of ${c - b} when dividing by ${a}.`
          : null,
      ],
    };
  }

  function genLinear2(tier) {
    const x = randNonZero(-8, 9);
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
      concept: 'Move all x-terms to one side and all constants to the other side.',
      hints: [
        `Subtract ${c}x from both sides to get (${a - c})x${fmtConst(b)} = ${d}.`,
        `Move ${b} to the right side: ${a - c}x = ${d - b}.`,
        `Divide by ${a - c}.`,
      ],
      steps: [
        { title: 'Gather x-terms', math: `${a - c}x${fmtConst(b)} = ${d}`, explain: `Subtract ${c}x from both sides.` },
        { title: 'Gather constants', math: `${a - c}x = ${d - b}`, explain: `Subtract ${b} from both sides.` },
        { title: 'Solve', math: `x = ${x}`, explain: `Divide both sides by ${a - c}.` },
      ],
      visual: { type: 'balance', left: lhs, right: rhs },
    };
  }

  function genIneq(tier) {
    const negCoeff = tier >= 3;
    const a = negCoeff ? -randInt(2, 6) : randInt(2, 6);
    const xVal = randInt(-6, 6);
    const b = randNonZero(-10, 10);
    const c = a * xVal + b;
    const op = pick(['>', '<', '>=', '<=']);
    const flipMap = { '>': '<', '<': '>', '>=': '<=', '<=': '>=' };
    const finalOp = a < 0 ? flipMap[op] : op;
    const lhs = `${a}x${fmtConst(b)}`;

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
      concept: 'Golden rule of inequalities: multiplying or dividing by a NEGATIVE number flips the inequality sign!',
      hints: [
        `First isolate the x-term: ${a}x ${op} ${c - b}.`,
        `Now divide both sides by ${a}.`,
        a < 0 ? `Since ${a} is negative, FLIP the sign from ${op} to ${finalOp}!` : `Keep the sign ${op} since ${a} is positive.`,
      ],
      steps: [
        { title: 'Isolate x-term', math: `${a}x ${op} ${c - b}`, explain: `Move ${b} to the other side.` },
        { title: `Divide by ${a}`, math: `x ${finalOp} ${xVal}`, explain: a < 0 ? 'Dividing by a negative flips the inequality direction!' : 'Divide both sides cleanly.' },
      ],
    };
  }

  // =========================================================================
  // STAGE 5: COORDINATE GEOMETRY & FUNCTIONS
  // =========================================================================

  function genSlope(tier) {
    const x1 = randInt(-4, 2);
    const y1 = randInt(-4, 3);
    const dx = randInt(1, 4);
    const m = tier === 1 ? randInt(1, 4) : randNonZero(-4, 4);
    const x2 = x1 + dx;
    const y2 = y1 + m * dx;

    return {
      id: nextId('s5_slope'),
      skillId: 's5_slope',
      tier,
      promptHtml: `Find the slope <span class="math-expr">m</span> of the line through <span class="math-expr">(${x1}, ${y1})</span> and <span class="math-expr">(${x2}, ${y2})</span>.`,
      promptText: `Slope through (${x1}, ${y1}) and (${x2}, ${y2})`,
      answerType: 'frac',
      answer: m,
      displayAnswer: String(m),
      placeholder: 'Slope m',
      concept: 'Slope m = Rise / Run = (y₂ − y₁) / (x₂ − x₁).',
      hints: [
        `Rise = y₂ − y₁ = ${y2} − (${y1}) = ${y2 - y1}.`,
        `Run = x₂ − x₁ = ${x2} − (${x1}) = ${x2 - x1}.`,
        `Divide Rise ÷ Run.`,
      ],
      steps: [
        { title: 'Compute Rise & Run', math: `Δy = ${y2 - y1},  Δx = ${x2 - x1}`, explain: 'Subtract corresponding coordinates in the same order.' },
        { title: 'Divide', math: `m = ${y2 - y1} / ${x2 - x1} = ${m}`, explain: 'Simplify to get the slope.' },
      ],
      visual: {
        type: 'grid',
        range: 6,
        points: [{ x: x1, y: y1 }, { x: x2, y: y2 }],
        line: { m, b: y1 - m * x1 },
      },
      misconceptions: [
        (parsed) => parsed && parsed.equals(new Frac(dx, y2 - y1))
          ? `You computed Run / Rise (Δx / Δy) instead of Rise / Run (Δy / Δx)!`
          : null,
      ],
    };
  }

  function genSystems(tier) {
    const x = randInt(-5, 6);
    const y = randInt(-5, 6);
    const a1 = randInt(1, 4);
    const b1 = randNonZero(-3, 3);
    const a2 = randInt(1, 4);
    let b2 = -b1; // Clean elimination at lower tiers
    if (tier >= 3) {
      b2 = randNonZero(-4, 4);
      while (a1 * b2 === a2 * b1) b2 = randNonZero(-4, 4);
    }
    const c1 = a1 * x + b1 * y;
    const c2 = a2 * x + b2 * y;

    const eq1 = `${fmtCoeff(a1, 'x', true)}${fmtCoeff(b1, 'y')} = ${c1}`;
    const eq2 = `${fmtCoeff(a2, 'x', true)}${fmtCoeff(b2, 'y')} = ${c2}`;

    return {
      id: nextId('s5_systems'),
      skillId: 's5_systems',
      tier,
      promptHtml: `Solve the system:<br><span class="math-expr">${eq1}</span><br><span class="math-expr">${eq2}</span>`,
      promptText: `${eq1}; ${eq2}`,
      answerType: 'pair',
      answer: [x, y],
      displayAnswer: `(${x}, ${y})`,
      placeholder: '(x, y) e.g. (2, -1)',
      concept: 'Use elimination (add/subtract scaled equations) to cancel one variable.',
      hints: [
        b1 + b2 === 0
          ? `Add the two equations directly — the y terms (${b1}y and ${b2}y) cancel!`
          : `Multiply the equations so the y-coefficients match or are opposites.`,
        `First solve for x: x = ${x}.`,
        `Plug x = ${x} back into the first equation to find y.`,
      ],
      steps: [
        { title: 'Eliminate y', math: `x = ${x}`, explain: 'Combine the equations to eliminate one variable.' },
        { title: 'Back-substitute', math: `y = ${y}`, explain: `Substitute x = ${x} into ${eq1}.` },
      ],
    };
  }

  function genQuadratics(tier) {
    const r1 = randNonZero(-6, 6);
    let r2 = randNonZero(-6, 6);
    while (r2 === r1) r2 = randNonZero(-6, 6);
    // (x - r1)(x - r2) = x^2 - (r1 + r2)x + r1*r2
    const b = -(r1 + r2);
    const c = r1 * r2;
    const eq = `x²${fmtCoeff(b, 'x')}${fmtConst(c)} = 0`;

    return {
      id: nextId('s5_quadratics'),
      skillId: 's5_quadratics',
      tier,
      promptHtml: `Find both roots: <span class="math-expr">${eq}</span>`,
      promptText: eq,
      answerType: 'list',
      answer: [r1, r2],
      displayAnswer: `${r1}, ${r2}`,
      placeholder: 'e.g. 2, -5',
      concept: 'Factor x² + bx + c = (x + p)(x + q) where p + q = b and p × q = c.',
      hints: [
        `Find two numbers p and q that multiply to ${c} and add to ${b}.`,
        `Those numbers are ${-r1} and ${-r2}: (x${fmtConst(-r1)})(x${fmtConst(-r2)}) = 0.`,
        `Set each factor to 0 to get the roots (remember to flip the signs!).`,
      ],
      steps: [
        { title: 'Factor', math: `(x${fmtConst(-r1)})(x${fmtConst(-r2)}) = 0`, explain: `${-r1} + (${-r2}) = ${b} and (${-r1})×(${-r2}) = ${c}.` },
        { title: 'Zero-product property', math: `x = ${r1}  or  x = ${r2}`, explain: 'Each factor equals 0.' },
      ],
    };
  }

  function genGeometry(tier) {
    const triples = [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15]];
    const [a, b, c] = pick(triples);
    const findHyp = tier <= 2 || Math.random() < 0.6;
    const ans = findHyp ? c : b;

    return {
      id: nextId('s5_geometry'),
      skillId: 's5_geometry',
      tier,
      promptHtml: findHyp
        ? `A right triangle has legs <span class="math-expr">a = ${a}</span> and <span class="math-expr">b = ${b}</span>. Find the hypotenuse <span class="math-expr">c</span>.`
        : `A right triangle has leg <span class="math-expr">a = ${a}</span> and hypotenuse <span class="math-expr">c = ${c}</span>. Find leg <span class="math-expr">b</span>.`,
      promptText: findHyp ? `Right triangle legs ${a}, ${b}, find c` : `Right triangle leg ${a}, hyp ${c}, find b`,
      answerType: 'number',
      answer: ans,
      displayAnswer: String(ans),
      placeholder: 'Side length',
      concept: 'Pythagorean Theorem: a² + b² = c² (where c is the hypotenuse opposite the right angle).',
      hints: [
        `Write a² + b² = c².`,
        findHyp ? `Compute ${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}.` : `Compute c² − a² = ${c * c} − ${a * a} = ${b * b}.`,
        `Take the square root: √${ans * ans} = ${ans}.`,
      ],
      steps: [
        { title: 'Apply Pythagoras', math: findHyp ? `c² = ${a}² + ${b}² = ${c * c}` : `b² = ${c}² − ${a}² = ${b * b}`, explain: 'Substitute known sides.' },
        { title: 'Square root', math: `√${ans * ans} = ${ans}`, explain: `Length is positive: ${ans}.` },
      ],
      visual: {
        type: 'triangle',
        aLabel: `a = ${a}`,
        bLabel: findHyp ? `b = ${b}` : `b = ?`,
        cLabel: findHyp ? `c = ?` : `c = ${c}`,
      },
    };
  }

  // =========================================================================
  // STAGE 6: BRAIN TEASERS, COMBINATORICS & FUN MATH
  // =========================================================================

  function genCounting(tier) {
    const isComb = tier >= 2 && Math.random() < 0.6;
    const n = randInt(4, tier <= 2 ? 6 : 9);
    const r = randInt(2, Math.min(4, n - 1));
    const ans = isComb ? nCr(n, r) : nPr(n, r);

    return {
      id: nextId('s6_counting'),
      skillId: 's6_counting',
      tier,
      promptHtml: isComb
        ? `How many ways can you choose <span class="math-expr">${r}</span> items from <span class="math-expr">${n}</span> (order doesn't matter)?`
        : `How many ways can you arrange <span class="math-expr">${r}</span> items in order from <span class="math-expr">${n}</span>?`,
      promptText: isComb ? `C(${n}, ${r})` : `P(${n}, ${r})`,
      answerType: 'number',
      answer: ans,
      displayAnswer: String(ans),
      placeholder: 'Total ways',
      concept: isComb
        ? 'Combinations C(n, r) = n! / (r!(n − r)!) when order does not matter.'
        : 'Permutations P(n, r) = n × (n − 1) × ... when order matters.',
      hints: [
        `Start with ${n} choices for the first slot, ${n - 1} for the second, etc.`,
        isComb ? `Multiply those ${r} numbers (${nPr(n, r)}), then divide by ${r}! (${nPr(r, r)}) to remove duplicate orders.` : `Multiply ${r} descending factors starting from ${n}.`,
      ],
      steps: [
        { title: 'Ordered arrangements', math: `P(${n}, ${r}) = ${nPr(n, r)}`, explain: 'Multiply choices for each position.' },
        ...(isComb ? [{ title: 'Divide by r!', math: `${nPr(n, r)} ÷ ${nPr(r, r)} = ${ans}`, explain: `Divide by ${r}! since order does not matter.` }] : []),
      ],
    };
  }

  function genProbability(tier) {
    if (tier <= 2) {
      const red = randInt(2, 5);
      const blue = randInt(2, 6);
      const total = red + blue;
      const ans = new Frac(red, total);
      return {
        id: nextId('s6_probability'),
        skillId: 's6_probability',
        tier,
        promptHtml: `A bag has <span class="math-expr">${red}</span> red and <span class="math-expr">${blue}</span> blue marbles. What is the probability of drawing a red marble?`,
        promptText: `P(red) from ${red} red, ${blue} blue`,
        answerType: 'frac',
        answer: ans,
        displayAnswer: ans.toString(),
        placeholder: 'Simplified fraction e.g. 2/5',
        concept: 'Probability = (Favorable outcomes) / (Total outcomes).',
        hints: [
          `Total marbles = ${red} + ${blue} = ${total}.`,
          `Favorable = ${red}. Write ${red}/${total} and simplify.`,
        ],
        steps: [
          { title: 'Count total', math: `${red} + ${blue} = ${total}`, explain: 'Sum all possible outcomes.' },
          { title: 'Ratio & reduce', math: `${red}/${total} = ${ans.toString()}`, explain: 'Divide favorable by total.' },
        ],
      };
    }

    // Tier 3-4: Two independent events
    const d1 = pick([2, 3, 6]);
    const p1 = new Frac(1, d1);
    const p2 = new Frac(1, 2);
    const ans = p1.mul(p2);
    return {
      id: nextId('s6_probability'),
      skillId: 's6_probability',
      tier,
      promptHtml: `You flip a fair coin AND roll a 6-sided die. What is the probability of getting <b>Heads</b> and a number <span class="math-expr">≤ ${6 / d1}</span>?`,
      promptText: `P(Heads and <= ${6 / d1})`,
      answerType: 'frac',
      answer: ans,
      displayAnswer: ans.toString(),
      placeholder: 'Fraction e.g. 1/4',
      concept: 'For independent events A and B: P(A and B) = P(A) × P(B).',
      hints: [
        `P(Heads) = 1/2.`,
        `P(die ≤ ${6 / d1}) = ${6 / d1}/6 = ${p1.toString()}.`,
        `Multiply the two probabilities.`,
      ],
      steps: [
        { title: 'Individual probabilities', math: `P(H) = 1/2,  P(die ≤ ${6 / d1}) = ${p1.toString()}`, explain: 'Each event is independent.' },
        { title: 'Multiply', math: `(1/2) × (${p1.toString()}) = ${ans.toString()}`, explain: 'Multiply for "AND".' },
      ],
    };
  }

  function genRiddles(tier) {
    const x = randInt(4, 20);
    const mult = randInt(2, 5);
    const add = randInt(3, 15);
    const total = mult * x + add;

    return {
      id: nextId('s6_riddles'),
      skillId: 's6_riddles',
      tier,
      promptHtml: `I think of a number, multiply it by <span class="math-expr">${mult}</span>, and add <span class="math-expr">${add}</span>. I get <span class="math-expr">${total}</span>. What was my number?`,
      promptText: `${mult}x + ${add} = ${total}`,
      answerType: 'number',
      answer: x,
      displayAnswer: String(x),
      placeholder: 'Secret number',
      concept: 'Work backwards using inverse operations: undo the last step first!',
      hints: [
        `Translate to algebra: ${mult}n + ${add} = ${total}.`,
        `Undo "+ ${add}" first: ${total} − ${add} = ${total - add}.`,
        `Undo "× ${mult}": ${total - add} ÷ ${mult}.`,
      ],
      steps: [
        { title: 'Undo addition', math: `${total} − ${add} = ${total - add}`, explain: 'Reverse the last operation first.' },
        { title: 'Undo multiplication', math: `${total - add} ÷ ${mult} = ${x}`, explain: `The secret number is ${x}.` },
      ],
    };
  }

  function genLogs(tier) {
    const b = pick([2, 3, 5, 10]);
    const exp = randInt(1, tier <= 2 ? 4 : 5);
    const val = Math.pow(b, exp);
    return {
      id: nextId('s6_logs'),
      skillId: 's6_logs',
      tier,
      promptHtml: `Evaluate: <span class="math-expr">log<sub>${b}</sub>(${val})</span>`,
      promptText: `log_${b}(${val})`,
      answerType: 'number',
      answer: exp,
      displayAnswer: String(exp),
      placeholder: 'Exponent',
      concept: 'log_b(x) asks: "b to what power equals x?"',
      hints: [
        `Rewrite as an exponential equation: ${b}^? = ${val}.`,
        `Multiply ${b} by itself until you hit ${val}.`,
      ],
      steps: [
        { title: 'Rewrite as power', math: `${b}^? = ${val}`, explain: 'A logarithm is the inverse of exponentiation.' },
        { title: 'Count factors', math: `${b}^${exp} = ${val}  ⇒  log_${b}(${val}) = ${exp}`, explain: `Answer is ${exp}.` },
      ],
    };
  }

  // =========================================================================
  // STAGE CATALOG
  // =========================================================================

  const STAGES = [
    {
      id: 'stage1',
      number: 1,
      title: 'Mental Warm-Up',
      subtitle: 'Shake off the rust with fast number sense & PEMDAS',
      color: '#3b82f6',
      skills: [
        { id: 's1_place_neg', code: '1.1', name: 'Number Sense & Negatives', desc: 'Number line jumps, double negatives, rounding, absolute value', gen: genPlaceNeg },
        { id: 's1_add_sub', code: '1.2', name: 'Fast Addition & Subtraction', desc: 'Mental complements to 100/1000 & 3-digit bridging', gen: genAddSub },
        { id: 's1_mul_div', code: '1.3', name: 'Multiplication & Division Fluency', desc: 'Times tables, distributive splits, missing factors', gen: genMulDiv },
        { id: 's1_pemdas', code: '1.4', name: 'Order of Operations (PEMDAS)', desc: 'Parentheses, exponents, multiplication before addition', gen: genPemdas },
      ],
    },
    {
      id: 'stage2',
      number: 2,
      title: 'Fractions, Decimals & Percents',
      subtitle: 'Exact rational thinking without a calculator',
      color: '#10b981',
      skills: [
        { id: 's2_fractions', code: '2.1', name: 'Fraction Arithmetic', desc: 'Common denominators, multiplying & dividing fractions', gen: genFractions },
        { id: 's2_decimals', code: '2.2', name: 'Decimals & Place Shifting', desc: 'Decimal operations & clearing decimal divisors', gen: genDecimals },
        { id: 's2_percents', code: '2.3', name: 'Percent Mastery', desc: 'Discounts, percent of a number, percent increase/decrease', gen: genPercents },
        { id: 's2_ratios', code: '2.4', name: 'Ratios & Proportions', desc: 'Scaling equivalent ratios & solving proportions', gen: genRatios },
      ],
    },
    {
      id: 'stage3',
      number: 3,
      title: 'Number Theory & Patterns',
      subtitle: 'Primes, powers, sequences & clock arithmetic',
      color: '#8b5cf6',
      skills: [
        { id: 's3_gcd_lcm', code: '3.1', name: 'Factors, GCD & LCM', desc: 'Prime factorization, greatest common divisor & LCM', gen: genGcdLcm },
        { id: 's3_exponents', code: '3.2', name: 'Exponents & Roots', desc: 'Powers, square roots, exponent laws & negative powers', gen: genExponents },
        { id: 's3_sequences', code: '3.3', name: 'Sequences & Number Puzzles', desc: 'Arithmetic, geometric & difference-table patterns', gen: genSequences },
        { id: 's3_modular', code: '3.4', name: 'Modular Arithmetic', desc: 'Remainders and fast modular multiplication', gen: genModular },
      ],
    },
    {
      id: 'stage4',
      number: 4,
      title: 'Algebra Foundations',
      subtitle: 'Symbols, balance scales, equations & inequalities',
      color: '#f59e0b',
      skills: [
        { id: 's4_simplify', code: '4.1', name: 'Expressions & Simplifying', desc: 'Substitution, distribution & combining like terms', gen: genSimplify },
        { id: 's4_linear1', code: '4.2', name: 'One- & Two-Step Equations', desc: 'Balance-scale intuition for solving ax + b = c', gen: genLinear1 },
        { id: 's4_linear2', code: '4.3', name: 'Multi-Step Equations', desc: 'Variables on both sides: ax + b = cx + d', gen: genLinear2 },
        { id: 's4_ineq', code: '4.4', name: 'Linear Inequalities', desc: 'Solving inequalities & negative-division sign flips', gen: genIneq },
      ],
    },
    {
      id: 'stage5',
      number: 5,
      title: 'Coordinate Geometry & Quadratics',
      subtitle: 'Lines, systems, parabolas & right triangles',
      color: '#ec4899',
      skills: [
        { id: 's5_slope', code: '5.1', name: 'Slope & Coordinate Plane', desc: 'Rise over run between two points', gen: genSlope },
        { id: 's5_systems', code: '5.2', name: 'Systems of Linear Equations', desc: '2×2 elimination & substitution', gen: genSystems },
        { id: 's5_quadratics', code: '5.3', name: 'Quadratics & Factoring', desc: 'Factoring x² + bx + c = 0 to find roots', gen: genQuadratics },
        { id: 's5_geometry', code: '5.4', name: 'Pythagoras & Right Triangles', desc: 'Finding legs and hypotenuses cleanly', gen: genGeometry },
      ],
    },
    {
      id: 'stage6',
      number: 6,
      title: 'Brain Teasers & Fun Math',
      subtitle: 'Counting, probability, riddles & logarithms',
      color: '#06b6d4',
      skills: [
        { id: 's6_counting', code: '6.1', name: 'Permutations & Combinations', desc: 'Counting arrangements and selections', gen: genCounting },
        { id: 's6_probability', code: '6.2', name: 'Probability Puzzles', desc: 'Single & independent event probabilities', gen: genProbability },
        { id: 's6_riddles', code: '6.3', name: 'Inverse Number Riddles', desc: 'Reverse-engineering "I think of a number" puzzles', gen: genRiddles },
        { id: 's6_logs', code: '6.4', name: 'Logarithms & Powers', desc: 'Evaluating log_b(x) as inverse exponents', gen: genLogs },
      ],
    },
  ];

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
