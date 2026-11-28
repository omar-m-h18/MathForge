/**
 * Stage 2: Fractions, Decimals & Percents (4 skills × 4 distinct tiers)
 */
(function (root) {
  'use strict';

  const Core =
    typeof module !== 'undefined' && module.exports
      ? require('../math-core.js')
      : root.MathForge.Core;

  const { Frac, lcm, randInt, pick } = Core;

  let uid = 0;
  const nextId = (s) => `${s}_${++uid}_${Date.now().toString(36)}`;
  const fracHtml = (n, d) => `<span class="frac"><span class="num">${n}</span><span class="den">${d}</span></span>`;

  function genFractions(tier) {
    if (tier === 1) {
      const d = pick([4, 5, 6, 8, 10]);
      const n1 = randInt(1, d - 1);
      const n2 = randInt(1, d - 1);
      const ans = new Frac(n1, d).add(new Frac(n2, d));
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
        hints: [`Keep denominator ${d}.`, `Add numerators: ${n1} + ${n2} = ${n1 + n2}.`, `Simplify ${n1 + n2}/${d}.`],
        steps: [
          { title: 'Add numerators', math: `(${n1} + ${n2}) / ${d} = ${n1 + n2}/${d}`, explain: 'Keep the shared denominator.' },
          { title: 'Simplify', math: `${ans.toString()}`, explain: 'Reduce to lowest terms.' },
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
            ? `Don't add the denominators! Keep ${d} on the bottom.`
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
      const ans = new Frac(n1, d1).add(new Frac(n2, d2));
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
          `LCD of ${d1} and ${d2} is ${common}.`,
          `Rewrite as ${n1 * m1}/${common} + ${n2 * m2}/${common}.`,
        ],
        steps: [
          { title: 'Find LCD', math: `LCM(${d1}, ${d2}) = ${common}`, explain: 'Scale both fractions to denominator ' + common + '.' },
          { title: 'Add & simplify', math: `${n1 * m1 + n2 * m2}/${common} = ${ans.toString()}`, explain: 'Combine numerators and reduce.' },
        ],
        misconceptions: [
          (parsed) => parsed && parsed.equals(new Frac(n1 + n2, d1 + d2))
            ? `You added numerators and denominators directly. Always find a common denominator first!`
            : null,
        ],
      };
    }

    const d1 = randInt(2, 7);
    const n1 = randInt(1, d1 + 2);
    const d2 = randInt(2, 7);
    const n2 = randInt(1, d2 + 2);
    const f1 = new Frac(n1, d1);
    const f2 = new Frac(n2, d2);
    const isDiv = tier === 4;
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
        ? 'Dividing by a fraction = multiplying by its reciprocal (Keep-Change-Flip).'
        : 'Multiply numerators together and denominators together, then simplify.',
      hints: isDiv
        ? [`Flip the second fraction to ${f2.d}/${f2.n}.`, `Multiply (${f1.n}/${f1.d}) × (${f2.d}/${f2.n}).`]
        : [`Multiply tops: ${f1.n} × ${f2.n}.`, `Multiply bottoms: ${f1.d} × ${f2.d}.`],
      steps: isDiv
        ? [
            { title: 'Multiply by reciprocal', math: `${f1.toString()} × ${f2.d}/${f2.n}`, explain: 'Keep-Change-Flip.' },
            { title: 'Reduce', math: `${ans.toString()}`, explain: 'Simplify to lowest terms.' },
          ]
        : [
            { title: 'Multiply across', math: `${f1.n * f2.n}/${f1.d * f2.d} = ${ans.toString()}`, explain: 'Multiply and reduce.' },
          ],
    };
  }

  function genDecimals(tier) {
    if (tier === 1) {
      const a = randInt(12, 95) / 10;
      const b = randInt(11, 89) / 10;
      const ans = new Frac(Math.round(a * 10), 10).add(new Frac(Math.round(b * 10), 10));
      return {
        id: nextId('s2_decimals'),
        skillId: 's2_decimals',
        tier,
        promptHtml: `Compute: <span class="math-expr">${a.toFixed(1)} + ${b.toFixed(1)}</span>`,
        promptText: `${a.toFixed(1)} + ${b.toFixed(1)}`,
        answerType: 'number',
        answer: ans,
        displayAnswer: String(ans.toNumber()),
        placeholder: 'Decimal answer',
        concept: 'Align decimal points vertically when adding decimals.',
        hints: [`Add tenths: ${Math.round(a * 10) % 10} + ${Math.round(b * 10) % 10}.`, `Add whole parts and carry if tenths ≥ 10.`],
        steps: [{ title: 'Align & add', math: `${a.toFixed(1)} + ${b.toFixed(1)} = ${ans.toNumber()}`, explain: 'Keep decimal points aligned.' }],
      };
    }

    if (tier === 2) {
      const a = randInt(12, 65) / 10;
      const b = randInt(11, 45) / 10;
      const ans = new Frac(Math.round(a * 10), 10).mul(new Frac(Math.round(b * 10), 10));
      return {
        id: nextId('s2_decimals'),
        skillId: 's2_decimals',
        tier,
        promptHtml: `Compute: <span class="math-expr">${a.toFixed(1)} × ${b.toFixed(1)}</span>`,
        promptText: `${a.toFixed(1)} × ${b.toFixed(1)}`,
        answerType: 'number',
        answer: ans,
        displayAnswer: String(ans.toNumber()),
        placeholder: 'Decimal answer',
        concept: 'Multiply as whole numbers, then count total decimal places.',
        hints: [`Multiply ${Math.round(a * 10)} × ${Math.round(b * 10)}.`, `Place 2 decimal digits from the right.`],
        steps: [
          { title: 'Integer product', math: `${Math.round(a * 10)} × ${Math.round(b * 10)} = ${Math.round(a * 10) * Math.round(b * 10)}`, explain: 'Ignore decimals temporarily.' },
          { title: 'Place decimal', math: `${ans.toNumber()}`, explain: 'Divide by 100 (2 decimal places total).' },
        ],
      };
    }

    if (tier === 3) {
      const q = randInt(4, 25);
      const d = pick([0.2, 0.4, 0.5, 0.25]);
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
        concept: 'Scale both dividend and divisor by 10 or 100 to clear the decimal divisor.',
        hints: [`Multiply both numbers by 100 (or 10).`, `Dividing by 0.5 is multiplying by 2; by 0.25 is multiplying by 4.`],
        steps: [{ title: 'Clear decimal & divide', math: `${dividend.toNumber()} ÷ ${d} = ${q}`, explain: 'Scaling preserves the quotient.' }],
      };
    }

    // Tier 4: Convert repeating-friendly or terminating fraction to decimal
    const den = pick([8, 16, 20, 25, 40]);
    const num = randInt(1, den - 1);
    const f = new Frac(num, den);
    return {
      id: nextId('s2_decimals'),
      skillId: 's2_decimals',
      tier,
      promptHtml: `Convert to a decimal: <span class="math-expr">${fracHtml(f.n, f.d)}</span>`,
      promptText: `${f.n}/${f.d} as decimal`,
      answerType: 'number',
      answer: f,
      displayAnswer: String(f.toNumber()),
      placeholder: 'Decimal e.g. 0.375',
      concept: 'Divide numerator by denominator, or scale denominator to 100 or 1000.',
      hints: [`Compute ${f.n} ÷ ${f.d}.`, `Check: 1/${f.d} = ${1 / f.d}.`],
      steps: [{ title: 'Divide', math: `${f.n} ÷ ${f.d} = ${f.toNumber()}`, explain: 'Exact decimal representation.' }],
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
        concept: 'Percent means "per 100": (p / 100) × base.',
        hints: [`10% of ${base} is ${base / 10}.`, `Multiply (${pct}/100) × ${base}.`],
        steps: [{ title: 'Multiply', math: `${pct / 100} × ${base} = ${ans.toNumber()}`, explain: 'Convert percent to decimal and multiply.' }],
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
        concept: 'Sale Price = Original × (1 − discount rate).',
        hints: [`Find ${pct}% of ${price} = ${discount}.`, `Subtract ${discount} from ${price}.`],
        steps: [
          { title: 'Discount', math: `${pct}% × ${price} = ${discount}`, explain: 'Amount taken off.' },
          { title: 'Sale price', math: `${price} − ${discount} = ${ans}`, explain: 'Subtract from original.' },
        ],
        misconceptions: [
          (parsed) => parsed && parsed.equals(discount) ? `You found the discount ($${discount}), not the final sale price!` : null,
        ],
      };
    }

    if (tier === 3) {
      const orig = pick([40, 50, 80, 100, 120]);
      const pct = pick([15, 20, 25, 30, 50]);
      const isInc = Math.random() < 0.5;
      const nextVal = isInc ? orig * (1 + pct / 100) : orig * (1 - pct / 100);
      return {
        id: nextId('s2_percents'),
        skillId: 's2_percents',
        tier,
        promptHtml: `A value changes from <span class="math-expr">${orig}</span> to <span class="math-expr">${nextVal}</span>. Find the percentage ${isInc ? 'increase' : 'decrease'}.`,
        promptText: `Percent change ${orig} to ${nextVal}`,
        answerType: 'number',
        answer: pct,
        displayAnswer: `${pct}%`,
        placeholder: 'Enter % (e.g. 25)',
        concept: 'Percent Change = (|New − Old| / Old) × 100%.',
        hints: [`Difference = ${Math.abs(nextVal - orig)}.`, `Divide by ORIGINAL (${orig}) and multiply by 100.`],
        steps: [
          { title: 'Divide by original', math: `${Math.abs(nextVal - orig)} / ${orig} = ${pct / 100}`, explain: 'Always divide by the starting value.' },
          { title: 'Convert to %', math: `${pct}%`, explain: 'Multiply by 100.' },
        ],
      };
    }

    // Tier 4: Reverse percent (find original price before discount/markup)
    const orig = pick([50, 60, 80, 100, 120, 150]);
    const pct = pick([20, 25, 50]);
    const sale = orig * (1 - pct / 100);
    return {
      id: nextId('s2_percents'),
      skillId: 's2_percents',
      tier,
      promptHtml: `After a <span class="math-expr">${pct}% discount</span>, a jacket costs <span class="math-expr">$${sale}</span>. What was the original price?`,
      promptText: `$${sale} after ${pct}% off, find original`,
      answerType: 'number',
      answer: orig,
      displayAnswer: `$${orig}`,
      placeholder: 'Original price',
      concept: 'Reverse percent: divide by (1 − discount rate), do NOT add the % back onto the sale price!',
      hints: [
        `$${sale} represents ${100 - pct}% of the original price.`,
        `Divide ${sale} by ${(100 - pct) / 100}.`,
      ],
      steps: [
        { title: 'Remaining percent', math: `${100 - pct}% of Original = ${sale}`, explain: 'Paying 100% − ' + pct + '%.' },
        { title: 'Divide', math: `Original = ${sale} ÷ ${(100 - pct) / 100} = ${orig}`, explain: `Original price was $${orig}.` },
      ],
      misconceptions: [
        (parsed) => parsed && parsed.equals(new Frac(sale * (100 + pct), 100))
          ? `Careful! Adding ${pct}% of $${sale} doesn't undo a ${pct}% discount of the larger original price. Divide by ${(100 - pct) / 100} instead!`
          : null,
      ],
    };
  }

  function genRatios(tier) {
    if (tier <= 2) {
      const a = randInt(2, 7);
      const b = randInt(2, 9);
      const k = randInt(2, tier === 1 ? 4 : 7);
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
        hints: [`What times ${a} equals ${c}?`, `Multiply ${b} by ${k}.`],
        steps: [
          { title: 'Scale factor', math: `${c} ÷ ${a} = ${k}`, explain: `Ratio scales by ${k}.` },
          { title: 'Solve x', math: `x = ${b} × ${k} = ${ans}`, explain: 'Scale denominator by the same factor.' },
        ],
      };
    }

    if (tier === 3) {
      // Unit rate
      const rate = randInt(4, 15);
      const units = randInt(3, 9);
      const target = randInt(5, 12);
      const totalCost = rate * units;
      const ans = rate * target;
      return {
        id: nextId('s2_ratios'),
        skillId: 's2_ratios',
        tier,
        promptHtml: `If <span class="math-expr">${units}</span> notebooks cost <span class="math-expr">$${totalCost}</span>, how much do <span class="math-expr">${target}</span> notebooks cost?`,
        promptText: `${units} cost $${totalCost}, find cost of ${target}`,
        answerType: 'number',
        answer: ans,
        displayAnswer: `$${ans}`,
        placeholder: 'Total cost',
        concept: 'Find the unit rate (cost for 1 item) first, then multiply.',
        hints: [`Unit price = $${totalCost} ÷ ${units} = $${rate} each.`, `Multiply $${rate} × ${target}.`],
        steps: [
          { title: 'Unit rate', math: `${totalCost} ÷ ${units} = ${rate}`, explain: `Each notebook costs $${rate}.` },
          { title: 'Scale up', math: `${rate} × ${target} = ${ans}`, explain: `Cost for ${target} notebooks.` },
        ],
      };
    }

    // Tier 4: Part-to-part ratio total split
    const p1 = randInt(2, 5);
    let p2 = randInt(2, 6);
    while (p2 === p1) p2 = randInt(2, 6);
    const k = randInt(3, 9);
    const total = (p1 + p2) * k;
    const ans = p1 * k;
    return {
      id: nextId('s2_ratios'),
      skillId: 's2_ratios',
      tier,
      promptHtml: `Split <span class="math-expr">${total}</span> in the ratio <span class="math-expr">${p1} : ${p2}</span>. What is the <b>first</b> share?`,
      promptText: `Split ${total} in ratio ${p1}:${p2}, first share`,
      answerType: 'number',
      answer: ans,
      displayAnswer: String(ans),
      placeholder: 'First share',
      concept: 'Sum the ratio parts to find the size of 1 part: Total ÷ (a + b).',
      hints: [
        `Total parts = ${p1} + ${p2} = ${p1 + p2}.`,
        `1 part = ${total} ÷ ${p1 + p2} = ${k}. Multiply by ${p1}.`,
      ],
      steps: [
        { title: 'Find 1 part', math: `${total} ÷ (${p1} + ${p2}) = ${k}`, explain: `There are ${p1 + p2} equal parts.` },
        { title: 'First share', math: `${p1} × ${k} = ${ans}`, explain: `Multiply by ${p1}.` },
      ],
    };
  }

  const stage2 = {
    id: 'stage2',
    number: 2,
    title: 'Fractions, Decimals & Percents',
    subtitle: 'Exact rational thinking without a calculator',
    color: '#10b981',
    skills: [
      { id: 's2_fractions', code: '2.1', name: 'Fraction Arithmetic', desc: 'Common denominators, multiplying & dividing fractions', gen: genFractions },
      { id: 's2_decimals', code: '2.2', name: 'Decimals & Place Shifting', desc: 'Decimal operations, clearing divisors & fraction conversions', gen: genDecimals },
      { id: 's2_percents', code: '2.3', name: 'Percent Mastery', desc: 'Discounts, percent change & reverse-percent puzzles', gen: genPercents },
      { id: 's2_ratios', code: '2.4', name: 'Ratios & Proportions', desc: 'Proportions, unit rates & splitting totals by ratio', gen: genRatios },
    ],
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = stage2;
  } else {
    root.MathForge = root.MathForge || {};
    root.MathForge.StageModules = root.MathForge.StageModules || [];
    root.MathForge.StageModules.push(stage2);
  }
})(typeof window !== 'undefined' ? window : globalThis);
