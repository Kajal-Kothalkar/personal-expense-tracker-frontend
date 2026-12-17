import { DatePicker } from './DatePicker';

interface ThemedDateInputProps {
  id?: string;
  value: string;
  onChange: (e: { target: { value: string } }) => void;
  disabled?: boolean;
  className?: string;
  min?: string;
  max?: string;
}

/** Themed date field with custom calendar (not native browser picker). */
export function ThemedDateInput({
  id,
  value,
  onChange,
  disabled,
  className,
  min,
  max,
}: ThemedDateInputProps) {
  return (
    <DatePicker
      id={id}
      value={value}
      disabled={disabled}
      className={className}
      min={min}
      max={max}
      onChange={(iso) => onChange({ target: { value: iso } })}
    />
  );
}