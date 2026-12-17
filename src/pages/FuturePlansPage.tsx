import { Goal, Pencil, PiggyBank, Plus, Target, Trash2, Wallet } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useServerFuturePlanList } from '../hooks/useServerFuturePlanList';
import { useServerPlanTransactions } from '../hooks/useServerPlanTransactions';
import { FuturePlanCard } from '../components/futurePlans/FuturePlanCard';
import { Button } from '../components/ui/Button';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Drawer } from '../components/ui/Drawer';
import { EmptyState } from '../components/ui/EmptyState';
import { ProgressRing } from '../components/ui/ProgressRing';
import { StatCard } from '../components/ui/StatCard';
import { TransactionBadge } from '../components/ui/TransactionBadge';
import { useApp } from '../context/AppContext';
import type { FuturePlan, TransactionType } from '../types';
import { formatCurrency, formatDate } from '../utils/format';
import {
  ACCOUNT_LABELS,
  getAccountBalance,
  getPlanProgress,
  getPlanRemaining,
} from '../utils/finance';
import { getFuturePlansSummary, getPlanProgressStage } from '../utils/futurePlans';
import { DEFAULT_LIST_PAGE_SIZE } from '../utils/listTable';
import { ListTableFooter } from '../components/ui/ListTableFooter';
import { PlanCardsSkeleton } from '../components/ui/PlanCardsSkeleton';
import { TableSkeleton } from '../components/ui/TableSkeleton';

function planTxAmountClass(type: TransactionType): string {
  if (type === 'future_plan_reserve') return 'amount-cell amount-cell--debit';
  if (type === 'future_plan_release') return 'amount-cell amount-cell--credit';
  return 'amount-cell';
}

