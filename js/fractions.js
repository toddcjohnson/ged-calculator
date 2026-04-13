/**
 * fractions.js
 * Fraction entry modal + wizard modal for special operations.
 */

'use strict';

// ── Fraction Entry Modal ───────────────────────────────────
const FractionModal = (() => {
  const modal   = document.getElementById('fractionModal');
  const overlay = document.getElementById('overlay');
  const wInput  = document.getElementById('fracWhole');
  const nInput  = document.getElementById('fracNum');
  const dInput  = document.getElementById('fracDen');
  const confirm = document.getElementById('fractionConfirm');
  const preview = {
    whole: document.getElementById('fpWhole'),
    num:   document.getElementById('fpNum'),
    den:   document.getElementById('fpDen'),
  };

  function open() {
    wInput.value = '';
    nInput.value = '';
    dInput.value = '';
    updatePreview();
    modal.hidden = false;
    overlay.classList.add('is-active');
    nInput.focus();
  }

  function close() {
    modal.hidden = true;
    overlay.classList.remove('is-active');
  }

  function updatePreview() {
    const w = wInput.value.trim();
    const n = nInput.value.trim() || '?';
    const d = dInput.value.trim() || '?';
    preview.whole.textContent = w ? w + ' ' : '';
    preview.num.textContent   = n;
    preview.den.textContent   = d;
  }

  [wInput, nInput, dInput].forEach(inp => {
    inp.addEventListener('input', updatePreview);
    // Tab navigation between fields
    inp.addEventListener('keydown', e => {
      if (e.key === 'Enter') confirmFraction();
    });
  });

  function confirmFraction() {
    const whole = parseInt(wInput.value) || 0;
    const num   = parseInt(nInput.value);
    const den   = parseInt(dInput.value);

    if (!num || !den || den === 0) {
      nInput.focus();
      nInput.style.borderColor = 'var(--color-danger)';
      setTimeout(() => nInput.style.borderColor = '', 1200);
      return;
    }

    Calculator.insertFraction(whole || 0, num, den);
    close();
    if (window._app) window._app.renderDisplay();
  }

  confirm.addEventListener('click', confirmFraction);

  return { open, close };
})();


