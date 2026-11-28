# MathForge

**Adaptive Maths Practice & Offline Tutor — Zero AI, Pure Logic**

MathForge is a zero-dependency, client-side web application for brushing up on mathematics through procedurally generated problems, exact rational arithmetic, an IXL-style adaptive SmartScore engine, and a rule-based offline tutor.

---

## Features

- **6 Progressive Stages & 24 Skills (4 Difficulty Tiers Each):** Procedurally generates fresh problems across arithmetic, fractions, number theory, algebra, coordinate geometry, quadratics, and brain teasers.
- **Exact Rational Arithmetic (`Frac`):** Eliminates floating-point drift (e.g., `0.1 + 0.2 === 3/10`) and accepts integers, decimals, fractions, mixed numbers (e.g. `-1 3/4`), ordered pairs `(x, y)`, order-independent lists, and inequalities (e.g. `x >= -4`).
- **Practice Modes:**
  - **SmartScore Mode:** 0–100 adaptive score with streak bonuses, a Challenge Zone (`90–99`), Mastery Medals at `100`, and automatic Tier 1–4 scaling.
  - **Chill Mode:** Practice with no SmartScore deductions and manual selection of any difficulty tier (`Tier 1`–`Tier 4`).
  - **60s Blitz:** 60-second timed mental math sprint tracking score and personal best.
  - **Rusty Mix:** Mixed practice across unmastered skills.
- **Find My Rust (6-Question Diagnostic):** A quick placement check sampling across stages.
- **Offline Mathematical Tutor:**
  - **Misconception Diagnostics:** Rule-based error detection for problem-specific traps (e.g., left-to-right PEMDAS) as well as universal checks for sign flips, reciprocals, place-value/scale errors (`×10` / `×100`), arithmetic slips, and input formatting.
  - **3-Tier Progressive Hints & Step-by-Step Breakdowns:** Reveal hints on demand (`H`) and inspect full step-by-step derivations.
  - **Procedural SVG Visualizers:** Generates inline SVG diagrams for number lines, fraction bars, balance scales, coordinate grids, and right triangles.
- **Study & Persistence Tools:** Weak-Spot Tracker ("Rustiest Skills to Revisit"), quick math symbol keypad, collapsible mental scratchpad, `localStorage` persistence, JSON save export/import, Light/Dark theme toggle, and keyboard navigation (`Enter`, `H`, `Esc`).

---

## Curriculum

### Stage 1: Mental Warm-Up
*Shake off the rust with fast number sense & PEMDAS*
- **1.1 Number Sense & Negatives:** Number line jumps, double negatives, rounding, absolute value
- **1.2 Fast Addition & Subtraction:** Mental complements, 3-digit bridging & 4-digit subtraction
- **1.3 Multiplication & Division Fluency:** Times tables, distributive splits, missing factors & squares trick
- **1.4 Order of Operations (PEMDAS):** Parentheses, exponents, multiplication & division priority

### Stage 2: Fractions, Decimals & Percents
*Exact rational thinking without a calculator*
- **2.1 Fraction Arithmetic:** Common denominators, multiplying & dividing fractions
- **2.2 Decimals & Place Shifting:** Decimal operations, clearing divisors & fraction conversions
- **2.3 Percent Mastery:** Discounts, percent change & reverse-percent puzzles
- **2.4 Ratios & Proportions:** Proportions, unit rates & splitting totals by ratio

### Stage 3: Number Theory & Patterns
*Primes, powers, sequences & clock arithmetic*
- **3.1 Factors, GCD & LCM:** Prime factorization, GCD, LCM & divisor counting
- **3.2 Exponents & Roots:** Powers, square roots, exponent laws & negative powers
- **3.3 Sequences & Number Puzzles:** Arithmetic, geometric & difference-table patterns
- **3.4 Modular Arithmetic:** Remainders, 12-hour clock math & modular powers

### Stage 4: Algebra Foundations
*Symbols, balance scales, equations & inequalities*
- **4.1 Expressions & Simplifying:** Substitution, distribution & combining like terms
- **4.2 One- & Two-Step Equations:** Balance-scale intuition for solving `ax + b = c`
- **4.3 Multi-Step Equations:** Variables on both sides & distributive equations
- **4.4 Linear Inequalities:** Solving inequalities & negative-division sign flips

### Stage 5: Coordinate Geometry & Quadratics
*Lines, systems, parabolas & right triangles*
- **5.1 Slope & Coordinate Plane:** Rise over run, fractional slopes & y-intercepts
- **5.2 Systems of Linear Equations:** 2×2 elimination & substitution
- **5.3 Quadratics & Factoring:** Factoring, difference of squares & standard form
- **5.4 Pythagoras & Right Triangles:** Missing sides & multi-step triangle area

### Stage 6: Brain Teasers & Fun Math
*Counting, probability, riddles & logarithms*
- **6.1 Permutations & Combinations:** Counting arrangements and selections
- **6.2 Probability Puzzles:** Single, independent & complement probabilities
- **6.3 Inverse Number Riddles:** Reverse-engineering, consecutive sums & sum-diff puzzles
- **6.4 Logarithms & Powers:** Evaluating `log_b(x)` including negative powers

---

## Running Locally

No build step or package installation is required:

1. Clone the repository:
   ```bash
   git clone git@github.com:omar-m-h18/MathForge.git
   cd MathForge
   ```
2. Open `index.html` directly in your browser, or serve the folder locally:
   ```bash
   python3 -m http.server 8000
   ```
   Then visit `http://localhost:8000`.

---

## Verification Tests

A Node.js test suite is included in `tests/verify.js` to validate exact rational arithmetic, fuzz-test 3,840 generated problems across all 24 skills and 4 tiers, and verify the offline tutor diagnostics and SmartScore engine:

```bash
node tests/verify.js
```

---

## Project Structure

```text
MathForge/
├── index.html          # Application shell & views (Dashboard, Diagnostic, Practice)
├── styles.css          # Light/Dark themes and layout styles
├── js/
│   ├── math-core.js    # Exact Frac arithmetic, number theory helpers & answer parser
│   ├── adaptive.js     # SmartScore engine, weak-spot tracker & localStorage/JSON backup
│   ├── tutor.js        # Misconception detector, hints, steps & SVG visualizers
│   ├── stages.js       # Stage aggregator (Browser & Node.js)
│   ├── stages/
│   │   ├── stage1.js   # Stage 1 problem generators
│   │   ├── stage2.js   # Stage 2 problem generators
│   │   ├── stage3.js   # Stage 3 problem generators
│   │   ├── stage4.js   # Stage 4 problem generators
│   │   ├── stage5.js   # Stage 5 problem generators
│   │   └── stage6.js   # Stage 6 problem generators
│   └── app.js          # UI controller & keyboard/mode handlers
├── tests/
│   └── verify.js       # Node.js verification suite
├── .gitignore
└── LICENSE
```

---

## License

This project is licensed under the [MIT License](LICENSE).
