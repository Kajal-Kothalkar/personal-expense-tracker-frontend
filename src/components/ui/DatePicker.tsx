import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { formatDate } from '../../utils/format';
import {
  buildCalendarMonth,
  getWeekdayLabels,
  isAfterIso,
  isBeforeIso,
  monthYearLabel,
  parseIsoDate,
  todayIso,
} from '../../utils/datePicker';

interface DatePickerProps {
  id?: string;
  value: string;
  onChange: (isoDate: string) => void;
  disabled?: boolean;
  className?: string;
  placeholder?: string;
  min?: string;
  max?: string;
}

export function DatePicker({
  id,
  value,
  onChange,
  disabled,
  className = '',
  placeholder = 'Select date',
  min,
  max,
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const [panelRect, setPanelRect] = useState({ top: 0, left: 0, width: 0 });
  const parsed = parseIsoDate(value);
  const today = todayIso();
  const initialView = parsed ?? parseIsoDate(today)!;
  const [viewYear, setViewYear] = useState(initialView.year);
  const [viewMonth, setViewMonth] = useState(initialView.month);

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  const updatePanelPosition = () => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const width = 262;
    let left = rect.left;
    if (left + width > window.innerWidth - 12) {
      left = window.innerWidth - width - 12;
    }
    setPanelRect({
      top: rect.bottom + 6,
      left: Math.max(12, left),
      width,
    });
  };

  useLayoutEffect(() => {
    if (!open) return;
    if (parsed) {
      setViewYear(parsed.year);
      setViewMonth(parsed.month);
    }
    updatePanelPosition();

    const onResize = () => updatePanelPosition();
    const onScroll = (e: Event) => {
      const panel = document.getElementById(`date-picker-${panelId}`);
      if (panel && e.target instanceof Node && panel.contains(e.target)) return;
      setOpen(false);
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onScroll, true);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll, true);
    };
  }, [open, panelId, value]);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (rootRef.current?.contains(target)) return;
      const panel = document.getElementById(`date-picker-${panelId}`);
      if (panel?.contains(target)) return;
      setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, panelId]);

  const shiftMonth = (delta: number) => {
    const d = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  };

  const isDisabledDay = (iso: string) => {
    if (min && isBeforeIso(iso, min)) return true;
    if (max && isAfterIso(iso, max)) return true;
    return false;
  };

  const pickDay = (iso: string) => {
    if (isDisabledDay(iso)) return;
    onChange(iso);
    setOpen(false);
  };

  const days = buildCalendarMonth(viewYear, viewMonth);
  const weekdays = getWeekdayLabels();

  const panel = open
    ? createPortal(
        <div
          id={`date-picker-${panelId}`}
          className="date-picker__panel date-picker__panel--portal"
          role="dialog"
          aria-modal="true"
          aria-label="Choose date"
          style={{
            position: 'fixed',
            top: panelRect.top,
            left: panelRect.left,
            width: panelRect.width,
          }}
        >
          <div className="date-picker__panel-head">
            <button type="button" className="date-picker__nav" onClick={() => shiftMonth(-1)} aria-label="Previous month">
              <ChevronLeft size={16} />
            </button>
            <div className="date-picker__month-label">{monthYearLabel(viewYear, viewMonth)}</div>
            <button type="button" className="date-picker__nav" onClick={() => shiftMonth(1)} aria-label="Next month">
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="date-picker__weekdays">
            {weekdays.map((w) => (
              <span key={w} className="date-picker__weekday">
                {w}
              </span>
            ))}
          </div>

          <div className="date-picker__grid">
            {days.map((cell) => {
              const isSelected = value === cell.iso;
              const isToday = cell.iso === today;
              const muted = !cell.inCurrentMonth;
              const off = isDisabledDay(cell.iso);
              return (
                <button
                  key={cell.iso}
                  type="button"
                  disabled={off}
                  className={[
                    'date-picker__day',
                    muted && 'date-picker__day--muted',
                    isToday && 'date-picker__day--today',
                    isSelected && 'date-picker__day--selected',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => pickDay(cell.iso)}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>

          <div className="date-picker__footer">
            <button
              type="button"
              className="date-picker__footer-btn"
              onClick={() => {
                onChange('');
                setOpen(false);
              }}
            >
              Clear
            </button>
            <button
              type="button"
              className="date-picker__footer-btn date-picker__footer-btn--primary"
              onClick={() => pickDay(today)}
            >
              Today
            </button>
          </div>
        </div>,
        document.body,
      )
    : null;

  const display = value ? formatDate(value) : placeholder;
  const isPlaceholder = !value;

  return (
    <div
      ref={rootRef}
      className={`date-picker ${open ? 'date-picker--open' : ''} ${disabled ? 'date-picker--disabled' : ''} ${className}`.trim()}
    >
      <button
        ref={triggerRef}
        type="button"
        id={id}
        className="date-picker__trigger"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={`date-picker-${panelId}`}
        onClick={() => !disabled && setOpen((o) => !o)}
      >
        <span className={`date-picker__value ${isPlaceholder ? 'date-picker__value--placeholder' : ''}`}>
          {display}
        </span>
        <Calendar size={18} className="date-picker__icon" aria-hidden />
      </button>
      {panel}
    </div>
  );
}