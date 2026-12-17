import type {
  ApiAccount,
  ApiFuturePlan,
  ApiStatutoryRecord,
  ApiTransaction,
  ApiTransactionType,
  ApiUser,
  CreateTransactionBody,
} from '../types/api';
import type {
  Account,
  AccountId,
  FuturePlan,
  EsiRecord,
  PfRecord,
  Transaction,
  TransactionType,
  UserProfile,
} from '../types';
import { normalizeTransactionDate } from '../utils/format';

const NAME_TO_KIND: Record<string, AccountId> = {
  'Salary Account': 'salary',
  'Savings Account': 'savings',
  'Cash Wallet': 'cash',
};

export function accountKindFromName(label: string): AccountId {
  return NAME_TO_KIND[label] ?? 'savings';
}

export function mapAccount(a: ApiAccount): Account {
  const displayName = a.type ?? a.name ?? '';
  const kind = accountKindFromName(displayName);
  return {
    id: a.id,
    kind,
    name: displayName,
    balance: Number(a.balance),
    availableBalance:
      a.available_balance !== undefined ? Number(a.available_balance) : undefined,
  };
}

const API_TYPE_TO_UI: Record<ApiTransactionType, TransactionType> = {
  Salary: 'salary',
  'Other Income': 'other_income',
  Expense: 'expense',
  'Account Transfer': 'account_transfer',
  'Future Plan Reserve': 'future_plan_reserve',
  'Future Plan Release': 'future_plan_release',
};

export const UI_TYPE_TO_API: Record<
  Exclude<TransactionType, 'future_plan_reserve' | 'future_plan_release'>,
  ApiTransactionType
> = {
  salary: 'Salary',
  other_income: 'Other Income',
  expense: 'Expense',
  account_transfer: 'Account Transfer',
};

export function mapTransaction(
  t: ApiTransaction,
  accounts: Account[],
): Transaction {
  const kindById = new Map(accounts.map((a) => [a.id, a.kind]));
  const toKind = (id?: string | null) => (id ? kindById.get(id) : undefined);

  const type = API_TYPE_TO_UI[t.type] ?? 'expense';
  const date = normalizeTransactionDate(t.transaction_date);
  const amount = Number(t.amount);

  if (type === 'future_plan_reserve' || type === 'future_plan_release') {
    return {
      id: t.id,
      type,
      name: t.name,
      amount,
      date,
      description: t.description ?? undefined,
      accountId: 'salary',
      futurePlanId: t.future_plan_id ?? undefined,
    };
  }

  if (type === 'account_transfer') {
    return {
      id: t.id,
      type,
      name: t.name,
      amount,
      date,
      description: t.description ?? undefined,
      fromAccountId: toKind(t.from_account_id),
      toAccountId: toKind(t.to_account_id),
    };
  }

  if (type === 'salary') {
    return {
      id: t.id,
      type,
      name: t.name,
      amount,
      date,
      description: t.description ?? undefined,
      accountId: toKind(t.to_account_id) ?? 'salary',
    };
  }

  if (type === 'other_income') {
    return {
      id: t.id,
      type,
      name: t.name,
      amount,
      date,
      description: t.description ?? undefined,
      accountId: toKind(t.to_account_id),
    };
  }

  return {
    id: t.id,
    type,
    name: t.name,
    amount,
    date,
    description: t.description ?? undefined,
    accountId: toKind(t.from_account_id),
  };
}

export function toCreateTransactionBody(
  tx: Omit<Transaction, 'id'>,
  accounts: Account[],
): CreateTransactionBody {
  const idByKind = new Map(accounts.map((a) => [a.kind, a.id]));
  const base: CreateTransactionBody = {
    name: tx.name,
    type: UI_TYPE_TO_API[tx.type as keyof typeof UI_TYPE_TO_API],
    amount: tx.amount,
    transaction_date: tx.date,
    description: tx.description,
  };

  if (tx.type === 'salary') {
    base.to_account_id = idByKind.get('salary');
  } else if (tx.type === 'other_income' && tx.accountId) {
    base.to_account_id = idByKind.get(tx.accountId);
  } else if (tx.type === 'expense' && tx.accountId) {
    base.from_account_id = idByKind.get(tx.accountId);
  } else if (tx.type === 'account_transfer') {
    if (tx.fromAccountId) base.from_account_id = idByKind.get(tx.fromAccountId);
    if (tx.toAccountId) base.to_account_id = idByKind.get(tx.toAccountId);
  }

  return base;
}

export function mapFuturePlan(p: ApiFuturePlan): FuturePlan {
  return {
    id: p.id,
    name: p.name,
    targetAmount: Number(p.target_amount),
    savedAmount: Number(p.saved_amount),
    remainingAmount: Number(p.remaining_amount),
    reservedAmount: Number(p.saved_amount),
    isArchived: Boolean(p.is_archived),
    createdAt: p.created_at,
  };
}

/** Calendar month `YYYY-MM` for UI (handles ISO timestamps from API/DB). */
export function recordMonthToUiMonth(recordMonth: string): string {
  const trimmed = recordMonth.trim();
  if (/^\d{4}-\d{2}$/.test(trimmed)) return trimmed;
  if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) return trimmed.slice(0, 7);

  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    const y = parsed.getFullYear();
    const m = String(parsed.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}`;
  }

  return trimmed.slice(0, 7);
}

export function uiMonthToRecordMonth(month: string): string {
  if (month.length === 7) return `${month}-01`;
  if (/^\d{4}-\d{2}-01$/.test(month)) return month;
  return `${month.slice(0, 7)}-01`;
}

export function mapPfRecord(r: ApiStatutoryRecord): PfRecord {
  return {
    id: r.id,
    month: recordMonthToUiMonth(r.record_month),
    amount: Number(r.amount),
    name: r.name ?? undefined,
  };
}

export function mapEsiRecord(r: ApiStatutoryRecord): EsiRecord {
  return {
    id: r.id,
    month: recordMonthToUiMonth(r.record_month),
    amount: Number(r.amount),
    name: r.name ?? undefined,
  };
}

export function mapUser(u: ApiUser): UserProfile {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone ?? undefined,
    address: u.address ?? undefined,
    profilePhoto: u.profile_photo ?? undefined,
  };
}