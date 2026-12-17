import { Banknote, ChevronRight, PiggyBank, Target, Wallet, WalletCards } from 'lucide-react';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  Treemap,
  XAxis,
  YAxis,
} from 'recharts';
import { palette } from '../theme/colors';
import type { AccountId } from '../types';
import { Card } from '../components/ui/Card';
import { StatCard } from '../components/ui/StatCard';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatMonthLabel } from '../utils/format';
import { getActiveFuturePlans } from '../utils/futurePlans';
import {
  ACCOUNT_LABELS,
  getAccountBalance,
  getFuturePlansSavedTotal,
  getSavingsTrend,
  getTotalAccountBalance,
  getTotalReserved,
} from '../utils/finance';

const ACCOUNT_BAR_COLORS: Record<AccountId, string> = {
  salary: palette.navy,
  savings: palette.steel,
  cash: palette.mauve,
};

const ACCOUNT_CHART_SHORT: Record<AccountId, string> = {
  salary: 'Salary',
  savings: 'Savings',
  cash: 'Cash',
};

const PLAN_TILE_COLORS = [palette.navy, palette.slate, palette.mauve, '#5a7fa8', '#9b6b8a'];

const LIGHT_TREEMAP_FILLS = new Set([palette.steel, palette.lavender, '#83A6CE']);

function treemapTitleColor(fill?: string): string {
  return fill && LIGHT_TREEMAP_FILLS.has(fill) ? palette.navy : '#ffffff';
}

type SalarySplitLeaf = { name: string; value: number; fill: string };

type TreemapTileProps = {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  name?: string;
  fill?: string;
  index?: number;
  depth?: number;
};

/** Tile title only (amounts in legend / tooltip). */
function SalaryTreemapTile(props: TreemapTileProps) {
  const { x = 0, y = 0, width = 0, height = 0, name, fill, index = 0 } = props;
  if (!name || width < 2 || height < 2) return null;

  const tileFill =
    fill ?? PLAN_TILE_COLORS[index % PLAN_TILE_COLORS.length] ?? palette.steel;
  const showTitle = width >= 28 && height >= 18;
  const maxChars = Math.max(4, Math.floor(width / 6.5));
  const title =
    name.length > maxChars ? `${name.slice(0, Math.max(3, maxChars - 1))}…` : name;
  const textFill = treemapTitleColor(tileFill);

  return (
    <g>
      <rect x={x} y={y} width={width} height={height} fill={tileFill} stroke="none" />
      {showTitle && (
        <text
          x={x + width / 2}
          y={y + height / 2}
          fill={textFill}
          fontSize={11}
          fontWeight={500}
          textAnchor="middle"
          dominantBaseline="middle"
          pointerEvents="none"
        >
          {title}
        </text>
      )}
    </g>
  );
}

function shortMonthAxisLabel(monthKey: string): string {
  const [year, monthNum] = monthKey.split('-').map(Number);
  if (!year || !monthNum) return monthKey;
  return new Date(year, monthNum - 1, 1).toLocaleDateString('en-IN', {
    month: 'short',
    year: '2-digit',
  });
}

