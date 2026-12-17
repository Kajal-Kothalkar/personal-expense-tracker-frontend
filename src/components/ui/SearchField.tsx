import { Search } from 'lucide-react';

interface SearchFieldProps {
  id?: string;
  label?: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
  hideLabel?: boolean;
}

export function SearchField({
  id = 'search',
  label = 'Search',
  placeholder = 'Search…',
  value,
  onChange,
  className = '',
}: SearchFieldProps) {
  return (
    <div className={`form-group filter-field--wide ${className}`.trim()}>
      <label className="form-label" htmlFor={id}>
        {label}
      </label>
      <div className="input-icon-wrap">
        <Search size={18} className="input-icon" aria-hidden />
        <input
          id={id}
          className="form-input input-with-icon"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
    </div>
  );
}