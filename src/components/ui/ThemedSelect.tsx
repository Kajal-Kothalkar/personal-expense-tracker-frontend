import { type ReactNode, useMemo } from 'react';
import { CustomSelect } from './CustomSelect';
import { parseSelectOptions } from './parseSelectOptions';

interface ThemedSelectProps {
  id?: string;
  value: string;
  onChange: (e: { target: { value: string } }) => void;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}

/** Custom dropdown list — not the native OS select menu. */
export function ThemedSelect({
  id,
  value,
  onChange,
  disabled,
  className,
  children,
}: ThemedSelectProps) {
  const options = useMemo(() => parseSelectOptions(children), [children]);

  return (
    <CustomSelect
      id={id}
      value={value}
      options={options}
      disabled={disabled}
      className={className}
      onChange={(next) => onChange({ target: { value: next } })}
    />
  );
}