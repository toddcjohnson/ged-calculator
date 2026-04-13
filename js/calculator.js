/**
 * calculator.js
 * Core expression state machine. Returns computation trace objects.
 * Depends on math.js being loaded globally.
 */

'use strict';

const Calculator = (() => {
  // ── State ─────────────────────────────────────────────────
  let state = {
    expression: '',       // raw expression string (display)
    internalExpr: '',     // math.js-evaluable expression
    result: '0',
    lastTrace: null,
    memory: 0,
    awaitingOperand: false,
    parenDepth: 0,
    justEvaluated: false,
  };

  // Map display operators → math.js operators
  const OP_MAP = { '÷': '/', '×': '*', '−': '-', '+': '+' };

  // ── Helpers ───────────────────────────────────────────────
  function toMathExpr(expr) {
    return expr
      .replace(/÷/g, '/')
      .replace(/×/g, '*')
      .replace(/−/g, '-');
  }

  function formatNumber(n) {
    if (!isFinite(n)) return 'Error';
    // Avoid scientific notation for reasonable numbers
    if (Math.abs(n) >= 1e-6 && Math.abs(n) < 1e13) {
      // Up to 10 significant digits, trim trailing zeros
      let s = parseFloat(n.toPrecision(10)).toString();
      return s;
    }
    return n.toString();
  }

  function getState() {
    return {
      expression:   state.expression,
      internalExpr: state.internalExpr,
      result:       state.result,
      lastTrace:    state.lastTrace,
      memory:       state.memory,
      justEvaluated:state.justEvaluated,
      parenDepth:   state.parenDepth,
    };
  }

  function reciprocal() {
    _applyUnary(
      val => 1 / val,
      val => `1/(${_displayVal()})`,
      val => `1/(${state.internalExpr})`,
      null
    );
  }

  // ── Actions ───────────────────────────────────────────────
  function digit(value) {
    if (state.justEvaluated) {
      // Start fresh expression after evaluation if digit pressed
      state.expression = '';
      state.internalExpr = '';
      state.justEvaluated = false;
    }
    state.expression += value;
    state.internalExpr += value;
    state.awaitingOperand = false;
    _updateLiveResult();
  }

  function decimal() {
    if (state.justEvaluated) {
      state.expression = '0';
      state.internalExpr = '0';
      state.justEvaluated = false;
    }
    // Don't allow double decimals in current number segment
    const parts = state.expression.split(/[+\-×÷]/);
    const last = parts[parts.length - 1];
    if (last.includes('.')) return;
    if (!last || /[+\-×÷]$/.test(state.expression)) {
      state.expression += '0';
      state.internalExpr += '0';
    }
    state.expression += '.';
    state.internalExpr += '.';
    _updateLiveResult();
  }

  function operator(op) {
    state.justEvaluated = false;
    // Replace trailing operator rather than doubling
    if (/[+\-×÷]$/.test(state.expression.trimEnd())) {
      state.expression = state.expression.trimEnd().slice(0, -1) + op;
      state.internalExpr = state.internalExpr.trimEnd().slice(0, -1) + OP_MAP[op];
    } else {
      state.expression += op;
      state.internalExpr += OP_MAP[op];
    }
    state.awaitingOperand = true;
  }

  function parenOpen() {
    state.expression += '(';
    state.internalExpr += '(';
    state.parenDepth++;
    state.justEvaluated = false;
  }

  function parenClose() {
    if (state.parenDepth <= 0) return;
    state.expression += ')';
    state.internalExpr += ')';
    state.parenDepth--;
    _updateLiveResult();
  }

  function clear() {
    state.expression = '';
    state.internalExpr = '';
    state.result = '0';
    state.lastTrace = null;
    state.awaitingOperand = false;
    state.parenDepth = 0;
    state.justEvaluated = false;
  }

  function negate() {
    if (!state.expression || state.expression === '0') return;
    // If the result is a plain number, negate it
    try {
      const val = math.evaluate(toMathExpr(state.expression));
      if (typeof val === 'number') {
        const negated = -val;
        state.expression = formatNumber(negated);
        state.internalExpr = formatNumber(negated);
        state.result = formatNumber(negated);
      }
    } catch(e) {/* ignore */}
  }

  function percent() {
    try {
      const val = math.evaluate(toMathExpr(state.expression));
      const pct = val / 100;
      state.expression = formatNumber(pct);
      state.internalExpr = formatNumber(pct);
      state.result = formatNumber(pct);
      state.lastTrace = _buildPercentTrace(val, pct);
      state.justEvaluated = true;
    } catch(e) {/* ignore */}
  }

  function equals() {
    if (!state.internalExpr) return;
    try {
      const raw = math.evaluate(toMathExpr(state.internalExpr));
      const result = formatNumber(raw);
      const trace = _buildTrace(state.expression, raw);
      state.lastTrace = trace;
      state.expression = state.expression + ' =';
      state.result = result;
      state.justEvaluated = true;
      state.awaitingOperand = false;
      return { result, trace };
    } catch(e) {
      state.result = 'Error';
      state.lastTrace = null;
      state.justEvaluated = true;
      return { result: 'Error', trace: null };
    }
  }

  // ── Scientific operations ─────────────────────────────────
  function square() {
    _applyUnary(
      val => val * val,
      val => `(${_displayVal()})²`,
      val => `(${state.internalExpr})^2`,
      _buildSquareTrace
    );
  }

  function cube() {
    _applyUnary(
      val => val * val * val,
      val => `(${_displayVal()})³`,
      val => `(${state.internalExpr})^3`,
      _buildCubeTrace
    );
  }

  function power() {
    // Append ^ to expression — user types exponent next
    state.expression += '^';
    state.internalExpr += '^';
    state.awaitingOperand = true;
    state.justEvaluated = false;
  }

  function sqrt() {
    _applyUnary(
      val => Math.sqrt(val),
      val => `√(${_displayVal()})`,
      val => `sqrt(${state.internalExpr})`,
      _buildSqrtTrace
    );
  }

  function cubeRoot() {
    _applyUnary(
      val => Math.cbrt(val),
      val => `∛(${_displayVal()})`,
      val => `cbrt(${state.internalExpr})`,
      null
    );
  }

  function pi() {
    digit(Math.PI.toString());
  }

  function abs() {
    _applyUnary(
      val => Math.abs(val),
      val => `|${_displayVal()}|`,
      val => `abs(${state.internalExpr})`,
      null
    );
  }

  function log10() {
    _applyUnary(
      val => Math.log10(val),
      val => `log(${_displayVal()})`,
      val => `log10(${state.internalExpr})`,
      null
    );
  }

  function ln() {
    _applyUnary(
      val => Math.log(val),
      val => `ln(${_displayVal()})`,
      val => `log(${state.internalExpr})`,
      null
    );
  }

  function sin() {
    _applyUnary(
      val => Math.sin(val * Math.PI / 180), // degrees
      val => `sin(${_displayVal()}°)`,
      val => `sin(${state.internalExpr} deg)`,
      null
    );
  }

  function cos() {
    _applyUnary(
      val => Math.cos(val * Math.PI / 180),
      val => `cos(${_displayVal()}°)`,
      val => `cos(${state.internalExpr} deg)`,
      null
    );
  }

  function tan() {
    _applyUnary(
      val => Math.tan(val * Math.PI / 180),
      val => `tan(${_displayVal()}°)`,
      val => `tan(${state.internalExpr} deg)`,
      null
    );
  }

  function memStore() {
    try {
      const val = math.evaluate(toMathExpr(state.internalExpr));
      state.memory = typeof val === 'number' ? val : 0;
    } catch(e) {/* ignore */}
  }

  function memRecall() {
    digit(formatNumber(state.memory));
  }

  // ── Fraction-specific ─────────────────────────────────────
  function insertFraction(whole, num, den) {
    if (state.justEvaluated) {
      state.expression = '';
      state.internalExpr = '';
      state.justEvaluated = false;
    }
    const display = whole
      ? `${whole} ${num}/${den}`
      : `${num}/${den}`;
    const internal = whole
      ? `(${whole}+${num}/${den})`
      : `(${num}/${den})`;
    state.expression += display;
    state.internalExpr += internal;
    _updateLiveResult();
  }

  function simplify() {
    try {
      const val = math.evaluate(toMathExpr(state.internalExpr));
      const frac = math.fraction(val);
      const display = _formatFrac(frac);
      const trace = _buildSimplifyTrace(state.expression, frac);
      state.expression = display + ' =';
      state.result = display;
      state.lastTrace = trace;
      state.justEvaluated = true;
      return { result: display, trace };
    } catch(e) {
      return { result: 'Error', trace: null };
    }
  }

  function toDecimal() {
    try {
      const val = math.evaluate(toMathExpr(state.internalExpr));
      const result = formatNumber(val);
      state.result = result;
      state.expression = state.expression + ' = ' + result;
      state.justEvaluated = true;
      return { result };
    } catch(e) {
      return { result: 'Error' };
    }
  }

  function toPercent() {
    try {
      const val = math.evaluate(toMathExpr(state.internalExpr));
      const pct = formatNumber(val * 100) + '%';
      state.result = pct;
      state.expression = state.expression + ' = ' + pct;
      state.justEvaluated = true;
      return { result: pct };
    } catch(e) {
      return { result: 'Error' };
    }
  }

  function mixedNumber() {
    try {
      const val = math.evaluate(toMathExpr(state.internalExpr));
      const frac = math.fraction(val);
      let display;
      const whole = Math.floor(Math.abs(frac.n / frac.d));
      const rem = Math.abs(frac.n) % frac.d;
      const sign = frac.s < 0 ? '-' : '';
      if (whole === 0) {
        display = `${sign}${frac.n}/${frac.d}`;
      } else if (rem === 0) {
        display = `${sign}${whole}`;
      } else {
        display = `${sign}${whole} ${rem}/${frac.d}`;
      }
      state.result = display;
      state.expression = state.expression + ' = ' + display;
      state.justEvaluated = true;
      return { result: display };
    } catch(e) {
      return { result: 'Error' };
    }
  }

  function computeLCD(a, b) {
    function gcd(x, y) { return y === 0 ? x : gcd(y, x % y); }
    const lcd = (a * b) / gcd(a, b);
    return lcd;
  }

  function computeGCD(a, b) {
    function gcd(x, y) { return y === 0 ? x : gcd(y, x % y); }
    return gcd(Math.abs(a), Math.abs(b));
  }

  // ── Private helpers ───────────────────────────────────────
  function _displayVal() {
    return state.expression;
  }

  function _applyUnary(mathFn, displayFn, internalFn, traceFn) {
    try {
      const val = math.evaluate(toMathExpr(state.internalExpr));
      const result = mathFn(val);
      if (!isFinite(result)) {
        state.result = 'Error';
        state.justEvaluated = true;
        return;
      }
      const newDisplay = displayFn(val);
      const trace = traceFn ? traceFn(val, result) : null;
      state.expression = newDisplay + ' =';
      state.internalExpr = formatNumber(result);
      state.result = formatNumber(result);
      state.lastTrace = trace;
      state.justEvaluated = true;
      return { result: formatNumber(result), trace };
    } catch(e) {
      state.result = 'Error';
      state.justEvaluated = true;
    }
  }

  function _updateLiveResult() {
    try {
      const val = math.evaluate(toMathExpr(state.internalExpr));
      if (typeof val === 'number' && isFinite(val)) {
        state.result = formatNumber(val);
      }
    } catch(e) {/* expression incomplete, don't update */}
  }

  function _formatFrac(frac) {
    if (frac.d === 1) return frac.n.toString();
    return `${frac.n}/${frac.d}`;
  }

  // ── Trace builders ────────────────────────────────────────
  function _buildTrace(expression, result) {
    // Detect operation type and build appropriate trace
    const expr = expression.trim().replace(/ =$/, '');

    // Fraction addition/subtraction
    const fracAddMatch = expr.match(/^(.+?\/\d+)\s*([+−])\s*(.+?\/\d+)$/);
    if (fracAddMatch) {
      return _buildFracArithTrace(fracAddMatch[1], fracAddMatch[2], fracAddMatch[3], result);
    }

    // Percentage "of" pattern: e.g. 25% of 80 was computed as 0.25*80
    // Generic PEMDAS trace
    return _buildGenericTrace(expr, result);
  }

  function _buildGenericTrace(expr, result) {
    const steps = [];
    steps.push({ action: 'read', text: `You entered: ${expr}` });

    // Check for operators and explain PEMDAS
    const hasParens = expr.includes('(');
    const hasMulDiv = /[×÷\*\/]/.test(expr);
    const hasAddSub = /[+−\-]/.test(expr.replace(/^\-/, '')); // ignore leading minus

    if (hasParens) {
      steps.push({ action: 'parens', text: 'First, calculate inside the parentheses ( ).' });
    }
    if (hasMulDiv && hasAddSub) {
      steps.push({ action: 'pemdas', text: 'Remember PEMDAS: multiplication and division happen before addition and subtraction.' });
    }
    steps.push({ action: 'result', text: `Answer: ${formatNumber(result)}` });

    return {
      expression: expr,
      result: formatNumber(result),
      resultDecimal: result,
      steps,
      type: 'generic'
    };
  }

  function _buildFracArithTrace(frac1, op, frac2, result) {
    const steps = [];
    const [n1, d1] = frac1.trim().split('/').map(Number);
    const [n2, d2] = frac2.trim().split('/').map(Number);
    const opWord = op === '+' ? 'adding' : 'subtracting';
    const opSymbol = op;

    steps.push({ action: 'identify', text: `You are ${opWord} two fractions: ${frac1.trim()} and ${frac2.trim()}.` });

    if (d1 === d2) {
      steps.push({ action: 'same_den', text: `Great news! Both fractions already have the same denominator (${d1}).` });
      const newN = op === '+' ? n1 + n2 : n1 - n2;
      steps.push({ action: 'operate', text: `${opSymbol === '+' ? 'Add' : 'Subtract'} the numerators: ${n1} ${opSymbol} ${n2} = ${newN}. Keep the denominator ${d1}.` });
    } else {
      function gcd(a, b) { return b === 0 ? a : gcd(b, a % b); }
      const lcd = (d1 * d2) / gcd(d1, d2);
      steps.push({ action: 'find_lcd', text: `The denominators are different (${d1} and ${d2}). Find the LCD (Least Common Denominator): LCD = ${lcd}.` });
      const mult1 = lcd / d1;
      const mult2 = lcd / d2;
      const newN1 = n1 * mult1;
      const newN2 = n2 * mult2;
      steps.push({ action: 'convert', text: `Convert ${frac1.trim()}: multiply top and bottom by ${mult1} → ${newN1}/${lcd}.` });
      steps.push({ action: 'convert', text: `Convert ${frac2.trim()}: multiply top and bottom by ${mult2} → ${newN2}/${lcd}.` });
      const sumN = opSymbol === '+' ? newN1 + newN2 : newN1 - newN2;
      steps.push({ action: 'operate', text: `${opSymbol === '+' ? 'Add' : 'Subtract'} the numerators: ${newN1} ${opSymbol} ${newN2} = ${sumN}. Denominator stays ${lcd}. Result: ${sumN}/${lcd}.` });
    }

    // Simplify if possible
    try {
      const frac = math.fraction(result);
      const simplified = _formatFrac(frac);
      if (simplified !== formatNumber(result)) {
        steps.push({ action: 'simplify', text: `Simplify if possible: ${simplified}.` });
      }
    } catch(e) {/* skip */}

    steps.push({ action: 'result', text: `Answer: ${formatNumber(result)}` });

    return { expression: `${frac1} ${op} ${frac2}`, result: formatNumber(result), resultDecimal: result, steps, type: 'fractionArith' };
  }

  function _buildSquareTrace(val, result) {
    const steps = [
      { action: 'identify', text: `Squaring a number means multiplying it by itself.` },
      { action: 'compute', text: `${val} × ${val} = ${result}` },
      { action: 'result', text: `Answer: ${result}` }
    ];
    return { expression: `${val}²`, result: formatNumber(result), resultDecimal: result, steps, type: 'square' };
  }

  function _buildCubeTrace(val, result) {
    const steps = [
      { action: 'identify', text: `Cubing means multiplying the number by itself three times.` },
      { action: 'compute', text: `${val} × ${val} × ${val} = ${result}` },
      { action: 'result', text: `Answer: ${result}` }
    ];
    return { expression: `${val}³`, result: formatNumber(result), resultDecimal: result, steps, type: 'cube' };
  }

  function _buildSqrtTrace(val, result) {
    const perfect = Number.isInteger(result);
    const steps = [
      { action: 'identify', text: `The square root asks: "What number times itself equals ${val}?"` },
    ];
    if (perfect) {
      steps.push({ action: 'perfect', text: `${val} is a perfect square! ${result} × ${result} = ${val}.` });
    } else {
      steps.push({ action: 'estimate', text: `${val} is not a perfect square. Use the calculator to get a decimal approximation.` });
    }
    steps.push({ action: 'result', text: `Answer: √${val} ≈ ${formatNumber(result)}` });
    return { expression: `√${val}`, result: formatNumber(result), resultDecimal: result, steps, type: 'sqrt' };
  }

  function _buildPercentTrace(val, pct) {
    const steps = [
      { action: 'identify', text: `Converting ${val} to a percentage.` },
      { action: 'compute', text: `Divide by 100: ${val} ÷ 100 = ${pct}` },
      { action: 'tip', text: `As a decimal, ${val}% = ${pct}. Use this when finding a "percent of" a number.` },
      { action: 'result', text: `Answer: ${formatNumber(pct)}` }
    ];
    return { expression: `${val}%`, result: formatNumber(pct), resultDecimal: pct, steps, type: 'percent' };
  }

  function _buildSimplifyTrace(expr, frac) {
    function gcd(a, b) { return b === 0 ? a : gcd(b, a % b); }
    const steps = [
      { action: 'identify', text: `Simplifying a fraction means dividing the top and bottom by the same number until you can't anymore.` },
      { action: 'gcd', text: `Find the GCD (Greatest Common Divisor) of the numerator and denominator.` },
      { action: 'result', text: `Simplified: ${_formatFrac(frac)}` }
    ];
    return { expression: expr, result: _formatFrac(frac), steps, type: 'simplify' };
  }

  // ── Public API ────────────────────────────────────────────
  return {
    digit, decimal, operator, parenOpen, parenClose,
    clear, negate, percent, equals,
    square, cube, power, sqrt, cubeRoot,
    pi, abs, log10, ln, sin, cos, tan,
    reciprocal,
    memStore, memRecall,
    insertFraction, simplify, toDecimal, toPercent,
    mixedNumber, computeLCD, computeGCD,
    getState, formatNumber,
  };
})();
