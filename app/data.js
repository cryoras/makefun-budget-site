// The November household, plus closed-month totals for the trend chart.
export const MONTH = '2026-11';
export const TODAY = '2026-11-26';
export const MONTH_LABEL = 'November 2026';
export const CATEGORIES = [
  { id: 'rent', name: 'Rent & housing', icon: 'home', color: '#287b68', group: 'needs' },
  { id: 'groceries', name: 'Groceries', icon: 'basket', color: '#e3b45e', group: 'needs' },
  { id: 'childcare', name: 'Childcare', icon: 'sun', color: '#83b5a0', group: 'needs' },
  { id: 'utilities', name: 'Utilities', icon: 'bolt', color: '#90bfc4', group: 'needs' },
  { id: 'transport', name: 'Transport', icon: 'car', color: '#8c9d7b', group: 'needs' },
  { id: 'dining', name: 'Dining & coffee', icon: 'coffee', color: '#d39475', group: 'wants' },
  { id: 'entertainment', name: 'Entertainment', icon: 'play', color: '#a79ab7', group: 'wants' },
  { id: 'subscriptions', name: 'Subscriptions', icon: 'repeat', color: '#8da4ba', group: 'wants' },
  { id: 'health', name: 'Health & wellness', icon: 'heart', color: '#bc9096', group: 'needs' },
  { id: 'shopping', name: 'Home & shopping', icon: 'bag', color: '#b69a76', group: 'wants' },
  { id: 'savings', name: 'Savings transfers', icon: 'sprout', color: '#5b9971', group: 'savings' },
  { id: 'income', name: 'Household income', icon: 'income', color: '#287b68', group: 'income' },
];
export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map(category => [category.id, category]));
export const SPENDING_CATEGORIES = CATEGORIES.filter(category => ['needs', 'wants'].includes(category.group));
export const HISTORY = [
  { label: 'Jun', total: 4142.30 }, { label: 'Jul', total: 3890.15 },
  { label: 'Aug', total: 4325.70 }, { label: 'Sep', total: 4058.40 },
  { label: 'Oct', total: 4151.20 },
];

const entries = [
  ['01', '2026-11-01', 'Alex · November salary', 'income', 4100, 'income'],
  ['02', '2026-11-01', 'Oakwood Apartments', 'rent', 1850, 'expense', 'rent'],
  ['03', '2026-11-02', 'Bright Futures Daycare', 'childcare', 640, 'expense', 'childcare'],
  ['04', '2026-11-02', 'Emergency fund transfer', 'savings', 400, 'expense', null, 'emergency'],
  ['05', '2026-11-03', 'Trader Joe’s', 'groceries', 86.42, 'expense'],
  ['06', '2026-11-03', 'City Electric', 'utilities', 94.80, 'expense', 'electric'],
  ['07', '2026-11-04', 'Shell · fuel', 'transport', 48.60, 'expense'],
  ['08', '2026-11-05', 'Spotify Family', 'subscriptions', 19.99, 'expense', 'spotify'],
  ['09', '2026-11-06', 'Whole Foods Market', 'groceries', 112.35, 'expense'],
  ['10', '2026-11-07', 'Juniper Kitchen', 'dining', 64.50, 'expense'],
  ['11', '2026-11-08', 'Riverside Cinema', 'entertainment', 36, 'expense'],
  ['12', '2026-11-09', 'Fiber Internet', 'utilities', 65, 'expense', 'internet'],
  ['13', '2026-11-10', 'Aldi', 'groceries', 74.28, 'expense'],
  ['14', '2026-11-11', 'Maple Street Pharmacy', 'health', 28.90, 'expense'],
  ['15', '2026-11-12', 'City Transit · monthly pass', 'transport', 72, 'expense'],
  ['16', '2026-11-13', 'Netflix', 'subscriptions', 15.49, 'expense', 'netflix'],
  ['17', '2026-11-14', 'Sunday Coffee', 'dining', 18.75, 'expense'],
  ['18', '2026-11-15', 'Morgan · November salary', 'income', 3650, 'income'],
  ['19', '2026-11-15', 'Family vacation transfer', 'savings', 250, 'expense', null, 'vacation'],
  ['20', '2026-11-16', 'Costco', 'groceries', 168.60, 'expense'],
  ['21', '2026-11-17', 'Water & Waste Services', 'utilities', 52.40, 'expense', 'water'],
  ['22', '2026-11-18', 'Target · home essentials', 'shopping', 83.65, 'expense'],
  ['23', '2026-11-19', 'Little Olive Pizza', 'dining', 42.80, 'expense'],
  ['24', '2026-11-20', 'Freelance design project', 'income', 450, 'income'],
  ['25', '2026-11-21', 'Trader Joe’s', 'groceries', 93.15, 'expense'],
  ['26', '2026-11-22', 'Children’s Museum', 'entertainment', 48, 'expense'],
  ['27', '2026-11-24', 'Shell · fuel', 'transport', 46.20, 'expense'],
  ['28', '2026-11-25', 'Neighborhood Market', 'groceries', 55.80, 'expense'],
];

