import type {
  Account,
  EsiRecord,
  FuturePlan,
  PfRecord,
  Transaction,
  UserProfile,
} from '../types';

export const initialAccounts: Account[] = [
  { id: 'mock-salary', kind: 'salary', name: 'Salary Account', balance: 125000 },
  { id: 'mock-savings', kind: 'savings', name: 'Savings Account', balance: 48500 },
  { id: 'mock-cash', kind: 'cash', name: 'Cash Wallet', balance: 8200 },
];

export const initialTransactions: Transaction[] = [
  {
    id: 'tx-1',
    type: 'salary',
    name: 'December Salary',
    amount: 85000,
    date: '2025-12-01',
    description: 'Monthly credited salary',
  },
  {
    id: 'tx-2',
    type: 'account_transfer',
    name: 'Salary to Savings',
    amount: 25000,
    date: '2025-12-02',
    fromAccountId: 'salary',
    toAccountId: 'savings',
    description: 'Monthly savings transfer',
  },
  {
    id: 'tx-3',
    type: 'expense',
    name: 'Groceries',
    amount: 4200,
    date: '2025-12-03',
    accountId: 'savings',
    description: 'Weekly groceries',
  },
  {
    id: 'tx-4',
    type: 'expense',
    name: 'Fuel',
    amount: 2500,
    date: '2025-12-05',
    accountId: 'cash',
  },
  {
    id: 'tx-5',
    type: 'other_income',
    name: 'Freelance',
    amount: 12000,
    date: '2025-12-06',
    accountId: 'savings',
    description: 'Side project payment',
  },
  {
    id: 'tx-6',
    type: 'future_plan_reserve',
    name: 'Emergency Fund reserve',
    amount: 10000,
    date: '2025-12-07',
    futurePlanId: 'plan-1',
  },
  {
    id: 'tx-7',
    type: 'expense',
    name: 'Electricity Bill',
    amount: 3100,
    date: '2025-11-28',
    accountId: 'savings',
  },
  {
    id: 'tx-8',
    type: 'salary',
    name: 'November Salary',
    amount: 85000,
    date: '2025-11-01',
  },
];

export const initialFuturePlans: FuturePlan[] = [
  {
    id: 'plan-1',
    name: 'Emergency Fund',
    targetAmount: 100000,
    savedAmount: 35000,
    reservedAmount: 10000,
    remainingAmount: 65000,
    isArchived: false,
  },
  {
    id: 'plan-2',
    name: 'Vacation 2026',
    targetAmount: 60000,
    savedAmount: 18000,
    reservedAmount: 5000,
    remainingAmount: 42000,
    isArchived: false,
  },
];

export const initialPfRecords: PfRecord[] = [
  { id: 'pf-1', month: '2025-10', amount: 1800 },
  { id: 'pf-2', month: '2025-11', amount: 1800 },
  { id: 'pf-3', month: '2025-12', amount: 1800 },
];

export const initialEsiRecords: EsiRecord[] = [
  { id: 'esi-1', month: '2025-10', amount: 375 },
  { id: 'esi-2', month: '2025-11', amount: 375 },
  { id: 'esi-3', month: '2025-12', amount: 375 },
];

export const initialUser: UserProfile = {
  name: 'Alex Morgan',
  email: 'alex@example.com',
};

export const defaultMonthlyBudget = 45000;