// ── Wizard Modal (special calculations) ──────────────────
const WizardModal = (() => {
  const modal   = document.getElementById('wizardModal');
  const overlay = document.getElementById('overlay');
  const title   = document.getElementById('wizardModalTitle');
  const body    = document.getElementById('wizardModalBody');
  const confirm = document.getElementById('wizardConfirm');

  let currentType = null;

  const configs = {
    percentOf: {
      title: '% of a Number',
      fields: [
        { id: 'wiz_pct',   label: 'What percent?',    placeholder: 'e.g. 25', suffix: '%' },
        { id: 'wiz_whole', label: 'Of what number?',  placeholder: 'e.g. 80' },
      ],
      hint: 'Example: "What is 25% of 80?"  →  Enter 25 and 80',
      compute(vals) {
        const pct = parseFloat(vals.wiz_pct) / 100;
        const whole = parseFloat(vals.wiz_whole);
        const result = pct * whole;
        const trace = Steps.buildPercentOfTrace(parseFloat(vals.wiz_pct), whole, result);
        return { result: Calculator.formatNumber(result), trace };
      }
    },
    isOf: {
      title: 'What % is X of Y?',
      fields: [
        { id: 'wiz_part',  label: 'X (the part)',   placeholder: 'e.g. 15' },
        { id: 'wiz_total', label: 'Y (the total)',  placeholder: 'e.g. 60' },
      ],
      hint: 'Example: "15 is what percent of 60?"  →  Enter 15 and 60',
      compute(vals) {
        const part  = parseFloat(vals.wiz_part);
        const total = parseFloat(vals.wiz_total);
        const result = (part / total) * 100;
        const trace = Steps.buildIsOfTrace(part, total, result);
        return { result: Calculator.formatNumber(result) + '%', trace };
      }
    },
    percentChange: {
      title: 'Percent Change',
      fields: [
        { id: 'wiz_old', label: 'Original value', placeholder: 'e.g. 50' },
        { id: 'wiz_new', label: 'New value',       placeholder: 'e.g. 65' },
      ],
      hint: 'Finds how much something increased or decreased as a percentage',
      compute(vals) {
        const oldVal = parseFloat(vals.wiz_old);
        const newVal = parseFloat(vals.wiz_new);
        const change = ((newVal - oldVal) / oldVal) * 100;
        const trace = Steps.buildPercentChangeTrace(oldVal, newVal, change);
        return { result: Calculator.formatNumber(change) + '%', trace };
      }
    },
    tipCalc: {
      title: 'Tip Calculator',
      fields: [
        { id: 'wiz_bill',    label: 'Bill total ($)',  placeholder: 'e.g. 45.00' },
        { id: 'wiz_tippct',  label: 'Tip percent',     placeholder: 'e.g. 20', suffix: '%' },
      ],
      hint: 'Calculates the tip amount and total',
      compute(vals) {
        const bill   = parseFloat(vals.wiz_bill);
        const tipPct = parseFloat(vals.wiz_tippct) / 100;
        const tip    = bill * tipPct;
        const total  = bill + tip;
        const trace  = Steps.buildTipTrace(bill, parseFloat(vals.wiz_tippct), tip, total);
        return {
          result: `Tip: $${tip.toFixed(2)} | Total: $${total.toFixed(2)}`,
          trace
        };
      }
    },
    ratio: {
      title: 'Ratio & Proportion',
      fields: [
        { id: 'wiz_r1', label: 'Ratio value A', placeholder: 'e.g. 3' },
        { id: 'wiz_r2', label: 'Ratio value B', placeholder: 'e.g. 4' },
        { id: 'wiz_r3', label: 'Known part',    placeholder: 'e.g. 12' },
      ],
      hint: 'Find missing value: if A:B = known:?, solve for the missing part',
      compute(vals) {
        const a = parseFloat(vals.wiz_r1);
        const b = parseFloat(vals.wiz_r2);
        const c = parseFloat(vals.wiz_r3);
        const d = (b * c) / a;
        const trace = Steps.buildRatioTrace(a, b, c, d);
        return { result: Calculator.formatNumber(d), trace };
      }
    },
    lcd: {
      title: 'Find LCD',
      fields: [
        { id: 'wiz_d1', label: 'First denominator',  placeholder: 'e.g. 4' },
        { id: 'wiz_d2', label: 'Second denominator', placeholder: 'e.g. 6' },
      ],
      hint: 'LCD = Least Common Denominator — needed to add or subtract fractions',
      compute(vals) {
        const a = parseInt(vals.wiz_d1);
        const b = parseInt(vals.wiz_d2);
        const lcd = Calculator.computeLCD(a, b);
        const trace = Steps.buildLCDTrace(a, b, lcd);
        return { result: `LCD = ${lcd}`, trace };
      }
    },
    gcd: {
      title: 'Find GCD',
      fields: [
        { id: 'wiz_g1', label: 'First number',  placeholder: 'e.g. 12' },
        { id: 'wiz_g2', label: 'Second number', placeholder: 'e.g. 8' },
      ],
      hint: 'GCD = Greatest Common Divisor — used to simplify fractions',
      compute(vals) {
        const a = parseInt(vals.wiz_g1);
        const b = parseInt(vals.wiz_g2);
        const gcd = Calculator.computeGCD(a, b);
        const trace = Steps.buildGCDTrace(a, b, gcd);
        return { result: `GCD = ${gcd}`, trace };
      }
    },
  };

  function open(type) {
    currentType = type;
    const cfg = configs[type];
    if (!cfg) return;

    title.textContent = cfg.title;
    body.innerHTML = _renderFields(cfg);
    modal.hidden = false;
    overlay.classList.add('is-active');
    // Focus first input
    const first = body.querySelector('input');
    if (first) first.focus();
    body.querySelectorAll('input').forEach(inp => {
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') _doCompute(); });
    });
  }

  function _renderFields(cfg) {
    let html = '<div class="wizard-fields">';
    cfg.fields.forEach(f => {
      html += `
        <div class="wizard-field">
          <label for="${f.id}" class="wizard-label">${f.label}${f.suffix ? ' (' + f.suffix + ')' : ''}</label>
          <input type="number" id="${f.id}" class="wizard-input" placeholder="${f.placeholder}" inputmode="decimal" step="any">
        </div>`;
    });
    html += `<p class="wizard-hint">${cfg.hint}</p>`;
    html += '</div>';
    return html;
  }

  function _doCompute() {
    const cfg = configs[currentType];
    const vals = {};
    cfg.fields.forEach(f => {
      vals[f.id] = document.getElementById(f.id)?.value || '0';
    });
    try {
      const { result, trace } = cfg.compute(vals);
      // Show result in wizard body
      const resultEl = document.createElement('div');
      resultEl.className = 'wizard-result';
      resultEl.innerHTML = `
        <div class="wizard-result__label">Result</div>
        <div class="wizard-result__value">${result}</div>
        ${trace ? '<button class="wizard-result__steps-btn" id="wizardStepsBtn">See Step-by-Step →</button>' : ''}
      `;
      body.appendChild(resultEl);

      if (trace) {
        document.getElementById('wizardStepsBtn')?.addEventListener('click', () => {
          close();
          StepsModal.open(trace);
        });
      }

      // Update calculator state display
      const calcResult = document.getElementById('calcResult');
      if (calcResult) calcResult.textContent = result;

      confirm.textContent = 'Done ✓';
      confirm.removeEventListener('click', _doCompute);
      confirm.addEventListener('click', close);
    } catch(e) {
      const err = body.querySelector('.wizard-error');
      if (!err) {
        const errEl = document.createElement('p');
        errEl.className = 'wizard-error';
        errEl.textContent = 'Please check your inputs and try again.';
        body.appendChild(errEl);
      }
    }
  }

  confirm.addEventListener('click', _doCompute);

  function close() {
    modal.hidden = true;
    overlay.classList.remove('is-active');
    confirm.textContent = 'Calculate →';
    // Reset listener
    confirm.replaceWith(confirm.cloneNode(true));
    const newConfirm = document.getElementById('wizardConfirm');
    newConfirm.addEventListener('click', _doCompute);
    currentType = null;
  }

  document.getElementById('wizardModalClose')?.addEventListener('click', close);
  document.getElementById('wizardCancel')?.addEventListener('click', close);

  return { open, close };
})();


