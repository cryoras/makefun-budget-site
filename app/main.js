// NestEgg router and event wiring. Templates live in views.js, calculations in
// calc.js, persistence in store.js; this file only decides which page shows and
// connects the controls on it to the store.
import { store } from './store.js';
import { layout, dashboard, transactions, transactionRows, budgets, goals, bills, calculator, allocationResults, projectionResult, expenseOptions, escapeHTML } from './views.js';
import { renderCharts } from './charts.js';
import { animatePage } from './animations.js';
import { projectSavings, allocate, round } from './calc.js';

const app = document.getElementById('app');
const toastEl = document.getElementById('toast');

// UI-only state: never persisted, reset when leaving a page.
const ui = { search: '', category: '', showTransactionForm: false, goalEditing: null };

const ROUTES = {
  '/': state => dashboard(state, ui),
  '/transactions': state => transactions(state, ui),
  '/budget': state => budgets(state),
  '/goals': state => goals(state, ui),
  '/bills': state => bills(state),
  '/calculator': state => calculator(state),
};

const TITLES = {
  '/': 'NestEgg — Household Budget Planner',
  '/transactions': 'Transactions | NestEgg',
  '/budget': 'Monthly budget | NestEgg',
  '/goals': 'Savings goals | NestEgg',
  '/bills': 'Bills & recurring | NestEgg',
  '/calculator': '50/30/20 calculator | NestEgg',
};

function route() {
  const path = location.hash.replace(/^#/, '') || '/';
  return ROUTES[path] ? path : '/';
}

let toastTimer;
function toast(message) {
  toastEl.textContent = message;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3200);
}

let lastPath = null;
function render() {
  window.__shotReady = false;
  const path = route();
  const state = store.get();
  document.title = TITLES[path];
  app.innerHTML = layout(path, ROUTES[path](state), store.storageAvailable());
  renderCharts(state);
  window.scrollTo(0, 0);
  window.__shotReady = true;
  // Entrance motion only when the route actually changes; store updates
  // (saving a budget, toggling a bill) re-render instantly instead.
  if (path !== lastPath) {
    lastPath = path;
    animatePage();
  }
}

// Live-refresh only the transaction rows while typing, so the search box keeps focus.
function refreshLedgerRows() {
  const body = document.getElementById('ledger-body');
  const count = document.getElementById('transaction-count');
  if (!body || !count) return;
  const rows = transactionRows(store.get(), ui);
  body.innerHTML = rows.html;
  count.textContent = rows.count;
}

function readNumber(form, name) {
  const value = Number(new FormData(form).get(name));
  return Number.isFinite(value) ? value : NaN;
}

