import { Hash, Landmark, Target, TrendingDown } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { palette } from '../theme/colors';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { DataPanel } from '../components/ui/DataPanel';
import { DataTable } from '../components/ui/DataTable';
import { EmptyState } from '../components/ui/EmptyState';
import { FilterChips } from '../components/ui/FilterChips';
import { FilterPanel } from '../components/ui/FilterPanel';
import { ListTableFooter } from '../components/ui/ListTableFooter';
import { MonthSelector } from '../components/ui/MonthSelector';
import { SearchField } from '../components/ui/SearchField';
import { StatCard } from '../components/ui/StatCard';
import { ThemedDateInput } from '../components/ui/ThemedDateInput';
import { ThemedSelect } from '../components/ui/ThemedSelect';
import { useApp } from '../context/AppContext';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { useServerTransactionList } from '../hooks/useServerTransactionList';
import type { AccountId } from '../types';
import { currentMonthKey, formatCurrency, formatDate, formatMonthLabel } from '../utils/format';
import {
  ACCOUNT_LABELS,
  getBudgetAmountForMonth,
  getBudgetRemaining,
  getDailyExpenseTotalsForMonth,
  getMonthlyExpenseBreakdown,
  getMonthlyExpenses,
} from '../utils/finance';
import { DEFAULT_LIST_PAGE_SIZE } from '../utils/listTable';
import { StatCardsSkeleton } from '../components/ui/StatCardsSkeleton';
import { TableSkeleton } from '../components/ui/TableSkeleton';

const PAGE_SIZE = DEFAULT_LIST_PAGE_SIZE;

function accountKindFromFilter(value: string): AccountId | 'all' {
  if (value === 'salary' || value === 'savings' || value === 'cash') return value;
  return 'all';
}

