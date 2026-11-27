/**
 * MathForge Core — Exact Rational Arithmetic, Number Theory & Answer Parsing
 * Zero dependencies. Works in browser (window.MathForge) and Node.js (module.exports).
 */
(function (root) {
  'use strict';

  function gcd(a, b) {
    a = Math.abs(Math.trunc(a));
    b = Math.abs(Math.trunc(b));
    while (b !== 0) {
      const t = b;
      b = a % b;
      a = t;
    }
    return a || 1;
  }

  function lcm(a, b) {
    if (a === 0 || b === 0) return 0;
    return Math.abs(Math.trunc(a * b)) / gcd(a, b);
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function randNonZero(min, max) {
    let v = 0;
    while (v === 0) v = randInt(min, max);
    return v;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function primeFactorize(n) {
    n = Math.abs(Math.trunc(n));
    const factors = [];
    if (n < 2) return factors;
    let d = 2;
    while (d * d <= n) {
      let count = 0;
      while (n % d === 0) {
        count++;
        n = Math.trunc(n / d);
      }
      if (count > 0) factors.push({ prime: d, exp: count });
      d += d === 2 ? 1 : 2;
    }
    if (n > 1) factors.push({ prime: n, exp: 1 });
    return factors;
  }

  function formatPrimeFactors(n) {
    const pf = primeFactorize(n);
    if (pf.length === 0) return String(n);
    return pf
      .map((f) => (f.exp === 1 ? String(f.prime) : `${f.prime}^${f.exp}`))
      .join(' × ');
  }

  function nCr(n, r) {
    if (r < 0 || r > n) return 0;
    if (r === 0 || r === n) return 1;
    r = Math.min(r, n - r);
    let res = 1;
    for (let i = 1; i <= r; i++) {
      res = (res * (n - r + i)) / i;
    }
    return Math.round(res);
  }

  function nPr(n, r) {
    if (r < 0 || r > n) return 0;
    let res = 1;
    for (let i = 0; i < r; i++) {
      res *= n - i;
    }
    return res;
  }

  /**
   * Exact Rational Number class to prevent floating-point drift.
   */
  class Frac {
    constructor(n, d = 1) {
      if (d === 0) throw new Error('Division by zero in Frac');
      if (!Number.isInteger(n) || !Number.isInteger(d)) {
        // Convert finite decimals cleanly
        const sN = String(n);
        const sD = String(d);
        const decN = sN.includes('.') ? sN.split('.')[1].length : 0;
        const decD = sD.includes('.') ? sD.split('.')[1].length : 0;
        const scale = Math.pow(10, Math.max(decN, decD));
        n = Math.round(n * scale);
        d = Math.round(d * scale);
      }
      if (d < 0) {
        n = -n;
        d = -d;
      }
      if (n === 0) {
        this.n = 0;
        this.d = 1;
      } else {
        const g = gcd(n, d);
        this.n = n / g;
        this.d = d / g;
      }
    }

    static from(val) {
      if (val instanceof Frac) return val;
      if (typeof val === 'number') {
        if (Number.isInteger(val)) return new Frac(val, 1);
        return new Frac(val, 1);
      }
      if (typeof val === 'string') {
        const parsed = parseFractionString(val);
        if (parsed) return parsed;
      }
      throw new Error('Cannot convert to Frac: ' + val);
    }

    add(other) {
      const o = Frac.from(other);
      return new Frac(this.n * o.d + o.n * this.d, this.d * o.d);
    }

    sub(other) {
      const o = Frac.from(other);
      return new Frac(this.n * o.d - o.n * this.d, this.d * o.d);
    }

    mul(other) {
      const o = Frac.from(other);
      return new Frac(this.n * o.n, this.d * o.d);
    }

    div(other) {
      const o = Frac.from(other);
      if (o.n === 0) throw new Error('Division by zero');
      return new Frac(this.n * o.d, this.d * o.n);
    }

    neg() {
      return new Frac(-this.n, this.d);
    }

    abs() {
      return new Frac(Math.abs(this.n), this.d);
    }

    equals(other) {
      try {
        const o = Frac.from(other);
        return this.n === o.n && this.d === o.d;
      } catch (_) {
        return false;
      }
    }

    toNumber() {
      return this.n / this.d;
    }

    isInteger() {
      return this.d === 1;
    }

    toString() {
      if (this.d === 1) return String(this.n);
      return `${this.n}/${this.d}`;
    }

    toMixedString() {
      if (this.d === 1) return String(this.n);
      if (Math.abs(this.n) < this.d) return this.toString();
      const sign = this.n < 0 ? '-' : '';
      const absN = Math.abs(this.n);
      const whole = Math.floor(absN / this.d);
      const rem = absN % this.d;
      return rem === 0 ? `${sign}${whole}` : `${sign}${whole} ${rem}/${this.d}`;
    }
  }

  /**
   * Parse user input into a Frac if it represents an integer, decimal, fraction,
   * percentage (e.g. "25%" -> 25 if expectPercent or 1/4), or mixed number ("1 1/2").
   */
  function parseFractionString(raw, options = {}) {
    if (raw === null || raw === undefined) return null;
    let s = String(raw).trim();
    if (!s) return null;

    // Strip optional leading "+" or trailing "%" (handled via options)
    s = s.replace(/,/g, '').replace(/\s+/g, ' ');
    let isPercent = false;
    if (s.endsWith('%')) {
      isPercent = true;
      s = s.slice(0, -1).trim();
    }

    // Mixed number: e.g. "-2 3/4" or "1 1/2"
    const mixedMatch = s.match(/^([+-]?\d+)\s+(\d+)\s*\/\s*(\d+)$/);
    if (mixedMatch) {
      const whole = parseInt(mixedMatch[1], 10);
      const num = parseInt(mixedMatch[2], 10);
      const den = parseInt(mixedMatch[3], 10);
      if (den === 0) return null;
      const sign = mixedMatch[1].startsWith('-') ? -1 : 1;
      const f = new Frac(sign * (Math.abs(whole) * den + num), den);
      return isPercent && options.percentAsRatio ? f.div(100) : f;
    }

    // Simple fraction: e.g. "-3/4"
    const fracMatch = s.match(/^([+-]?\d+(?:\.\d+)?)\s*\/\s*([+-]?\d+(?:\.\d+)?)$/);
    if (fracMatch) {
      const num = Number(fracMatch[1]);
      const den = Number(fracMatch[2]);
      if (!Number.isFinite(num) || !Number.isFinite(den) || den === 0) return null;
      const f = new Frac(num, den);
      return isPercent && options.percentAsRatio ? f.div(100) : f;
    }

    // Plain integer or decimal
    if (/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(s)) {
      const num = Number(s);
      if (!Number.isFinite(num)) return null;
      const f = new Frac(num, 1);
      return isPercent && options.percentAsRatio ? f.div(100) : f;
    }

    return null;
  }

  /**
   * Normalize algebraic or list answers (e.g., "2, -3" or "3x + 5" or "x > 4")
   */
  function normalizeExpr(str) {
    return String(str)
      .toLowerCase()
      .replace(/\s+/g, '')
      .replace(/\*/g, '')
      .replace(/−/g, '-')
      .replace(/×/g, '')
      .replace(/\+\-/g, '-');
  }

  /**
   * Compare user's raw string against a problem's expected answer specification.
   * Supports types: 'number' | 'frac' | 'list' | 'expr' | 'ineq' | 'pair' | 'choice'
   */
  function checkAnswer(userRaw, problem) {
    const raw = String(userRaw || '').trim();
    if (!raw) return { valid: false, correct: false, reason: 'empty' };

    const type = problem.answerType || 'number';

    if (type === 'choice') {
      const normU = raw.toLowerCase();
      const normA = String(problem.answer).trim().toLowerCase();
      return { valid: true, correct: normU === normA };
    }

    if (type === 'number' || type === 'frac') {
      const userFrac = parseFractionString(raw, problem.parseOptions || {});
      if (!userFrac) {
        return { valid: false, correct: false, reason: 'unparseable' };
      }
      const expectedFrac = Frac.from(problem.answer);
      if (problem.tolerance !== undefined) {
        const diff = Math.abs(userFrac.toNumber() - expectedFrac.toNumber());
        return { valid: true, correct: diff <= problem.tolerance, parsed: userFrac };
      }
      return { valid: true, correct: userFrac.equals(expectedFrac), parsed: userFrac };
    }

    if (type === 'list') {
      // Order-independent list of numbers/fractions (e.g. roots "2, -3" or factors)
      const parts = raw
        .replace(/^[\[\(]|[\]\)]$/g, '')
        .split(/[,;]+/)
        .map((p) => parseFractionString(p.trim()))
        .filter(Boolean);
      const expected = problem.answer.map((a) => Frac.from(a));
      if (parts.length !== expected.length) {
        return { valid: parts.length > 0, correct: false, parsed: parts };
      }
      const used = new Array(expected.length).fill(false);
      for (const p of parts) {
        const idx = expected.findIndex((e, i) => !used[i] && e.equals(p));
        if (idx === -1) return { valid: true, correct: false, parsed: parts };
        used[idx] = true;
      }
      return { valid: true, correct: true, parsed: parts };
    }

    if (type === 'pair') {
      // Ordered pair "(x, y)" or "x, y"
      const cleaned = raw.replace(/^[\(\[]|[\)\]]$/g, '');
      const parts = cleaned.split(/[,;]+/).map((p) => parseFractionString(p.trim()));
      if (parts.length !== 2 || !parts[0] || !parts[1]) {
        return { valid: false, correct: false, reason: 'unparseable' };
      }
      const exp0 = Frac.from(problem.answer[0]);
      const exp1 = Frac.from(problem.answer[1]);
      return {
        valid: true,
        correct: parts[0].equals(exp0) && parts[1].equals(exp1),
        parsed: parts,
      };
    }

    if (type === 'ineq') {
      // Inequality like "x > 3" or "x <= -2"
      const mU = raw.replace(/\s+/g, '').match(/^([a-z])?(<=|>=|<|>|≤|≥)([+-]?\d+(?:\.\d+)?(?:\/\d+)?)$/i);
      const mE = String(problem.answer).replace(/\s+/g, '').match(/^([a-z])?(<=|>=|<|>|≤|≥)([+-]?\d+(?:\.\d+)?(?:\/\d+)?)$/i);
      if (!mU || !mE) return { valid: false, correct: false, reason: 'unparseable' };
      const opMap = { '≤': '<=', '≥': '>=' };
      const opU = opMap[mU[2]] || mU[2];
      const opE = opMap[mE[2]] || mE[2];
      const valU = parseFractionString(mU[3]);
      const valE = parseFractionString(mE[3]);
      if (!valU || !valE) return { valid: false, correct: false, reason: 'unparseable' };
      return { valid: true, correct: opU === opE && valU.equals(valE), parsed: { op: opU, val: valU } };
    }

    if (type === 'expr') {
      const normU = normalizeExpr(raw);
      const acceptable = Array.isArray(problem.acceptableAnswers)
        ? problem.acceptableAnswers
        : [problem.answer];
      const correct = acceptable.some((a) => normalizeExpr(a) === normU);
      return { valid: true, correct };
    }

    return { valid: false, correct: false };
  }

  /**
   * Format a linear term like +3x, -x, or empty if 0.
   */
  function fmtCoeff(c, variable = 'x', isFirst = false) {
    if (c === 0) return '';
    const abs = Math.abs(c);
    const numStr = abs === 1 && variable ? '' : String(abs);
    if (isFirst) {
      return (c < 0 ? '-' : '') + numStr + variable;
    }
    return (c < 0 ? ' - ' : ' + ') + numStr + variable;
  }

  function fmtConst(c, isFirst = false) {
    if (c === 0) return isFirst ? '0' : '';
    if (isFirst) return String(c);
    return c < 0 ? ` - ${Math.abs(c)}` : ` + ${c}`;
  }

  const MathCore = {
    gcd,
    lcm,
    randInt,
    randNonZero,
    pick,
    shuffle,
    primeFactorize,
    formatPrimeFactors,
    nCr,
    nPr,
    Frac,
    parseFractionString,
    normalizeExpr,
    checkAnswer,
    fmtCoeff,
    fmtConst,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = MathCore;
  } else {
    root.MathForge = root.MathForge || {};
    root.MathForge.Core = MathCore;
  }
})(typeof window !== 'undefined' ? window : globalThis);
