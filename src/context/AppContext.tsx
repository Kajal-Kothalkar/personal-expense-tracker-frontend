import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react';
import {
  accountsApi,
  authApi,
  backupApi,
  budgetsApi,
  futurePlansApi,
  statutoryApi,
  transactionsApi,
  usersApi,
} from '../api/endpoints';
import { getApiErrorMessage } from '../api/errors';
import { normalizePaginatedList } from '../api/pagination';
import {
  mapAccount,
  mapEsiRecord,
  mapFuturePlan,
  mapPfRecord,
  mapTransaction,
  mapUser,
  toCreateTransactionBody,
  uiMonthToRecordMonth,
} from '../api/mappers';
import type {
  Account,
  AccountId,
  EsiRecord,
  FuturePlan,
  PfRecord,
  ToastMessage,
  Transaction,
  UserProfile,
} from '../types';
import {
  clearSession,
  getRefreshToken,
  isSessionActive,
  persistSession,
  readSessionUser,
} from '../utils/authSession';
import { generateId } from '../utils/format';
import { applyStablePlanOrder } from '../utils/futurePlans';
import { TRANSFER_PAIRS, type BudgetRecord } from '../utils/finance';

interface AppState {
  accounts: Account[];
  transactions: Transaction[];
  futurePlans: FuturePlan[];
  /** Stable UI order for future plan cards; only changes when plans are added or removed. */
  futurePlanOrder: string[];
  pfRecords: PfRecord[];
  esiRecords: EsiRecord[];
  user: UserProfile;
  monthlyBudget: number;
  currentBudgetId: string | null;
  budgets: BudgetRecord[];
  isAuthenticated: boolean;
  needsOnboarding: boolean;
  isBootstrapping: boolean;
  toasts: ToastMessage[];
}

type Action =
  | { type: 'SET_BOOTSTRAPPING'; payload: boolean }
  | { type: 'SET_NEEDS_ONBOARDING'; payload: boolean }
  | { type: 'LOGIN' }
  | { type: 'LOGOUT' }
  | { type: 'HYDRATE'; payload: Partial<AppState> }
  | { type: 'ADD_TOAST'; payload: ToastMessage }
  | { type: 'REMOVE_TOAST'; payload: string };

function emptyUser(): UserProfile {
  const sessionUser = readSessionUser();
  return sessionUser
    ? { id: sessionUser.id, name: sessionUser.name, email: sessionUser.email }
    : { name: '', email: '' };
}

function createInitialState(): AppState {
  return {
    accounts: [],
    transactions: [],
    futurePlans: [],
    futurePlanOrder: [],
    pfRecords: [],
    esiRecords: [],
    user: emptyUser(),
    monthlyBudget: 0,
    currentBudgetId: null,
    budgets: [],
    isAuthenticated: isSessionActive(),
    needsOnboarding: false,
    isBootstrapping: isSessionActive(),
    toasts: [],
  };
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_BOOTSTRAPPING':
      return { ...state, isBootstrapping: action.payload };
    case 'SET_NEEDS_ONBOARDING':
      return { ...state, needsOnboarding: action.payload };
    case 'LOGIN':
      return { ...state, isAuthenticated: true, isBootstrapping: true };
    case 'LOGOUT':
      clearSession();
      return {
        ...createInitialState(),
        isAuthenticated: false,
        isBootstrapping: false,
      };
    case 'HYDRATE': {
      const { futurePlans: incomingPlans, futurePlanOrder: _ignoredOrder, ...rest } =
        action.payload;
      const next = { ...state, ...rest };
      if (incomingPlans) {
        const { ordered, ids } = applyStablePlanOrder(
          state.futurePlanOrder,
          incomingPlans,
        );
        next.futurePlans = ordered;
        next.futurePlanOrder = ids;
      }
      return next;
    }
    case 'ADD_TOAST':
      return { ...state, toasts: [...state.toasts, action.payload] };
    case 'REMOVE_TOAST':
      return {
        ...state,
        toasts: state.toasts.filter((t) => t.id !== action.payload),
      };
    default:
      return state;
  }
}

export function isTransferAllowed(from: AccountId, to: AccountId): boolean {
  return TRANSFER_PAIRS.some((p) => p.from === from && p.to === to);
}

