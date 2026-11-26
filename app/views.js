// HTML templates only. State mutations and browser events live in main.js.
import { CATEGORIES, CATEGORY_MAP, SPENDING_CATEGORIES, MONTH, MONTH_LABEL, TODAY } from './data.js';
import { summary, money, percent, sum, round, dateLabel, chronological, ledger, trend, spendingGroups, allocate, projectSavings } from './calc.js';
import { categorySlices } from './charts.js';

export const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const paths = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  arrows: '<path d="M4 7h15m-4-4 4 4-4 4M20 17H5m4-4-4 4 4 4"/>',
  wallet: '<path d="M20 8V6a2 2 0 0 0-2-2H6a3 3 0 0 0 0 6h14v10H6a3 3 0 0 1-3-3V7m17 6h-5v4h5"/><path d="M16.5 15h.01"/>',
  income: '<path d="M4 14v6h16v-6M12 3v12m-5-5 5 5 5-5"/>',
  sprout: '<path d="M12 21v-9M12 15C5 15 3 11 3 6c6 0 9 2 9 9ZM12 11c0-5 3-8 9-8 0 5-3 8-9 8Z"/>',
  pig: '<path d="M5 10 3 8v7h3a7 7 0 0 0 3 3v3h3v-2h4v2h3v-4a6 6 0 0 0 2-5V9l-3 1a8 8 0 0 0-3-2V4c-3 0-4 2-4 3-3 0-5 1-6 3ZM9 5H5m12 7h.01"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 11h18m-13 4h2m4 0h2m-8 3h2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  arrow: '<path d="M4 12h15m-5-5 5 5-5 5"/>',
  down: '<path d="m7 8 10 10M7 18h10V8"/>',
  up: '<path d="m7 16 10-10M7 6h10v10"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-8H9v8H4a1 1 0 0 1-1-1Z"/>',
  basket: '<path d="M3 9h18l-2 11H5L3 9Zm4 0 5-7 5 7M9 13v3m6-3v3"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  bolt: '<path d="m13 2-9 12h7l-1 8 10-12h-7l1-8Z"/>',
  car: '<path d="m5 7 2-4h10l2 4 2 3v8H3v-8l2-3Zm0 0h14M3 12h18M6 18v3m12-3v3M6 15h2m8 0h2"/>',
  coffee: '<path d="M4 8h13v7a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8Zm13 1h2a3 3 0 0 1 0 6h-2M7 2v2m4-2v2m4-2v2M2 22h17"/>',
  play: '<rect x="3" y="4" width="18" height="16" rx="4"/><path d="m10 8 6 4-6 4V8Z"/>',
  repeat: '<path d="M3 7h16l-4-4m4 4-4 4M21 17H5l4 4m-4-4 4-4"/>',
  heart: '<path d="M20.8 4.8a5.5 5.5 0 0 0-7.8 0L12 6l-1.1-1.2a5.5 5.5 0 0 0-7.8 7.8L12 22l8.8-9.4a5.5 5.5 0 0 0 0-7.8Z"/>',
  bag: '<path d="M5 7h14l2 14H3L5 7Zm3 1V6a4 4 0 0 1 8 0v2"/>',
  shield: '<path d="m12 2 9 4v6c0 5-9 10-9 10S3 17 3 12V6l9-4Z"/><path d="m8 12 3 3 5-6"/>',
  fridge: '<rect x="5" y="2" width="14" height="19" rx="2"/><path d="M5 9h14M8 5v1m0 7v3M8 21v1m8-1v1"/>',
  book: '<path d="M12 5C9 2 4 3 2 4v16c3-1 7-1 10 1 3-2 7-2 10-1V4c-3-1-7-2-10 1Zm0 0v16"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  trash: '<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  tune: '<path d="M4 6h16M4 12h16M4 18h16M8 3v6m8 0v6m-6 0v6"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V6a4 4 0 0 1 8 0v4m-4 4v3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/>',
  calculator: '<rect x="5" y="2" width="14" height="20" rx="3"/><path d="M8 6h8v3H8V6Zm0 7h1m6 0h1m-8 4h1m6 0h1"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  leaf: '<path d="M4 20C4 8 10 3 21 3c0 11-4 17-12 17H4Zm0 0L15 9"/>',
};
export const icon = (name, className = '') => `<svg class="icon ${className}" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.wallet}</svg>`;
const nest = '<svg class="brand-mark" viewBox="0 0 44 44" fill="none" aria-hidden="true"><rect width="44" height="44" rx="14" fill="#287b68"/><ellipse cx="22" cy="15" rx="5.5" ry="7.5" transform="rotate(16 22 15)" fill="#edc379"/><path d="M10 21c7 8 17 8 24 0M12 27c6 6 14 6 20 0M17 33c3 2 7 2 10 0" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>';
const nav = [
  ['/', 'Dashboard', 'grid'], ['/transactions', 'Transactions', 'arrows'], ['/budget', 'Monthly budget', 'wallet'],
  ['/goals', 'Savings goals', 'sprout'], ['/bills', 'Bills & recurring', 'calendar'], ['/calculator', '50/30/20', 'calculator'],
];

