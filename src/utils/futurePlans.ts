import type { FuturePlan } from '../types';
import { getPlanProgress } from './finance';

/** Stable display order: prior ids first (updated data), then newly created plans. */
export function applyStablePlanOrder(
  previousIds: string[],
  plans: FuturePlan[],
): { ordered: FuturePlan[]; ids: string[] } {
  const byId = new Map(plans.map((plan) => [plan.id, plan]));

  if (previousIds.length === 0) {
    const ids = plans.map((plan) => plan.id);
    return { ordered: plans, ids };
  }

  const known = new Set(previousIds);
  const newIds = plans.filter((plan) => !known.has(plan.id)).map((plan) => plan.id);
  const ids = [...previousIds.filter((id) => byId.has(id)), ...newIds];
  const ordered = ids
    .map((id) => byId.get(id))
    .filter((plan): plan is FuturePlan => plan !== undefined);

  return { ordered, ids };
}

export function getActiveFuturePlans(plans: FuturePlan[]): FuturePlan[] {
  return plans.filter((p) => !p.isArchived);
}

export function isPlanCompleted(plan: FuturePlan): boolean {
  return getPlanProgress(plan.savedAmount, plan.targetAmount) >= 100;
}

export interface FuturePlansSummary {
  totalTarget: number;
  totalSaved: number;
  totalRemaining: number;
  activeGoals: number;
  completedCount: number;
}

export function getFuturePlansSummary(plans: FuturePlan[]): FuturePlansSummary {
  const active = getActiveFuturePlans(plans);
  const totalTarget = active.reduce((sum, p) => sum + p.targetAmount, 0);
  const totalSaved = active.reduce((sum, p) => sum + p.savedAmount, 0);

  return {
    totalTarget,
    totalSaved,
    totalRemaining: Math.max(0, totalTarget - totalSaved),
    activeGoals: active.length,
    completedCount: active.filter(isPlanCompleted).length,
  };
}

export type PlanProgressStage = 'starting' | 'in_progress' | 'almost' | 'completed';

export function getPlanProgressStage(progress: number): PlanProgressStage {
  if (progress >= 100) return 'completed';
  if (progress >= 71) return 'almost';
  if (progress >= 31) return 'in_progress';
  return 'starting';
}