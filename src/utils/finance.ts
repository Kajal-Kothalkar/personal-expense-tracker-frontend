import type { FuturePlan, Transaction, AccountId } from '../types';
import { monthKeyFromDate, normalizeTransactionDate } from './format';

export function getTotalReserved(plans: FuturePlan[]): number {
  return plans
    .filter((p) => !p.isArchived)
    .reduce((sum, p) => sum + p.reservedAmount, 0);
}

export function getAccountBalance(
  accounts: { kind: AccountId; balance: number; availableBalance?: number }[],
  accountId: AccountId,
  useAvailable = false,
): number {
  const acc = accounts.find((a) => a.kind === accountId);
  if (!acc) return 0;
  if (useAvailable && accountId === 'salary' && acc.availableBalance !== undefined) {
    return acc.availableBalance;
  }
  return acc.balance;
}

export function getTotalAccountBalance(accounts: { balance: number }[]): number {
  return accounts.reduce((sum, a) => sum + a.balance, 0);
}

export function getAvailableSalaryBalance(
  salaryBalance: number,
  totalReserved: number,
): number {
  return salaryBalance - totalReserved;
}

export function filterTransactionsByMonth(
  transactions: Transaction[],
  monthKey: string,
): Transaction[] {
  return transactions.filter((t) => monthKeyFromDate(t.date) === monthKey);
}

export function getMonthlyIncome(transactions: Transaction[], monthKey: string): number {
  return filterTransactionsByMonth(transactions, monthKey)
    .filter((t) => t.type === 'salary' || t.type === 'other_income')
    .reduce((sum, t) => sum + t.amount, 0);
}

export function getMonthlyExpenses(transactions: Transaction[], monthKey: string): number {
  return filterTransactionsByMonth(transactions, monthKey)
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
}

export function getMonthlyExpenseBreakdown(
  transactions: Transaction[],
  monthKey: string,
): { name: string; amount: number }[] {
  const totals = new Map<string, number>();
  for (const t of filterTransactionsByMonth(transactions, monthKey)) {
    if (t.type !== 'expense') continue;
    const name = t.name.trim() || 'Expense';
    totals.set(name, (totals.get(name) ?? 0) + t.amount);
  }
  return [...totals.entries()]
    .map(([name, amount]) => ({ name, amount }))
    .sort((a, b) => b.amount - a.amount);
}

export function getFuturePlansSavedTotal(plans: FuturePlan[]): number {
  return plans
    .filter((p) => !p.isArchived)
    .reduce((sum, p) => sum + p.savedAmount, 0);
}

export interface BudgetRecord {
  amount: number;
  effectiveFrom: string;
}

/** Budget in effect for `monthKey` (YYYY-MM): latest `effectiveFrom` on or before that month. */
export function getBudgetAmountForMonth(
  budgets: BudgetRecord[],
  monthKey: string,
): number {
  let match: BudgetRecord | null = null;
  let matchKey = '';
  for (const b of budgets) {
    const key = b.effectiveFrom.slice(0, 7);
    if (key <= monthKey && key >= matchKey) {
      matchKey = key;
      match = b;
    }
  }
  return match ? match.amount : 0;
}

export function getBudgetRemaining(monthlyBudget: number, monthlyExpenses: number): number {
  return monthlyBudget - monthlyExpenses;
}

export function getTotalSavingsBalance(
  savingsBalance: number,
  cashBalance: number,
): number {
  return savingsBalance + cashBalance;
}

export function getPlanProgress(saved: number, target: number): number {
  if (target <= 0) return 0;
  return Math.min(100, Math.round((saved / target) * 100));
}

export function getPlanRemaining(saved: number, target: number): number {
  return Math.max(0, target - saved);
}

export function getAccumulatedTotal(records: { amount: number }[]): number {
  return records.reduce((sum, r) => sum + r.amount, 0);
}

export function getRecordAmountForMonth(
  records: { month: string; amount: number }[],
  monthKey: string,
): number {
  const record = records.find((r) => r.month.slice(0, 7) === monthKey);
  return record ? record.amount : 0;
}

export function getExpenseTrend(
  transactions: Transaction[],
  monthKeys: string[],
): { month: string; total: number }[] {
  return monthKeys.map((month) => ({
    month,
    total: getMonthlyExpenses(transactions, month),
  }));
}

/** Income minus expenses for one month (aligned with dashboard net savings). */
export function getMonthlyNetSavings(
  transactions: Transaction[],
  monthKey: string,
): number {
  return getMonthlyIncome(transactions, monthKey) - getMonthlyExpenses(transactions, monthKey);
}

export function getSavingsTrend(
  transactions: Transaction[],
  monthKeys: string[],
): { month: string; saved: number }[] {
  return monthKeys.map((month) => ({
    month,
    saved: getMonthlyNetSavings(transactions, month),
  }));
}

/** Sum of expenses per calendar day for one month (includes days with ₹0). */
export function getDailyExpenseTotalsForMonth(
  transactions: Transaction[],
  monthKey: string,
): { date: string; label: string; total: number }[] {
  const [year, monthNum] = monthKey.split('-').map(Number);
  if (!year || !monthNum) return [];

  const daysInMonth = new Date(year, monthNum, 0).getDate();
  const totals = new Map<string, number>();

  for (const t of filterTransactionsByMonth(transactions, monthKey)) {
    if (t.type !== 'expense') continue;
    const dayKey = normalizeTransactionDate(t.date);
    totals.set(dayKey, (totals.get(dayKey) ?? 0) + t.amount);
  }

  const monthPadded = String(monthNum).padStart(2, '0');
  const rows: { date: string; label: string; total: number }[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const dayPadded = String(d).padStart(2, '0');
    const date = `${year}-${monthPadded}-${dayPadded}`;
    rows.push({
      date,
      label: String(d),
      total: totals.get(date) ?? 0,
    });
  }
  return rows;
}

export const ACCOUNT_LABELS: Record<AccountId, string> = {
  salary: 'Salary Account',
  savings: 'Savings Account',
  cash: 'Cash Wallet',
};

export const TRANSACTION_TYPE_LABELS: Record<string, string> = {
  salary: 'Salary',
  other_income: 'Other Income',
  expense: 'Expense',
  account_transfer: 'Account Transfer',
  future_plan_reserve: 'Future Plan Reserve',
  future_plan_release: 'Future Plan Release',
};

export const EXPENSE_PAYMENT_ACCOUNTS: AccountId[] = ['savings', 'cash'];

export const TRANSFER_PAIRS: { from: AccountId; to: AccountId }[] = [
  { from: 'salary', to: 'savings' },
  { from: 'savings', to: 'cash' },
];