export function layout(route, content, storageAvailable) {
  return `<header class="site-header"><div class="header-inner">
    <a class="brand" href="#/" aria-label="NestEgg home">${nest}<span>NestEgg<span class="brand-dot">.</span><small>A LITTLE PLAN. A BETTER EVERYDAY.</small></span></a>
    <nav class="top-nav" aria-label="Main navigation">${nav.map(([path, name, glyph]) => `<a href="#${path}" class="nav-link ${route === path ? 'active' : ''}" ${route === path ? 'aria-current="page"' : ''}>${icon(glyph)}<span>${name}</span></a>`).join('')}</nav>
    <div class="household"><span class="household-avatar">a<span>m</span></span><span>Our household<small>Personal space</small></span></div>
  </div></header>
  <main id="main-content" class="main-shell" tabindex="-1">${!storageAvailable ? '<div class="storage-warning" role="status">Your browser has blocked local storage. You can still use NestEgg, but these changes may not survive a refresh.</div>' : ''}${content}</main>
  <footer class="site-footer"><span class="footer-brand">${icon('sprout')} A little today. A better tomorrow.</span><span class="demo-note">${icon('info')} Demo household — fictional sample data. Add your own transactions or reset anytime. <button class="demo-reset" data-action="reset-demo" type="button">Reset demo data</button></span><span>${icon('lock')} Your numbers stay on this device.</span><span>Thoughtfully planned. Together.</span></footer>`;
}

const monthPill = () => `<span class="month-pill">${icon('calendar')}${MONTH_LABEL}</span>`;
function heading(eyebrow, title, description, action = '') {
  return `<section class="page-heading"><div><p class="eyebrow">${eyebrow}</p><h1 tabindex="-1">${title}</h1><p class="page-description">${description}</p></div><div class="heading-actions">${monthPill()}${action}</div></section>`;
}
const addButton = () => `<button class="button primary" data-action="open-transaction">${icon('plus')} Add transaction</button>`;
const categoryIcon = id => { const c = CATEGORY_MAP[id] || CATEGORY_MAP.shopping; return `<span class="category-icon" style="--category-color:${c.color}">${icon(c.icon)}</span>`; };
const categoryTag = id => { const c = CATEGORY_MAP[id] || CATEGORY_MAP.shopping; return `<span class="category-tag" style="--category-color:${c.color}"><i></i>${c.name}</span>`; };
const signedAmount = t => `<span class="amount ${t.type === 'income' ? 'positive' : ''}">${t.type === 'income' ? '+' : '−'}${money(t.amount)}</span>`;
function progress(value, total, color, label) {
  const width = total > 0 ? Math.min(100, value / total * 100) : value > 0 ? 100 : 0;
  return `<div class="progress-track" role="progressbar" aria-label="${escapeHTML(label)}" aria-valuemin="0" aria-valuemax="${Math.max(total, value, 1)}" aria-valuenow="${value}" aria-valuetext="${money(value)} of ${money(total)}"><span style="width:${width}%;background:${color}"></span></div>`;
}
function stat(label, value, glyph, note, extra = '') {
  return `<article class="stat-card ${extra}"><div class="stat-top"><span class="stat-icon">${icon(glyph)}</span><span class="stat-label">${label}</span></div><p class="stat-value" data-count="${value}">${money(value)}</p><p class="stat-note">${note}</p></article>`;
}
function pendingBills(state) { return state.bills.filter(bill => !bill.paid).sort((a, b) => a.due.localeCompare(b.due)); }
const daysUntil = date => Math.round((new Date(`${date}T12:00:00`) - new Date(`${TODAY}T12:00:00`)) / 86400000);
function dueText(date) { const days = daysUntil(date); return days < 0 ? `${Math.abs(days)} days overdue` : days === 0 ? 'Due today' : days === 1 ? 'Due tomorrow' : `Due in ${days} days`; }
const dateTile = date => `<span class="date-tile"><strong>${new Date(`${date}T12:00:00`).getDate()}</strong><small>${dateLabel(date, { day: undefined })}</small></span>`;

