// NestEgg motion — anime.js v4.5.0, vendored at ./vendor/anime.esm.min.js
// (MIT, Julian Garnier). No CDN, no external requests: the whole site still
// works offline. Only transform and opacity are animated, so nothing here
// triggers layout work; everything is skipped entirely when the user prefers
// reduced motion, and the page is fully readable before any animation runs
// (elements start at their final state and are animated *from* hidden).
import { animate, stagger } from './vendor/anime.esm.min.js';
import { money } from './calc.js';

// After an entrance finishes, drop only the motion inline styles so the CSS
// hover lift on cards keeps working (leaves custom properties like
// --goal-color untouched).
const clearMotion = el => {
  el.style.removeProperty('transform');
  el.style.removeProperty('opacity');
};

const reducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

// Called once per route change (not on every store-driven re-render, so
// typing in a form or saving a budget never replays the entrance).
export function animatePage() {
  window.__animationsDone = false;
  if (reducedMotion()) {
    window.__animationsDone = true;
    return;
  }
  const root = document.getElementById('app');
  if (!root) {
    window.__animationsDone = true;
    return;
  }

  // 1. Staggered card reveal — the page settles in row by row, quick enough
  //    to feel designed rather than slow.
  const cards = root.querySelectorAll(
    '.stat-card, .ledger-summary > div, .budget-overview, .budget-card, .goal-card, ' +
    '.tip-card, .bill-stat, .next-due-card, .bills-card, .ledger-card, .goals-banner, ' +
    '.savings-calculator, .allocation-form-card, .allocation-results, .rule-explainer article, ' +
    '.spending-card, .trend-card, .recent-card, .upcoming-card, .transaction-form-card',
  );
  if (cards.length) {
    animate(cards, {
      y: [16, 0],
      opacity: [0, 1],
      duration: 520,
      delay: stagger(45),
      ease: 'outQuad',
      // Clear the inline transform/opacity afterwards so the CSS hover lift
      // on cards keeps working.
      onComplete: () => cards.forEach(clearMotion),
    });
  }

  // 2. Count-up on the big money figures. The final value is already in the
  //    HTML, so a failed animation (or reduced motion) still shows the truth.
  root.querySelectorAll('[data-count]').forEach(el => {
    const target = Number(el.dataset.count);
    if (!Number.isFinite(target)) return;
    const state = { value: 0 };
    animate(state, {
      value: target,
      duration: 750,
      delay: 120,
      ease: 'outQuad',
      onUpdate: () => {
        el.textContent = money(state.value);
      },
    });
  });

  // 3. Charts fade and settle in after the cards, so the donut and bars
  //    don't pop in at the same instant as everything else.
  const charts = root.querySelectorAll('canvas[data-chart]');
  if (charts.length) {
    animate(charts, {
      opacity: [0, 1],
      scale: [0.97, 1],
      duration: 600,
      delay: 200,
      ease: 'outQuad',
      onComplete: () => charts.forEach(clearMotion),
    });
  }

  // Longest possible run: stagger tail (~45ms * cards) + 520ms, plus the
  // count-up at 870ms. Screenshots and tests wait on this flag.
  const cardTail = cards.length ? 45 * Math.min(cards.length, 12) + 520 : 0;
  setTimeout(() => {
    window.__animationsDone = true;
  }, Math.max(cardTail, 900) + 120);
}
