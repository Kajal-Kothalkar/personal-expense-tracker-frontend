import { StatCardsSkeleton } from './StatCardsSkeleton';
import { Skeleton } from './Skeleton';
import { TableSkeleton } from './TableSkeleton';

export function AppBootstrapSkeleton() {
  return (
    <div className="app-bootstrap-skeleton" role="status" aria-live="polite">
      <span className="sr-only">Loading your data…</span>
      <Skeleton className="app-bootstrap-skeleton__title" width={200} height={32} rounded="md" />
      <Skeleton width={280} height={16} />
      <div className="grid-stats grid-stats--compact grid-stats--four app-bootstrap-skeleton__stats">
        <StatCardsSkeleton count={4} />
      </div>
      <div className="card card--stacked app-bootstrap-skeleton__table">
        <TableSkeleton
          headers={['Date', 'Details', 'Type', 'Amount']}
          rows={5}
          cellWidths={['35%', '70%', '40%', '45%']}
        />
      </div>
    </div>
  );
}