import { CalendarDays, IndianRupee, Landmark, Pencil, Plus, Shield, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { DataPanel } from '../components/ui/DataPanel';
import { RowActions } from '../components/ui/RowActions';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Drawer } from '../components/ui/Drawer';
import { EmptyState } from '../components/ui/EmptyState';
import { FilterChips } from '../components/ui/FilterChips';
import { FilterPanel } from '../components/ui/FilterPanel';
import { MonthRecordSelect } from '../components/ui/MonthRecordSelect';
import { DataTable } from '../components/ui/DataTable';
import { ListTableFooter } from '../components/ui/ListTableFooter';
import { StatCard } from '../components/ui/StatCard';
import { ThemedMonthInput } from '../components/ui/ThemedMonthInput';
import { ThemedSelect } from '../components/ui/ThemedSelect';
import { useApp } from '../context/AppContext';
import type { EsiRecord, PfRecord } from '../types';
import { currentMonthKey, formatCurrency, formatMonthLabel } from '../utils/format';
import { getAccumulatedTotal, getRecordAmountForMonth } from '../utils/finance';
import { DEFAULT_LIST_PAGE_SIZE } from '../utils/listTable';
import { buildRecentMonthOptions } from '../utils/monthOptions';
import { useServerStatutoryList } from '../hooks/useServerStatutoryList';
import { StatCardsSkeleton } from '../components/ui/StatCardsSkeleton';
import { TableSkeleton } from '../components/ui/TableSkeleton';

const PAGE_SIZE = DEFAULT_LIST_PAGE_SIZE;

export type StatutoryTab = 'pf' | 'esi';

type MonthRecord = PfRecord | EsiRecord;

const TAB_CONFIG: Record<
  StatutoryTab,
  {
    shortLabel: string;
    accumulatedHint: string;
    historyDescription: string;
    emptyTitle: string;
    emptyDescription: string;
    icon: LucideIcon;
    monthInputId: string;
  }
> = {
  pf: {
    shortLabel: 'PF',
    accumulatedHint: 'All manual PF entries',
    historyDescription: 'Provident fund contributions by month',
    emptyTitle: 'No PF records found',
    emptyDescription: 'Adjust filters or add a monthly entry.',
    icon: Landmark,
    monthInputId: 'pf-month',
  },
  esi: {
    shortLabel: 'ESI',
    accumulatedHint: 'All manual ESI entries',
    historyDescription: 'ESI contributions by month',
    emptyTitle: 'No ESI records found',
    emptyDescription: 'Adjust filters or add a monthly entry.',
    icon: Shield,
    monthInputId: 'esi-month',
  },
};

interface StatutoryRecordsPanelProps {
  tab: StatutoryTab;
}

