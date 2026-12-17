import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronRight,
  Landmark,
  PiggyBank,
  Shield,
  Target,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useServerTransactionList } from '../hooks/useServerTransactionList';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { palette } from '../theme/colors';
import { useApp } from '../context/AppContext';
import { Card } from '../components/ui/Card';
import { DataPanel } from '../components/ui/DataPanel';
import { DataTable } from '../components/ui/DataTable';
import { EmptyState } from '../components/ui/EmptyState';
import { ListTableFooter } from '../components/ui/ListTableFooter';
import { TableSkeleton } from '../components/ui/TableSkeleton';
import { MonthSelector } from '../components/ui/MonthSelector';
import { StatCard } from '../components/ui/StatCard';
import { TransactionBadge } from '../components/ui/TransactionBadge';
import type { AccountId } from '../types';
import { currentMonthKey, formatCurrency, formatDate, formatMonthLabel } from '../utils/format';
import {
  getAccountBalance,
  getAccumulatedTotal,
  getBudgetAmountForMonth,
  getBudgetRemaining,
  getFuturePlansSavedTotal,
  getMonthlyExpenseBreakdown,
  getMonthlyExpenses,
  getMonthlyIncome,
  getTotalAccountBalance,
  ACCOUNT_LABELS,
} from '../utils/finance';

const DASHBOARD_RECENT_SIZE = 6;

const SAVING_SLICE_COLORS: Record<AccountId, string> = {
  salary: palette.navy,
  savings: palette.steel,
  cash: palette.mauve,
};