export function FuturePlansPage() {
  const {
    accounts,
    futurePlans,
    addFuturePlan,
    updateFuturePlan,
    deleteFuturePlan,
    reserveForPlan,
    releaseFromPlan,
    showToast,
  } = useApp();

  const [planModal, setPlanModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState<FuturePlan | null>(null);
  const [detailPlanId, setDetailPlanId] = useState<string | null>(null);
  const [deletePlanId, setDeletePlanId] = useState<string | null>(null);
  const [txModal, setTxModal] = useState<'reserve' | 'release' | null>(null);
  const [txPlanId, setTxPlanId] = useState<string | undefined>();

  const [formName, setFormName] = useState('');
  const [formTarget, setFormTarget] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const [txAmount, setTxAmount] = useState('');
  const [txDescription, setTxDescription] = useState('');
  const [txError, setTxError] = useState<string | null>(null);

  const [planTxPage, setPlanTxPage] = useState(1);

  const planListFilters = useMemo(() => ({ page: 1, limit: 100 }), []);

  const {
    activeItems: activePlans,
    loading: plansLoading,
    error: plansError,
    refetch: refetchPlans,
  } = useServerFuturePlanList(planListFilters);

  const planTxFilters = useMemo(
    () =>
      detailPlanId
        ? { planId: detailPlanId, page: planTxPage, limit: DEFAULT_LIST_PAGE_SIZE }
        : null,
    [detailPlanId, planTxPage],
  );

  const {
    items: planTransactions,
    pagination: planTxPagination,
    loading: planTxLoading,
    error: planTxError,
    refetch: refetchPlanTx,
  } = useServerPlanTransactions(accounts, planTxFilters);

  const salaryAvailable = getAccountBalance(accounts, 'salary', true);
  const summary = useMemo(() => getFuturePlansSummary(futurePlans), [futurePlans]);

  const detailPlan = futurePlans.find((p) => p.id === detailPlanId) ?? null;
  const planToDelete = futurePlans.find((p) => p.id === deletePlanId);
  const activePlan = futurePlans.find((p) => p.id === txPlanId);

  const detailProgress = detailPlan
    ? getPlanProgress(detailPlan.savedAmount, detailPlan.targetAmount)
    : 0;

  useEffect(() => {
    setPlanTxPage(1);
  }, [detailPlanId]);

  const openCreate = () => {
    setEditingPlan(null);
    setFormName('');
    setFormTarget('');
    setFormError(null);
    setPlanModal(true);
  };

  const openEdit = (plan: FuturePlan) => {
    setEditingPlan(plan);
    setFormName(plan.name);
    setFormTarget(String(plan.targetAmount));
    setFormError(null);
    setPlanModal(true);
  };

  const openTx = (planId: string, mode: 'reserve' | 'release') => {
    setTxPlanId(planId);
    setTxAmount('');
    setTxDescription('');
    setTxError(null);
    setTxModal(mode);
  };

  const savePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = parseFloat(formTarget);
    if (!formName.trim()) {
      setFormError('Plan name is required');
      return;
    }
    if (Number.isNaN(target) || target <= 0) {
      setFormError('Enter a valid target amount');
      return;
    }
    if (editingPlan) {
      const err = await updateFuturePlan({
        ...editingPlan,
        name: formName.trim(),
        targetAmount: target,
      });
      if (err) {
        setFormError(err);
        return;
      }
      showToast('success', 'Plan updated');
    } else {
      const err = await addFuturePlan({
        name: formName.trim(),
        targetAmount: target,
      });
      if (err) {
        setFormError(err);
        return;
      }
      showToast('success', 'Plan created');
    }
    setPlanModal(false);
    await refetchPlans();
  };

  const submitReserveRelease = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(txAmount);
    if (!txPlanId || !txModal) return;
    const plan = futurePlans.find((p) => p.id === txPlanId);
    if (!plan) return;

    if (Number.isNaN(num) || num <= 0) {
      setTxError('Enter a valid amount greater than 0');
      return;
    }

    if (txModal === 'reserve') {
      const cap = Math.min(plan.remainingAmount, salaryAvailable);
      if (num > cap) {
        setTxError(
          `Amount cannot exceed ${formatCurrency(cap)} (plan remaining or available salary)`,
        );
        return;
      }
      const err = await reserveForPlan(txPlanId, num, txDescription.trim() || undefined);
      if (err) {
        setTxError(err);
        return;
      }
      showToast('success', 'Amount reserved');
    } else {
      if (num > plan.savedAmount) {
        setTxError(`Cannot release more than saved (${formatCurrency(plan.savedAmount)})`);
        return;
      }
      const err = await releaseFromPlan(txPlanId, num, txDescription.trim() || undefined);
      if (err) {
        setTxError(err);
        return;
      }
      showToast('success', 'Amount released');
    }
    setTxModal(null);
    setTxAmount('');
    setTxDescription('');
    setTxError(null);
    await refetchPlans();
    await refetchPlanTx();
  };

  const completionLabel =
    summary.activeGoals > 0
      ? `${summary.completedCount} of ${summary.activeGoals} completed`
      : null;

  return (
    <div className="transactions-page future-plans-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Future Plans</h1>
          <p className="page-subtitle">
            Goals and reserves from salary (available {formatCurrency(salaryAvailable)})
          </p>
        </div>
        <Button type="button" onClick={openCreate}>
          <Plus size={18} />
          New plan
        </Button>
      </div>

      <div className="grid-stats grid-stats--compact grid-stats--four">
        <StatCard compact label="Total target" value={summary.totalTarget} icon={Target} />
        <StatCard
          compact
          label="Total saved"
          value={summary.totalSaved}
          variant="positive"
          icon={PiggyBank}
        />
        <StatCard compact label="Remaining" value={summary.totalRemaining} icon={Wallet} />
        <StatCard
          compact
          label="Active goals"
          value={summary.activeGoals}
          formatAsCurrency={false}
          icon={Goal}
        />
      </div>

      {plansLoading ? (
        <>
          <span className="sr-only">Loading plans…</span>
          <PlanCardsSkeleton count={3} />
        </>
      ) : plansError ? (
        <div className="card card--elevated">
          <EmptyState
            title="Could not load plans"
            description={plansError}
            action={
              <Button type="button" onClick={() => void refetchPlans()}>
                Retry
              </Button>
            }
          />
        </div>
      ) : activePlans.length === 0 ? (
        <div className="card card--elevated">
          <EmptyState
            title="No future plans"
            description="Create a plan to start reserving money toward your goals."
            action={
              <Button type="button" onClick={openCreate}>
                Create plan
              </Button>
            }
          />
        </div>
      ) : (
        <>
          <div className="savings-goals-header">
            <h2 className="savings-goals-header__title">My savings goals</h2>
            {completionLabel && (
              <span className="savings-goals-header__meta">{completionLabel}</span>
            )}
          </div>
          <div className="savings-goals-grid">
            {activePlans.map((plan) => (
              <FuturePlanCard
                key={plan.id}
                plan={plan}
                onOpenDetails={() => setDetailPlanId(plan.id)}
                onEdit={() => openEdit(plan)}
                onReserve={() => openTx(plan.id, 'reserve')}
                onRelease={() => openTx(plan.id, 'release')}
                onDelete={() => setDeletePlanId(plan.id)}
              />
            ))}
          </div>
        </>
      )}

      <Drawer
        open={!!detailPlan && !planModal}
        title={detailPlan?.name ?? ''}
        subtitle="Reserves from Salary Account"
        onClose={() => setDetailPlanId(null)}
        footer={
          detailPlan ? (
            <div className="plan-detail__toolbar">
              <div className="savings-goal-card__footer-start">
                <button
                  type="button"
                  className="savings-goal-card__text-btn"
                  onClick={() => openTx(detailPlan.id, 'reserve')}
                >
                  Reserve
                </button>
                <button
                  type="button"
                  className="savings-goal-card__text-btn"
                  onClick={() => openTx(detailPlan.id, 'release')}
                >
                  Release
                </button>
              </div>
              <div className="savings-goal-card__footer-end">
                <button
                  type="button"
                  className="savings-goal-card__action"
                  onClick={() => openEdit(detailPlan)}
                  aria-label="Edit plan"
                  title="Edit plan"
                >
                  <Pencil size={17} />
                </button>
                <button
                  type="button"
                  className="savings-goal-card__action savings-goal-card__action--danger"
                  onClick={() => setDeletePlanId(detailPlan.id)}
                  aria-label="Delete plan"
                  title="Delete plan"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </div>
          ) : undefined
        }
      >
        {detailPlan && (
          <div className="plan-detail">
            <div className="plan-detail__summary">
              <p className="plan-detail__progress-label">Overall savings progress</p>
              <div className="plan-detail__progress">
                <ProgressRing
                  value={detailProgress}
                  size={88}
                  strokeWidth={8}
                  aria-label={`Progress ${detailProgress}%`}
                />
              </div>
              <p className="plan-detail__hero-amount">{formatCurrency(detailPlan.savedAmount)}</p>
              <p className="plan-detail__target">
                Target {formatCurrency(detailPlan.targetAmount)}
              </p>
              <div className="plan-detail__bar plan-detail__bar--full" aria-hidden>
                <div
                  className={`savings-goal-card__bar-fill savings-goal-card__bar-fill--${getPlanProgressStage(detailProgress)}`}
                  style={{ width: `${detailProgress}%` }}
                />
              </div>
              <div className="savings-goal-card__totals plan-detail__totals">
                <span>Saved {formatCurrency(detailPlan.savedAmount)}</span>
                <span>
                  Remaining{' '}
                  {formatCurrency(
                    detailPlan.remainingAmount ??
                      getPlanRemaining(detailPlan.savedAmount, detailPlan.targetAmount),
                  )}
                </span>
              </div>
              <p className="plan-detail__account">
                Reserved in <strong>{ACCOUNT_LABELS.salary}</strong> · Available{' '}
                {formatCurrency(salaryAvailable)}
              </p>
            </div>

            <section className="plan-detail__history" aria-labelledby="plan-detail-tx-heading">
              <h3 id="plan-detail-tx-heading" className="plan-detail__history-title">
                Reserve & release history
              </h3>
              {planTxLoading && (
                <>
                  <span className="sr-only">Loading transactions…</span>
                  <TableSkeleton
                    headers={['Date', 'Details', 'Type', 'Amount']}
                    cellWidths={['35%', '70%', '45%', '42%']}
                    rows={4}
                  />
                </>
              )}
              {planTxError && !planTxLoading && (
                <p className="form-error">
                  {planTxError}{' '}
                  <button type="button" className="link-button" onClick={() => void refetchPlanTx()}>
                    Retry
                  </button>
                </p>
              )}
              {!planTxLoading && !planTxError && planTransactions.length === 0 && (
                <p className="plan-detail__history-muted">
                  No reserves or releases yet. Use Reserve to add money toward this goal.
                </p>
              )}
              {!planTxLoading && planTransactions.length > 0 && (
                <div className="plan-detail__table-wrap">
                  <table className="data-table plan-detail__table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Details</th>
                        <th>Type</th>
                        <th>Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {planTransactions.map((t) => (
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
                            <span className={planTxAmountClass(t.type)}>
                              {formatCurrency(t.amount)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {planTxPagination.total > DEFAULT_LIST_PAGE_SIZE && (
                    <ListTableFooter
                      page={planTxPagination.page}
                      pageSize={DEFAULT_LIST_PAGE_SIZE}
                      totalItems={planTxPagination.total}
                      totalPages={planTxPagination.totalPages}
                      countLabel="entries"
                      onPageChange={setPlanTxPage}
                    />
                  )}
                </div>
              )}
            </section>
          </div>
        )}
      </Drawer>

      <Drawer
        open={planModal}
        title={editingPlan ? 'Edit plan' : 'New future plan'}
        subtitle="Set a savings target."
        onClose={() => setPlanModal(false)}
      >
        <form onSubmit={savePlan}>
          <div className="form-group">
            <label className="form-label">Plan name</label>
            <input
              className="form-input"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Target amount</label>
            <input
              className="form-input"
              type="number"
              min="0"
              value={formTarget}
              onChange={(e) => setFormTarget(e.target.value)}
            />
          </div>
          {formError && <p className="form-error">{formError}</p>}
          <div className="drawer-form-actions">
            <Button type="button" variant="secondary" onClick={() => setPlanModal(false)}>
              Cancel
            </Button>
            <Button type="submit">Save</Button>
          </div>
        </form>
      </Drawer>

      <Drawer
        open={txModal !== null}
        title={txModal === 'reserve' ? 'Reserve for plan' : 'Release from plan'}
        subtitle={
          activePlan
            ? `${activePlan.name} · remaining ${formatCurrency(activePlan.remainingAmount)}`
            : undefined
        }
        onClose={() => setTxModal(null)}
      >
        <form onSubmit={submitReserveRelease}>
          <div className="form-group">
            <label className="form-label">Amount</label>
            <input
              className="form-input"
              type="number"
              min="0"
              step="0.01"
              value={txAmount}
              onChange={(e) => setTxAmount(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Description (optional)</label>
            <input
              className="form-input"
              value={txDescription}
              onChange={(e) => setTxDescription(e.target.value)}
            />
          </div>
          {txError && <p className="form-error">{txError}</p>}
          <div className="drawer-form-actions">
            <Button type="button" variant="secondary" onClick={() => setTxModal(null)}>
              Cancel
            </Button>
            <Button type="submit">{txModal === 'reserve' ? 'Reserve' : 'Release'}</Button>
          </div>
        </form>
      </Drawer>

      <ConfirmDialog
        open={!!deletePlanId}
        title="Delete future plan"
        message={
          planToDelete
            ? `Deleting "${planToDelete.name}" archives the plan and releases reserved amounts. Continue?`
            : 'Delete this plan?'
        }
        confirmLabel="Delete plan"
        danger
        onCancel={() => setDeletePlanId(null)}
        onConfirm={async () => {
          if (deletePlanId) {
            const err = await deleteFuturePlan(deletePlanId);
            if (err) showToast('error', err);
            else {
              showToast('success', 'Plan deleted');
              if (detailPlanId === deletePlanId) setDetailPlanId(null);
            }
          }
          setDeletePlanId(null);
          await refetchPlans();
        }}
      />
    </div>
  );
}