export function ExpensesPage() {
  const { accounts, transactions, budgets } = useApp();
  const [month, setMonth] = useState(currentMonthKey());
  const [search, setSearch] = useState('');
  const [accountFilter, setAccountFilter] = useState<string>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebouncedValue(search);

  const listFilters = useMemo(
    () => ({
      type: 'expense' as const,
      month,
      search: debouncedSearch,
      accountKind: accountKindFromFilter(accountFilter),
      startDate: dateFrom || undefined,
      endDate: dateTo || undefined,
      page,
      limit: PAGE_SIZE,
      sortOrder: 'desc' as const,
    }),
    [month, debouncedSearch, accountFilter, dateFrom, dateTo, page],
  );

  const {
    items: expenseRows,
    pagination,
    summary,
    loading: listLoading,
    error: listError,
  } = useServerTransactionList(accounts, listFilters, { fetchSummary: true });

  const dailyExpenseTrend = useMemo(
    () => getDailyExpenseTotalsForMonth(transactions, month),
    [transactions, month],
  );
  const hasDailyExpenseActivity = dailyExpenseTrend.some((row) => row.total > 0);

  const totalExpenses = summary.expense > 0 ? summary.expense : getMonthlyExpenses(transactions, month);
  const monthlyBudget = useMemo(
    () => getBudgetAmountForMonth(budgets, month),
    [budgets, month],
  );
  const remainingBudget = getBudgetRemaining(monthlyBudget, totalExpenses);
  const expenseEntryCount = pagination.total || summary.matchingCount;

  const budgetUsedPercent =
    monthlyBudget > 0 ? (totalExpenses / monthlyBudget) * 100 : 0;
  const budgetBarPercent = Math.min(100, budgetUsedPercent);
  const isOverBudget = monthlyBudget > 0 && totalExpenses > monthlyBudget;

  const expenseBreakdown = useMemo(
    () => getMonthlyExpenseBreakdown(transactions, month),
    [transactions, month],
  );
  const expenseBreakdownChartHeight = Math.max(240, expenseBreakdown.length * 36);

  const activeFilterCount = [
    search.trim() !== '',
    accountFilter !== 'all',
    dateFrom !== '',
    dateTo !== '',
  ].filter(Boolean).length;

  const chipItems = useMemo(() => {
    const chips: { id: string; label: string }[] = [];
    if (search.trim()) chips.push({ id: 'search', label: `Search: “${search.trim()}”` });
    if (accountFilter !== 'all')
      chips.push({
        id: 'account',
        label: ACCOUNT_LABELS[accountFilter as AccountId],
      });
    if (dateFrom) chips.push({ id: 'from', label: `From ${dateFrom}` });
    if (dateTo) chips.push({ id: 'to', label: `To ${dateTo}` });
    return chips;
  }, [search, accountFilter, dateFrom, dateTo]);

  const resetFilters = () => {
    setSearch('');
    setAccountFilter('all');
    setDateFrom('');
    setDateTo('');
    setPage(1);
  };

  useEffect(() => {
    setPage(1);
  }, [month]);

  const tableEmptyTitle =
    activeFilterCount > 0 ? 'No matching expenses' : 'No expenses this month';
  const tableEmptyDescription =
    activeFilterCount > 0
      ? 'Try adjusting search or filters.'
      : 'Expense payments from savings or cash will appear here.';

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Expenses</h1>
          <p className="page-subtitle">{formatMonthLabel(month)} expense overview</p>
        </div>
        <MonthSelector value={month} onChange={setMonth} />
      </div>

      <div className="grid-stats grid-stats--compact grid-stats--four">
        {listLoading ? (
          <StatCardsSkeleton count={4} />
        ) : (
          <>
            <StatCard
              compact
              label="Total expenses"
              value={totalExpenses}
              variant="negative"
              icon={TrendingDown}
            />
            <StatCard compact label="Monthly budget" value={monthlyBudget} icon={Landmark} />
            <StatCard
              compact
              label="Remaining budget"
              value={remainingBudget}
              variant={remainingBudget >= 0 ? 'positive' : 'negative'}
              icon={Target}
            />
            <StatCard
              compact
              label="Total expense entries"
              value={expenseEntryCount}
              formatAsCurrency={false}
              icon={Hash}
            />
          </>
        )}
      </div>

      <section
        className="card card--elevated budget-usage"
        aria-labelledby="budget-usage-title"
      >
        <div className="card-shine" aria-hidden />
        <div className="budget-usage__body">
        <div className="budget-usage__head">
          <h2 id="budget-usage-title" className="budget-usage__title">
            Budget usage
          </h2>
          <span
            className={`budget-usage__badge${isOverBudget ? ' budget-usage__badge--over' : ''}`}
          >
            {monthlyBudget > 0
              ? `${budgetUsedPercent.toFixed(1)}% used`
              : 'No budget set'}
          </span>
        </div>
        <div
          className="budget-usage__bar"
          role="progressbar"
          aria-valuenow={Math.round(budgetBarPercent)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${budgetUsedPercent.toFixed(1)}% of monthly budget used`}
        >
          <div
            className={`budget-usage__bar-fill${isOverBudget ? ' budget-usage__bar-fill--over' : ''}`}
            style={{ width: `${budgetBarPercent}%` }}
          />
        </div>
        <div className="budget-usage__foot">
          <span>Spent {formatCurrency(totalExpenses)}</span>
          <span>Budget {formatCurrency(monthlyBudget)}</span>
        </div>
        </div>
      </section>

      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        <Card
          title="Daily expense trend"
          subtitle={`Date-wise spending for ${formatMonthLabel(month)}`}
          glass
          elevated
        >
          {!hasDailyExpenseActivity ? (
            <p className="chart-empty">No expenses recorded this month.</p>
          ) : (
            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer>
                <LineChart
                  data={dailyExpenseTrend}
                  margin={{ top: 8, right: 8, left: -8, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(13,30,76,0.08)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
                    fontSize={11}
                    tick={{ fill: palette.slate }}
                    axisLine={false}
                    tickLine={false}
                    interval="preserveStartEnd"
                    minTickGap={24}
                  />
                  <YAxis
                    fontSize={11}
                    tick={{ fill: palette.slate }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `${v / 1000}k`}
                  />
                  <Tooltip
                    formatter={(v: number) => formatCurrency(v)}
                    labelFormatter={(_, items) => {
                      const date = items?.[0]?.payload?.date as string | undefined;
                      return date ? formatDate(date) : '';
                    }}
                    contentStyle={{ borderRadius: 8 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="total"
                    stroke={palette.mauve}
                    strokeWidth={2.5}
                    dot={(props) => {
                      const { cx, cy, payload } = props;
                      const r = payload?.total ? 4 : 0;
                      return (
                        <circle
                          cx={cx}
                          cy={cy}
                          r={r}
                          fill={palette.steel}
                          stroke="#fff"
                          strokeWidth={2}
                        />
                      );
                    }}
                    activeDot={{ r: 6, fill: palette.navy }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card
          title="Spending by expense"
          subtitle={`Amount per expense for ${formatMonthLabel(month)}`}
          glass
          elevated
        >
          {expenseBreakdown.length === 0 ? (
            <p className="chart-empty">No expenses recorded this month.</p>
          ) : (
            <div style={{ width: '100%', height: expenseBreakdownChartHeight }}>
              <ResponsiveContainer>
                <BarChart
                  data={expenseBreakdown}
                  layout="vertical"
                  margin={{ top: 4, right: 12, left: 4, bottom: 4 }}
                >
                  <defs>
                    <linearGradient id="expensesPageBar" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor={palette.steel} />
                      <stop offset="100%" stopColor={palette.mauve} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(13,30,76,0.08)"
                    horizontal={false}
                  />
                  <XAxis
                    type="number"
                    fontSize={11}
                    tick={{ fill: palette.slate }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `${Number(v) / 1000}k`}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={108}
                    fontSize={11}
                    tick={{ fill: palette.slate }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(v: number) => formatCurrency(v)}
                    contentStyle={{ borderRadius: 8 }}
                  />
                  <Bar
                    dataKey="amount"
                    fill="url(#expensesPageBar)"
                    radius={[0, 6, 6, 0]}
                    maxBarSize={22}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      <Card className="card--stacked">
        <FilterPanel
          compact
          activeFilters={activeFilterCount}
          onReset={activeFilterCount > 0 ? resetFilters : undefined}
          footer={chipItems.length > 0 ? <FilterChips items={chipItems} /> : undefined}
        >
          <SearchField
            id="expense-search"
            label="Search by name"
            placeholder="Search expenses…"
            hideLabel
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
          />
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
          title="Expense transactions"
          description="Payments from savings or cash wallet"
          count={pagination.total}
          countLabel="matching"
          footer={
            pagination.total > 0 ? (
              <ListTableFooter
                page={pagination.page}
                pageSize={PAGE_SIZE}
                totalItems={pagination.total}
                totalPages={pagination.totalPages}
                countLabel="expenses"
                onPageChange={setPage}
              />
            ) : undefined
          }
        >
          {listLoading ? (
            <>
              <span className="sr-only">Loading expenses…</span>
              <TableSkeleton
                headers={['Date', 'Details', 'Account', 'Amount']}
                cellWidths={['35%', '70%', '48%', '42%']}
              />
            </>
          ) : listError ? (
            <EmptyState title="Could not load expenses" description={listError} />
          ) : expenseRows.length === 0 ? (
            <EmptyState
              title={tableEmptyTitle}
              description={tableEmptyDescription}
              action={
                activeFilterCount > 0 ? (
                  <Button type="button" variant="secondary" onClick={resetFilters}>
                    Clear filters
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <DataTable>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Details</th>
                  <th>Account</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {expenseRows.map((t) => (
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
                      <span className="cell-muted">
                        {t.accountId ? ACCOUNT_LABELS[t.accountId] : '—'}
                      </span>
                    </td>
                    <td>
                      <span className="amount-cell amount-cell--debit">
                        {formatCurrency(t.amount)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </DataTable>
          )}
        </DataPanel>
      </Card>
    </>
  );
}