import { useMemo } from 'react';
import { formatMonthLabel } from '../../utils/format';
import { buildRecentMonthOptions } from '../../utils/monthOptions';
import { CustomSelect } from './CustomSelect';

interface ThemedMonthInputProps {
  id?: string;
  value: string;
  onChange: (e: { target: { value: string } }) => void;
  disabled?: boolean;
  className?: string;
  placeholder?: string;
  /** When true, includes an “Any month” option with value ``. */
  allowEmpty?: boolean;
  monthCount?: number;
}

/** Themed month field (`YYYY-MM`) with custom dropdown — not the native month picker. */
export function ThemedMonthInput({
  id,
  value,
  onChange,
  disabled,
  className,
  placeholder = 'Select month…',
  allowEmpty = false,
  monthCount = 36,
}: ThemedMonthInputProps) {
  const options = useMemo(() => {
    const list = buildRecentMonthOptions(monthCount);
    if (value && !list.some((o) => o.value === value)) {
      list.unshift({ value, label: formatMonthLabel(value) });
    }
    if (allowEmpty) {
      return [{ value: '', label: 'Any month' }, ...list];
    }
    return list;
  }, [value, monthCount, allowEmpty]);

  return (
    <CustomSelect
      id={id}
      value={value}
      options={options}
      disabled={disabled}
      className={className}
      placeholder={placeholder}
      onChange={(next) => onChange({ target: { value: next } })}
    />
  );
}