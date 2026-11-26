// One local-only source of truth; bill and goal actions also update the ledger.
import { SEED, TODAY, CATEGORY_MAP } from './data.js';
import { round } from './calc.js';

const KEY = 'nestegg.household.v1';
const clone = value => JSON.parse(JSON.stringify(value));
let storageAvailable = true;
let state = clone(SEED);
try {
  const saved = JSON.parse(localStorage.getItem(KEY));
  if (saved?.version === 1 && Array.isArray(saved.transactions) && Array.isArray(saved.goals) && Array.isArray(saved.bills) && saved.budgets && saved.preferences?.allocation && saved.preferences?.projection) {
    const valid = saved.transactions.every(t => typeof t.id === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(t.date) && typeof t.description === 'string' && CATEGORY_MAP[t.category] && Number.isFinite(t.amount) && t.amount > 0 && ['income', 'expense'].includes(t.type));
    if (valid) state = saved;
  }
} catch { storageAvailable = false; }

const subscribers = new Set();
function persist(notify = true) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); }
  catch { storageAvailable = false; }
  if (notify) subscribers.forEach(listener => listener(state));
}
function transaction(input) {
  return { ...input, id: `tx-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`, order: Date.now() };
}
function removeTransaction(id) {
  const t = state.transactions.find(item => item.id === id);
  if (!t) return;
  if (t.goalId) {
    const goal = state.goals.find(item => item.id === t.goalId);
    if (goal) goal.saved = round(Math.max(0, goal.saved - t.amount));
  }
  const bill = state.bills.find(item => item.transactionId === id);
  if (bill) { bill.paid = false; bill.transactionId = null; }
  state.transactions = state.transactions.filter(item => item.id !== id);
}

export const store = {
  get: () => state,
  storageAvailable: () => storageAvailable,
  subscribe(listener) { subscribers.add(listener); return () => subscribers.delete(listener); },
  addTransaction(input) {
    if (!Number.isFinite(input.amount) || input.amount <= 0 || !CATEGORY_MAP[input.category]) throw new Error('Enter a valid amount and category.');
    state.transactions.push(transaction({ ...input, amount: round(input.amount), billId: null, goalId: null }));
    persist();
  },
  deleteTransaction(id) { removeTransaction(id); persist(); },
  setBudget(category, amount) {
    if (!(category in state.budgets) || !Number.isFinite(amount) || amount < 0) return;
    state.budgets[category] = round(amount);
    persist();
  },
  contribute(goalId, amount) {
    const goal = state.goals.find(item => item.id === goalId);
    if (!goal || !Number.isFinite(amount) || amount <= 0) return;
    amount = round(amount);
    goal.saved = round(goal.saved + amount);
    state.transactions.push(transaction({ date: TODAY, description: `${goal.name} contribution`, category: 'savings', amount, type: 'expense', goalId, billId: null }));
    persist();
  },
  toggleBill(id) {
    const bill = state.bills.find(item => item.id === id);
    if (!bill) return;
    if (bill.paid) {
      removeTransaction(bill.transactionId);
      bill.paid = false;
      bill.transactionId = null;
    } else {
      const t = transaction({ date: TODAY, description: bill.name, category: bill.category, amount: bill.amount, type: 'expense', billId: bill.id, goalId: null });
      state.transactions.push(t);
      bill.paid = true;
      bill.transactionId = t.id;
    }
    persist();
  },
  setPreference(key, value) { state.preferences[key] = value; persist(false); },
  // Start over from the fictional demo household. Used by the "Reset demo
  // data" button in the footer; wipes any transactions, budgets, goals and
  // bills the visitor added themselves, so it is only ever called after a
  // confirm() in main.js.
  resetDemo() {
    state = clone(SEED);
    try { localStorage.removeItem(KEY); } catch { storageAvailable = false; }
    persist();
  },
};