export function dashboard(state, ui) {
  const s = summary(state), t = trend(state), slices = categorySlices(state);
  const recent = [...state.transactions].filter(item => item.date.startsWith(MONTH)).sort((a, b) => chronological(b, a)).slice(0, 5);
  const bills = pendingBills(state), upcoming = bills.slice(0, 2), upcomingTotal = sum(bills.map(b => b.amount));
  return `${heading('LESS WORRY. MORE LIVING.', 'Your household, at a glance.', 'A little clarity for today. A little more possibility for tomorrow.', addButton())}
  ${ui?.showTransactionForm ? transactionForm() : ''}
  <section class="stats-grid" aria-label="November summary">
    ${stat('Total income', s.income, 'income', `${s.transactions.filter(t => t.type === 'income').length} income deposits this month`)}
    ${stat('Total spending', s.spending, 'wallet', `${percent(s.budget ? s.spending / s.budget * 100 : 0)} of your ${money(s.budget, false)} budget`)}
    ${stat('Put into savings', s.savings, 'pig', `<span class="tiny-trend">${icon('up')}${percent(s.income ? s.savings / s.income * 100 : 0)}</span> of this month’s income`)}
    ${stat('Left to spend', s.remaining, 'sprout', `${icon('check')} After expenses & savings`, 'stat-featured')}
  </section>
  <section class="dashboard-charts" aria-label="Spending insights">
    <article class="card spending-card"><div class="card-heading"><div><h2>Where your money goes</h2><p>Every little bit, accounted for.</p></div><span class="small-chip">November</span></div>
      <div class="donut-layout"><div class="donut-wrap"><canvas data-chart="donut" role="img" aria-label="November spending by category. Details in the adjacent category list."></canvas><div class="donut-center"><span>Total spent</span><strong data-count="${s.spending}">${money(s.spending)}</strong><small>across ${Object.keys(s.byCategory).filter(id => id !== 'savings').length} categories</small></div></div>
      <ul class="category-legend" aria-label="Top spending categories">${slices.length ? slices.map(c => `<li><span class="legend-dot" style="background:${c.color}"></span><span>${c.name}</span><strong>${money(c.value)}</strong></li>`).join('') : '<li>No household spending recorded this month.</li>'}</ul></div>
      <div class="card-footnote">${icon('info')} Spending excludes transfers to your savings.</div>
    </article>
    <article class="card trend-card"><div class="card-heading"><div><h2>The bigger picture</h2><p>A little perspective on your spending.</p></div><span class="chart-key"><i></i>Monthly spending</span></div>
      <figure class="bar-figure"><canvas data-chart="bars" role="img" aria-label="Six months of household spending"></canvas><figcaption class="sr-only">${t.months.map(m => `${m.label}: ${money(m.total)}`).join('; ')}. November is the current month, through November 26.</figcaption></figure>
      <div class="trend-summary"><span>${icon('leaf')} <span><strong>${t.change <= 0 ? 'A little breathing room.' : 'A month to keep an eye on.'}</strong> November is still in progress.</span></span><span class="trend-pill ${t.change > 0 ? 'warm' : ''}">${icon(t.change <= 0 ? 'down' : 'up')}${percent(Math.abs(t.change))} vs Oct</span></div>
    </article>
  </section>
  <section class="dashboard-bottom">
    <article class="card recent-card"><div class="card-heading"><div><h2>The latest little things</h2><p>Your five most recent transactions.</p></div><a class="text-link" href="#/transactions">View all ${icon('arrow')}</a></div>
      <div class="table-scroll"><table class="recent-table"><thead><tr><th>Transaction</th><th>Category</th><th class="align-right">Amount</th></tr></thead><tbody>${recent.map(item => `<tr><td><div class="merchant">${categoryIcon(item.category)}<span><strong>${escapeHTML(item.description)}</strong><small>${dateLabel(item.date)}</small></span></div></td><td>${categoryTag(item.category)}</td><td class="align-right">${signedAmount(item)}</td></tr>`).join('') || '<tr><td colspan="3">Your next transaction will appear here.</td></tr>'}</tbody></table></div>
    </article>
    <article class="card upcoming-card"><div class="card-heading"><div><h2>Around the corner</h2><p>Your upcoming bills.</p></div><span class="quiet-icon">${icon('calendar')}</span></div>
      <div class="upcoming-list">${upcoming.length ? upcoming.map(bill => `<div class="upcoming-bill">${dateTile(bill.due)}<span class="bill-name"><strong>${escapeHTML(bill.name)}</strong><small>${dueText(bill.due)}</small></span><strong class="bill-amount">${money(bill.amount, false)}</strong></div>`).join('') : `<div class="all-paid">${icon('check')} All November bills are paid. One less thing on your mind.</div>`}</div>
      <div class="upcoming-total"><span>Still to come this month</span><strong>${money(upcomingTotal)}</strong></div>
      <a class="button subtle full-width" href="#/bills">Keep an eye on your bills ${icon('arrow')}</a>
    </article>
  </section>
  <div class="gentle-note">${icon('sprout')} Progress isn’t always a big leap. Sometimes it’s just checking in.</div>`;
}

