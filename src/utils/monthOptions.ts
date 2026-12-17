import { formatMonthLabel } from './format';

export interface MonthOption {
  value: string;
  label: string;
}

/** Recent months as `YYYY-MM` for selects (custom themed UI, not native month picker). */
export function buildRecentMonthOptions(count = 24): MonthOption[] {
  const options: MonthOption[] = [];
  const now = new Date();
  for (let i = 0; i < count; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const value = `${y}-${m}`;
    options.push({ value, label: formatMonthLabel(value) });
  }
  return options;
}