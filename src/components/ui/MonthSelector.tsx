import { buildRecentMonthOptions } from '../../utils/monthOptions';
import { CustomSelect } from './CustomSelect';

interface MonthSelectorProps {
  value: string;
  onChange: (monthKey: string) => void;
  label?: string;
}

const MONTH_OPTIONS = buildRecentMonthOptions(12);

export function MonthSelector({ value, onChange, label = 'Month' }: MonthSelectorProps) {
  return (
    <div className="form-group month-selector-wrap">
      <label className="form-label" htmlFor="month-select">
        {label}
      </label>
      <CustomSelect
        id="month-select"
        value={value}
        options={MONTH_OPTIONS}
        onChange={onChange}
      />
    </div>
  );
}