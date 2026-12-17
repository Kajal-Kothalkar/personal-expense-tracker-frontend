import type { InputHTMLAttributes, ReactNode } from 'react';

interface AuthFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  icon: ReactNode;
  trailing?: ReactNode;
  hideLabel?: boolean;
}

export function AuthField({
  id,
  label,
  icon,
  trailing,
  hideLabel,
  className = '',
  ...inputProps
}: AuthFieldProps) {
  return (
    <div className="form-group auth-field">
      <label className={`form-label ${hideLabel ? 'sr-only' : ''}`} htmlFor={id}>
        {label}
      </label>
      <div className="auth-field-control">
        <span className="auth-field-icon" aria-hidden>
          {icon}
        </span>
        <input
          id={id}
          className={`form-input auth-field-input ${className}`.trim()}
          {...inputProps}
        />
        {trailing}
      </div>
    </div>
  );
}