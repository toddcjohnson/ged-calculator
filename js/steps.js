/**
 * steps.js
 * Step-by-step explanation strategy functions.
 * All functions return a trace object: { expression, result, steps[], type }
 */

'use strict';

const Steps = (() => {

  function buildPercentOfTrace(pct, whole, result) {
    const decimal = pct / 100;
    return {
      expression: `${pct}% of ${whole}`,
      result: Calculator.formatNumber(result),
      steps: [
        { action: 'identify', text: `You want to find ${pct}% of ${whole}.` },
        { action: 'identify', text: `"Percent" means "per hundred." So ${pct}% = ${pct} ÷ 100 = ${decimal}.` },
        { action: 'compute',  text: `Multiply: ${decimal} × ${whole} = ${Calculator.formatNumber(result)}` },
        { action: 'tip',      text: `GED Tip: The "% of" formula is always: (percent ÷ 100) × whole.` },
        { action: 'result',   text: `Answer: ${Calculator.formatNumber(result)}` },
      ],
      type: 'percentOf'
    };
  }

  function buildIsOfTrace(part, total, result) {
    return {
      expression: `${part} is what % of ${total}?`,
      result: Calculator.formatNumber(result) + '%',
      steps: [
        { action: 'identify', text: `You want to know: "${part} is what percent of ${total}?"` },
        { action: 'identify', text: `Use the "is/of" formula: Percent = (is ÷ of) × 100` },
        { action: 'compute',  text: `Plug in: (${part} ÷ ${total}) × 100` },
        { action: 'compute',  text: `${part} ÷ ${total} = ${Calculator.formatNumber(part/total)}` },
        { action: 'compute',  text: `${Calculator.formatNumber(part/total)} × 100 = ${Calculator.formatNumber(result)}%` },
        { action: 'result',   text: `Answer: ${Calculator.formatNumber(result)}%` },
      ],
      type: 'isOf'
    };
  }

  function buildPercentChangeTrace(oldVal, newVal, change) {
    const diff = newVal - oldVal;
    const direction = diff >= 0 ? 'increase' : 'decrease';
    return {
      expression: `% change from ${oldVal} to ${newVal}`,
      result: Calculator.formatNumber(change) + '%',
      steps: [
        { action: 'identify', text: `You want the percent ${direction} from ${oldVal} to ${newVal}.` },
        { action: 'identify', text: `Formula: Percent Change = (New − Old) ÷ Old × 100` },
        { action: 'compute',  text: `New − Old = ${newVal} − ${oldVal} = ${diff}` },
        { action: 'compute',  text: `${diff} ÷ ${oldVal} = ${Calculator.formatNumber(diff/oldVal)}` },
        { action: 'compute',  text: `${Calculator.formatNumber(diff/oldVal)} × 100 = ${Calculator.formatNumber(change)}%` },
        { action: 'tip',      text: `Positive result = increase. Negative result = decrease.` },
        { action: 'result',   text: `Answer: ${Calculator.formatNumber(change)}% ${direction}` },
      ],
      type: 'percentChange'
    };
  }

  function buildTipTrace(bill, tipPct, tip, total) {
    return {
      expression: `${tipPct}% tip on $${bill.toFixed(2)}`,
      result: `Tip: $${tip.toFixed(2)} | Total: $${total.toFixed(2)}`,
      steps: [
        { action: 'identify', text: `Find a ${tipPct}% tip on a $${bill.toFixed(2)} bill.` },
        { action: 'compute',  text: `Convert ${tipPct}% to decimal: ${tipPct} ÷ 100 = ${tipPct/100}` },
        { action: 'compute',  text: `Tip = ${tipPct/100} × $${bill.toFixed(2)} = $${tip.toFixed(2)}` },
        { action: 'compute',  text: `Total = $${bill.toFixed(2)} + $${tip.toFixed(2)} = $${total.toFixed(2)}` },
        { action: 'tip',      text: `Quick mental trick: 10% tip = move decimal left one place. 20% tip = double the 10%.` },
        { action: 'result',   text: `Tip: $${tip.toFixed(2)} | Total with tip: $${total.toFixed(2)}` },
      ],
      type: 'tip'
    };
  }

  function buildRatioTrace(a, b, c, d) {
    return {
      expression: `${a}:${b} = ${c}:?`,
      result: Calculator.formatNumber(d),
      steps: [
        { action: 'identify', text: `You have a ratio: ${a} to ${b}, and you know one part is ${c}.` },
        { action: 'identify', text: `Set up a proportion: ${a}/${b} = ${c}/x` },
        { action: 'identify', text: `Cross-multiply: ${a} × x = ${b} × ${c}` },
        { action: 'compute',  text: `${a}x = ${b * c}` },
        { action: 'compute',  text: `x = ${b * c} ÷ ${a} = ${Calculator.formatNumber(d)}` },
        { action: 'tip',      text: `GED Tip: Cross-multiply means multiply diagonally, then divide.` },
        { action: 'result',   text: `Answer: ${Calculator.formatNumber(d)}` },
      ],
      type: 'ratio'
    };
  }

  function buildLCDTrace(a, b, lcd) {
    function gcd(x, y) { return y === 0 ? x : gcd(y, x % y); }
    const g = gcd(a, b);
    return {
      expression: `LCD of ${a} and ${b}`,
      result: `LCD = ${lcd}`,
      steps: [
        { action: 'identify', text: `LCD = Least Common Denominator. It's the smallest number both ${a} and ${b} divide into evenly.` },
        { action: 'identify', text: `Method: LCD = (${a} × ${b}) ÷ GCD(${a}, ${b})` },
        { action: 'compute',  text: `GCD of ${a} and ${b} = ${g}` },
        { action: 'compute',  text: `LCD = (${a} × ${b}) ÷ ${g} = ${a*b} ÷ ${g} = ${lcd}` },
        { action: 'tip',      text: `You need the LCD when adding or subtracting fractions with different denominators.` },
        { action: 'result',   text: `LCD = ${lcd}` },
      ],
      type: 'lcd'
    };
  }

  function buildGCDTrace(a, b, gcdVal) {
    // Generate Euclidean algorithm steps
    const steps = [
      { action: 'identify', text: `GCD = Greatest Common Divisor. The largest number that divides both ${a} and ${b} evenly.` },
      { action: 'identify', text: `We use the Euclidean algorithm: repeatedly divide and take remainders.` },
    ];
    let x = a, y = b;
    while (y !== 0) {
      const rem = x % y;
      steps.push({ action: 'compute', text: `${x} ÷ ${y} = ${Math.floor(x/y)} remainder ${rem}` });
      x = y; y = rem;
    }
    steps.push({ action: 'tip',    text: `Use GCD to simplify fractions: divide numerator and denominator both by the GCD.` });
    steps.push({ action: 'result', text: `GCD = ${gcdVal}` });

    return {
      expression: `GCD of ${a} and ${b}`,
      result: `GCD = ${gcdVal}`,
      steps,
      type: 'gcd'
    };
  }

  return {
    buildPercentOfTrace,
    buildIsOfTrace,
    buildPercentChangeTrace,
    buildTipTrace,
    buildRatioTrace,
    buildLCDTrace,
    buildGCDTrace,
  };
})();