export function SavingsPage() {
  const { accounts, transactions, futurePlans } = useApp();

  const salaryBalance = getAccountBalance(accounts, 'salary');
  const salaryAvailable = getAccountBalance(accounts, 'salary', true);
  const savingsBalance = getAccountBalance(accounts, 'savings');
  const cashBalance = getAccountBalance(accounts, 'cash');
  const totalSaving = getTotalAccountBalance(accounts);
  const futurePlansSaved = getFuturePlansSavedTotal(futurePlans);
  const salaryReserved = getTotalReserved(futurePlans);

  const savingsTrend = useMemo(() => {
    const now = new Date();
    const monthKeys: string[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      monthKeys.push(
        `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      );
    }
    return getSavingsTrend(transactions, monthKeys).map((row) => ({
      monthKey: row.month,
      label: shortMonthAxisLabel(row.month),
      saved: row.saved,
    }));
  }, [transactions]);

  const hasSavingsTrendActivity = savingsTrend.some((row) => row.saved !== 0);

  const accountBalanceChart = useMemo(
    () =>
      (['salary', 'savings', 'cash'] as const).map((kind) => ({
        kind,
        name: ACCOUNT_CHART_SHORT[kind],
        fullName: ACCOUNT_LABELS[kind],
        balance: Math.max(0, getAccountBalance(accounts, kind)),
      })),
    [accounts],
  );

  const salaryTreemapLeaves = useMemo(() => {
    const leaves: SalarySplitLeaf[] = [];
    if (salaryAvailable > 0) {
      leaves.push({
        name: 'Available to use',
        value: salaryAvailable,
        fill: palette.steel,
      });
    }
    getActiveFuturePlans(futurePlans).forEach((plan, index) => {
      const amount = plan.savedAmount;
      if (amount > 0) {
        leaves.push({
          name: plan.name,
          value: amount,
          fill: PLAN_TILE_COLORS[index % PLAN_TILE_COLORS.length],
        });
      }
    });
    return leaves;
  }, [futurePlans, salaryAvailable]);

  const hasSalaryTreemap = salaryTreemapLeaves.length > 0 && salaryBalance > 0;

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Savings</h1>
          <p className="page-subtitle">
            Current account balances — transfers are not income or expenses
          </p>
        </div>
      </div>

      <div className="grid-stats grid-stats--compact grid-stats--four">
        <StatCard compact label="Total saving" value={totalSaving} icon={WalletCards} />
        <StatCard compact label="Salary account" value={salaryBalance} icon={Wallet} />
        <StatCard compact label="Savings account" value={savingsBalance} icon={PiggyBank} />
        <StatCard compact label="Cash wallet" value={cashBalance} icon={Banknote} />
      </div>

      <Link to="/future-plans" className="card card--elevated savings-future-plan-card">
        <span className="card-shine" aria-hidden />
        <div className="savings-future-plan-card__body">
          <div className="savings-future-plan-card__start">
            <span className="savings-future-plan-card__icon" aria-hidden>
              <Target size={20} strokeWidth={2} />
            </span>
            <div>
              <h2 className="savings-future-plan-card__title">Future plan saving</h2>
              <p className="savings-future-plan-card__subtitle">
                Total reserved toward active goals — view and manage plans
              </p>
            </div>
          </div>
          <div className="savings-future-plan-card__end">
            <span className="savings-future-plan-card__amount">
              {formatCurrency(futurePlansSaved)}
            </span>
            <ChevronRight size={22} className="savings-future-plan-card__chevron" aria-hidden />
          </div>
        </div>
      </Link>

      <Card
        title="Monthly saving trend"
        subtitle="Net saved per month (income − expenses)"
        glass
        elevated
        className="savings-trend-section dashboard-section"
      >
        {!hasSavingsTrendActivity ? (
          <p className="chart-empty">No savings activity in the last six months.</p>
        ) : (
          <div className="savings-chart-slot">
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={savingsTrend} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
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
                />
                <YAxis
                  fontSize={11}
                  tick={{ fill: palette.slate }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${Number(v) / 1000}k`}
                />
                <Tooltip
                  formatter={(v: number) => formatCurrency(v)}
                  labelFormatter={(_, items) => {
                    const key = items?.[0]?.payload?.monthKey as string | undefined;
                    return key ? formatMonthLabel(key) : '';
                  }}
                  contentStyle={{ borderRadius: 8 }}
                />
                <Line
                  type="monotone"
                  dataKey="saved"
                  stroke={palette.steel}
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: palette.navy, stroke: '#fff', strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: palette.mauve }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      <div className="grid-2 dashboard-section savings-page-chart-grid">
        <Card title="Account balances" subtitle="Current amount in each account" glass elevated>
          {totalSaving <= 0 ? (
            <p className="chart-empty">No account balances yet.</p>
          ) : (
            <div className="savings-chart-slot">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart
                  data={accountBalanceChart}
                  margin={{ top: 8, right: 8, left: -8, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(13,30,76,0.08)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="name"
                    fontSize={11}
                    tick={{ fill: palette.slate }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    fontSize={11}
                    tick={{ fill: palette.slate }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `${Number(v) / 1000}k`}
                  />
                  <Tooltip
                    formatter={(v: number) => formatCurrency(v)}
                    labelFormatter={(_, items) => {
                      const full = items?.[0]?.payload?.fullName as string | undefined;
                      return full ?? '';
                    }}
                    contentStyle={{ borderRadius: 8 }}
                  />
                  <Bar dataKey="balance" radius={[6, 6, 0, 0]} maxBarSize={56}>
                    {accountBalanceChart.map((row) => (
                      <Cell key={row.kind} fill={ACCOUNT_BAR_COLORS[row.kind]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card
          className="salary-breakdown-card"
          title="Salary account breakdown"
          subtitle="Total balance split: available vs each future plan"
          glass
          elevated
        >
          {!hasSalaryTreemap ? (
            <p className="chart-empty">No salary balance to display.</p>
          ) : (
            <>
              <dl className="salary-split-metrics">
                <div>
                  <dt>Total salary</dt>
                  <dd>{formatCurrency(salaryBalance)}</dd>
                </div>
                <div>
                  <dt>Reserved (plans)</dt>
                  <dd>{formatCurrency(salaryReserved)}</dd>
                </div>
                <div>
                  <dt>Available to use</dt>
                  <dd>{formatCurrency(salaryAvailable)}</dd>
                </div>
              </dl>
              <div className="salary-split-treemap">
                <ResponsiveContainer width="100%" height={200}>
                  <Treemap
                    data={salaryTreemapLeaves}
                    type="flat"
                    dataKey="value"
                    nameKey="name"
                    stroke="none"
                    isAnimationActive={false}
                    content={<SalaryTreemapTile />}
                  >
                    <Tooltip
                      formatter={(v: number) => formatCurrency(v)}
                      labelFormatter={(label) => (label ? String(label) : '')}
                      contentStyle={{ borderRadius: 8 }}
                    />
                  </Treemap>
                </ResponsiveContainer>
              </div>
            </>
          )}
        </Card>
      </div>
    </>
  );
}