/**
 * MathForge Offline Math Tutor ("Maths Instead of AI")
 * - Algebraic & numeric misconception detector
 * - 3-tier scaffolding hint engine
 * - Constructive step-by-step derivation renderer
 * - Procedural SVG mathematical visualizers (number line, fraction bars, balance scale, coordinate plane, right triangle)
 */
(function (root) {
  'use strict';

  const Core =
    typeof module !== 'undefined' && module.exports
      ? require('./math-core.js')
      : root.MathForge.Core;

  /**
   * Diagnose a wrong answer using mathematical rules instead of an LLM.
   * Returns { tag, message } explaining *why* the user's answer likely occurred.
   */
  function diagnoseError(userRaw, checkResult, problem) {
    if (!checkResult.valid) {
      if (checkResult.reason === 'empty') {
        return { tag: 'Empty Input', message: 'Type an answer first, or use a Hint if you want a nudge.' };
      }
      const typeHints = {
        frac: 'Enter an integer, decimal, or fraction like 3/4 or -1 1/2.',
        number: 'Enter a number (e.g. 42, -7, 3.5, or 3/4).',
        pair: 'Enter an ordered pair like (3, -2).',
        list: 'Separate multiple values with a comma, like: 2, -5.',
        ineq: 'Enter an inequality like x > 4 or x <= -3.',
      };
      return {
        tag: 'Format Check',
        message: typeHints[problem.answerType] || 'Check your input format and try again.',
      };
    }

    // 1. Problem-specific mathematical misconception checks
    if (Array.isArray(problem.misconceptions)) {
      for (const m of problem.misconceptions) {
        try {
          const msg = m(checkResult.parsed, userRaw, problem);
          if (msg) {
            return { tag: 'Misconception Spotted', message: msg };
          }
        } catch (_) {
          // Ignore diagnostic errors
        }
      }
    }

    // 2. Universal numeric/fractional diagnostics
    if (
      (problem.answerType === 'number' || problem.answerType === 'frac') &&
      checkResult.parsed instanceof Core.Frac
    ) {
      const u = checkResult.parsed;
      const e = Core.Frac.from(problem.answer);

      if (!e.equals(0) && u.neg().equals(e)) {
        return {
          tag: 'Sign Flip',
          message: `Your magnitude (${u.abs().toString()}) is spot-on, but the sign is flipped! Check positive vs. negative rules.`,
        };
      }

      if (!e.equals(0) && !e.isInteger() && u.mul(e).equals(1)) {
        return {
          tag: 'Reciprocal',
          message: `You entered the reciprocal (${u.toString()} instead of ${e.toString()}). Check numerator and denominator order!`,
        };
      }

      if (!e.equals(0) && (u.equals(e.mul(10)) || u.equals(e.div(10)) || u.equals(e.mul(100)) || u.equals(e.div(100)))) {
        return {
          tag: 'Place Value / Scale',
          message: `You're off by a factor of 10 or 100. Double-check decimal points or percent conversions (÷ 100).`,
        };
      }

      const diff = Math.abs(u.toNumber() - e.toNumber());
      if (diff > 0 && diff <= 2 && e.isInteger() && u.isInteger()) {
        return {
          tag: 'Arithmetic Slip',
          message: `Very close! You're only off by ${diff}. Re-check your final addition or subtraction step.`,
        };
      }
    }

    return {
      tag: 'Review Steps',
      message: `Not quite — walk through the step-by-step breakdown below to see how the pieces fit together.`,
    };
  }

  /**
   * Procedural SVG visualizers for offline geometric/visual intuition.
   */
  function renderVisualSVG(visual) {
    if (!visual) return '';

    if (visual.type === 'numberline') {
      const { min, max, start, jump, target } = visual;
      const W = 420;
      const H = 96;
      const pad = 28;
      const span = Math.max(1, max - min);
      const toX = (v) => pad + ((v - min) / span) * (W - 2 * pad);

      let ticks = '';
      const step = span > 16 ? Math.ceil(span / 10) : 1;
      for (let v = min; v <= max; v += step) {
        const x = toX(v);
        ticks += `<line x1="${x}" y1="54" x2="${x}" y2="64" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.5"/>`;
        ticks += `<text x="${x}" y="80" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.75">${v}</text>`;
      }

      const x1 = toX(start);
      const x2 = toX(target);
      const midX = (x1 + x2) / 2;
      const arcY = 18;
      const label = jump >= 0 ? `+${jump}` : `${jump}`;

      return `
        <svg viewBox="0 0 ${W} ${H}" class="tutor-svg" aria-label="Number line diagram">
          <line x1="${pad - 10}" y1="59" x2="${W - pad + 10}" y2="59" stroke="currentColor" stroke-opacity="0.5" stroke-width="2"/>
          ${ticks}
          <path d="M ${x1} 55 Q ${midX} ${arcY} ${x2} 55" fill="none" stroke="var(--accent)" stroke-width="2.2" stroke-dasharray="4 3"/>
          <text x="${midX}" y="${arcY + 12}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--accent)">${label}</text>
          <circle cx="${x1}" cy="59" r="5" fill="var(--text-muted)"/>
          <circle cx="${x2}" cy="59" r="5.5" fill="var(--accent)"/>
        </svg>`;
    }

    if (visual.type === 'fractionBar') {
      // visual.bars = [{ num, den, label, color }]
      const W = 400;
      const rowH = 38;
      const H = visual.bars.length * rowH + 10;
      let rows = '';
      visual.bars.forEach((bar, idx) => {
        const y = idx * rowH + 8;
        const barW = 280;
        const x0 = 95;
        const cellW = barW / bar.den;
        rows += `<text x="8" y="${y + 18}" font-size="13" font-weight="600" fill="currentColor">${bar.label}</text>`;
        for (let i = 0; i < bar.den; i++) {
          const filled = i < bar.num;
          const fill = filled ? (bar.color || 'var(--accent)') : 'transparent';
          const op = filled ? '0.82' : '1';
          rows += `<rect x="${x0 + i * cellW}" y="${y}" width="${cellW}" height="24" fill="${fill}" fill-opacity="${op}" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.2"/>`;
        }
      });
      return `<svg viewBox="0 0 ${W} ${H}" class="tutor-svg" aria-label="Fraction bar diagram">${rows}</svg>`;
    }

    if (visual.type === 'balance') {
      const { left, right } = visual;
      return `
        <svg viewBox="0 0 380 110" class="tutor-svg" aria-label="Algebra balance scale">
          <polygon points="190,72 172,102 208,102" fill="var(--accent)" fill-opacity="0.25" stroke="var(--accent)" stroke-width="2"/>
          <line x1="65" y1="68" x2="315" y2="68" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
          <rect x="45" y="30" width="115" height="34" rx="8" fill="var(--surface-2)" stroke="var(--border)" stroke-width="1.5"/>
          <text x="102" y="52" text-anchor="middle" font-size="14" font-weight="700" fill="currentColor">${left}</text>
          <rect x="220" y="30" width="115" height="34" rx="8" fill="var(--surface-2)" stroke="var(--border)" stroke-width="1.5"/>
          <text x="277" y="52" text-anchor="middle" font-size="14" font-weight="700" fill="currentColor">${right}</text>
          <text x="190" y="52" text-anchor="middle" font-size="16" font-weight="700" fill="var(--accent)">=</text>
        </svg>`;
    }

    if (visual.type === 'grid') {
      // Coordinate grid from -6..6 with points & optional line
      const S = 220;
      const range = visual.range || 6;
      const toPx = (v) => (S / 2) + (v / range) * (S / 2 - 16);
      const toPy = (v) => (S / 2) - (v / range) * (S / 2 - 16);

      let lines = '';
      for (let i = -range; i <= range; i++) {
        const px = toPx(i);
        const py = toPy(i);
        const isAxis = i === 0;
        const op = isAxis ? '0.55' : '0.12';
        const sw = isAxis ? '1.6' : '1';
        lines += `<line x1="${px}" y1="12" x2="${px}" y2="${S - 12}" stroke="currentColor" stroke-opacity="${op}" stroke-width="${sw}"/>`;
        lines += `<line x1="12" y1="${py}" x2="${S - 12}" y2="${py}" stroke="currentColor" stroke-opacity="${op}" stroke-width="${sw}"/>`;
      }

      let lineSvg = '';
      if (visual.line) {
        const { m, b } = visual.line;
        const xA = -range;
        const xB = range;
        lineSvg = `<line x1="${toPx(xA)}" y1="${toPy(m * xA + b)}" x2="${toPx(xB)}" y2="${toPy(m * xB + b)}" stroke="var(--accent)" stroke-width="2" stroke-opacity="0.75"/>`;
      }

      let pts = '';
      (visual.points || []).forEach((pt) => {
        const cx = toPx(pt.x);
        const cy = toPy(pt.y);
        pts += `<circle cx="${cx}" cy="${cy}" r="4.5" fill="var(--accent)"/>`;
        pts += `<text x="${cx + 7}" y="${cy - 5}" font-size="10.5" font-weight="600" fill="currentColor">(${pt.x}, ${pt.y})</text>`;
      });

      return `<svg viewBox="0 0 ${S} ${S}" class="tutor-svg tutor-svg-square" aria-label="Coordinate plane">${lines}${lineSvg}${pts}</svg>`;
    }

    if (visual.type === 'triangle') {
      const { aLabel, bLabel, cLabel } = visual;
      return `
        <svg viewBox="0 0 260 150" class="tutor-svg" aria-label="Right triangle diagram">
          <polygon points="55,120 205,120 55,30" fill="var(--accent)" fill-opacity="0.12" stroke="var(--accent)" stroke-width="2.2"/>
          <rect x="55" y="106" width="14" height="14" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
          <text x="42" y="78" text-anchor="end" font-size="13" font-weight="700" fill="currentColor">${aLabel}</text>
          <text x="130" y="138" text-anchor="middle" font-size="13" font-weight="700" fill="currentColor">${bLabel}</text>
          <text x="142" y="68" text-anchor="start" font-size="13" font-weight="700" fill="var(--accent)">${cLabel}</text>
        </svg>`;
    }

    if (visual.type === 'factorTree') {
      const { n, factors } = visual;
      const leaves = [];
      (factors || []).forEach((f) => {
        for (let i = 0; i < f.exp; i++) leaves.push(f.prime);
      });
      const W = Math.max(260, leaves.length * 56 + 40);
      const cx = W / 2;
      let branches = '';
      leaves.forEach((p, idx) => {
        const lx = ((idx + 1) / (leaves.length + 1)) * (W - 40) + 20;
        branches += `<line x1="${cx}" y1="34" x2="${lx}" y2="86" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.8"/>`;
        branches += `<circle cx="${lx}" cy="96" r="16" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.8"/>`;
        branches += `<text x="${lx}" y="101" text-anchor="middle" font-size="13" font-weight="700" fill="var(--accent)">${p}</text>`;
      });
      return `
        <svg viewBox="0 0 ${W} 126" class="tutor-svg" aria-label="Prime factor diagram">
          ${branches}
          <rect x="${cx - 28}" y="10" width="56" height="28" rx="8" fill="var(--surface-2)" stroke="var(--border)" stroke-width="1.6"/>
          <text x="${cx}" y="29" text-anchor="middle" font-size="14" font-weight="800" fill="currentColor">${n}</text>
        </svg>`;
    }

    return '';
  }

  /**
   * Context-aware quick symbol chips for the answer input bar.
   */
  function getKeypadSymbols(answerType) {
    switch (answerType) {
      case 'frac':
        return ['-', '/', ' '];
      case 'pair':
        return ['-', '(', ', ', ')'];
      case 'list':
        return ['-', ', '];
      case 'ineq':
        return ['x ', '<', '>', '<=', '>=', '-'];
      case 'expr':
        return ['x', ' + ', ' - ', '-'];
      default:
        return ['-'];
    }
  }

  const Tutor = {
    diagnoseError,
    renderVisualSVG,
    getKeypadSymbols,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Tutor;
  } else {
    root.MathForge = root.MathForge || {};
    root.MathForge.Tutor = Tutor;
  }
})(typeof window !== 'undefined' ? window : globalThis);