export function DashboardPage() {
  const { accounts, transactions, futurePlans, budgets, pfRecords, esiRecords } = useApp();
  const [month, setMonth] = useState(currentMonthKey());

  const monthlyIncome = getMonthlyIncome(transactions, month);
  const monthlyExpenses = getMonthlyExpenses(transactions, month);
  const budgetForMonth = useMemo(
    () => getBudgetAmountForMonth(budgets, month),
    [budgets, month],
  );
  const budgetRemaining = getBudgetRemaining(budgetForMonth, monthlyExpenses);
  const totalSaving = getTotalAccountBalance(accounts);

  const expenseBreakdown = useMemo(
    () => getMonthlyExpenseBreakdown(transactions, month),
    [transactions, month],
  );

  const savingDonut = useMemo(() => {
    return (['salary', 'savings', 'cash'] as const).map((kind) => ({
      kind,
      name: ACCOUNT_LABELS[kind],
      value: Math.max(0, getAccountBalance(accounts, kind)),
    }));
  }, [accounts]);

  const pfTotal = getAccumulatedTotal(pfRecords);
  const esiTotal = getAccumulatedTotal(esiRecords);
  const futurePlansTotal = getFuturePlansSavedTotal(futurePlans);

  const recentListFilters = useMemo(
    () => ({
      page: 1,
      limit: DASHBOARD_RECENT_SIZE,
      sortOrder: 'desc' as const,
    }),
    [],
  );

  const {
    items: recent,
    pagination: recentPagination,
    loading: recentLoading,
    error: recentError,
    refetch: refetchRecent,
  } = useServerTransactionList(accounts, recentListFilters);

  const expenseChartHeight = Math.max(240, expenseBreakdown.length * 36);

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">{formatMonthLabel(month)} overview</p>
        </div>
        <MonthSelector value={month} onChange={setMonth} />
      </div>

      <div className="grid-stats grid-stats--compact grid-stats--five">
        <StatCard
          compact
          comfortable
          label="Income"
          value={monthlyIncome}
          variant="positive"
          icon={ArrowUpRight}
        />
        <StatCard
          compact
          comfortable
          label="Expense"
          value={monthlyExpenses}
          variant="negative"
          icon={ArrowDownLeft}
        />
        <StatCard compact comfortable label="Budget" value={budgetForMonth} icon={Landmark} />
        <StatCard
          compact
          comfortable
          label="Remaining budget"
          value={budgetRemaining}
          variant={budgetRemaining >= 0 ? 'positive' : 'negative'}
          icon={Target}
        />
        <StatCard compact comfortable label="Saving" value={totalSaving} icon={PiggyBank} />
      </div>

      <div className="grid-2 dashboard-section">
        <Card
          title="Expense distribution"
          subtitle={`By expense for ${formatMonthLabel(month)}`}
          glass
          elevated
        >
          {expenseBreakdown.length === 0 ? (
            <p className="chart-empty">No expenses recorded this month.</p>
          ) : (
            <div style={{ width: '100%', height: expenseChartHeight }}>
              <ResponsiveContainer>
                <BarChart
                  data={expenseBreakdown}
                  layout="vertical"
                  margin={{ top: 4, right: 12, left: 4, bottom: 4 }}
                >
                  <defs>
                    <linearGradient id="expenseDistBar" x1="0" y1="0" x2="1" y2="0">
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
                    fill="url(#expenseDistBar)"
                    radius={[0, 6, 6, 0]}
                    maxBarSize={22}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card
          title="Saving breakdown"
          subtitle="Current balances across accounts"
          glass
          elevated
        >
          {totalSaving <= 0 ? (
            <p className="chart-empty">No account balances yet.</p>
          ) : (
            <>
              <div style={{ width: '100%', height: 240 }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={savingDonut.filter((d) => d.value > 0)}
                      dataKey="value"
                      nameKey="name"
                      innerRadius="52%"
                      outerRadius="78%"
                      paddingAngle={3}
                      stroke="rgba(255,255,255,0.9)"
                      strokeWidth={2}
                    >
                      {savingDonut
                        .filter((d) => d.value > 0)
                        .map((entry) => (
                          <Cell key={entry.kind} fill={SAVING_SLICE_COLORS[entry.kind]} />
                        ))}
                    </Pie>
                    <Tooltip
                      formatter={(v: number) => formatCurrency(v)}
                      contentStyle={{ borderRadius: 8 }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="chart-donut-legend">
                {savingDonut.map((entry) => (
                  <span key={entry.kind} className="chart-donut-legend__item">
                    <span
                      className="chart-donut-legend__swatch"
                      style={{ background: SAVING_SLICE_COLORS[entry.kind] }}
                    />
                    {entry.name}: {formatCurrency(entry.value)}
                  </span>
                ))}
              </div>
            </>
          )}
        </Card>
      </div>

      <Card
        className="dashboard-section"
        title="Quick actions"
        subtitle="PF, ESI, and future plans at a glance"
        glass
        elevated
      >
        <div className="quick-actions-panel">
          <Link to="/statutory?tab=pf" className="quick-action-item">
            <div className="quick-action-item__head">
              <span className="quick-action-item__icon" aria-hidden>
                <Landmark size={18} strokeWidth={2} />
              </span>
              <span className="quick-action-item__label">PF</span>
              <ChevronRight
                size={18}
                className="quick-action-item__chevron"
                aria-hidden
              />
            </div>
            <span className="quick-action-item__value">{formatCurrency(pfTotal)}</span>
            <p className="quick-action-item__hint">Accumulated provident fund</p>
          </Link>
          <Link to="/statutory?tab=esi" className="quick-action-item">
            <div className="quick-action-item__head">
              <span className="quick-action-item__icon" aria-hidden>
                <Shield size={18} strokeWidth={2} />
              </span>
              <span className="quick-action-item__label">ESI</span>
              <ChevronRight
                size={18}
                className="quick-action-item__chevron"
                aria-hidden
              />
            </div>
            <span className="quick-action-item__value">{formatCurrency(esiTotal)}</span>
            <p className="quick-action-item__hint">Accumulated ESI</p>
          </Link>
          <Link to="/future-plans" className="quick-action-item">
            <div className="quick-action-item__head">
              <span className="quick-action-item__icon" aria-hidden>
                <Target size={18} strokeWidth={2} />
              </span>
              <span className="quick-action-item__label">Future plans</span>
              <ChevronRight
                size={18}
                className="quick-action-item__chevron"
                aria-hidden
              />
            </div>
            <span className="quick-action-item__value">{formatCurrency(futurePlansTotal)}</span>
            <p className="quick-action-item__hint">Total saved toward goals</p>
          </Link>
        </div>
      </Card>

      <Card className="card--stacked">
        <DataPanel
          compact
          title="Recent transactions"
          description="Latest activity across all accounts"
          count={recentPagination.total}
          countLabel="total"
          footer={
            recentPagination.total > 0 ? (
              <ListTableFooter
                page={1}
                pageSize={DASHBOARD_RECENT_SIZE}
                totalItems={recentPagination.total}
                totalPages={recentPagination.totalPages}
                countLabel="transactions"
              />
            ) : undefined
          }
        >
          {recentLoading ? (
            <>
              <span className="sr-only">Loading recent activity…</span>
              <TableSkeleton
                headers={['Date', 'Details', 'Type', 'Amount']}
                cellWidths={['35%', '65%', '40%', '42%']}
                rows={DASHBOARD_RECENT_SIZE}
              />
            </>
          ) : recentError ? (
            <EmptyState
              title="Could not load transactions"
              description={recentError}
              action={
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={() => void refetchRecent()}
                >
                  Retry
                </button>
              }
            />
          ) : recent.length === 0 ? (
            <EmptyState
              title="No transactions yet"
              description="Your latest activity will appear here."
            />
          ) : (
            <DataTable>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Details</th>
                  <th>Type</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((t) => (
                  <tr key={t.id}>
                    <td>
                      <span className="cell-muted">{formatDate(t.date)}</span>
                    </td>
                    <td>
                      <span className="cell-primary">{t.name}</span>
                    </td>
                    <td>
                      <TransactionBadge type={t.type} />
                    </td>
                    <td>
                      <span className="amount-cell">{formatCurrency(t.amount)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </DataTable>
          )}
        </DataPanel>
      </Card>
    </div>
  );
}