interface AppContextValue extends AppState {
  refreshAppData: () => Promise<void>;
  login: (email: string, password: string) => Promise<string | null>;
  logout: () => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<string | null>;
  initializeAccounts: (
    salary: number,
    savings: number,
    cash: number,
  ) => Promise<string | null>;
  showToast: (type: ToastMessage['type'], message: string) => void;
  addTransaction: (tx: Omit<Transaction, 'id'>) => Promise<string | null>;
  updateTransaction: (tx: Transaction) => Promise<string | null>;
  deleteTransaction: (id: string) => Promise<string | null>;
  addFuturePlan: (plan: { name: string; targetAmount: number }) => Promise<string | null>;
  updateFuturePlan: (plan: FuturePlan) => Promise<string | null>;
  deleteFuturePlan: (id: string) => Promise<string | null>;
  reserveForPlan: (
    planId: string,
    amount: number,
    description?: string,
  ) => Promise<string | null>;
  releaseFromPlan: (
    planId: string,
    amount: number,
    description?: string,
  ) => Promise<string | null>;
  addPfRecord: (month: string, amount: number, name?: string) => Promise<string | null>;
  updatePfRecord: (record: PfRecord) => Promise<string | null>;
  deletePfRecord: (id: string) => Promise<string | null>;
  addEsiRecord: (month: string, amount: number, name?: string) => Promise<string | null>;
  updateEsiRecord: (record: EsiRecord) => Promise<string | null>;
  deleteEsiRecord: (id: string) => Promise<string | null>;
  updateUser: (payload: Partial<UserProfile>) => Promise<string | null>;
  setMonthlyBudget: (amount: number) => Promise<string | null>;
  exportBackup: () => Promise<string | null>;
  restoreBackup: (file: File) => Promise<string | null>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, createInitialState);

  const showToast = useCallback((type: ToastMessage['type'], message: string) => {
    const id = generateId('toast');
    dispatch({ type: 'ADD_TOAST', payload: { type, message, id } });
    setTimeout(() => dispatch({ type: 'REMOVE_TOAST', payload: id }), 4000);
  }, []);

  const refreshAppData = useCallback(async () => {
    if (!isSessionActive()) return;

    const [accountsRes, txRes, plansRes, pfRes, esiRes, userRes] = await Promise.all([
      accountsApi.list(),
      transactionsApi.list({ limit: 100, sortOrder: 'desc' }),
      futurePlansApi.list(),
      statutoryApi.list({ type: 'PF' }),
      statutoryApi.list({ type: 'ESI' }),
      usersApi.me(),
    ]);

    let budgetRes: Awaited<ReturnType<typeof budgetsApi.current>> = null;
    let budgetsList: BudgetRecord[] = [];

    const [currentResult, listResult] = await Promise.allSettled([
      budgetsApi.current(),
      budgetsApi.list(),
    ]);
    if (currentResult.status === 'fulfilled') {
      budgetRes = currentResult.value;
    }
    if (listResult.status === 'fulfilled') {
      budgetsList = listResult.value.map((b) => ({
        amount: Number(b.amount),
        effectiveFrom: b.effective_from,
      }));
    } else if (budgetRes) {
      budgetsList = [
        {
          amount: Number(budgetRes.amount),
          effectiveFrom: budgetRes.effective_from,
        },
      ];
    }

    const accounts = accountsRes.map(mapAccount);
    const transactions = txRes.data.map((t) => mapTransaction(t, accounts));
    const futurePlans = normalizePaginatedList(plansRes).data.map(mapFuturePlan);
    const pfRecords = normalizePaginatedList(pfRes).data.map(mapPfRecord);
    const esiRecords = normalizePaginatedList(esiRes).data.map(mapEsiRecord);

    dispatch({
      type: 'HYDRATE',
      payload: {
        accounts,
        transactions,
        futurePlans,
        pfRecords,
        esiRecords,
        user: mapUser(userRes),
        monthlyBudget: budgetRes ? Number(budgetRes.amount) : 0,
        currentBudgetId: budgetRes?.id ?? null,
        budgets: budgetsList,
        needsOnboarding: accounts.length === 0,
        isBootstrapping: false,
      },
    });
  }, []);

  useEffect(() => {
    if (state.isAuthenticated) {
      void refreshAppData().catch((err) => {
        dispatch({ type: 'SET_BOOTSTRAPPING', payload: false });
        showToast('error', getApiErrorMessage(err, 'Failed to load data'));
      });
    }
  }, [state.isAuthenticated, refreshAppData, showToast]);

  const login = useCallback(
    async (email: string, password: string) => {
      try {
        const data = await authApi.login({ email, password });
        const user = mapUser(data.user);
        persistSession(user, data.access_token, data.refresh_token);
        dispatch({ type: 'LOGIN' });
        dispatch({ type: 'HYDRATE', payload: { user } });
        return null;
      } catch (err) {
        return getApiErrorMessage(err, 'Login failed');
      }
    },
    [],
  );

  const logout = useCallback(async () => {
    const refreshToken = getRefreshToken();
    try {
      if (refreshToken) await authApi.logout(refreshToken);
    } catch {
      /* still clear locally */
    }
    dispatch({ type: 'LOGOUT' });
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    try {
      const data = await authApi.register({ name, email, password });
      const user = mapUser(data.user);
      persistSession(user, data.access_token, data.refresh_token);
      dispatch({ type: 'LOGIN' });
      dispatch({ type: 'HYDRATE', payload: { user } });
      return null;
    } catch (err) {
      return getApiErrorMessage(err, 'Registration failed');
    }
  }, []);

  const initializeAccounts = useCallback(
    async (salary: number, savings: number, cash: number) => {
      try {
        await accountsApi.initialize({
          salary_account_balance: salary,
          savings_account_balance: savings,
          cash_wallet_balance: cash,
        });
        dispatch({ type: 'SET_NEEDS_ONBOARDING', payload: false });
        await refreshAppData();
        return null;
      } catch (err) {
        return getApiErrorMessage(err, 'Could not initialize accounts');
      }
    },
    [refreshAppData],
  );

  const addTransaction = useCallback(
    async (tx: Omit<Transaction, 'id'>) => {
      try {
        await transactionsApi.create(toCreateTransactionBody(tx, state.accounts));
        await refreshAppData();
        return null;
      } catch (err) {
        return getApiErrorMessage(err, 'Could not create transaction');
      }
    },
    [refreshAppData, state.accounts],
  );

  const updateTransaction = useCallback(
    async (tx: Transaction) => {
      try {
        const body = toCreateTransactionBody(tx, state.accounts);
        await transactionsApi.update(tx.id, body);
        await refreshAppData();
        return null;
      } catch (err) {
        return getApiErrorMessage(err, 'Could not update transaction');
      }
    },
    [refreshAppData, state.accounts],
  );

  const deleteTransaction = useCallback(
    async (id: string) => {
      try {
        await transactionsApi.remove(id);
        await refreshAppData();
        return null;
      } catch (err) {
        return getApiErrorMessage(err, 'Could not delete transaction');
      }
    },
    [refreshAppData],
  );

  const addFuturePlan = useCallback(
    async (plan: { name: string; targetAmount: number }) => {
      try {
        await futurePlansApi.create({
          name: plan.name,
          target_amount: plan.targetAmount,
        });
        await refreshAppData();
        return null;
      } catch (err) {
        return getApiErrorMessage(err, 'Could not create plan');
      }
    },
    [refreshAppData],
  );

  const updateFuturePlan = useCallback(
    async (plan: FuturePlan) => {
      try {
        await futurePlansApi.update(plan.id, {
          name: plan.name,
          target_amount: plan.targetAmount,
        });
        await refreshAppData();
        return null;
      } catch (err) {
        return getApiErrorMessage(err, 'Could not update plan');
      }
    },
    [refreshAppData],
  );

  const deleteFuturePlan = useCallback(
    async (id: string) => {
      try {
        await futurePlansApi.remove(id);
        await refreshAppData();
        return null;
      } catch (err) {
        return getApiErrorMessage(err, 'Could not delete plan');
      }
    },
    [refreshAppData],
  );

  const reserveForPlan = useCallback(
    async (planId: string, amount: number, description?: string) => {
      try {
        await futurePlansApi.reserve(planId, { amount, description });
        await refreshAppData();
        return null;
      } catch (err) {
        return getApiErrorMessage(err, 'Could not reserve amount');
      }
    },
    [refreshAppData],
  );

  const releaseFromPlan = useCallback(
    async (planId: string, amount: number, description?: string) => {
      try {
        await futurePlansApi.release(planId, { amount, description });
        await refreshAppData();
        return null;
      } catch (err) {
        return getApiErrorMessage(err, 'Could not release amount');
      }
    },
    [refreshAppData],
  );

  const addPfRecord = useCallback(
    async (month: string, amount: number, name?: string) => {
      try {
        await statutoryApi.create({
          type: 'PF',
          amount,
          name,
          record_month: uiMonthToRecordMonth(month),
        });
        await refreshAppData();
        return null;
      } catch (err) {
        return getApiErrorMessage(err, 'Could not add PF record');
      }
    },
    [refreshAppData],
  );

  const updatePfRecord = useCallback(
    async (record: PfRecord) => {
      try {
        await statutoryApi.update(record.id, {
          type: 'PF',
          amount: record.amount,
          name: record.name,
          record_month: uiMonthToRecordMonth(record.month),
        });
        await refreshAppData();
        return null;
      } catch (err) {
        return getApiErrorMessage(err, 'Could not update PF record');
      }
    },
    [refreshAppData],
  );

  const deletePfRecord = useCallback(
    async (id: string) => {
      try {
        await statutoryApi.remove(id);
        await refreshAppData();
        return null;
      } catch (err) {
        return getApiErrorMessage(err, 'Could not delete PF record');
      }
    },
    [refreshAppData],
  );

  const addEsiRecord = useCallback(
    async (month: string, amount: number, name?: string) => {
      try {
        await statutoryApi.create({
          type: 'ESI',
          amount,
          name,
          record_month: uiMonthToRecordMonth(month),
        });
        await refreshAppData();
        return null;
      } catch (err) {
        return getApiErrorMessage(err, 'Could not add ESI record');
      }
    },
    [refreshAppData],
  );

  const updateEsiRecord = useCallback(
    async (record: EsiRecord) => {
      try {
        await statutoryApi.update(record.id, {
          type: 'ESI',
          amount: record.amount,
          name: record.name,
          record_month: uiMonthToRecordMonth(record.month),
        });
        await refreshAppData();
        return null;
      } catch (err) {
        return getApiErrorMessage(err, 'Could not update ESI record');
      }
    },
    [refreshAppData],
  );

  const deleteEsiRecord = useCallback(
    async (id: string) => {
      try {
        await statutoryApi.remove(id);
        await refreshAppData();
        return null;
      } catch (err) {
        return getApiErrorMessage(err, 'Could not delete ESI record');
      }
    },
    [refreshAppData],
  );

  const updateUser = useCallback(
    async (payload: Partial<UserProfile>) => {
      try {
        const { name, phone, address } = payload;
        const body: { name?: string; phone?: string; address?: string } = {};
        if (name !== undefined) body.name = name;
        if (phone !== undefined) body.phone = phone;
        if (address !== undefined) body.address = address;
        const updated = await usersApi.updateMe(body);
        dispatch({ type: 'HYDRATE', payload: { user: mapUser(updated) } });
        return null;
      } catch (err) {
        return getApiErrorMessage(err, 'Could not update profile');
      }
    },
    [],
  );

  const setMonthlyBudget = useCallback(
    async (amount: number) => {
      try {
        const now = new Date();
        const effective_from = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
        if (state.currentBudgetId) {
          await budgetsApi.update(state.currentBudgetId, { amount });
        } else {
          await budgetsApi.create({ amount, effective_from });
        }
        await refreshAppData();
        return null;
      } catch (err) {
        return getApiErrorMessage(err, 'Could not save budget');
      }
    },
    [refreshAppData, state.currentBudgetId],
  );

  const exportBackup = useCallback(async () => {
    try {
      const data = await backupApi.export();
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `expense-tracker-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      return null;
    } catch (err) {
      return getApiErrorMessage(err, 'Export failed');
    }
  }, []);

  const restoreBackup = useCallback(
    async (file: File) => {
      try {
        const text = await file.text();
        const parsed = JSON.parse(text) as import('../types/api').BackupExport;
        await backupApi.restore({ ...parsed, confirm_replace: true });
        await refreshAppData();
        return null;
      } catch (err) {
        return getApiErrorMessage(err, 'Restore failed');
      }
    },
    [refreshAppData],
  );

  const value = useMemo(
    () => ({
      ...state,
      refreshAppData,
      login,
      logout,
      register,
      initializeAccounts,
      showToast,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addFuturePlan,
      updateFuturePlan,
      deleteFuturePlan,
      reserveForPlan,
      releaseFromPlan,
      addPfRecord,
      updatePfRecord,
      deletePfRecord,
      addEsiRecord,
      updateEsiRecord,
      deleteEsiRecord,
      updateUser,
      setMonthlyBudget,
      exportBackup,
      restoreBackup,
    }),
    [
      state,
      refreshAppData,
      login,
      logout,
      register,
      initializeAccounts,
      showToast,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addFuturePlan,
      updateFuturePlan,
      deleteFuturePlan,
      reserveForPlan,
      releaseFromPlan,
      addPfRecord,
      updatePfRecord,
      deletePfRecord,
      addEsiRecord,
      updateEsiRecord,
      deleteEsiRecord,
      updateUser,
      setMonthlyBudget,
      exportBackup,
      restoreBackup,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}