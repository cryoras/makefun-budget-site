// Pure calculations shared by every page. Currency is summed in cents.
import { CATEGORY_MAP, MONTH, HISTORY } from './data.js';

export const money = (value, decimals = true) => new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', minimumFractionDigits: decimals ? 2 : 0, maximumFractionDigits: decimals ? 2 : 0,
}).format(value);
export const percent = value => `${Number.isFinite(value) ? value.toFixed(1).replace(/\.0$/, '') : 0}%`;
export const round = value => Math.round((value + Number.EPSILON) * 100) / 100;
export const sum = values => values.reduce((total, value) => total + Math.round(value * 100), 0) / 100;
export const dateLabel = (date, options = {}) => new Date(`${date}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...options });
export const chronological = (a, b) => a.date.localeCompare(b.date) || a.order - b.order;

export function summary(state, month = MONTH) {
  const transactions = state.transactions.filter(transaction => transaction.date.startsWith(month));
  const income = sum(transactions.filter(t => t.type === 'income').map(t => t.amount));
  const expenses = transactions.filter(t => t.type === 'expense');
  const spending = sum(expenses.filter(t => t.category !== 'savings').map(t => t.amount));
  const savings = sum(expenses.filter(t => t.category === 'savings').map(t => t.amount));
  const byCategory = {};
  for (const t of expenses) byCategory[t.category] = round((byCategory[t.category] || 0) + t.amount);
  const budget = sum(Object.values(state.budgets));
  return { income, spending, savings, remaining: round(income - spending - savings), byCategory, budget, transactions };
}

export function ledger(transactions) {
  let balance = 0;
  const balances = {};
  for (const t of [...transactions].sort(chronological)) {
    balance += Math.round(t.amount * 100) * (t.type === 'income' ? 1 : -1);
    balances[t.id] = balance / 100;
  }
  return { balances, balance: balance / 100 };
}

export function spendingGroups(state) {
  const totals = { needs: 0, wants: 0, savings: 0 };
  for (const t of summary(state).transactions) {
    if (t.type !== 'expense') continue;
    const group = CATEGORY_MAP[t.category]?.group;
    if (group in totals) totals[group] = round(totals[group] + t.amount);
  }
  return totals;
}

export function trend(state) {
  const current = summary(state).spending;
  const previous = HISTORY[HISTORY.length - 1].total;
  return { months: [...HISTORY, { label: 'Nov', total: current }], change: previous ? (current - previous) / previous * 100 : 0 };
}

export function allocate(income, percentages) {
  // Round needs and wants, then give savings whatever is left, so the three
  // parts always add up to the income exactly — never a cent over or under.
  const needs = round(income * percentages.needs / 100);
  const wants = round(income * percentages.wants / 100);
  return { needs, wants, savings: round(income - needs - wants) };
}

export function projectSavings(monthly, months, annualRate) {
  const rate = annualRate / 1200;
  const contributions = round(monthly * months);
  const total = round(rate === 0 ? contributions : monthly * (Math.pow(1 + rate, months) - 1) / rate);
  return { total, contributions, interest: round(total - contributions) };
}
