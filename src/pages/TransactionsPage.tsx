import {
  ArrowDownLeft,
  ArrowUpRight,
  Hash,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { TransactionForm } from '../components/transactions/TransactionForm';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { DataPanel } from '../components/ui/DataPanel';
import { EmptyState } from '../components/ui/EmptyState';
import { FilterChips } from '../components/ui/FilterChips';
import { FilterPanel } from '../components/ui/FilterPanel';
import { Drawer } from '../components/ui/Drawer';
import { DataTable } from '../components/ui/DataTable';
import { ListTableFooter } from '../components/ui/ListTableFooter';
import { StatCardsSkeleton } from '../components/ui/StatCardsSkeleton';
import { TableSkeleton } from '../components/ui/TableSkeleton';
import { RowActions } from '../components/ui/RowActions';
import { SearchField } from '../components/ui/SearchField';
import { ThemedDateInput } from '../components/ui/ThemedDateInput';
import { ThemedSelect } from '../components/ui/ThemedSelect';
import { StatCard } from '../components/ui/StatCard';
import { TransactionBadge } from '../components/ui/TransactionBadge';
import { useApp } from '../context/AppContext';
import type { AccountId, Transaction, TransactionType } from '../types';
import { formatCurrency, formatDate, formatMonthLabel } from '../utils/format';
import { buildRecentMonthOptions } from '../utils/monthOptions';
import { ACCOUNT_LABELS, TRANSACTION_TYPE_LABELS } from '../utils/finance';
import { DEFAULT_LIST_PAGE_SIZE } from '../utils/listTable';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { useServerTransactionList } from '../hooks/useServerTransactionList';

const PAGE_SIZE = DEFAULT_LIST_PAGE_SIZE;

function accountKindFromFilter(value: string): AccountId | 'all' {
  if (value === 'salary' || value === 'savings' || value === 'cash') return value;
  return 'all';
}

const ALL_TYPES: TransactionType[] = [
  'salary',
  'other_income',
  'expense',
  'account_transfer',
];

function amountCellClass(type: TransactionType): string {
  if (type === 'expense' || type === 'future_plan_reserve') {
    return 'amount-cell amount-cell--debit';
  }
  if (type === 'salary' || type === 'other_income' || type === 'future_plan_release') {
    return 'amount-cell amount-cell--credit';
  }
  return 'amount-cell';
}

export function TransactionsPage() {
  const {
    accounts,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    showToast,
  } = useApp();

  const [search, setSearch] = useState('');
  const [monthFilter, setMonthFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [accountFilter, setAccountFilter] = useState<string>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const debouncedSearch = useDebouncedValue(search);

  const listFilters = useMemo(
    () => ({
      search: debouncedSearch,
      month: monthFilter,
      type: typeFilter as TransactionType | 'all',
      accountKind: accountKindFromFilter(accountFilter),
      startDate: dateFrom || undefined,
      endDate: dateTo || undefined,
      page,
      limit: PAGE_SIZE,
    }),
    [
      debouncedSearch,
      monthFilter,
      typeFilter,
      accountFilter,
      dateFrom,
      dateTo,
      page,
    ],
  );

  const { items, pagination, summary, loading, error, refetch } = useServerTransactionList(
    accounts,
    listFilters,
    { fetchSummary: true },
  );

  const monthOptions = useMemo(() => buildRecentMonthOptions(36), []);

  const activeFilterCount = [
    search.trim() !== '',
    monthFilter !== 'all',
    typeFilter !== 'all',
    accountFilter !== 'all',
    dateFrom !== '',
    dateTo !== '',
  ].filter(Boolean).length;

  const chipItems = useMemo(() => {
    const chips: { id: string; label: string }[] = [];
    if (search.trim()) chips.push({ id: 'search', label: `Search: “${search.trim()}”` });
    if (monthFilter !== 'all')
      chips.push({ id: 'month', label: formatMonthLabel(monthFilter) });
    if (typeFilter !== 'all')
      chips.push({
        id: 'type',
        label: TRANSACTION_TYPE_LABELS[typeFilter] ?? typeFilter,
      });
    if (accountFilter !== 'all')
      chips.push({
        id: 'account',
        label: ACCOUNT_LABELS[accountFilter as AccountId],
      });
    if (dateFrom) chips.push({ id: 'from', label: `From ${dateFrom}` });
    if (dateTo) chips.push({ id: 'to', label: `To ${dateTo}` });
    return chips;
  }, [search, monthFilter, typeFilter, accountFilter, dateFrom, dateTo]);

  const resetFilters = () => {
    setSearch('');
    setMonthFilter('all');
    setTypeFilter('all');
    setAccountFilter('all');
    setDateFrom('');
    setDateTo('');
    setPage(1);
  };

  const openAdd = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const handleSubmit = async (data: Omit<Transaction, 'id'> | Transaction) => {
    if ('id' in data) {
      const err = await updateTransaction(data);
      if (err) {
        showToast('error', err);
        return;
      }
      showToast('success', 'Transaction updated');
    } else {
      const err = await addTransaction(data);
      if (err) {
        showToast('error', err);
        return;
      }
      showToast('success', 'Transaction added');
    }
    setModalOpen(false);
    setEditing(null);
    await refetch();
  };

  const accountCell = (t: Transaction) => {
    if (t.type === 'account_transfer' && t.fromAccountId && t.toAccountId) {
      return `${ACCOUNT_LABELS[t.fromAccountId]} → ${ACCOUNT_LABELS[t.toAccountId]}`;
    }
    if (t.accountId) return ACCOUNT_LABELS[t.accountId];
    return '—';
  };

  return (
    <div className="transactions-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Transaction History</h1>
          <p className="page-subtitle">Search, filter, and manage all transactions</p>
        </div>
        <div className="page-header-actions">
          <div className="form-group transactions-month-filter">
            <label className="form-label" htmlFor="tx-month-filter">
              Month
            </label>
            <ThemedSelect
              id="tx-month-filter"
              value={monthFilter}
              onChange={(e) => {
                setMonthFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All months</option>
              {monthOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </ThemedSelect>
          </div>
          <Button type="button" onClick={openAdd}>
            <Plus size={18} />
            Add Transaction
          </Button>
        </div>
      </div>

      <div className="grid-stats grid-stats--compact">
        {loading ? (
          <StatCardsSkeleton count={3} />
        ) : (
          <>
            <StatCard
              compact
              label="Income"
              value={summary.income}
              variant="positive"
              icon={ArrowUpRight}
            />
            <StatCard
              compact
              label="Expense"
              value={summary.expense}
              variant="negative"
              icon={ArrowDownLeft}
            />
            <StatCard
              compact
              label="Transactions"
              value={pagination.total}
              formatAsCurrency={false}
              icon={Hash}
            />
          </>
        )}
      </div>

      <Card className="card--stacked">
        <FilterPanel
          compact
          activeFilters={activeFilterCount}
          onReset={activeFilterCount > 0 ? resetFilters : undefined}
          footer={chipItems.length > 0 ? <FilterChips items={chipItems} /> : undefined}
        >
          <SearchField
            id="tx-search"
            label="Search by name"
            placeholder="Search transactions…"
            hideLabel
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
          />
          <div className="form-group">
            <label className="form-label">Type</label>
            <ThemedSelect
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All types</option>
              {ALL_TYPES.map((t) => (
                <option key={t} value={t}>
                  {TRANSACTION_TYPE_LABELS[t]}
                </option>
              ))}
            </ThemedSelect>
          </div>
          <div className="form-group">
            <label className="form-label">Account</label>
            <ThemedSelect
              value={accountFilter}
              onChange={(e) => {
                setAccountFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All accounts</option>
              <option value="salary">Salary Account</option>
              <option value="savings">Savings Account</option>
              <option value="cash">Cash Wallet</option>
            </ThemedSelect>
          </div>
          <div className="form-group">
            <label className="form-label">From</label>
            <ThemedDateInput
              value={dateFrom}
              onChange={(e) => {
                setDateFrom(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div className="form-group">
            <label className="form-label">To</label>
            <ThemedDateInput
              value={dateTo}
              onChange={(e) => {
                setDateTo(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </FilterPanel>

        <DataPanel
          compact
          title="Ledger"
          description="Sorted by date, newest first"
          count={pagination.total}
          countLabel="matching"
          footer={
            pagination.total > 0 ? (
              <ListTableFooter
                page={pagination.page}
                pageSize={PAGE_SIZE}
                totalItems={pagination.total}
                totalPages={pagination.totalPages}
                countLabel="matching"
                onPageChange={setPage}
              />
            ) : undefined
          }
        >
          {loading ? (
            <>
              <span className="sr-only">Loading transactions…</span>
              <TableSkeleton
                headers={['Date', 'Details', 'Type', 'Account', 'Amount', '']}
                cellWidths={['35%', '72%', '48%', '55%', '42%', '2.5rem']}
              />
            </>
          ) : error ? (
            <EmptyState
              title="Could not load transactions"
              description={error}
              action={
                <Button type="button" onClick={() => void refetch()}>
                  Retry
                </Button>
              }
            />
          ) : items.length === 0 ? (
            <EmptyState
              title="No transactions found"
              description="Adjust filters or add a new transaction."
              action={
                <Button type="button" onClick={openAdd}>
                  Add Transaction
                </Button>
              }
            />
          ) : (
            <DataTable>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Details</th>
                  <th>Type</th>
                  <th>Account</th>
                  <th>Amount</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {items.map((t) => (
                  <tr key={t.id}>
                    <td>
                      <span className="cell-muted">{formatDate(t.date)}</span>
                    </td>
                    <td>
                      <div className="cell-stack">
                        <span className="cell-primary">{t.name}</span>
                        {t.description && (
                          <span className="cell-muted">{t.description}</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <TransactionBadge type={t.type} />
                    </td>
                    <td>
                      <span className="cell-muted">{accountCell(t)}</span>
                    </td>
                    <td>
                      <span className={amountCellClass(t.type)}>
                        {formatCurrency(t.amount)}
                      </span>
                    </td>
                    <td>
                      <RowActions>
                        <Button
                          type="button"
                          variant="ghost"
                          className="row-actions__btn--edit"
                          onClick={() => {
                            setEditing(t);
                            setModalOpen(true);
                          }}
                          aria-label="Edit"
                        >
                          <Pencil size={16} />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          className="row-actions__btn--delete"
                          onClick={() => setDeleteId(t.id)}
                          aria-label="Delete"
                        >
                          <Trash2 size={16} />
                        </Button>
                      </RowActions>
                    </td>
                  </tr>
                ))}
              </tbody>
            </DataTable>
          )}
        </DataPanel>
      </Card>

      <Drawer
        open={modalOpen}
        title={editing ? 'Edit transaction' : 'Add transaction'}
        subtitle="Fields change based on the transaction type you select."
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
      >
        <TransactionForm
          initial={editing}
          onSubmit={handleSubmit}
          onCancel={() => {
            setModalOpen(false);
            setEditing(null);
          }}
        />
      </Drawer>

      <ConfirmDialog
        open={!!deleteId}
        title="Delete transaction"
        message="This will reverse the effect on account balances. Continue?"
        confirmLabel="Delete"
        danger
        onCancel={() => setDeleteId(null)}
        onConfirm={async () => {
          if (deleteId) {
            const err = await deleteTransaction(deleteId);
            if (err) showToast('error', err);
            else {
              showToast('success', 'Transaction deleted');
              await refetch();
            }
          }
          setDeleteId(null);
        }}
      />
    </div>
  );
}