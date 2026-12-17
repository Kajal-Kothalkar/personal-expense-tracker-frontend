import { Check, ChevronDown } from 'lucide-react';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface CustomSelectProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  disabled?: boolean;
  className?: string;
  placeholder?: string;
}

export function CustomSelect({
  id,
  value,
  onChange,
  options,
  disabled,
  className = '',
  placeholder = 'Select…',
}: CustomSelectProps) {
  const [open, setOpen] = useState(false);
  const [menuRect, setMenuRect] = useState({ top: 0, left: 0, width: 0 });
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const selected = options.find((o) => o.value === value);

  const updateMenuPosition = () => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setMenuRect({
      top: rect.bottom + 6,
      left: rect.left,
      width: rect.width,
    });
  };

  useLayoutEffect(() => {
    if (!open) return;
    updateMenuPosition();

    const menuId = `select-menu-${listId}`;

    const onResize = () => updateMenuPosition();

    const onScroll = (e: Event) => {
      const menu = document.getElementById(menuId);
      if (menu && e.target instanceof Node && menu.contains(e.target)) {
        return;
      }
      setOpen(false);
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onScroll, true);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll, true);
    };
  }, [open, listId]);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (rootRef.current?.contains(target)) return;
      const portal = document.getElementById(`select-menu-${listId}`);
      if (portal?.contains(target)) return;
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
  }, [open, listId]);

  const pick = (next: string, isDisabled?: boolean) => {
    if (isDisabled) return;
    onChange(next);
    setOpen(false);
  };

  const menu = open
    ? createPortal(
        <ul
          id={`select-menu-${listId}`}
          className="custom-select__menu custom-select__menu--portal"
          role="listbox"
          aria-labelledby={id}
          style={{
            position: 'fixed',
            top: menuRect.top,
            left: menuRect.left,
            width: menuRect.width,
          }}
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <li key={`${opt.value}-${opt.label}`} role="presentation">
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  disabled={opt.disabled}
                  className={`custom-select__option ${isSelected ? 'custom-select__option--selected' : ''}`}
                  onClick={() => pick(opt.value, opt.disabled)}
                >
                  <span>{opt.label}</span>
                  {isSelected && <Check size={16} className="custom-select__check" aria-hidden />}
                </button>
              </li>
            );
          })}
        </ul>,
        document.body,
      )
    : null;

  return (
    <div
      ref={rootRef}
      className={`custom-select ${open ? 'custom-select--open' : ''} ${disabled ? 'custom-select--disabled' : ''} ${className}`.trim()}
    >
      <button
        ref={triggerRef}
        type="button"
        id={id}
        className="custom-select__trigger"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`select-menu-${listId}`}
        onClick={() => !disabled && setOpen((o) => !o)}
      >
        <span className={`custom-select__value ${!selected ? 'custom-select__value--placeholder' : ''}`}>
          {selected?.label ?? placeholder}
        </span>
        <ChevronDown size={18} className="custom-select__chevron" aria-hidden />
      </button>
      {menu}
    </div>
  );
}