import type { ReactNode } from 'react';

interface DataPanelProps {
  title: string;
  description?: string;
  count?: number;
  countLabel?: string;
  toolbar?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  compact?: boolean;
}

export function DataPanel({
  title,
  description,
  count,
  countLabel = 'records',
  toolbar,
  children,
  footer,
  compact = false,
}: DataPanelProps) {
  return (
    <section className={`data-panel${compact ? ' data-panel--compact' : ''}`}>
      <header className="data-panel__header">
        <div className="data-panel__heading">
          <h3>{title}</h3>
          {description && <p>{description}</p>}
        </div>
        <div className="data-panel__meta">
          {count !== undefined && (
            <span className="count-badge">
              {count} {countLabel}
            </span>
          )}
          {toolbar}
        </div>
      </header>
      <div className="data-panel__body">{children}</div>
      {footer && <footer className="data-panel__footer">{footer}</footer>}
    </section>
  );
}