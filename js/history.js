/**
 * history.js
 * Calculation history using localStorage.
 */

'use strict';

const History = (() => {
  const STORAGE_KEY = 'ged_calc_history';
  const MAX_ITEMS = 10;

  const listEl  = document.getElementById('historyList');
  const emptyEl = document.getElementById('historyEmpty');
  const clearBtn = document.getElementById('historyClearBtn');

  function load() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch(e) {
      return [];
    }
  }

  function save(items) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch(e) {/* storage may be full */}
  }

  function add(expression, result) {
    if (!expression || !result || result === 'Error') return;
    const items = load();
    // Avoid duplicate consecutive entries
    if (items.length > 0 && items[0].result === result && items[0].expression === expression) return;
    items.unshift({ expression: expression.replace(/ =$/, '').trim(), result, ts: Date.now() });
    if (items.length > MAX_ITEMS) items.length = MAX_ITEMS;
    save(items);
    render();
  }

  function clear() {
    save([]);
    render();
  }

  function render() {
    const items = load();
    listEl.innerHTML = '';

    if (items.length === 0) {
      emptyEl.style.display = '';
      return;
    }
    emptyEl.style.display = 'none';

    items.forEach(item => {
      const el = document.createElement('button');
      el.className = 'history-item';
      el.setAttribute('role', 'listitem');
      el.setAttribute('aria-label', `${item.expression} = ${item.result}. Click to restore.`);
      el.innerHTML = `
        <span class="history-item__expr">${item.expression}</span>
        <span class="history-item__result">${item.result}</span>
      `;
      el.addEventListener('click', () => {
        // Restore result to display
        const resultEl = document.getElementById('calcResult');
        const exprEl   = document.getElementById('calcExpression');
        if (resultEl) resultEl.textContent = item.result;
        if (exprEl)   exprEl.textContent   = item.expression;
        // Update calculator state so it can be used in further calculations
        Calculator.clear();
        // Set expression as digit sequence if it's a plain number
        const num = parseFloat(item.result.replace(/[%$,]/g, ''));
        if (!isNaN(num)) {
          Calculator.digit(item.result.replace(/[%$,]/g, ''));
          if (window._app) window._app.renderDisplay();
        }
      });
      listEl.appendChild(el);
    });
  }

  clearBtn?.addEventListener('click', () => {
    clear();
  });

  // Render on load
  render();

  return { add, clear, render };
})();