export function StatutoryRecordsPanel({ tab }: StatutoryRecordsPanelProps) {
  const {
    pfRecords,
    esiRecords,
    addPfRecord,
    updatePfRecord,
    deletePfRecord,
    addEsiRecord,
    updateEsiRecord,
    deleteEsiRecord,
    showToast,
  } = useApp();

  const config = TAB_CONFIG[tab];
  const StatIcon = config.icon;
  const recordsForStats: MonthRecord[] = tab === 'pf' ? pfRecords : esiRecords;

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<MonthRecord | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [month, setMonth] = useState('');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [monthFilter, setMonthFilter] = useState('all');
  const [monthFrom, setMonthFrom] = useState('');
  const [monthTo, setMonthTo] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [tab]);

  const listFilters = useMemo(
    () => ({
      type: tab === 'pf' ? ('PF' as const) : ('ESI' as const),
      month: monthFilter,
      monthFrom,
      monthTo,
      page,
      limit: PAGE_SIZE,
    }),
    [tab, monthFilter, monthFrom, monthTo, page],
  );

  const { items, pagination, filteredTotal, loading, error: listError, refetch } =
    useServerStatutoryList(listFilters);

  const currentMonth = currentMonthKey();
  const currentMonthAmount = getRecordAmountForMonth(recordsForStats, currentMonth);

  const monthOptions = useMemo(() => {
    const fromRecords = [
      ...new Set(recordsForStats.map((r) => r.month.slice(0, 7))),
    ];
    const fromPresets = buildRecentMonthOptions(36).map((o) => o.value);
    return [...new Set([...fromRecords, ...fromPresets])].sort((a, b) => b.localeCompare(a));
  }, [recordsForStats]);

  const activeFilterCount = [
    monthFilter !== 'all',
    monthFrom !== '',
    monthTo !== '',
  ].filter(Boolean).length;

  const chipItems = useMemo(() => {
    const chips: { id: string; label: string }[] = [];
    if (monthFilter !== 'all')
      chips.push({ id: 'month', label: formatMonthLabel(monthFilter) });
    if (monthFrom) chips.push({ id: 'from', label: `From ${formatMonthLabel(monthFrom)}` });
    if (monthTo) chips.push({ id: 'to', label: `To ${formatMonthLabel(monthTo)}` });
    return chips;
  }, [monthFilter, monthFrom, monthTo]);

  const resetFilters = () => {
    setMonthFilter('all');
    setMonthFrom('');
    setMonthTo('');
    setPage(1);
  };

  const openAdd = () => {
    setEditing(null);
    setMonth(new Date().toISOString().slice(0, 7));
    setAmount('');
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (record: MonthRecord) => {
    setEditing(record);
    setMonth(record.month);
    setAmount(String(record.amount));
    setError(null);
    setModalOpen(true);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(amount);
    if (!month) {
      setError('Month is required');
      return;
    }
    if (Number.isNaN(num) || num < 0) {
      setError('Enter a valid amount');
      return;
    }

    if (tab === 'pf') {
      if (editing) {
        const err = await updatePfRecord({ ...editing, month, amount: num });
        if (err) {
          setError(err);
          return;
        }
        showToast('success', 'PF record updated');
      } else {
        const err = await addPfRecord(month, num);
        if (err) {
          setError(err);
          return;
        }
        showToast('success', 'PF record added');
      }
    } else if (editing) {
      const err = await updateEsiRecord({ ...editing, month, amount: num });
      if (err) {
        setError(err);
        return;
      }
      showToast('success', 'ESI record updated');
    } else {
      const err = await addEsiRecord(month, num);
      if (err) {
        setError(err);
        return;
      }
      showToast('success', 'ESI record added');
    }
    setModalOpen(false);
    await refetch();
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    if (tab === 'pf') {
      const err = await deletePfRecord(deleteId);
      if (err) showToast('error', err);
      else showToast('success', 'PF record deleted');
    } else {
      const err = await deleteEsiRecord(deleteId);
      if (err) showToast('error', err);
      else showToast('success', 'ESI record deleted');
    }
    setDeleteId(null);
    await refetch();
  };

  const drawerTitle = editing
    ? `Edit ${config.shortLabel} record`
    : `Add ${config.shortLabel} record`;

  return (
    <>
      <div className="statutory-records-toolbar">
        <Button type="button" onClick={openAdd}>
          <Plus size={18} />
          Add {config.shortLabel} record
        </Button>
      </div>

      <div className="grid-stats grid-stats--compact">
        {loading ? (
          <StatCardsSkeleton count={3} />
        ) : (
          <>
            <StatCard
              compact
              label="Accumulated total"
              value={getAccumulatedTotal(recordsForStats)}
              icon={StatIcon}
              hint={config.accumulatedHint}
            />
            <StatCard
              compact
              label="Months recorded"
              value={recordsForStats.length}
              formatAsCurrency={false}
              icon={CalendarDays}
              hint="One record per month"
            />
            <StatCard
              compact
              label="Current month"
              value={currentMonthAmount}
              icon={IndianRupee}
              hint={formatMonthLabel(currentMonth)}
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
          <div className="form-group filter-field--wide">
            <label className="form-label">Month</label>
            <ThemedSelect
              value={monthFilter}
              onChange={(e) => {
                setMonthFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All months</option>
              {monthOptions.map((m) => (
                <option key={m} value={m}>
                  {formatMonthLabel(m)}
                </option>
              ))}
            </ThemedSelect>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor={`${config.monthInputId}-from`}>
              From
            </label>
            <ThemedMonthInput
              id={`${config.monthInputId}-from`}
              value={monthFrom}
              allowEmpty
              placeholder="Any month"
              onChange={(e) => {
                setMonthFrom(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor={`${config.monthInputId}-to`}>
              To
            </label>
            <ThemedMonthInput
              id={`${config.monthInputId}-to`}
              value={monthTo}
              allowEmpty
              placeholder="Any month"
              onChange={(e) => {
                setMonthTo(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </FilterPanel>

        <DataPanel
          compact
          title="Monthly history"
          description={config.historyDescription}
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
                supplemental={
                  <>
                    Filtered total <strong>{formatCurrency(filteredTotal)}</strong>
                  </>
                }
              />
            ) : undefined
          }
        >
          {loading ? (
            <>
              <span className="sr-only">Loading records…</span>
              <TableSkeleton
                headers={['Month', 'Amount', '']}
                cellWidths={['40%', '35%', '2.5rem']}
              />
            </>
          ) : listError ? (
            <EmptyState
              title="Could not load records"
              description={listError}
              action={
                <Button type="button" onClick={() => void refetch()}>
                  Retry
                </Button>
              }
            />
          ) : items.length === 0 ? (
            <EmptyState
              title={config.emptyTitle}
              description={config.emptyDescription}
              action={
                <Button type="button" onClick={openAdd}>
                  Add record
                </Button>
              }
            />
          ) : (
            <DataTable>
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Amount</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {items.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <span className="cell-primary">{formatMonthLabel(r.month)}</span>
                    </td>
                    <td>
                      <span className="amount-cell">{formatCurrency(r.amount)}</span>
                    </td>
                    <td>
                      <RowActions>
                        <Button
                          type="button"
                          variant="ghost"
                          className="row-actions__btn--edit"
                          onClick={() => openEdit(r)}
                          aria-label="Edit record"
                        >
                          <Pencil size={16} />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          className="row-actions__btn--delete"
                          onClick={() => setDeleteId(r.id)}
                          aria-label="Delete record"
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
        title={drawerTitle}
        subtitle="One manual entry per month."
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={save}>
          <div className="form-group">
            <label className="form-label">Month</label>
            <MonthRecordSelect id={config.monthInputId} value={month} onChange={setMonth} />
          </div>
          <div className="form-group">
            <label className="form-label">Amount</label>
            <input
              className="form-input"
              type="number"
              min="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>
          {error && <p className="form-error">{error}</p>}
          <div className="drawer-form-actions">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save</Button>
          </div>
        </form>
      </Drawer>

      <ConfirmDialog
        open={!!deleteId}
        title={`Delete ${config.shortLabel} record`}
        message={`Remove this monthly ${config.shortLabel} entry?`}
        danger
        confirmLabel="Delete"
        onCancel={() => setDeleteId(null)}
        onConfirm={handleDelete}
      />
    </>
  );
}