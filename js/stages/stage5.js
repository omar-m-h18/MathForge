/**
 * Stage 5: Coordinate Geometry & Quadratics (4 skills × 4 distinct tiers)
 */
(function (root) {
  'use strict';

  const Core =
    typeof module !== 'undefined' && module.exports
      ? require('../math-core.js')
      : root.MathForge.Core;

  const { Frac, randInt, randNonZero, pick, fmtCoeff, fmtConst } = Core;

  let uid = 0;
  const nextId = (s) => `${s}_${++uid}_${Date.now().toString(36)}`;

  function genSlope(tier) {
    if (tier <= 3) {
      const x1 = randInt(-4, 2);
      const y1 = randInt(-4, 3);
      const dx = tier === 3 ? pick([2, 3, 4]) : randInt(1, 4);
      const dy = tier === 1 ? randInt(1, 3) * dx : (tier === 2 ? -randInt(1, 3) * dx : randNonZero(-5, 5));
      const x2 = x1 + dx;
      const y2 = y1 + dy;
      const ans = new Frac(dy, dx);
      return {
        id: nextId('s5_slope'),
        skillId: 's5_slope',
        tier,
        promptHtml: `Find the slope <span class="math-expr">m</span> through <span class="math-expr">(${x1}, ${y1})</span> and <span class="math-expr">(${x2}, ${y2})</span>.`,
        promptText: `Slope through (${x1}, ${y1}) and (${x2}, ${y2})`,
        answerType: 'frac',
        answer: ans,
        displayAnswer: ans.toString(),
        placeholder: 'Slope m (e.g. 2 or -3/2)',
        concept: 'Slope m = Rise / Run = (y₂ − y₁) / (x₂ − x₁).',
        hints: [`Rise = ${y2} − (${y1}) = ${dy}.`, `Run = ${x2} − (${x1}) = ${dx}.`, `Divide Rise ÷ Run.`],
        steps: [
          { title: 'Rise & Run', math: `Δy = ${dy},  Δx = ${dx}`, explain: 'Subtract y-values and x-values.' },
          { title: 'Divide', math: `m = ${dy}/${dx} = ${ans.toString()}`, explain: 'Simplify slope.' },
        ],
        visual: {
          type: 'grid',
          range: 6,
          points: [{ x: x1, y: y1 }, { x: x2, y: y2 }],
          line: { m: ans.toNumber(), b: y1 - ans.toNumber() * x1 },
        },
        misconceptions: [
          (parsed) => parsed && parsed.equals(new Frac(dx, dy)) ? `You computed Run / Rise (Δx / Δy) instead of Rise / Run!` : null,
        ],
      };
    }

    // Tier 4: Find y-intercept b given slope m and a point (x1, y1)
    const m = randNonZero(-4, 4);
    const x1 = randNonZero(-4, 4);
    const b = randInt(-6, 6);
    const y1 = m * x1 + b;
    return {
      id: nextId('s5_slope'),
      skillId: 's5_slope',
      tier,
      promptHtml: `A line has slope <span class="math-expr">m = ${m}</span> and passes through <span class="math-expr">(${x1}, ${y1})</span>. Find its y-intercept <span class="math-expr">b</span>.`,
      promptText: `m=${m}, point (${x1}, ${y1}), find b`,
      answerType: 'number',
      answer: b,
      displayAnswer: String(b),
      placeholder: 'y-intercept b',
      concept: 'Use y = mx + b and solve for b = y − mx.',
      hints: [`Plug into y = mx + b: ${y1} = ${m}(${x1}) + b.`, `Compute ${y1} − (${m * x1}).`],
      steps: [
        { title: 'Substitute', math: `${y1} = ${m * x1} + b`, explain: 'Plug in m, x, and y.' },
        { title: 'Solve for b', math: `b = ${y1} − (${m * x1}) = ${b}`, explain: 'Isolate b.' },
      ],
      visual: { type: 'grid', range: 6, points: [{ x: x1, y: y1 }, { x: 0, y: b }], line: { m, b } },
    };
  }

  function genSystems(tier) {
    const x = randInt(-5, 6);
    const y = randInt(-5, 6);
    const a1 = tier === 1 ? 1 : randInt(1, 4);
    const b1 = tier === 1 ? 1 : randNonZero(-3, 3);
    const a2 = tier === 1 ? 1 : randInt(1, 4);
    let b2 = tier <= 2 ? -b1 : randNonZero(-4, 4);
    while (a1 * b2 === a2 * b1) b2 = randNonZero(-4, 4);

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
      concept: 'Eliminate one variable by adding/subtracting scaled equations, then back-substitute.',
      hints: [
        b1 + b2 === 0 ? `Add both equations directly to cancel y!` : `Scale the equations so y-coefficients match or oppose.`,
        `You should find x = ${x}, then plug back in for y.`,
      ],
      steps: [
        { title: 'Eliminate y', math: `x = ${x}`, explain: 'Combine equations to solve for x.' },
        { title: 'Back-substitute', math: `y = ${y}`, explain: `Plug x = ${x} into ${eq1}.` },
      ],
    };
  }

  function genQuadratics(tier) {
    if (tier === 1) {
      const r1 = randInt(1, 6);
      let r2 = randInt(1, 6);
      while (r2 === r1) r2 = randInt(1, 6);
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
        placeholder: 'e.g. 2, 5',
        concept: 'Factor x² + bx + c = (x + p)(x + q) where p + q = b and p × q = c.',
        hints: [`Find two numbers multiplying to ${c} and adding to ${b}.`, `(x − ${r1})(x − ${r2}) = 0.`],
        steps: [
          { title: 'Factor', math: `(x − ${r1})(x − ${r2}) = 0`, explain: 'Factor into two binomials.' },
          { title: 'Roots', math: `x = ${r1}, ${r2}`, explain: 'Set each factor to zero.' },
        ],
      };
    }

    if (tier === 2) {
      const r1 = randNonZero(-6, 6);
      let r2 = randNonZero(-6, 6);
      while (r2 === r1) r2 = randNonZero(-6, 6);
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
        concept: 'Zero-product property: (x − r₁)(x − r₂) = 0 gives roots r₁ and r₂.',
        hints: [`Factor: (x${fmtConst(-r1)})(x${fmtConst(-r2)}) = 0.`, `Flip the signs when solving each factor = 0.`],
        steps: [
          { title: 'Factor', math: `(x${fmtConst(-r1)})(x${fmtConst(-r2)}) = 0`, explain: 'Check product and sum.' },
          { title: 'Roots', math: `x = ${r1}, ${r2}`, explain: 'Solve each factor.' },
        ],
      };
    }

    if (tier === 3) {
      // Difference of squares: x^2 - k^2 = 0
      const k = randInt(3, 12);
      return {
        id: nextId('s5_quadratics'),
        skillId: 's5_quadratics',
        tier,
        promptHtml: `Find both roots: <span class="math-expr">x² − ${k * k} = 0</span>`,
        promptText: `x^2 - ${k * k} = 0`,
        answerType: 'list',
        answer: [k, -k],
        displayAnswer: `${k}, -${k}`,
        placeholder: 'e.g. 5, -5',
        concept: 'Difference of squares: x² − k² = (x − k)(x + k) = 0 has TWO roots (+k and −k).',
        hints: [`Remember both positive and negative square roots!`, `(x − ${k})(x + ${k}) = 0.`],
        steps: [{ title: 'Factor', math: `(x − ${k})(x + ${k}) = 0  ⇒  x = ±${k}`, explain: 'Both +' + k + ' and −' + k + ' square to ' + k * k + '.' }],
      };
    }

    // Tier 4: Rearrange x^2 + bx = rhs
    const r1 = randNonZero(-5, 5);
    let r2 = randNonZero(-5, 5);
    while (r2 === r1) r2 = randNonZero(-5, 5);
    const b = -(r1 + r2);
    const rhs = -(r1 * r2);
    const eq = `x²${fmtCoeff(b, 'x')} = ${rhs}`;
    return {
      id: nextId('s5_quadratics'),
      skillId: 's5_quadratics',
      tier,
      promptHtml: `Find both roots: <span class="math-expr">${eq}</span>`,
      promptText: eq,
      answerType: 'list',
      answer: [r1, r2],
      displayAnswer: `${r1}, ${r2}`,
      placeholder: 'e.g. 3, -2',
      concept: 'Always move all terms to one side (= 0) BEFORE factoring!',
      hints: [`Move ${rhs} to the left: x²${fmtCoeff(b, 'x')}${fmtConst(-rhs)} = 0.`, `Factor and solve.`],
      steps: [
        { title: 'Set to zero', math: `x²${fmtCoeff(b, 'x')}${fmtConst(-rhs)} = 0`, explain: 'Standard form ax² + bx + c = 0.' },
        { title: 'Factor & solve', math: `(x${fmtConst(-r1)})(x${fmtConst(-r2)}) = 0  ⇒  ${r1}, ${r2}`, explain: 'Apply zero-product property.' },
      ],
    };
  }

  function genGeometry(tier) {
    const triples = [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15]];
    const [a, b, c] = pick(triples);

    if (tier <= 2) {
      const findHyp = tier === 1;
      const ans = findHyp ? c : b;
      return {
        id: nextId('s5_geometry'),
        skillId: 's5_geometry',
        tier,
        promptHtml: findHyp
          ? `A right triangle has legs <span class="math-expr">a = ${a}</span> and <span class="math-expr">b = ${b}</span>. Find hypotenuse <span class="math-expr">c</span>.`
          : `A right triangle has leg <span class="math-expr">a = ${a}</span> and hypotenuse <span class="math-expr">c = ${c}</span>. Find leg <span class="math-expr">b</span>.`,
        promptText: findHyp ? `Legs ${a}, ${b}, find c` : `Leg ${a}, hyp ${c}, find b`,
        answerType: 'number',
        answer: ans,
        displayAnswer: String(ans),
        placeholder: 'Side length',
        concept: 'Pythagorean Theorem: a² + b² = c².',
        hints: [findHyp ? `${a}² + ${b}² = ${c * c}.` : `${c}² − ${a}² = ${b * b}.`, `Take √${ans * ans}.`],
        steps: [{ title: 'Pythagoras', math: `√${ans * ans} = ${ans}`, explain: 'Solve for missing side.' }],
        visual: { type: 'triangle', aLabel: `a = ${a}`, bLabel: findHyp ? `b = ${b}` : `b = ?`, cLabel: findHyp ? `c = ?` : `c = ${c}` },
      };
    }

    if (tier === 3) {
      // Area of right triangle
      const area = (a * b) / 2;
      return {
        id: nextId('s5_geometry'),
        skillId: 's5_geometry',
        tier,
        promptHtml: `Find the <b>area</b> of a right triangle with legs <span class="math-expr">a = ${a}</span> and <span class="math-expr">b = ${b}</span>.`,
        promptText: `Area of right triangle legs ${a}, ${b}`,
        answerType: 'number',
        answer: area,
        displayAnswer: String(area),
        placeholder: 'Area',
        concept: 'Triangle Area = ½ × base × height.',
        hints: [`Multiply legs: ${a} × ${b} = ${a * b}.`, `Divide by 2.`],
        steps: [{ title: 'Area formula', math: `½ × ${a} × ${b} = ${area}`, explain: 'Half of the enclosing rectangle.' }],
        visual: { type: 'triangle', aLabel: `h = ${a}`, bLabel: `b = ${b}`, cLabel: '' },
      };
    }

    // Tier 4: Area of triangle given leg a and hypotenuse c (2-step!)
    const area = (a * b) / 2;
    return {
      id: nextId('s5_geometry'),
      skillId: 's5_geometry',
      tier,
      promptHtml: `A right triangle has leg <span class="math-expr">a = ${a}</span> and hypotenuse <span class="math-expr">c = ${c}</span>. Find its <b>area</b>.`,
      promptText: `Area of right triangle leg ${a}, hyp ${c}`,
      answerType: 'number',
      answer: area,
      displayAnswer: String(area),
      placeholder: 'Area',
      concept: 'First use Pythagoras to find the missing leg b, then compute Area = ½ × a × b.',
      hints: [`Find leg b: √(${c}² − ${a}²) = ${b}.`, `Now compute ½ × ${a} × ${b}.`],
      steps: [
        { title: 'Find missing leg', math: `b = √(${c * c} − ${a * a}) = ${b}`, explain: 'Use a² + b² = c².' },
        { title: 'Compute area', math: `½ × ${a} × ${b} = ${area}`, explain: 'Use ½ × base × height.' },
      ],
      visual: { type: 'triangle', aLabel: `a = ${a}`, bLabel: `b = ?`, cLabel: `c = ${c}` },
    };
  }

  const stage5 = {
    id: 'stage5',
    number: 5,
    title: 'Coordinate Geometry & Quadratics',
    subtitle: 'Lines, systems, parabolas & right triangles',
    color: '#ec4899',
    skills: [
      { id: 's5_slope', code: '5.1', name: 'Slope & Coordinate Plane', desc: 'Rise over run, fractional slopes & y-intercepts', gen: genSlope },
      { id: 's5_systems', code: '5.2', name: 'Systems of Linear Equations', desc: '2×2 elimination & substitution', gen: genSystems },
      { id: 's5_quadratics', code: '5.3', name: 'Quadratics & Factoring', desc: 'Factoring, difference of squares & standard form', gen: genQuadratics },
      { id: 's5_geometry', code: '5.4', name: 'Pythagoras & Right Triangles', desc: 'Missing sides & multi-step triangle area', gen: genGeometry },
    ],
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = stage5;
  } else {
    root.MathForge = root.MathForge || {};
    root.MathForge.StageModules = root.MathForge.StageModules || [];
    root.MathForge.StageModules.push(stage5);
  }
})(typeof window !== 'undefined' ? window : globalThis);
