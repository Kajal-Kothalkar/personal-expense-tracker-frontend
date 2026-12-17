export interface ApiUser {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  profile_photo?: string | null;
  created_at?: string;
}

export interface AuthResponse {
  message?: string;
  access_token: string;
  refresh_token: string;
  user: ApiUser;
}

export interface RefreshResponse {
  message?: string;
  access_token: string;
  refresh_token: string;
}

export interface ApiAccount {
  id: string;
  type: string;
  name?: string;
  balance: number | string;
  available_balance?: number | string;
  created_at?: string;
  updated_at?: string;
}

export interface InitializeAccountsBody {
  salary_account_balance: number;
  savings_account_balance: number;
  cash_wallet_balance: number;
}

export type ApiTransactionType =
  | 'Salary'
  | 'Other Income'
  | 'Expense'
  | 'Account Transfer'
  | 'Future Plan Reserve'
  | 'Future Plan Release';

export interface ApiTransaction {
  id: string;
  name: string;
  type: ApiTransactionType;
  amount: number | string;
  from_account_id?: string | null;
  to_account_id?: string | null;
  future_plan_id?: string | null;
  description?: string | null;
  transaction_date: string;
  created_at?: string;
  updated_at?: string;
}

export interface CreateTransactionBody {
  name: string;
  type: ApiTransactionType;
  amount: number;
  from_account_id?: string;
  to_account_id?: string;
  description?: string;
  transaction_date: string;
}

export interface PaginatedTransactions {
  data: ApiTransaction[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface PaginatedStatutoryRecords {
  data: ApiStatutoryRecord[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface PaginatedFuturePlans {
  data: ApiFuturePlan[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ApiFuturePlan {
  id: string;
  name: string;
  target_amount: number;
  saved_amount: number;
  remaining_amount: number;
  is_archived?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ApiBudget {
  id: string;
  amount: number;
  effective_from: string;
  created_at?: string;
  updated_at?: string;
}

export type StatutoryType = 'PF' | 'ESI';

export interface ApiStatutoryRecord {
  id: string;
  type: StatutoryType;
  name?: string | null;
  amount: number;
  record_month: string;
  created_at?: string;
  updated_at?: string;
}

export interface DashboardResponse {
  selected_month: string;
  account_summary: {
    accounts: ApiAccount[];
    total_balance: number;
    salary_account_balance: number;
    reserved_amount: number;
    available_salary_balance: number;
    savings_account_balance?: number;
    cash_wallet_balance?: number;
  };
  income_expense_summary: {
    total_income: number;
    total_expenses: number;
    net_savings: number;
    expense_breakdown?: { name: string; amount: number }[];
  };
  savings_summary?: unknown;
  budget_summary: {
    has_budget: boolean;
    amount?: number;
    percentage_used?: number;
    over_budget_amount?: number;
    spent?: number;
    remaining?: number;
  };
  future_plans_summary?: unknown;
  recent_transactions: ApiTransaction[];
}

export interface BackupExport {
  version: string;
  exported_at: string;
  data: {
    accounts: ApiAccount[];
    future_plans: ApiFuturePlan[];
    transactions: ApiTransaction[];
    statutory_records: ApiStatutoryRecord[];
    budgets: ApiBudget[];
  };
}