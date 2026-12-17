import { Skeleton } from './Skeleton';

interface StatCardsSkeletonProps {
  count?: number;
  compact?: boolean;
  comfortable?: boolean;
}

export function StatCardsSkeleton({
  count = 3,
  compact = true,
  comfortable = false,
}: StatCardsSkeletonProps) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={`card stat-card stat-card--skeleton ${
            compact ? 'stat-card--compact' : ''
          } ${compact && comfortable ? 'stat-card--comfortable' : ''}`}
          aria-hidden
        >
          <div className="stat-card__inner">
            <div className="stat-card__top">
              <Skeleton width={72} height={12} />
              <Skeleton width={36} height={36} rounded="lg" />
            </div>
            <Skeleton className="stat-card__skeleton-value" width="55%" height={28} />
            <Skeleton width="40%" height={10} />
          </div>
        </div>
      ))}
    </>
  );
}