function handleAction(target) {
  const action = target.closest('[data-action]')?.dataset.action;
  if (!action) return;
  const id = target.closest('[data-action]')?.dataset.id;
  const state = store.get();
  if (action === 'open-transaction') {
    ui.showTransactionForm = true;
    render();
    document.getElementById('transaction-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else if (action === 'close-transaction') {
    ui.showTransactionForm = false;
    render();
  } else if (action === 'delete-transaction' && id) {
    const found = state.transactions.find(t => t.id === id);
    store.deleteTransaction(id);
    toast(found ? `Deleted “${found.description}”.` : 'Transaction deleted.');
  } else if (action === 'goal-edit' && id) {
    ui.goalEditing = ui.goalEditing === id ? null : id;
    render();
    if (ui.goalEditing) document.querySelector('.goal-contribution input')?.focus();
  } else if (action === 'toggle-bill' && id) {
    const bill = state.bills.find(b => b.id === id);
    store.toggleBill(id);
    toast(bill ? (bill.paid ? `Marked ${bill.name} as unpaid.` : `${bill.name} marked as paid.`) : 'Bill updated.');
  } else if (action === 'reset-allocation') {
    const current = { ...state.preferences.allocation, needs: 50, wants: 30, savings: 20 };
    store.setPreference('allocation', current);
    render();
    toast('Back to 50 / 30 / 20.');
  } else if (action === 'reset-demo') {
    if (window.confirm('Reset to the demo household? Your own transactions, budgets, goals and bills will be replaced by the fictional sample data.')) {
      store.resetDemo();
      toast('Demo household restored.');
    }
  }
}

function handleSubmit(form) {
  const kind = form.dataset.form;
  const state = store.get();
  const error = (id, message) => {
    const el = document.getElementById(id);
    if (el) el.textContent = message;
  };
  if (kind === 'transaction') {
    const data = new FormData(form);
    const type = data.get('type');
    const amount = readNumber(form, 'amount');
    const description = String(data.get('description') || '').trim();
    const date = String(data.get('date') || '');
    if (!description || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(amount) || amount <= 0) {
      error('transaction-error', 'Add a description, a date, and an amount above $0.00.');
      return;
    }
    try {
      store.addTransaction({
        type,
        date,
        description,
        category: type === 'income' ? 'income' : String(data.get('category')),
        amount,
      });
    } catch (e) {
      error('transaction-error', e.message);
      return;
    }
    ui.showTransactionForm = false;
    toast(`${type === 'income' ? 'Income' : 'Expense'} added: ${description}.`);
    render();
  } else if (kind === 'budget') {
    const amount = readNumber(form, 'amount');
    if (!Number.isFinite(amount) || amount < 0) return;
    store.setBudget(form.dataset.category, amount);
    toast('Budget saved.');
  } else if (kind === 'goal') {
    const amount = readNumber(form, 'amount');
    const goal = state.goals.find(g => g.id === form.dataset.id);
    if (!goal || !Number.isFinite(amount) || amount <= 0) return;
    store.contribute(goal.id, amount);
    ui.goalEditing = null;
    toast(`Added to ${goal.name}.`);
  }
  // Allocation and projection forms update live on input; submit does nothing.
}

function handleInput(target) {
  const state = store.get();
  if (target.id === 'transaction-search') {
    ui.search = target.value;
    refreshLedgerRows();
    return;
  }
  if (target.closest('[data-form="allocation"]')) {
    const form = target.closest('form');
    const income = readNumber(form, 'income');
    const needs = readNumber(form, 'needs');
    const wants = readNumber(form, 'wants');
    const savings = readNumber(form, 'savings');
    const totalEl = document.getElementById('allocation-total');
    const resultsEl = document.getElementById('allocation-results');
    const errorEl = document.getElementById('allocation-error');
    const total = [needs, wants, savings].reduce((a, b) => a + (Number.isFinite(b) ? b : 0), 0);
    if (!Number.isFinite(income) || income < 0 || ![needs, wants, savings].every(Number.isFinite)) {
      if (errorEl) errorEl.textContent = 'Enter an income and percentages for all three groups.';
      return;
    }
    if (total !== 100) {
      if (totalEl) totalEl.textContent = `Adds up to ${total}%. Adjust so the three groups total 100%.`;
      if (errorEl) errorEl.textContent = 'Needs + wants + savings must add up to 100%.';
      return;
    }
    if (errorEl) errorEl.textContent = '';
    if (totalEl) totalEl.textContent = 'Adds up to 100%. Just right.';
    const values = { income, needs, wants, savings };
    store.setPreference('allocation', values);
    if (resultsEl) resultsEl.innerHTML = allocationResults(state, values);
    return;
  }
  if (target.closest('[data-form="projection"]')) {
    const form = target.closest('form');
    const monthly = readNumber(form, 'monthly');
    const months = readNumber(form, 'months');
    const annualRate = readNumber(form, 'annualRate');
    const resultEl = document.getElementById('projection-result');
    const errorEl = document.getElementById('projection-error');
    if (![monthly, months, annualRate].every(Number.isFinite) || monthly < 0 || months < 1 || annualRate < 0) {
      if (errorEl) errorEl.textContent = 'Enter a monthly amount, at least 1 month, and a rate of 0% or more.';
      return;
    }
    if (errorEl) errorEl.textContent = '';
    const values = { monthly, months: Math.floor(months), annualRate };
    store.setPreference('projection', values);
    if (resultEl) resultEl.innerHTML = projectionResult(values);
  }
}

function handleChange(target) {
  if (target.id === 'category-filter') {
    ui.category = target.value;
    refreshLedgerRows();
    return;
  }
  // The transaction form's category list follows its type.
  if (target.name === 'type') {
    const select = target.form?.querySelector('select[name="category"]');
    if (!select) return;
    select.innerHTML = target.value === 'income'
      ? '<option value="income">Household income</option>'
      : expenseOptions('groceries');
  }
}

app.addEventListener('click', event => handleAction(event.target));
app.addEventListener('submit', event => {
  event.preventDefault();
  handleSubmit(event.target);
});
app.addEventListener('input', event => handleInput(event.target));
app.addEventListener('change', event => handleChange(event.target));

window.addEventListener('hashchange', () => {
  ui.showTransactionForm = false;
  ui.goalEditing = null;
  render();
});
store.subscribe(() => render());

render();