export function transactionForm() {
  return `<section class="card transaction-form-card" id="transaction-form"><div class="card-heading"><div><h2>Add a transaction</h2><p>A quick note now makes the month clearer.</p></div><button class="icon-button" data-action="close-transaction" aria-label="Close transaction form">${icon('close')}</button></div>
    <form data-form="transaction" class="transaction-form"><label>Type<select name="type"><option value="expense">Expense</option><option value="income">Income</option></select></label><label>Date<input name="date" type="date" value="${TODAY}" min="2000-01-01" max="2099-12-31" required></label><label class="description-field">Description<input name="description" maxlength="80" placeholder="e.g. Weekly grocery shop" required></label><label>Category<select name="category">${expenseOptions('groceries')}</select></label><label>Amount ($)<input type="number" name="amount" min="0.01" max="1000000" step="0.01" placeholder="0.00" required></label><button class="button primary" type="submit">${icon('plus')} Add transaction</button></form><p class="form-error" id="transaction-error" role="alert"></p>
  </section>`;
}
export function expenseOptions(selected) { return CATEGORIES.filter(c => c.group !== 'income').map(c => `<option value="${c.id}" ${c.id === selected ? 'selected' : ''}>${c.name}</option>`).join(''); }

export function transactionRows(state, ui) {
  const search = ui.search.trim().toLowerCase();
  const list = [...state.transactions].filter(t => (!ui.category || t.category === ui.category) && (!search || t.description.toLowerCase().includes(search) || CATEGORY_MAP[t.category].name.toLowerCase().includes(search))).sort((a, b) => chronological(b, a));
  const { balances } = ledger(state.transactions);
  return { count: list.length, html: list.length ? list.map(t => `<tr><td class="date-cell">${dateLabel(t.date, { year: 'numeric' })}</td><td><div class="merchant">${categoryIcon(t.category)}<strong>${escapeHTML(t.description)}</strong></div></td><td>${categoryTag(t.category)}</td><td><span class="type-label ${t.type === 'income' ? 'positive' : ''}">${t.type === 'income' ? 'Income' : 'Expense'}</span></td><td class="align-right">${signedAmount(t)}</td><td class="align-right balance-cell">${money(balances[t.id])}</td><td><button class="icon-button delete-button" data-action="delete-transaction" data-id="${escapeHTML(t.id)}" aria-label="Delete ${escapeHTML(t.description)}">${icon('trash')}</button></td></tr>`).join('') : '<tr><td colspan="7"><div class="empty-state"><strong>No transactions match.</strong><p>Try a different search or choose all categories.</p></div></td></tr>' };
}

