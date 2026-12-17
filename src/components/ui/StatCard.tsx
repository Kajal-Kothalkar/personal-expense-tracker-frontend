import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { formatCurrency } from '../../utils/format';

const ACCENTS = ['stat-card--steel', 'stat-card--mauve', 'stat-card--navy', 'stat-card--slate'] as const;

function accentFromLabel(label: string): (typeof ACCENTS)[number] {
  let hash = 0;
  for (let i = 0; i < label.length; i++) hash += label.charCodeAt(i);
  return ACCENTS[hash % ACCENTS.length];
}

interface StatCardProps {
  label: string;
  value: number;
  variant?: 'default' | 'positive' | 'negative';
  formatAsCurrency?: boolean;
  accent?: (typeof ACCENTS)[number];
  icon?: LucideIcon;
  hint?: string;
  displayValue?: ReactNode;
  compact?: boolean;
  /** Slightly larger than default compact (e.g. dashboard). */
  comfortable?: boolean;
}

export function StatCard({
  label,
  value,
  variant = 'default',
  formatAsCurrency = true,
  accent,
  icon: Icon,
  hint,
  displayValue,
  compact = false,
  comfortable = false,
}: StatCardProps) {
  const display =
    displayValue ?? (formatAsCurrency ? formatCurrency(value) : String(value));
  const accentClass = accent ?? accentFromLabel(label);

  return (
    <div
      className={`card stat-card ${accentClass} ${compact ? 'stat-card--compact' : ''} ${
        compact && comfortable ? 'stat-card--comfortable' : ''
      }`}
    >
      {!compact && <span className="stat-card__blob" aria-hidden />}
      <div className="stat-card__inner">
        <div className="stat-card__top">
          {Icon && (
            <span className="stat-card__icon" aria-hidden>
              <Icon
                size={compact ? (comfortable ? 18 : 16) : 20}
                strokeWidth={2}
              />
            </span>
          )}
          <span className="stat-label">{label}</span>
        </div>
        <div className={`stat-value ${variant !== 'default' ? variant : ''}`}>{display}</div>
        {hint && !compact && <p className="stat-hint">{hint}</p>}
      </div>
    </div>
  );
}