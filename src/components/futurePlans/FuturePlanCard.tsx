import type { LucideIcon } from 'lucide-react';
import {
  Car,
  ChevronRight,
  Home,
  Laptop,
  Pencil,
  Plane,
  PiggyBank,
  Shield,
  Target,
  Trash2,
} from 'lucide-react';
import type { ReactNode } from 'react';
import type { FuturePlan } from '../../types';
import { formatCurrency } from '../../utils/format';
import { getPlanProgress, getPlanRemaining } from '../../utils/finance';
import { getPlanProgressStage } from '../../utils/futurePlans';

function iconForPlanName(name: string): LucideIcon {
  const n = name.toLowerCase();
  if (n.includes('laptop') || n.includes('computer') || n.includes('phone')) return Laptop;
  if (n.includes('emergency') || n.includes('medical')) return Shield;
  if (n.includes('vacation') || n.includes('trip') || n.includes('travel')) return Plane;
  if (n.includes('home') || n.includes('house') || n.includes('rent')) return Home;
  if (n.includes('car') || n.includes('vehicle')) return Car;
  if (n.includes('saving') || n.includes('fund')) return PiggyBank;
  return Target;
}

interface FuturePlanCardProps {
  plan: FuturePlan;
  onOpenDetails: () => void;
  onEdit: () => void;
  onReserve: () => void;
  onRelease: () => void;
  onDelete: () => void;
}

function ActionIcon({
  label,
  onClick,
  danger,
  children,
}: {
  label: string;
  onClick: () => void;
  danger?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className={`savings-goal-card__action${danger ? ' savings-goal-card__action--danger' : ''}`}
      onClick={onClick}
      aria-label={label}
      title={label}
    >
      {children}
    </button>
  );
}

export function FuturePlanCard({
  plan,
  onOpenDetails,
  onEdit,
  onReserve,
  onRelease,
  onDelete,
}: FuturePlanCardProps) {
  const Icon = iconForPlanName(plan.name);
  const saved = plan.savedAmount;
  const remaining = plan.remainingAmount ?? getPlanRemaining(saved, plan.targetAmount);
  const progress = getPlanProgress(saved, plan.targetAmount);
  const stage = getPlanProgressStage(progress);

  return (
    <article className="savings-goal-card">
      <div className="savings-goal-card__content">
        <div className="savings-goal-card__top">
          <div className="savings-goal-card__identity">
            <span className="savings-goal-card__icon" aria-hidden>
              <Icon size={18} />
            </span>
            <span className="savings-goal-card__name">{plan.name}</span>
          </div>
          <span className={`savings-goal-card__badge savings-goal-card__badge--${stage}`}>
            {progress}%
          </span>
        </div>
        <p className="savings-goal-card__target">Target {formatCurrency(plan.targetAmount)}</p>
        <p className="savings-goal-card__amount">
          {formatCurrency(saved)}
          <span className="savings-goal-card__amount-label"> saved</span>
        </p>
        <div className="savings-goal-card__bar" aria-hidden>
          <div
            className={`savings-goal-card__bar-fill savings-goal-card__bar-fill--${stage}`}
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="savings-goal-card__totals">
          <span>Remaining {formatCurrency(remaining)}</span>
        </div>
      </div>
      <div className="savings-goal-card__footer">
        <div className="savings-goal-card__footer-start">
          <button type="button" className="savings-goal-card__text-btn" onClick={onReserve}>
            Reserve
          </button>
          <button type="button" className="savings-goal-card__text-btn" onClick={onRelease}>
            Release
          </button>
        </div>
        <div className="savings-goal-card__footer-end">
          <ActionIcon label="Edit plan" onClick={onEdit}>
            <Pencil size={17} />
          </ActionIcon>
          <ActionIcon label="Delete plan" onClick={onDelete} danger>
            <Trash2 size={17} />
          </ActionIcon>
          <ActionIcon label={`Open ${plan.name} details`} onClick={onOpenDetails}>
            <ChevronRight size={18} strokeWidth={2.25} />
          </ActionIcon>
        </div>
      </div>
    </article>
  );
}