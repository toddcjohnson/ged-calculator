/**
 * main.js — TI-84 CE edition
 * Event delegation, 2nd-key toggle, display management.
 */

'use strict';

(function () {
  // ── DOM refs ───────────────────────────────────────────────
  const tiBody        = document.getElementById('tiBody');
  const tiScrollArea  = document.getElementById('tiScrollArea');
  const tiHistoryEl   = document.getElementById('calcExpression');
  const tiCurrentEl   = document.getElementById('calcResult');
  const stepsBtn      = document.getElementById('stepsBtn');
  const modeBadge     = document.getElementById('modeBadge');
  const ti2ndBtn      = document.getElementById('ti2ndBtn');
  const ti2ndIndicator= document.getElementById('ti2ndIndicator');

  // ── 2nd key state ─────────────────────────────────────────
  let is2nd = false;

  function set2nd(active) {
    is2nd = active;
    tiBody.classList.toggle('is-2nd-active', active);
    ti2ndBtn.setAttribute('aria-pressed', String(active));
    ti2ndIndicator.textContent = active ? '2nd' : '';
  }

  // ── Screen history lines ──────────────────────────────────
  // Each entry: { expr, ans }
  const screenLines = [];
  let historyIndex  = -1; // for ▲▼ navigation

  function pushLine(expr, ans) {
    screenLines.push({ expr, ans });
    if (screenLines.length > 12) screenLines.shift();
    renderHistory();
  }

  function renderHistory() {
    tiHistoryEl.innerHTML = '';
    screenLines.forEach(line => {
      const div = document.createElement('div');
      div.className = 'ti-line';
      div.innerHTML =
        `<span class="ti-line__expr">${_esc(line.expr)}</span>` +
        `<span class="ti-line__ans">${_esc(line.ans)}</span>`;
      tiHistoryEl.appendChild(div);
    });
    // Auto-scroll to bottom
    tiScrollArea.scrollTop = tiScrollArea.scrollHeight;
  }

  function _esc(s) {
    return String(s)
      .replace(/&/g,'&amp;')
      .replace(/</g,'&lt;')
      .replace(/>/g,'&gt;');
  }

  // ── Render display ────────────────────────────────────────
  function renderDisplay() {
    const s = Calculator.getState();

    // Current line: show expression while typing, result after equals
    if (s.justEvaluated) {
      tiCurrentEl.textContent = s.result;
    } else {
      tiCurrentEl.textContent = s.expression || '0';
    }

    tiCurrentEl.classList.toggle('is-error', s.result === 'Error');

    // Steps button
    if (s.justEvaluated && s.lastTrace) {
      stepsBtn.hidden = false;
    } else if (!s.justEvaluated) {
      stepsBtn.hidden = true;
    }
  }

  // ── Button click delegation ───────────────────────────────
  tiBody.addEventListener('click', e => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;

    const action   = btn.dataset.action;
    const value    = btn.dataset.value;
    const helpKey  = btn.dataset.helpKey;
    const action2nd = btn.dataset['2ndAction'];

    // Determine effective action
    let effectiveAction = action;
    if (is2nd && action2nd) {
      effectiveAction = action2nd;
      set2nd(false); // consume 2nd
    } else if (action !== 'toggle2nd' && action !== 'toggleAlpha') {
      set2nd(false); // cancel 2nd on any other key
    }

    // Button press animation
    btn.classList.remove('ti-btn--pressed');
    void btn.offsetWidth;
    btn.classList.add('ti-btn--pressed');
    setTimeout(() => btn.classList.remove('ti-btn--pressed'), 120);

    // Update help panel
    if (helpKey && typeof HelpPanel !== 'undefined') {
      HelpPanel.showContext(helpKey);
    }

    handleAction(effectiveAction, value);
    renderDisplay();
  });

  // ── Action dispatcher ─────────────────────────────────────
  function handleAction(action, value) {
    switch (action) {
      case 'noop': break;
      case 'toggle2nd':   set2nd(!is2nd); break;
      case 'toggleAlpha': /* alpha mode future */ break;

      case 'digit':     Calculator.digit(value); break;
      case 'decimal':   Calculator.decimal(); break;
      case 'operator':  Calculator.operator(value); break;
      case 'parenOpen': Calculator.parenOpen(); break;
      case 'parenClose':Calculator.parenClose(); break;
      case 'negate':    Calculator.negate(); break;
      case 'percent':   Calculator.percent(); break;
      case 'clear':     Calculator.clear(); break;

      case 'backspace': {
        const s = Calculator.getState();
        if (s.expression && !s.justEvaluated) {
          // Rebuild expression minus last char
          const newExpr = s.expression.slice(0, -1);
          Calculator.clear();
          for (const ch of newExpr) {
            if ('0123456789.'.includes(ch)) Calculator.digit(ch);
            else if (ch === '+') Calculator.operator('+');
            else if (ch === '−') Calculator.operator('−');
            else if (ch === '×') Calculator.operator('×');
            else if (ch === '÷') Calculator.operator('÷');
            else if (ch === '(') Calculator.parenOpen();
            else if (ch === ')') Calculator.parenClose();
          }
        }
        break;
      }

      case 'equals': {
        const s = Calculator.getState();
        const expr = s.expression;
        const res = Calculator.equals();
        if (res) {
          const displayExpr = expr.trim() || s.expression;
          pushLine(displayExpr, res.result);
          if (res.result !== 'Error') {
            History.add(displayExpr + ' =', res.result);
          }
        }
        break;
      }

      // Scientific
      case 'square':      Calculator.square(); break;
      case 'cube':        Calculator.cube(); break;
      case 'power':       Calculator.power(); break;
      case 'sqrt':        Calculator.sqrt(); break;
      case 'cubeRoot':    Calculator.cubeRoot(); break;
      case 'pi':          Calculator.pi(); break;
      case 'abs':         Calculator.abs(); break;
      case 'log':         Calculator.log10(); break;
      case 'pow10':       { Calculator.digit('1'); Calculator.operator('÷'); Calculator.digit('1'); _pow10(); break; }
      case 'ln':          Calculator.ln(); break;
      case 'ex':          { /* e^x: insert Math.E^current */ _applyEx(); break; }
      case 'sin':         Calculator.sin(); break;
      case 'cos':         Calculator.cos(); break;
      case 'tan':         Calculator.tan(); break;
      case 'arcsin':      _applyArcTrig('asin'); break;
      case 'arccos':      _applyArcTrig('acos'); break;
      case 'arctan':      _applyArcTrig('atan'); break;
      case 'reciprocal':  Calculator.reciprocal(); break;
      case 'memStore':    Calculator.memStore(); break;
      case 'memRecall':   Calculator.memRecall(); break;
      case 'recallAns':   {
        const last = screenLines[screenLines.length - 1];
        if (last) { Calculator.clear(); Calculator.digit(last.ans.replace(/[^0-9.\-]/g, '')); }
        break;
      }

      // Navigation (scroll screen history)
      case 'historyPrev': { historyIndex = Math.min(historyIndex + 1, screenLines.length - 1); _restoreHistory(); break; }
      case 'historyNext': { historyIndex = Math.max(historyIndex - 1, -1); _restoreHistory(); break; }

      // Fraction tools — open wizards
      case 'fractionEntry':  FractionModal.open(); break;
      case 'percentOf':      WizardModal.open('percentOf'); break;
      case 'isOf':           WizardModal.open('isOf'); break;
      case 'percentChange':  WizardModal.open('percentChange'); break;
      case 'tipCalc':        WizardModal.open('tipCalc'); break;
      case 'simplify':       { const r = Calculator.simplify(); _postCalc(r); break; }
      case 'toDecimal':      { const r = Calculator.toDecimal(); _postCalc(r); break; }
      case 'toPercent':      { const r = Calculator.toPercent(); _postCalc(r); break; }
      case 'mixedNum':       { const r = Calculator.mixedNumber(); _postCalc(r); break; }
    }
  }

  function _postCalc(r) {
    if (r && r.result !== 'Error') {
      const s = Calculator.getState();
      pushLine(s.expression, r.result);
      History.add(s.expression, r.result);
    }
  }

  function _applyArcTrig(fn) {
    try {
      const s = Calculator.getState();
      const val = math.evaluate(s.internalExpr || s.result);
      const rad = Math[fn](val);
      const deg = rad * 180 / Math.PI;
      const result = Calculator.formatNumber(deg);
      // inject result
      Calculator.clear();
      for (const ch of result) { if ('0123456789.'.includes(ch) || ch === '-') Calculator.digit(ch); }
    } catch(e) {/* ignore */}
  }

  function _applyEx() {
    try {
      const s = Calculator.getState();
      const val = math.evaluate(s.internalExpr || '0');
      const result = Calculator.formatNumber(Math.exp(val));
      Calculator.clear();
      for (const ch of result) { if ('0123456789.'.includes(ch) || ch === '-') Calculator.digit(ch); }
    } catch(e) {/* ignore */}
  }

  function _pow10() {
    // 10^x where x is current value
    try {
      const s = Calculator.getState();
      const val = math.evaluate(s.internalExpr || '0');
      const result = Calculator.formatNumber(Math.pow(10, val));
      Calculator.clear();
      for (const ch of result) { if ('0123456789.'.includes(ch) || ch === '-') Calculator.digit(ch); }
    } catch(e) {/* ignore */}
  }

  function _restoreHistory() {
    if (historyIndex >= 0 && screenLines.length > 0) {
      const idx = screenLines.length - 1 - historyIndex;
      const line = screenLines[Math.max(0, idx)];
      if (line) {
        Calculator.clear();
        const val = line.ans.replace(/[^0-9.\-]/g, '');
        if (val) for (const ch of val) Calculator.digit(ch);
      }
    }
  }

  // ── Keyboard support ──────────────────────────────────────
  document.addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT') return;
    const key = e.key;
    if (key >= '0' && key <= '9')      { handleAction('digit', key); renderDisplay(); }
    else if (key === '.')              { handleAction('decimal'); renderDisplay(); }
    else if (key === '+')              { handleAction('operator', '+'); renderDisplay(); }
    else if (key === '-')              { handleAction('operator', '−'); renderDisplay(); }
    else if (key === '*')              { handleAction('operator', '×'); renderDisplay(); }
    else if (key === '/')              { e.preventDefault(); handleAction('operator', '÷'); renderDisplay(); }
    else if (key === 'Enter' || key === '=') { handleAction('equals'); renderDisplay(); }
    else if (key === 'Backspace')      { handleAction('backspace'); renderDisplay(); }
    else if (key === 'Escape')         { handleAction('clear'); renderDisplay(); _closeAllModals(); }
    else if (key === '(')              { handleAction('parenOpen'); renderDisplay(); }
    else if (key === ')')              { handleAction('parenClose'); renderDisplay(); }
    else if (key === '^')              { handleAction('power'); renderDisplay(); }
  });

  // ── Steps button ──────────────────────────────────────────
  stepsBtn.addEventListener('click', () => {
    const s = Calculator.getState();
    if (s.lastTrace) StepsModal.open(s.lastTrace);
  });

  // ── Modal close ───────────────────────────────────────────
  const overlay = document.getElementById('overlay');

  function _closeAllModals() {
    document.querySelectorAll('.modal[role="dialog"]').forEach(m => { m.hidden = true; });
    overlay.classList.remove('is-active');
  }

  overlay.addEventListener('click', _closeAllModals);

  ['fractionModalClose','fractionCancel','wizardModalClose','wizardCancel',
   'stepsModalClose','stepsClose'].forEach(id => {
    document.getElementById(id)?.addEventListener('click', _closeAllModals);
  });

  // ── Header help button ────────────────────────────────────
  document.getElementById('headerHelpBtn')?.addEventListener('click', () => {
    document.querySelectorAll('.help-tab').forEach(t => { t.classList.remove('is-active'); t.setAttribute('aria-selected','false'); });
    document.querySelectorAll('.help-content').forEach(c => { c.classList.remove('is-active'); c.setAttribute('aria-hidden','true'); });
    const t = document.querySelector('[data-help-tab="topics"]');
    const c = document.getElementById('helpTopics');
    if (t) { t.classList.add('is-active'); t.setAttribute('aria-selected','true'); }
    if (c) { c.classList.add('is-active'); c.removeAttribute('aria-hidden'); }
    document.getElementById('helpCol')?.classList.add('is-open');
  });

  // ── Mobile help panel toggle ──────────────────────────────
  document.getElementById('helpToggleBar')?.addEventListener('click', () => {
    const helpCol = document.getElementById('helpCol');
    const isOpen = helpCol.classList.toggle('is-open');
    document.getElementById('helpToggleBar').setAttribute('aria-expanded', String(isOpen));
  });

  // ── Welcome overlay ───────────────────────────────────────
  const welcomeOverlay = document.getElementById('welcomeOverlay');
  if (!localStorage.getItem('ged_calc_welcomed')) {
    welcomeOverlay.hidden = false;
  }
  document.getElementById('welcomeClose')?.addEventListener('click', () => {
    welcomeOverlay.hidden = true;
    localStorage.setItem('ged_calc_welcomed', '1');
  });

  // ── Expose for other modules ──────────────────────────────
  window._app = { renderDisplay, closeAllModals: _closeAllModals, overlay };

  // Init
  renderDisplay();

})();
