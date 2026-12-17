import type { TransactionType } from '../../types';
import { TRANSACTION_TYPE_LABELS } from '../../utils/finance';

export function TransactionBadge({ type }: { type: TransactionType }) {
  let cls = 'badge';
  if (type === 'salary' || type === 'other_income') cls += ' badge-income';
  else if (type === 'expense') cls += ' badge-expense';
  else cls += ' badge-transfer';

  return <span className={cls}>{TRANSACTION_TYPE_LABELS[type] ?? type}</span>;
}