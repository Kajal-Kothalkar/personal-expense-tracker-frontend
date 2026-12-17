export type AccountId = 'salary' | 'savings' | 'cash';

export type TransactionType =
  | 'salary'
  | 'other_income'
  | 'expense'
  | 'account_transfer'
  | 'future_plan_reserve'
  | 'future_plan_release';

export interface Account {
  id: string;
  kind: AccountId;
  name: string;
  balance: number;
  availableBalance?: number;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  name: string;
  amount: number;
  date: string;
  description?: string;
  accountId?: AccountId;
  fromAccountId?: AccountId;
  toAccountId?: AccountId;
  futurePlanId?: string;
}

export interface FuturePlan {
  id: string;
  name: string;
  targetAmount: number;
  savedAmount: number;
  reservedAmount: number;
  remainingAmount: number;
  isArchived: boolean;
  createdAt?: string;
}

export interface PfRecord {
  id: string;
  month: string;
  amount: number;
  name?: string;
}

export interface EsiRecord {
  id: string;
  month: string;
  amount: number;
  name?: string;
}

export interface UserProfile {
  id?: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  profilePhoto?: string;
}

export interface AppSettings {
  monthlyBudget: number;
}

export interface AuthSession {
  token: string | null;
  isAuthenticated: boolean;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}