/**
 * help-panel.js
 * Help panel UI controller: tab switching, contextual help,
 * topic accordion, practice problems.
 */

'use strict';

const HelpPanel = (() => {

  // ── DOM refs ───────────────────────────────────────────────
  const contextIcon    = document.getElementById('helpContextIcon');
  const contextTitle   = document.getElementById('helpContextTitle');
  const contextBody    = document.getElementById('helpContextBody');
  const contextExample = document.getElementById('helpContextExample');
  const contextExText  = document.getElementById('helpContextExampleText');
  const contextTip     = document.getElementById('helpContextTip');
  const contextTipText = document.getElementById('helpContextTipText');
  const contextCard    = document.getElementById('helpContextCard');
  const topicsList     = document.getElementById('topicsList');
  const practiceList   = document.getElementById('practiceList');

  // ── Help tab switching ─────────────────────────────────────
  document.querySelectorAll('.help-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.helpTab;

      document.querySelectorAll('.help-tab').forEach(t => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');

      document.querySelectorAll('.help-content').forEach(c => {
        c.classList.remove('is-active');
        c.setAttribute('aria-hidden', 'true');
      });
      const panel = document.getElementById('help' + capitalise(target));
      if (panel) {
        panel.classList.add('is-active');
        panel.removeAttribute('aria-hidden');
      }
    });
  });

  function capitalise(s) {
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  // ── Contextual help (What is this?) ───────────────────────
  function showContext(helpKey) {
    const data = HelpData.getButtonHelp(helpKey);
    if (!data) return;

    contextIcon.textContent  = data.icon || '•';
    contextTitle.textContent = data.title;
    contextBody.textContent  = data.body;

    if (data.example) {
      contextExText.textContent = data.example;
      contextExample.hidden = false;
    } else {
      contextExample.hidden = true;
    }

    if (data.tip) {
      contextTipText.textContent = data.tip;
      contextTip.hidden = false;
    } else {
      contextTip.hidden = true;
    }

    // Animate card update
    contextCard.classList.remove('did-update');
    void contextCard.offsetWidth;
    contextCard.classList.add('did-update');
    setTimeout(() => contextCard.classList.remove('did-update'), 700);

    // Pulse the tab badge if not on context tab
    const contextTab = document.querySelector('[data-help-tab="context"]');
    if (contextTab && !contextTab.classList.contains('is-active')) {
      contextTab.classList.remove('did-update');
      void contextTab.offsetWidth;
      contextTab.classList.add('did-update');
      setTimeout(() => contextTab.classList.remove('did-update'), 2500);
    }
  }

  // ── GED Topics accordion ──────────────────────────────────
  function renderTopics() {
    const topics = HelpData.getTopics();
    topicsList.innerHTML = '';

    topics.forEach((topic, i) => {
      const card = document.createElement('article');
      card.className = 'topic-card';
      card.setAttribute('role', 'listitem');
      card.setAttribute('id', `topic-${topic.id}`);

      const formulaHtml = topic.formula
        ? `<div class="topic-formula">
            <span class="topic-formula__label">${topic.formula.label}</span>
            ${topic.formula.text.replace(/\n/g, '<br>')}
          </div>` : '';

      const exampleHtml = topic.example
        ? `<div class="topic-example">
            <span class="topic-example__label">${topic.example.label}</span>
            ${topic.example.text.replace(/\n/g, '<br>')}
          </div>` : '';

      card.innerHTML = `
        <button class="topic-card__header" aria-expanded="false" aria-controls="topic-body-${i}">
          <span class="topic-card__icon" aria-hidden="true">${topic.icon}</span>
          <div class="topic-card__title-block">
            <div class="topic-card__title">${topic.title}</div>
            <div class="topic-card__subtitle">${topic.subtitle}</div>
          </div>
          <span class="topic-card__arrow" aria-hidden="true">▾</span>
        </button>
        <div class="topic-card__body" id="topic-body-${i}" role="region" aria-labelledby="topic-${topic.id}">
          <p class="topic-definition">${topic.definition}</p>
          ${formulaHtml}
          ${exampleHtml}
        </div>
      `;

      const header = card.querySelector('.topic-card__header');
      header.addEventListener('click', () => {
        const isOpen = card.classList.toggle('is-open');
        header.setAttribute('aria-expanded', String(isOpen));
      });

      topicsList.appendChild(card);
    });

    // Show topic count badge
    const badge = document.getElementById('topicsBadge');
    if (badge) {
      badge.textContent = topics.length;
      badge.hidden = false;
    }
  }

  // ── Practice problems ─────────────────────────────────────
  function renderPractice(problems) {
    practiceList.innerHTML = '';

    problems.forEach((prob, i) => {
      const item = document.createElement('div');
      item.className = 'practice-problem';

      item.innerHTML = `
        <div class="practice-problem__num">Problem ${i + 1}</div>
        <div class="practice-problem__topic">${prob.topic}</div>
        <p class="practice-problem__q">${prob.q}</p>
        <div class="practice-problem__input-row">
          <input
            type="text"
            class="practice-problem__input"
            placeholder="Your answer…"
            aria-label="Answer to problem ${i + 1}"
            data-answer="${prob.answer}"
            data-hint="${prob.hint || ''}"
          >
          <button class="practice-problem__check" aria-label="Check answer">
            Check
          </button>
        </div>
        <div class="practice-problem__feedback" role="alert"></div>
      `;

      const input    = item.querySelector('.practice-problem__input');
      const checkBtn = item.querySelector('.practice-problem__check');
      const feedback = item.querySelector('.practice-problem__feedback');

      function checkAnswer() {
        const userAns = input.value.trim().replace(/[$%,\s]/g, '');
        const correct = prob.answer.replace(/[$%,\s]/g, '');

        // Fuzzy numeric comparison (within 0.5% tolerance)
        let isCorrect = false;
        if (userAns.toLowerCase() === correct.toLowerCase()) {
          isCorrect = true;
        } else {
          const uNum = parseFloat(userAns);
          const cNum = parseFloat(correct);
          if (!isNaN(uNum) && !isNaN(cNum)) {
            isCorrect = Math.abs(uNum - cNum) / (Math.abs(cNum) || 1) < 0.005;
          }
        }

        input.classList.remove('is-correct', 'is-wrong');
        feedback.classList.remove('is-visible', 'correct', 'wrong');

        void input.offsetWidth; // trigger reflow for animation restart

        if (isCorrect) {
          input.classList.add('is-correct');
          feedback.textContent = '✓ Correct! Great work!';
          feedback.classList.add('is-visible', 'correct');
          checkBtn.textContent = '✓';
          checkBtn.style.background = 'var(--color-success)';
        } else {
          input.classList.add('is-wrong');
          feedback.innerHTML = `✗ Not quite. <strong>Hint:</strong> ${prob.hint || 'Check your calculation.'}`;
          feedback.classList.add('is-visible', 'wrong');
        }
      }

      checkBtn.addEventListener('click', checkAnswer);
      input.addEventListener('keydown', e => {
        if (e.key === 'Enter') checkAnswer();
      });

      practiceList.appendChild(item);
    });
  }

  // ── New problems button ───────────────────────────────────
  const newProblemsBtn = document.getElementById('newProblemsBtn');
  if (newProblemsBtn) {
    newProblemsBtn.addEventListener('click', () => {
      renderPractice(HelpData.getRandomProblems(3));
    });
  }

  // ── Init ──────────────────────────────────────────────────
  renderTopics();
  renderPractice(HelpData.getRandomProblems(3));

  return { showContext };
})();
