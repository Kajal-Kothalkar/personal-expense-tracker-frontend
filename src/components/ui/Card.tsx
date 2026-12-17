import type { ReactNode } from 'react';

interface CardProps {
  title?: string;
  subtitle?: string;
  headerAction?: ReactNode;
  children: ReactNode;
  className?: string;
  glass?: boolean;
  elevated?: boolean;
}

export function Card({
  title,
  subtitle,
  headerAction,
  children,
  className = '',
  glass,
  elevated,
}: CardProps) {
  const classes = [
    'card',
    glass && 'card--glass',
    elevated && 'card--elevated',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes}>
      <div className="card-shine" aria-hidden />
      <div className="card-body">
        {(title || subtitle) && (
          <header className={`card-header ${headerAction ? 'card-header--split' : ''}`}>
            <div>
              {title && <h3 className="card-title">{title}</h3>}
              {subtitle && <p className="card-subtitle">{subtitle}</p>}
            </div>
            {headerAction}
          </header>
        )}
        {children}
      </div>
    </div>
  );
}