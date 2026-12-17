import { Filter, RotateCcw } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from './Button';

interface FilterPanelProps {
  title?: string;
  activeFilters?: number;
  onReset?: () => void;
  children: ReactNode;
  footer?: ReactNode;
  compact?: boolean;
}

export function FilterPanel({
  title = 'Filters',
  activeFilters = 0,
  onReset,
  children,
  footer,
  compact = false,
}: FilterPanelProps) {
  return (
    <div className={`filter-panel ${compact ? 'filter-panel--compact' : ''}`}>
      {!compact && (
        <header className="filter-panel__header">
          <div className="filter-panel__title">
            <span className="filter-panel__icon" aria-hidden>
              <Filter size={18} />
            </span>
            <div>
              <h3>{title}</h3>
              {activeFilters > 0 ? (
                <p>
                  {activeFilters} active filter{activeFilters === 1 ? '' : 's'}
                </p>
              ) : (
                <p>Refine your list</p>
              )}
            </div>
          </div>
          {onReset && (
            <Button type="button" variant="secondary" onClick={onReset}>
              <RotateCcw size={16} />
              Reset
            </Button>
          )}
        </header>
      )}
      <div className="filter-panel__grid">
        {children}
        {compact && onReset && activeFilters > 0 && (
          <div className="filter-panel__reset">
            <Button type="button" variant="ghost" onClick={onReset}>
              <RotateCcw size={16} />
              Reset
            </Button>
          </div>
        )}
      </div>
      {footer && <div className="filter-panel__footer">{footer}</div>}
    </div>
  );
}