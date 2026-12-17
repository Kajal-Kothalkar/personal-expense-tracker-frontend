import { Skeleton } from './Skeleton';

interface PlanCardsSkeletonProps {
  count?: number;
}

export function PlanCardsSkeleton({ count = 3 }: PlanCardsSkeletonProps) {
  return (
    <div className="savings-goals-grid" aria-hidden>
      {Array.from({ length: count }).map((_, i) => (
        <PlanCardSkeletonItem key={i} />
      ))}
    </div>
  );
}

function PlanCardSkeletonItem() {
  return (
    <div className="savings-goal-card savings-goal-card--skeleton">
      <div className="savings-goal-card__head">
        <Skeleton width={40} height={40} rounded="lg" />
        <Skeleton width="65%" height={18} />
      </div>
      <Skeleton width="45%" height={12} />
      <Skeleton className="savings-goal-card__skeleton-bar" width="100%" height={8} rounded="full" />
      <div className="savings-goal-card__totals">
        <Skeleton width={88} height={12} />
        <Skeleton width={96} height={12} />
      </div>
    </div>
  );
}