import { api } from '../client';
import type {
  ApiAccount,
  ApiBudget,
  ApiFuturePlan,
  ApiStatutoryRecord,
  ApiTransaction,
  ApiUser,
  AuthResponse,
  BackupExport,
  CreateTransactionBody,
  DashboardResponse,
  InitializeAccountsBody,
  PaginatedFuturePlans,
  PaginatedStatutoryRecords,
  PaginatedTransactions,
} from '../../types/api';

export const authApi = {
  register: (body: { name: string; email: string; password: string }) =>
    api.post<AuthResponse>('/auth/register', body).then((r) => r.data),

  login: (body: { email: string; password: string }) =>
    api.post<AuthResponse>('/auth/login', body).then((r) => r.data),

  logout: (refreshToken: string) =>
    api.post<{ message: string }>('/auth/logout', { refreshToken }).then((r) => r.data),

  me: () => api.get<ApiUser>('/auth/me').then((r) => r.data),
};

export const usersApi = {
  me: () => api.get<ApiUser>('/users/me').then((r) => r.data),

  updateMe: (body: { name?: string; phone?: string; address?: string }) =>
    api.patch<ApiUser>('/users/me', body).then((r) => r.data),

  updateProfilePhoto: (profile_photo: string | null) =>
    api
      .patch<ApiUser>('/users/me/profile-photo', { profile_photo })
      .then((r) => r.data),

  changePassword: (body: { current_password: string; new_password: string }) =>
    api.patch<{ message: string }>('/users/me/password', body).then((r) => r.data),
};

export const accountsApi = {
  list: () => api.get<ApiAccount[]>('/accounts').then((r) => r.data),

  initialize: (body: InitializeAccountsBody) =>
    api.post<ApiAccount[]>('/accounts/initialize', body).then((r) => r.data),

  get: (id: string) => api.get<ApiAccount>(`/accounts/${id}`).then((r) => r.data),
};

export const transactionsApi = {
  list: (params?: Record<string, string | number | undefined>) =>
    api
      .get<PaginatedTransactions>('/transactions', { params })
      .then((r) => r.data),

  get: (id: string) =>
    api.get<import('../../types/api').ApiTransaction>(`/transactions/${id}`).then((r) => r.data),

  create: (body: CreateTransactionBody) =>
    api.post<import('../../types/api').ApiTransaction>('/transactions', body).then((r) => r.data),

  update: (id: string, body: Partial<CreateTransactionBody>) =>
    api
      .patch<import('../../types/api').ApiTransaction>(`/transactions/${id}`, body)
      .then((r) => r.data),

  remove: (id: string) => api.delete(`/transactions/${id}`),
};

export const dashboardApi = {
  get: (month?: string) =>
    api
      .get<DashboardResponse>('/dashboard', { params: month ? { month } : undefined })
      .then((r) => r.data),
};

export const budgetsApi = {
  current: () => api.get<ApiBudget | null>('/budgets/current').then((r) => r.data),

  create: (body: { amount: number; effective_from: string }) =>
    api.post<ApiBudget>('/budgets', body).then((r) => r.data),

  update: (id: string, body: { amount?: number; effective_from?: string }) =>
    api.patch<ApiBudget>(`/budgets/${id}`, body).then((r) => r.data),

  list: () => api.get<ApiBudget[]>('/budgets').then((r) => r.data),
};

export const futurePlansApi = {
  list: (params?: Record<string, string | number | undefined>) =>
    api
      .get<ApiFuturePlan[] | PaginatedFuturePlans>('/future-plans', { params })
      .then((r) => r.data),

  create: (body: { name: string; target_amount: number }) =>
    api.post<ApiFuturePlan>('/future-plans', body).then((r) => r.data),

  update: (id: string, body: { name?: string; target_amount?: number }) =>
    api.patch<ApiFuturePlan>(`/future-plans/${id}`, body).then((r) => r.data),

  remove: (id: string) => api.delete(`/future-plans/${id}`),

  archive: (id: string) =>
    api.post<ApiFuturePlan>(`/future-plans/${id}/archive`).then((r) => r.data),

  reserve: (id: string, body: { amount: number; description?: string }) =>
    api
      .post<{ plan: ApiFuturePlan; available_salary_balance: number }>(
        `/future-plans/${id}/reserve`,
        body,
      )
      .then((r) => r.data),

  release: (id: string, body: { amount: number; description?: string }) =>
    api
      .post<{ plan: ApiFuturePlan; available_salary_balance: number }>(
        `/future-plans/${id}/release`,
        body,
      )
      .then((r) => r.data),

  listTransactions: (id: string, params?: Record<string, string | number | undefined>) =>
    api
      .get<ApiTransaction[] | PaginatedTransactions>(`/future-plans/${id}/transactions`, {
        params,
      })
      .then((r) => r.data),
};

export const statutoryApi = {
  list: (params?: Record<string, string | number | undefined>) =>
    api
      .get<ApiStatutoryRecord[] | PaginatedStatutoryRecords>('/statutory-records', { params })
      .then((r) => r.data),

  create: (body: {
    type: 'PF' | 'ESI';
    name?: string;
    amount: number;
    record_month: string;
  }) => api.post<ApiStatutoryRecord>('/statutory-records', body).then((r) => r.data),

  update: (
    id: string,
    body: { type?: 'PF' | 'ESI'; name?: string; amount?: number; record_month?: string },
  ) => api.patch<ApiStatutoryRecord>(`/statutory-records/${id}`, body).then((r) => r.data),

  remove: (id: string) => api.delete(`/statutory-records/${id}`),
};

export const backupApi = {
  export: () => api.get<BackupExport>('/backup/export').then((r) => r.data),

  restore: (body: BackupExport & { confirm_replace: true }) =>
    api.post<{ message: string }>('/backup/restore', body).then((r) => r.data),
};