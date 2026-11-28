/**
 * Stage 6: Brain Teasers & Fun Math (4 skills × 4 distinct tiers)
 */
(function (root) {
  'use strict';

  const Core =
    typeof module !== 'undefined' && module.exports
      ? require('../math-core.js')
      : root.MathForge.Core;

  const { Frac, randInt, pick, nCr, nPr } = Core;

  let uid = 0;
  const nextId = (s) => `${s}_${++uid}_${Date.now().toString(36)}`;

  function genCounting(tier) {
    const isComb = tier === 2 || tier === 4;
    const n = randInt(tier <= 2 ? 4 : 6, tier <= 2 ? 6 : 9);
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
      concept: isComb ? 'Combinations C(n, r) = P(n, r) / r!' : 'Permutations P(n, r) = n × (n−1) × ...',
      hints: [
        `Ordered choices: P(${n}, ${r}) = ${nPr(n, r)}.`,
        isComb ? `Divide by ${r}! = ${nPr(r, r)} because order doesn't matter.` : `Multiply ${r} descending factors starting at ${n}.`,
      ],
      steps: [
        { title: 'Ordered arrangements', math: `P(${n}, ${r}) = ${nPr(n, r)}`, explain: 'Multiply choices for each slot.' },
        ...(isComb ? [{ title: 'Divide by r!', math: `${nPr(n, r)} ÷ ${nPr(r, r)} = ${ans}`, explain: 'Remove duplicate orderings.' }] : []),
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
        promptHtml: `A bag has <span class="math-expr">${red}</span> red and <span class="math-expr">${blue}</span> blue marbles. Probability of drawing <b>red</b>?`,
        promptText: `P(red) from ${red} red, ${blue} blue`,
        answerType: 'frac',
        answer: ans,
        displayAnswer: ans.toString(),
        placeholder: 'Simplified fraction e.g. 2/5',
        concept: 'Probability = Favorable / Total.',
        hints: [`Total = ${red} + ${blue} = ${total}.`, `Simplify ${red}/${total}.`],
        steps: [{ title: 'Ratio & reduce', math: `${red}/${total} = ${ans.toString()}`, explain: 'Favorable over total.' }],
        visual: {
          type: 'fractionBar',
          bars: [{ num: red, den: total, label: `${red}/${total}`, color: '#ef4444' }],
        },
      };
    }

    if (tier === 3) {
      const d1 = pick([2, 3, 6]);
      const p1 = new Frac(1, d1);
      const ans = p1.mul(new Frac(1, 2));
      return {
        id: nextId('s6_probability'),
        skillId: 's6_probability',
        tier,
        promptHtml: `Flip a fair coin AND roll a 6-sided die. Probability of <b>Heads</b> and a roll <span class="math-expr">≤ ${6 / d1}</span>?`,
        promptText: `P(Heads and <= ${6 / d1})`,
        answerType: 'frac',
        answer: ans,
        displayAnswer: ans.toString(),
        placeholder: 'Fraction e.g. 1/4',
        concept: 'Independent events: P(A and B) = P(A) × P(B).',
        hints: [`P(Heads) = 1/2, P(die ≤ ${6 / d1}) = ${p1.toString()}.`, `Multiply both probabilities.`],
        steps: [{ title: 'Multiply', math: `(1/2) × (${p1.toString()}) = ${ans.toString()}`, explain: 'Independent events multiply.' }],
      };
    }

    // Tier 4: Complementary probability ("at least one Heads in n flips")
    const flips = pick([2, 3, 4]);
    const denom = Math.pow(2, flips);
    const ans = new Frac(denom - 1, denom);
    return {
      id: nextId('s6_probability'),
      skillId: 's6_probability',
      tier,
      promptHtml: `You flip a fair coin <span class="math-expr">${flips}</span> times. What is the probability of getting <b>at least one Heads</b>?`,
      promptText: `P(at least 1 Heads in ${flips} flips)`,
      answerType: 'frac',
      answer: ans,
      displayAnswer: ans.toString(),
      placeholder: 'Fraction e.g. 7/8',
      concept: 'Complement rule: P(at least one) = 1 − P(none) = 1 − P(all Tails).',
      hints: [`P(all Tails) = (1/2)^${flips} = 1/${denom}.`, `Subtract from 1: 1 − 1/${denom}.`],
      steps: [
        { title: 'Complement event', math: `P(all Tails) = 1/${denom}`, explain: 'Only 1 outcome has zero Heads.' },
        { title: 'Subtract from 1', math: `1 − 1/${denom} = ${ans.toString()}`, explain: 'All other outcomes have at least one Heads.' },
      ],
    };
  }

  function genRiddles(tier) {
    if (tier <= 2) {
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
        concept: 'Work backwards using inverse operations!',
        hints: [`Undo +${add}: ${total} − ${add} = ${total - add}.`, `Divide by ${mult}.`],
        steps: [{ title: 'Work backwards', math: `(${total} − ${add}) ÷ ${mult} = ${x}`, explain: 'Reverse each operation.' }],
      };
    }

    if (tier === 3) {
      // Three consecutive integers sum
      const mid = randInt(8, 35);
      const total = 3 * mid;
      return {
        id: nextId('s6_riddles'),
        skillId: 's6_riddles',
        tier,
        promptHtml: `Three consecutive integers add up to <span class="math-expr">${total}</span>. What is the <b>smallest</b> of the three?`,
        promptText: `3 consecutive ints sum to ${total}, find smallest`,
        answerType: 'number',
        answer: mid - 1,
        displayAnswer: String(mid - 1),
        placeholder: 'Smallest integer',
        concept: 'The average of 3 consecutive integers is always the middle integer!',
        hints: [`Divide ${total} by 3 to get the middle integer (${mid}).`, `The smallest is 1 less than the middle.`],
        steps: [
          { title: 'Find middle', math: `${total} ÷ 3 = ${mid}`, explain: 'Consecutive integers are symmetric around the middle.' },
          { title: 'Smallest', math: `${mid} − 1 = ${mid - 1}`, explain: `The three numbers are ${mid - 1}, ${mid}, ${mid + 1}.` },
        ],
      };
    }

    // Tier 4: Sum and difference riddle
    const a = randInt(12, 35);
    const b = randInt(4, a - 2);
    const sum = a + b;
    const diff = a - b;
    return {
      id: nextId('s6_riddles'),
      skillId: 's6_riddles',
      tier,
      promptHtml: `Two numbers have a sum of <span class="math-expr">${sum}</span> and a difference of <span class="math-expr">${diff}</span>. What is the <b>larger</b> number?`,
      promptText: `Sum ${sum}, diff ${diff}, find larger`,
      answerType: 'number',
      answer: a,
      displayAnswer: String(a),
      placeholder: 'Larger number',
      concept: 'Add the sum and difference together and divide by 2: (S + D) / 2!',
      hints: [`Add: (x + y) + (x − y) = 2x = ${sum} + ${diff} = ${sum + diff}.`, `Divide ${sum + diff} by 2.`],
      steps: [{ title: 'Eliminate y', math: `Larger = (${sum} + ${diff}) ÷ 2 = ${a}`, explain: `The numbers are ${a} and ${b}.` }],
    };
  }

  function genLogs(tier) {
    if (tier <= 3) {
      const b = pick([2, 3, 5, 10]);
      const exp = randInt(1, tier === 1 ? 3 : 5);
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
          `Rewrite as ${b}^? = ${val}.`,
          `Multiply ${b} by itself until you reach ${val}.`,
        ],
        steps: [{ title: 'Inverse power', math: `${b}^${exp} = ${val} ⇒ ${exp}`, explain: 'Logarithms undo exponents.' }],
      };
    }

    // Tier 4: Negative log log_b(1/b^k)
    const b = pick([2, 3, 5]);
    const k = randInt(1, 3);
    const denom = Math.pow(b, k);
    return {
      id: nextId('s6_logs'),
      skillId: 's6_logs',
      tier,
      promptHtml: `Evaluate: <span class="math-expr">log<sub>${b}</sub>(1/${denom})</span>`,
      promptText: `log_${b}(1/${denom})`,
      answerType: 'number',
      answer: -k,
      displayAnswer: String(-k),
      placeholder: 'Negative integer',
      concept: 'Since 1 / bᵏ = b⁻ᵏ, log_b(1 / bᵏ) = −k.',
      hints: [`Write 1/${denom} as ${b}^(−${k}).`, `The exponent is −${k}.`],
      steps: [{ title: 'Negative exponent', math: `1/${denom} = ${b}^(−${k}) ⇒ −${k}`, explain: 'Reciprocal flips the exponent sign.' }],
    };
  }

  const stage6 = {
    id: 'stage6',
    number: 6,
    title: 'Brain Teasers & Fun Math',
    subtitle: 'Counting, probability, riddles & logarithms',
    color: '#06b6d4',
    skills: [
      { id: 's6_counting', code: '6.1', name: 'Permutations & Combinations', desc: 'Counting arrangements and selections', gen: genCounting },
      { id: 's6_probability', code: '6.2', name: 'Probability Puzzles', desc: 'Single, independent & complement probabilities', gen: genProbability },
      { id: 's6_riddles', code: '6.3', name: 'Inverse Number Riddles', desc: 'Reverse-engineering, consecutive sums & sum-diff puzzles', gen: genRiddles },
      { id: 's6_logs', code: '6.4', name: 'Logarithms & Powers', desc: 'Evaluating log_b(x) including negative powers', gen: genLogs },
    ],
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = stage6;
  } else {
    root.MathForge = root.MathForge || {};
    root.MathForge.StageModules = root.MathForge.StageModules || [];
    root.MathForge.StageModules.push(stage6);
  }
})(typeof window !== 'undefined' ? window : globalThis);
