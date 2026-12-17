import { formatMonthLabel } from '../../utils/format';
import { buildRecentMonthOptions } from '../../utils/monthOptions';
import { CustomSelect } from './CustomSelect';

const DEFAULT_OPTIONS = buildRecentMonthOptions(36);

interface MonthRecordSelectProps {
  id?: string;
  value: string;
  onChange: (monthKey: string) => void;
}

export function MonthRecordSelect({ id, value, onChange }: MonthRecordSelectProps) {
  const options = [...DEFAULT_OPTIONS];
  if (value && !options.some((o) => o.value === value)) {
    options.unshift({ value, label: formatMonthLabel(value) });
  }

  return <CustomSelect id={id} value={value} options={options} onChange={onChange} />;
}