// ── Steps Modal ───────────────────────────────────────────
const StepsModal = (() => {
  const modal = document.getElementById('stepsModal');
  const body  = document.getElementById('stepsModalBody');

  function open(trace) {
    if (!trace) return;
    body.innerHTML = _renderTrace(trace);
    modal.hidden = false;
    document.getElementById('overlay').classList.add('is-active');
  }

  function _renderTrace(trace) {
    let html = '';
    html += `<div class="steps-expression">
      <span class="steps-expression__label">You calculated:</span>
      <span class="steps-expression__value">${trace.expression || ''}</span>
    </div>`;

    html += '<ol class="steps-list">';
    (trace.steps || []).forEach((step, i) => {
      const icon = _stepIcon(step.action);
      html += `
        <li class="steps-item steps-item--${step.action}">
          <span class="steps-item__icon" aria-hidden="true">${icon}</span>
          <div class="steps-item__content">
            <span class="steps-item__num">${i + 1}</span>
            <span class="steps-item__text">${step.text}</span>
          </div>
        </li>`;
    });
    html += '</ol>';

    html += `<div class="steps-answer">
      <span class="steps-answer__label">Answer</span>
      <span class="steps-answer__value">${trace.result || ''}</span>
    </div>`;

    return html;
  }

  function _stepIcon(action) {
    const icons = {
      identify: '🔍', read: '📖', find_lcd: '🔢', convert: '🔄',
      operate: '➕', add: '➕', subtract: '➖', result: '✅',
      parens: '()', pemdas: '📐', compute: '🧮', perfect: '⭐',
      estimate: '≈', gcd: '÷', simplify: '✂️', tip: '💡',
      same_den: '✓', gcd_step: '÷', default: '•'
    };
    return icons[action] || icons.default;
  }

  function close() {
    modal.hidden = true;
    document.getElementById('overlay').classList.remove('is-active');
  }

  document.getElementById('stepsModalClose')?.addEventListener('click', close);
  document.getElementById('stepsClose')?.addEventListener('click', close);

  return { open, close };
})();