export function transactions(state, ui) {
  const income = sum(state.transactions.filter(t => t.type === 'income').map(t => t.amount));
  const outflow = sum(state.transactions.filter(t => t.type === 'expense').map(t => t.amount));
  const rows = transactionRows(state, ui);
  return `${heading('THE EVERYDAY DETAILS', 'Little things. Clearer picture.', 'A home for every grocery run, payday, and everything in between.', addButton())}
    <section class="ledger-summary" aria-label="Ledger totals"><div><span>${icon('income')} Money in</span><strong class="positive" data-count="${income}">${money(income)}</strong></div><div><span>${icon('wallet')} Money out <small>incl. savings</small></span><strong data-count="${outflow}">${money(outflow)}</strong></div><div><span>${icon('sprout')} Ledger balance</span><strong data-count="${ledger(state.transactions).balance}">${money(ledger(state.transactions).balance)}</strong></div></section>
    ${ui.showTransactionForm ? transactionForm() : ''}
    <section class="card ledger-card"><div class="ledger-toolbar"><div><h2>Your transactions</h2><p><span id="transaction-count">${rows.count}</span> of ${state.transactions.length} transactions · All dates</p></div><div class="filters"><label class="search-field">${icon('search')}<input id="transaction-search" type="search" placeholder="Search transactions…" value="${escapeHTML(ui.search)}" aria-label="Search transactions"></label><label class="category-filter"><span class="sr-only">Filter by category</span><select id="category-filter"><option value="">All categories</option>${CATEGORIES.map(c => `<option value="${c.id}" ${ui.category === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}</select></label></div></div>
    <div class="table-scroll"><table class="ledger-table"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Type</th><th class="align-right">Amount</th><th class="align-right">Running balance</th><th><span class="sr-only">Delete</span></th></tr></thead><tbody id="ledger-body">${rows.html}</tbody></table></div><div class="ledger-foot">${icon('info')} Running balances include all transactions, starting at $0.00. Savings transfers count as money out.</div></section>`;
}

export function budgets(state) {
  const s = summary(state), remaining = round(s.budget - s.spending);
  const over = SPENDING_CATEGORIES.filter(c => (s.byCategory[c.id] || 0) > state.budgets[c.id]);
  const biggest = [...over].sort((a, b) => (s.byCategory[b.id] - state.budgets[b.id]) - (s.byCategory[a.id] - state.budgets[a.id]))[0];
  return `${heading('GIVE EVERY DOLLAR A LITTLE DIRECTION', 'A plan that feels like home.', 'Room for the essentials, the little joys, and a bit of breathing space.')}
    <section class="budget-overview card"><div><span>Your monthly budget</span><strong data-count="${s.budget}">${money(s.budget)}</strong></div><div><span>Spent so far</span><strong data-count="${s.spending}">${money(s.spending)}</strong></div><div><span>${remaining >= 0 ? 'Room in your budget' : 'Over your budget'}</span><strong class="${remaining >= 0 ? 'positive' : 'danger-text'}" data-count="${Math.abs(remaining)}">${money(Math.abs(remaining))}</strong></div><div class="budget-overview-progress">${progress(s.spending, s.budget, remaining < 0 ? '#bd6555' : '#287b68', 'Total monthly budget')}<small>${percent(s.budget ? s.spending / s.budget * 100 : 0)} used · ${over.length} ${over.length === 1 ? 'category needs' : 'categories need'} attention</small></div></section>
    <div class="section-intro"><h2>Your category budgets</h2><span>${icon('tune')} Edit an amount, then save with the checkmark.</span></div>
    <section class="budget-grid">${SPENDING_CATEGORIES.map(c => {
      const spent = s.byCategory[c.id] || 0, budget = state.budgets[c.id], diff = round(budget - spent), exceeded = diff < 0;
      return `<article class="card budget-card ${exceeded ? 'over-budget' : ''}"><div class="budget-card-top"><div>${categoryIcon(c.id)}<h3>${c.name}</h3></div>${exceeded ? '<span class="status-tag danger">Over budget</span>' : '<span class="status-tag">On track</span>'}</div><p class="budget-spent"><strong>${money(spent)}</strong> <span>spent</span></p>${progress(spent, budget, exceeded ? '#c26d5d' : c.color, `${c.name} budget`)}<div class="budget-status ${exceeded ? 'danger-text' : ''}">${money(Math.abs(diff))} ${exceeded ? 'over budget' : 'left to spend'}</div><form data-form="budget" data-category="${c.id}" class="budget-edit"><label for="budget-${c.id}">Monthly limit</label><div class="budget-input"><span>$</span><input id="budget-${c.id}" name="amount" aria-label="Monthly budget for ${c.name}" type="number" min="0" max="1000000" step="0.01" value="${budget}" required><button type="submit" class="icon-button save-budget" aria-label="Save ${c.name} budget">${icon('check')}</button></div></form></article>`;
    }).join('')}</section>
    <section class="tips-grid"><article class="tip-card green-tip">${icon('leaf')}<div><h3>Give your plan room to breathe.</h3><p>${remaining >= 0 ? `You’re ${money(remaining)} under your overall budget. Keep a little unassigned for the unexpected.` : `Spending is ${money(Math.abs(remaining))} above your plan. A small adjustment now can help you finish the month more comfortably.`}</p></div></article><article class="tip-card amber-tip">${icon('sun')}<div><h3>${biggest ? 'A small reset goes a long way.' : 'Small habits are adding up.'}</h3><p>${biggest ? `${biggest.name} is ${money(s.byCategory[biggest.id] - state.budgets[biggest.id])} over plan. Try shifting a little from a category with room, or adjust next month’s limit.` : 'Every category is within its limit. Check in again after your next shopping trip to keep your plan feeling realistic.'}</p></div></article></section>`;
}

export function projectionResult(values) {
  const p = projectSavings(values.monthly, values.months, values.annualRate);
  return `<span class="eyebrow">YOUR LITTLE-BY-LITTLE TOTAL</span><strong class="projection-total">${money(p.total)}</strong><p>in ${values.months} ${values.months === 1 ? 'month' : 'months'}, starting from $0</p><div class="projection-breakdown"><span>Your contributions<strong>${money(p.contributions)}</strong></span><span>A little extra in interest<strong>${money(p.interest)}</strong></span></div><small>Illustration at ${values.annualRate}% APY-equivalent nominal annual rate, compounded monthly. End-of-month deposits; no fees or taxes. Returns aren’t guaranteed.</small>`;
}

export function goals(state, ui) {
  const saved = sum(state.goals.map(g => g.saved)), total = sum(state.goals.map(g => g.target));
  const p = state.preferences.projection;
  return `${heading('FOR THE THINGS THAT MATTER', 'Dream a little. Save a little.', 'Every small contribution is a step toward something good.')}
    <section class="goals-banner"><span class="goals-banner-icon">${icon('sprout')}</span><div><span>Your future is growing</span><strong><span data-count="${saved}">${money(saved)}</span> <small>saved toward ${money(total, false)} in goals</small></strong></div><span class="goals-banner-pill">${percent(saved / total * 100)} of the way there</span></section>
    <section class="goals-grid">${state.goals.map(goal => `<article class="card goal-card" style="--goal-color:${goal.color}"><div class="goal-top"><span class="goal-icon">${icon(goal.icon)}</span><span class="goal-percent">${percent(goal.saved / goal.target * 100)} saved</span></div><h2>${goal.name}</h2><p class="goal-note">${goal.note}</p><div class="goal-amount"><strong>${money(goal.saved)}</strong><span>of ${money(goal.target, false)}</span></div>${progress(goal.saved, goal.target, goal.color, goal.name)}<div class="goal-bottom"><span>${goal.saved >= goal.target ? 'You made it. What a good feeling.' : `${money(goal.target - goal.saved)} to go. You’re getting there.`}</span><button class="button outline small" data-action="goal-edit" data-id="${goal.id}" aria-expanded="${ui.goalEditing === goal.id}">${icon('plus')} Add money</button></div>${ui.goalEditing === goal.id ? `<form class="goal-contribution" data-form="goal" data-id="${goal.id}"><label>Amount to add ($)<input name="amount" type="number" min="0.01" max="1000000" step="0.01" value="100" required></label><button type="submit" class="button primary small">Add to goal ${icon('arrow')}</button></form>` : ''}</article>`).join('')}</section>
    <p class="inline-note">${icon('info')} Goal balances include earlier savings. New contributions are recorded in your transactions as savings transfers.</p>
    <section class="card savings-calculator"><div class="savings-calc-form"><span class="eyebrow">THE POWER OF SHOWING UP</span><h2>What could a little become?</h2><p>See where a steady monthly habit could take you.</p><form data-form="projection"><label>Monthly contribution ($)<input type="number" name="monthly" value="${p.monthly}" min="0" max="1000000" step="0.01" required></label><div class="form-pair"><label>Number of months<input type="number" name="months" value="${p.months}" min="1" max="600" step="1" required></label><label>Annual interest (%)<input type="number" name="annualRate" value="${p.annualRate}" min="0" max="25" step="0.1" required></label></div><p class="form-error" id="projection-error" role="status"></p></form></div><div class="projection-result" id="projection-result" aria-live="polite">${projectionResult(p)}</div></section>`;
}

export function bills(state) {
  const pending = pendingBills(state), outstanding = sum(pending.map(b => b.amount)), paid = state.bills.filter(b => b.paid), all = [...pending, ...paid.sort((a, b) => a.due.localeCompare(b.due))];
  return `${heading('FEWER SURPRISES. MORE PEACE OF MIND.', 'The regulars, all in one place.', 'Keep the lights on, the Wi-Fi humming, and your month running smoothly.')}
    <section class="bills-overview"><article class="next-due-card"><span class="next-due-icon">${icon('calendar')}</span><div><span>${pending.length ? 'Next on the calendar' : 'A clear calendar'}</span><h2>${pending.length ? escapeHTML(pending[0].name) : 'All bills are paid'}</h2><p>${pending.length ? `${dateLabel(pending[0].due)} · ${dueText(pending[0].due).toLowerCase()}` : 'You’re all set for November.'}</p></div><strong>${money(pending[0]?.amount || 0)}</strong></article><article class="card bill-stat"><span>Still to pay this month</span><strong>${money(outstanding)}</strong><small>${pending.length} ${pending.length === 1 ? 'bill' : 'bills'} on the horizon</small></article><article class="card bill-stat"><span>Already taken care of</span><strong class="positive">${money(sum(paid.map(b => b.amount)))}</strong><small>${paid.length} of ${state.bills.length} bills paid</small></article></section>
    <section class="card bills-card"><div class="card-heading"><div><h2>Your recurring bills</h2><p>November’s household essentials, paid and pending.</p></div><span class="small-chip">${state.bills.length} monthly bills</span></div><div class="bill-list">${all.map(b => `<article class="bill-row ${b.paid ? 'is-paid' : ''}"><div class="bill-identity">${categoryIcon(b.category)}<div><h3>${escapeHTML(b.name)}</h3><p>${b.frequency}</p></div></div><div class="bill-due"><span>${dateLabel(b.due)}</span><small class="${!b.paid && daysUntil(b.due) < 0 ? 'danger-text' : ''}">${b.paid ? 'Taken care of' : dueText(b.due)}</small></div><strong class="bill-row-amount">${money(b.amount)}</strong><button class="button bill-toggle ${b.paid ? 'is-paid' : 'outline'}" data-action="toggle-bill" data-id="${b.id}" aria-pressed="${b.paid}" aria-label="Mark ${escapeHTML(b.name)} as ${b.paid ? 'unpaid' : 'paid'}">${icon(b.paid ? 'check' : 'plus')}${b.paid ? 'Paid' : 'Mark paid'}</button></article>`).join('')}</div><div class="ledger-foot">${icon('info')} Marking a bill paid adds an expense to your ledger. Marking it unpaid removes that linked expense.</div></section>
    <div class="gentle-note">${icon('check')} These are reminders on your device. Payments are made directly with your providers.</div>`;
}

const groupDetails = {
  needs: { name: 'Needs', icon: 'home', color: '#287b68', description: 'The everyday essentials.', examples: 'Housing, groceries, childcare, utilities, transport, and health.' },
  wants: { name: 'Wants', icon: 'sun', color: '#d2a04b', description: 'The things that make life yours.', examples: 'Dining out, entertainment, subscriptions, and shopping.' },
  savings: { name: 'Savings', icon: 'sprout', color: '#83ac9b', description: 'A little for future you.', examples: 'Your savings transfers, including contributions to goals.' },
};

export function allocationResults(state, values) {
  const plan = allocate(values.income, values), actual = spendingGroups(state), s = summary(state);
  return `<div class="allocation-heading"><div><span class="eyebrow">A PLACE FOR EVERY DOLLAR</span><h2>Your monthly mix</h2></div><strong>${money(values.income)}<small>monthly take-home</small></strong></div>
    <div class="allocation-bar" aria-label="${values.needs}% needs, ${values.wants}% wants, ${values.savings}% savings">${Object.entries(groupDetails).map(([id, group]) => `<span style="width:${values[id]}%;background:${group.color}">${values[id] >= 10 ? `${values[id]}%` : ''}</span>`).join('')}</div>
    <div class="allocation-cards">${Object.entries(groupDetails).map(([id, group]) => `<article><span class="allocation-label" style="color:${group.color}">${icon(group.icon)}${group.name} · ${values[id]}%</span><strong>${money(plan[id])}</strong><p>${group.description}</p></article>`).join('')}</div>
    <div class="comparison-heading"><h3>How your November compares</h3><span>Plan vs. actual</span></div><div class="comparison-table"><div class="comparison-table-head"><span>Category</span><span>Your plan</span><span>Actual</span></div>${Object.entries(groupDetails).map(([id, group]) => `<div class="comparison-row"><span><i style="background:${group.color}"></i><strong>${group.name}</strong><small>${id === 'savings' ? (actual[id] >= plan[id] ? 'At or above your target' : `${money(plan[id] - actual[id])} to your target`) : actual[id] <= plan[id] ? `${money(plan[id] - actual[id])} below plan` : `${money(actual[id] - plan[id])} above plan`}</small></span><span>${money(plan[id])}</span><span>${money(actual[id])}<small>${percent(s.income ? actual[id] / s.income * 100 : 0)} of actual income</small></span></div>`).join('')}</div><div class="comparison-note">${icon('info')} Actual income is ${money(s.income)}. ${money(s.remaining)} remains after spending and savings${s.remaining >= 0 ? ', ready for a purpose' : ''}.</div>`;
}

export function calculator(state) {
  const values = state.preferences.allocation;
  return `${heading('A SIMPLE STARTING POINT', 'Find your comfortable balance.', 'Essentials, little joys, and future plans. There’s room for all three.')}
    <section class="calculator-layout"><article class="card allocation-form-card"><span class="calculator-icon">${icon('calculator')}</span><h2>Make it your own.</h2><p>The 50/30/20 rule is a guide. Adjust the mix to fit the life you’re living.</p><form data-form="allocation"><label>Monthly after-tax income ($)<input type="number" name="income" value="${values.income}" min="0" max="10000000" step="0.01" required></label><div class="percentage-inputs">${Object.entries(groupDetails).map(([id, group]) => `<label><span><i style="background:${group.color}"></i>${group.name}</span><div><input type="number" name="${id}" min="0" max="100" step="1" value="${values[id]}" required><span>%</span></div></label>`).join('')}</div><p class="percentage-total" id="allocation-total">${icon('check')} Adds up to 100%. Just right.</p><p class="form-error" id="allocation-error" role="alert"></p><button class="button subtle full-width" type="button" data-action="reset-allocation">${icon('repeat')} Reset to 50 / 30 / 20</button></form><div class="calculator-tip">${icon('leaf')} A useful budget fits your household. You can always adjust as life changes.</div></article><article class="card allocation-results" id="allocation-results" aria-live="polite">${allocationResults(state, values)}</article></section>
    <section class="rule-explainer">${Object.entries(groupDetails).map(([id, group]) => `<article><span style="color:${group.color}">${icon(group.icon)}</span><div><h3>${group.name}: ${group.description}</h3><p>${group.examples}</p></div></article>`).join('')}</section>`;
}
