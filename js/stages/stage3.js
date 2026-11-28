/**
 * Stage 3: Number Theory & Patterns (4 skills × 4 distinct tiers)
 */
(function (root) {
  'use strict';

  const Core =
    typeof module !== 'undefined' && module.exports
      ? require('../math-core.js')
      : root.MathForge.Core;

  const { gcd, lcm, randInt, randNonZero, pick, formatPrimeFactors, primeFactorize } = Core;

  let uid = 0;
  const nextId = (s) => `${s}_${++uid}_${Date.now().toString(36)}`;

  function genGcdLcm(tier) {
    if (tier <= 3) {
      const isGcd = tier === 1 || (tier === 3 && Math.random() < 0.5);
      const base = pick([2, 3, 4, 5, 6]);
      const a = base * randInt(2, tier === 1 ? 5 : 9);
      const b = base * randInt(2, tier === 1 ? 5 : 9);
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
          ? 'GCD is the largest integer dividing both numbers.'
          : 'LCM(a, b) = (a × b) / GCD(a, b).',
        hints: [
          `Factorize: ${a} = ${formatPrimeFactors(a)}, ${b} = ${formatPrimeFactors(b)}.`,
          `GCD(${a}, ${b}) = ${gcd(a, b)}.`,
        ],
        steps: [
          { title: 'Prime factorize', math: `${a} = ${formatPrimeFactors(a)};  ${b} = ${formatPrimeFactors(b)}`, explain: 'Break into prime factors.' },
          { title: `Compute ${fnName}`, math: `${fnName}(${a}, ${b}) = ${ans}`, explain: isGcd ? 'Multiply shared prime powers.' : `(${a}×${b}) ÷ ${gcd(a, b)} = ${ans}.` },
        ],
        visual: { type: 'factorTree', n: a, factors: primeFactorize(a) },
      };
    }

    // Tier 4: Count positive divisors of n
    const primes = [2, 3, 5];
    const e1 = randInt(1, 3);
    const e2 = randInt(1, 2);
    const n = Math.pow(primes[0], e1) * Math.pow(primes[1], e2);
    const ans = (e1 + 1) * (e2 + 1);
    return {
      id: nextId('s3_gcd_lcm'),
      skillId: 's3_gcd_lcm',
      tier,
      promptHtml: `How many positive divisors does <span class="math-expr">${n}</span> have?`,
      promptText: `Count divisors of ${n}`,
      answerType: 'number',
      answer: ans,
      displayAnswer: String(ans),
      placeholder: 'Number of divisors',
      concept: 'If n = pᵃ × qᵇ, the number of divisors is (a + 1)(b + 1).',
      hints: [
        `Prime factorize ${n}: ${formatPrimeFactors(n)}.`,
        `Add 1 to each exponent and multiply: (${e1} + 1) × (${e2} + 1).`,
      ],
      steps: [
        { title: 'Prime factorization', math: `${n} = ${formatPrimeFactors(n)}`, explain: 'Find the prime exponents.' },
        { title: 'Divisor formula', math: `(${e1} + 1)(${e2} + 1) = ${ans}`, explain: 'Each exponent e gives (e + 1) choices (0 to e).' },
      ],
      visual: { type: 'factorTree', n, factors: primeFactorize(n) },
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
        steps: [{ title: 'Multiply', math: `${Array(exp).fill(b).join(' × ')} = ${ans}`, explain: 'Repeated multiplication.' }],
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
          `Find x such that x × x = ${r * r}.`,
          `Check 10² = 100 and 5² = 25 to narrow down the range.`,
        ],
        steps: [{ title: 'Perfect square', math: `${r}² = ${r * r} ⇒ √${r * r} = ${r}`, explain: 'Square root undoes squaring.' }],
      };
    }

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
        concept: 'Product rule: bᵃ × bᵇ = bᵃ⁺ᵇ.',
        hints: [`Add exponents: ${e1} + ${e2} = ${e1 + e2}.`, `Evaluate ${b}^${e1 + e2}.`],
        steps: [{ title: 'Add exponents', math: `${b}^(${e1}+${e2}) = ${b}^${e1 + e2} = ${ans}`, explain: 'Same base adds exponents.' }],
      };
    }

    const b = randInt(2, 6);
    const e = randInt(1, 3);
    const ans = new Core.Frac(1, Math.pow(b, e));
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
      concept: 'Negative exponent rule: b⁻ⁿ = 1 / bⁿ.',
      hints: [`Rewrite as 1 / ${b}^${e}.`, `${b}^${e} = ${Math.pow(b, e)}.`],
      steps: [{ title: 'Reciprocal', math: `1 / ${b}^${e} = ${ans.toString()}`, explain: 'Flip to denominator.' }],
      misconceptions: [
        (parsed) => parsed && parsed.equals(-Math.pow(b, e)) ? `Negative exponents mean reciprocal (1/bⁿ), not a negative number!` : null,
      ],
    };
  }

  function genSequences(tier) {
    if (tier <= 2) {
      const a0 = randInt(2, 15);
      const d = tier === 1 ? randInt(2, 8) : randNonZero(-9, -2);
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
        concept: 'Arithmetic sequence: constant difference d between consecutive terms.',
        hints: [`Difference = ${seq[1]} − ${seq[0]} = ${d}.`, `Add ${d} to ${seq[3]}.`],
        steps: [{ title: 'Common difference', math: `${seq[3]} + (${d}) = ${ans}`, explain: `d = ${d}.` }],
      };
    }

    if (tier === 3) {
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
        concept: 'Geometric sequence: multiply by constant ratio r.',
        hints: [`Ratio = ${seq[1]} ÷ ${seq[0]} = ${r}.`, `Multiply ${seq[3]} by ${r}.`],
        steps: [{ title: 'Multiply by r', math: `${seq[3]} × ${r} = ${ans}`, explain: `r = ${r}.` }],
      };
    }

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
      concept: 'Second-difference sequence: differences grow by +2 each step.',
      hints: [`First differences: 3, 5, 7.`, `Next difference is 9: add 9 to ${seq[3]}.`],
      steps: [{ title: 'Difference table', math: `${seq[3]} + 9 = ${ans}`, explain: 'Second difference is +2.' }],
    };
  }

  function genModular(tier) {
    const m = pick([5, 6, 7, 8, 9, 12]);
    if (tier === 1) {
      const a = randInt(m + 2, m * 4);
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
        hints: [`Largest multiple of ${m} ≤ ${a} is ${Math.floor(a / m) * m}.`, `Subtract from ${a}.`],
        steps: [{ title: 'Remainder', math: `${a} = ${Math.floor(a / m)} × ${m} + ${ans}`, explain: `Remainder is ${ans}.` }],
      };
    }

    if (tier === 2) {
      // Clock math addition
      const start = randInt(1, 11);
      const add = randInt(14, 38);
      const ans = ((start + add - 1) % 12) + 1;
      return {
        id: nextId('s3_modular'),
        skillId: 's3_modular',
        tier,
        promptHtml: `On a 12-hour clock, if it is <span class="math-expr">${start}:00</span> now, what hour will it be in <span class="math-expr">${add}</span> hours?`,
        promptText: `Clock ${start} + ${add} hours`,
        answerType: 'number',
        answer: ans,
        displayAnswer: `${ans}:00`,
        placeholder: '1 to 12',
        concept: '12-hour clock wraps around every 12 hours (mod 12, with 0 shown as 12).',
        hints: [`Find ${add} mod 12 = ${add % 12}.`, `Add ${add % 12} to ${start} and wrap past 12.`],
        steps: [{ title: 'Wrap mod 12', math: `(${start} + ${add % 12}) on 12-hr clock = ${ans}`, explain: 'Multiples of 12 bring you back to the same hour.' }],
      };
    }

    if (tier === 3) {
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
        concept: 'Reduce each factor mod m BEFORE multiplying!',
        hints: [`${a} mod ${m} = ${a % m}, ${b} mod ${m} = ${b % m}.`, `Multiply ${a % m} × ${b % m} and reduce mod ${m}.`],
        steps: [{ title: 'Reduce first', math: `(${a % m} × ${b % m}) mod ${m} = ${ans}`, explain: 'Modular reduction commutes with multiplication.' }],
      };
    }

    // Tier 4: Modular exponentiation (e.g., 2^k mod 7 or 3^k mod 5)
    const base = pick([2, 3]);
    const mod = pick([5, 7]);
    const exp = randInt(6, 11);
    let val = 1;
    for (let i = 0; i < exp; i++) val = (val * base) % mod;
    return {
      id: nextId('s3_modular'),
      skillId: 's3_modular',
      tier,
      promptHtml: `Compute: <span class="math-expr">${base}<sup>${exp}</sup> mod ${mod}</span>`,
      promptText: `${base}^${exp} mod ${mod}`,
      answerType: 'number',
      answer: val,
      displayAnswer: String(val),
      placeholder: `0 to ${mod - 1}`,
      concept: 'Find a small power of the base that equals 1 (or −1) mod m, then reduce the exponent!',
      hints: [
        `Check small powers: ${base}² = ${base * base} ≡ ${(base * base) % mod}, ${base}³ = ${Math.pow(base, 3)} ≡ ${Math.pow(base, 3) % mod} (mod ${mod}).`,
        `Spot the cycle length!`,
      ],
      steps: [{ title: 'Cycle reduction', math: `${base}^${exp} ≡ ${val} (mod ${mod})`, explain: 'Powers repeat in short cycles mod ' + mod + '.' }],
    };
  }

  const stage3 = {
    id: 'stage3',
    number: 3,
    title: 'Number Theory & Patterns',
    subtitle: 'Primes, powers, sequences & clock arithmetic',
    color: '#8b5cf6',
    skills: [
      { id: 's3_gcd_lcm', code: '3.1', name: 'Factors, GCD & LCM', desc: 'Prime factorization, GCD, LCM & divisor counting', gen: genGcdLcm },
      { id: 's3_exponents', code: '3.2', name: 'Exponents & Roots', desc: 'Powers, square roots, exponent laws & negative powers', gen: genExponents },
      { id: 's3_sequences', code: '3.3', name: 'Sequences & Number Puzzles', desc: 'Arithmetic, geometric & difference-table patterns', gen: genSequences },
      { id: 's3_modular', code: '3.4', name: 'Modular Arithmetic', desc: 'Remainders, 12-hour clock math & modular powers', gen: genModular },
    ],
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = stage3;
  } else {
    root.MathForge = root.MathForge || {};
    root.MathForge.StageModules = root.MathForge.StageModules || [];
    root.MathForge.StageModules.push(stage3);
  }
})(typeof window !== 'undefined' ? window : globalThis);