export const SEED = {
  version: 1,
  transactions: entries.map(([id, date, description, category, amount, type, billId, goalId], order) => ({
    id: `tx${id}`, date, description, category, amount, type, order, billId: billId || null, goalId: goalId || null,
  })),
  budgets: { rent: 1850, groceries: 550, childcare: 700, utilities: 250, transport: 220, dining: 120, entertainment: 120, subscriptions: 60, health: 100, shopping: 75 },
  goals: [
    { id: 'emergency', name: 'Emergency fund', target: 5000, saved: 3250, icon: 'shield', color: '#287b68', note: 'A little cushion. A lot of peace of mind.' },
    { id: 'vacation', name: 'Family vacation', target: 2400, saved: 1420, icon: 'sun', color: '#c08b34', note: 'For the memories you’ll make together.' },
    { id: 'fridge', name: 'New fridge', target: 1200, saved: 780, icon: 'fridge', color: '#648e9a', note: 'A fresh start for the heart of your kitchen.' },
    { id: 'school', name: 'Kids’ school fund', target: 3000, saved: 1125, icon: 'book', color: '#968262', note: 'Big possibilities for your little people.' },
  ],
  bills: [
    { id: 'rent', name: 'Oakwood Apartments', category: 'rent', amount: 1850, due: '2026-11-01', paid: true, transactionId: 'tx02', frequency: 'Monthly rent' },
    { id: 'childcare', name: 'Bright Futures Daycare', category: 'childcare', amount: 640, due: '2026-11-02', paid: true, transactionId: 'tx03', frequency: 'Monthly childcare' },
    { id: 'electric', name: 'City Electric', category: 'utilities', amount: 94.80, due: '2026-11-03', paid: true, transactionId: 'tx06', frequency: 'Monthly electricity' },
    { id: 'spotify', name: 'Spotify Family', category: 'subscriptions', amount: 19.99, due: '2026-11-05', paid: true, transactionId: 'tx08', frequency: 'Monthly subscription' },
    { id: 'internet', name: 'Fiber Internet', category: 'utilities', amount: 65, due: '2026-11-09', paid: true, transactionId: 'tx12', frequency: 'Monthly internet' },
    { id: 'netflix', name: 'Netflix', category: 'subscriptions', amount: 15.49, due: '2026-11-13', paid: true, transactionId: 'tx16', frequency: 'Monthly subscription' },
    { id: 'water', name: 'Water & Waste Services', category: 'utilities', amount: 52.40, due: '2026-11-17', paid: true, transactionId: 'tx21', frequency: 'Monthly water' },
    { id: 'phone', name: 'Mint Mobile', category: 'utilities', amount: 58, due: '2026-11-28', paid: false, transactionId: null, frequency: 'Monthly phone plan' },
    { id: 'insurance', name: 'SafeRoad Insurance', category: 'transport', amount: 95, due: '2026-11-30', paid: false, transactionId: null, frequency: 'Monthly car insurance' },
  ],
  preferences: {
    allocation: { income: 8200, needs: 50, wants: 30, savings: 20 },
    projection: { monthly: 200, months: 12, annualRate: 4 },
  },
};
