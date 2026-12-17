export function toIsoDate(year: number, month: number, day: number): string {
  const m = String(month + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

export function parseIsoDate(iso: string): { year: number; month: number; day: number } | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) return null;
  return { year: y, month: m - 1, day: d };
}

export function todayIso(): string {
  const now = new Date();
  return toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
}

export interface CalendarDay {
  year: number;
  month: number;
  day: number;
  iso: string;
  inCurrentMonth: boolean;
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as const;

export function getWeekdayLabels(): readonly string[] {
  return WEEKDAYS;
}

export function buildCalendarMonth(viewYear: number, viewMonth: number): CalendarDay[] {
  const first = new Date(viewYear, viewMonth, 1);
  const startOffset = first.getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const cells: CalendarDay[] = [];

  for (let i = 0; i < startOffset; i++) {
    const date = new Date(viewYear, viewMonth, -startOffset + i + 1);
    cells.push({
      year: date.getFullYear(),
      month: date.getMonth(),
      day: date.getDate(),
      iso: toIsoDate(date.getFullYear(), date.getMonth(), date.getDate()),
      inCurrentMonth: false,
    });
  }

  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({
      year: viewYear,
      month: viewMonth,
      day: d,
      iso: toIsoDate(viewYear, viewMonth, d),
      inCurrentMonth: true,
    });
  }

  while (cells.length < 42) {
    const last = cells[cells.length - 1];
    const next = new Date(last.year, last.month, last.day + 1);
    cells.push({
      year: next.getFullYear(),
      month: next.getMonth(),
      day: next.getDate(),
      iso: toIsoDate(next.getFullYear(), next.getMonth(), next.getDate()),
      inCurrentMonth: next.getMonth() === viewMonth,
    });
  }

  return cells;
}

export function monthYearLabel(year: number, month: number): string {
  return new Date(year, month, 1).toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });
}

export function isBeforeIso(a: string, b: string): boolean {
  return a < b;
}

export function isAfterIso(a: string, b: string): boolean {
  return a > b;
}