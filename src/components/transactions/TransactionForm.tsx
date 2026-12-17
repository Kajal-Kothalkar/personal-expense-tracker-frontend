import { useEffect, useState } from 'react';
import { useApp, isTransferAllowed } from '../../context/AppContext';
import type { AccountId, Transaction, TransactionType } from '../../types';
import {
  ACCOUNT_LABELS,
  EXPENSE_PAYMENT_ACCOUNTS,
  TRANSACTION_TYPE_LABELS,
  TRANSFER_PAIRS,
} from '../../utils/finance';
import { Button } from '../ui/Button';
import { ThemedDateInput } from '../ui/ThemedDateInput';
import { ThemedSelect } from '../ui/ThemedSelect';

const TRANSACTION_TYPES: TransactionType[] = [
  'salary',
  'other_income',
  'expense',
  'account_transfer',
];

interface TransactionFormProps {
  initial?: Transaction | null;
  onSubmit: (data: Omit<Transaction, 'id'> | Transaction) => void;
  onCancel: () => void;
}

export function TransactionForm({ initial, onSubmit, onCancel }: TransactionFormProps) {
  const { futurePlans } = useApp();
  const isEdit = Boolean(initial && initial.id !== 'draft');
  const [type, setType] = useState<TransactionType>(initial?.type ?? 'expense');
  const [name, setName] = useState(initial?.name ?? '');
  const [amount, setAmount] = useState(initial ? String(initial.amount) : '');
  const [date, setDate] = useState(
    initial?.date ?? new Date().toISOString().slice(0, 10),
  );
  const [description, setDescription] = useState(initial?.description ?? '');
  const [accountId, setAccountId] = useState<AccountId>(
    initial?.accountId ?? 'savings',
  );
  const [fromAccountId, setFromAccountId] = useState<AccountId>(
    initial?.fromAccountId ?? 'salary',
  );
  const [toAccountId, setToAccountId] = useState<AccountId>(
    initial?.toAccountId ?? 'savings',
  );
  const [futurePlanId, setFuturePlanId] = useState(
    initial?.futurePlanId ?? futurePlans[0]?.id ?? '',
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (type === 'account_transfer') {
      const pair = TRANSFER_PAIRS.find(
        (p) => p.from === fromAccountId && p.to === toAccountId,
      );
      if (!pair && TRANSFER_PAIRS[0]) {
        setFromAccountId(TRANSFER_PAIRS[0].from);
        setToAccountId(TRANSFER_PAIRS[0].to);
      }
    }
  }, [type, fromAccountId, toAccountId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(amount);
    if (!name.trim() && type !== 'account_transfer' && !type.includes('future_plan')) {
      setError('Name is required');
      return;
    }
    if (Number.isNaN(num) || num <= 0) {
      setError('Enter a valid amount greater than 0');
      return;
    }
    if (!date) {
      setError('Date is required');
      return;
    }

    if (type === 'expense' && !EXPENSE_PAYMENT_ACCOUNTS.includes(accountId)) {
      setError('Expenses can only be paid from Savings or Cash Wallet');
      return;
    }

    if (type === 'account_transfer' && !isTransferAllowed(fromAccountId, toAccountId)) {
      setError('This transfer is not allowed');
      return;
    }

    if (
      (type === 'future_plan_reserve' || type === 'future_plan_release') &&
      !futurePlanId
    ) {
      setError('Select a future plan');
      return;
    }

    setError(null);

    const base: Omit<Transaction, 'id'> = {
      type,
      name:
        name.trim() ||
        (type === 'account_transfer'
          ? `${ACCOUNT_LABELS[fromAccountId]} → ${ACCOUNT_LABELS[toAccountId]}`
          : TRANSACTION_TYPE_LABELS[type]),
      amount: num,
      date,
      description: description.trim() || undefined,
    };

    if (type === 'other_income' || type === 'expense') {
      base.accountId = accountId;
    }
    if (type === 'account_transfer') {
      base.fromAccountId = fromAccountId;
      base.toAccountId = toAccountId;
    }
    if (type === 'future_plan_reserve' || type === 'future_plan_release') {
      base.futurePlanId = futurePlanId;
      const plan = futurePlans.find((p) => p.id === futurePlanId);
      base.name = plan ? `${plan.name} (${TRANSACTION_TYPE_LABELS[type]})` : base.name;
    }

    if (isEdit && initial) {
      onSubmit({ ...base, id: initial.id });
    } else {
      onSubmit(base);
    }
  };

  const depositAccounts: AccountId[] = ['salary', 'savings', 'cash'];

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label className="form-label">Transaction type</label>
        <ThemedSelect
          value={type}
          onChange={(e) => setType(e.target.value as TransactionType)}
          disabled={isEdit}
        >
          {TRANSACTION_TYPES.map((t) => (
            <option key={t} value={t}>
              {TRANSACTION_TYPE_LABELS[t]}
            </option>
          ))}
        </ThemedSelect>
      </div>

      {type !== 'future_plan_reserve' && type !== 'future_plan_release' && (
        <div className="form-group">
          <label className="form-label">Name</label>
          <input
            className="form-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Transaction name"
          />
        </div>
      )}

      {(type === 'future_plan_reserve' || type === 'future_plan_release') && (
        <div className="form-group">
          <label className="form-label">Future plan</label>
          <ThemedSelect
            value={futurePlanId}
            onChange={(e) => setFuturePlanId(e.target.value)}
          >
            {futurePlans.length === 0 ? (
              <option value="">No plans available</option>
            ) : (
              futurePlans
                .filter((p) => !p.isArchived)
                .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))
            )}
          </ThemedSelect>
        </div>
      )}

      <div className="form-group">
        <label className="form-label">Amount</label>
        <input
          className="form-input"
          type="number"
          min="0"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
      </div>

      {type === 'other_income' && (
        <div className="form-group">
          <label className="form-label">Deposit account</label>
          <ThemedSelect
            value={accountId}
            onChange={(e) => setAccountId(e.target.value as AccountId)}
          >
            {depositAccounts.map((id) => (
              <option key={id} value={id}>
                {ACCOUNT_LABELS[id]}
              </option>
            ))}
          </ThemedSelect>
        </div>
      )}

      {type === 'expense' && (
        <div className="form-group">
          <label className="form-label">Payment account</label>
          <ThemedSelect
            value={accountId}
            onChange={(e) => setAccountId(e.target.value as AccountId)}
          >
            {EXPENSE_PAYMENT_ACCOUNTS.map((id) => (
              <option key={id} value={id}>
                {ACCOUNT_LABELS[id]}
              </option>
            ))}
          </ThemedSelect>
        </div>
      )}

      {type === 'account_transfer' && (
        <>
          <div className="form-group">
            <label className="form-label">From account</label>
            <ThemedSelect
              value={fromAccountId}
              onChange={(e) => {
                const from = e.target.value as AccountId;
                setFromAccountId(from);
                const validTo = TRANSFER_PAIRS.find((p) => p.from === from)?.to;
                if (validTo) setToAccountId(validTo);
              }}
            >
              {TRANSFER_PAIRS.map((p) => p.from)
                .filter((v, i, a) => a.indexOf(v) === i)
                .map((id) => (
                  <option key={id} value={id}>
                    {ACCOUNT_LABELS[id]}
                  </option>
                ))}
            </ThemedSelect>
          </div>
          <div className="form-group">
            <label className="form-label">To account</label>
            <ThemedSelect
              value={toAccountId}
              onChange={(e) => setToAccountId(e.target.value as AccountId)}
            >
              {TRANSFER_PAIRS.filter((p) => p.from === fromAccountId).map((p) => (
                <option key={p.to} value={p.to}>
                  {ACCOUNT_LABELS[p.to]}
                </option>
              ))}
            </ThemedSelect>
          </div>
        </>
      )}

      <div className="form-group">
        <label className="form-label">Transaction date</label>
        <ThemedDateInput value={date} onChange={(e) => setDate(e.target.value)} />
      </div>

      {type !== 'future_plan_reserve' && type !== 'future_plan_release' && (
        <div className="form-group">
          <label className="form-label">Description (optional)</label>
          <textarea
            className="form-textarea"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
      )}

      {error && <p className="form-error">{error}</p>}

      <div className="drawer-form-actions">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">{isEdit ? 'Save changes' : 'Add transaction'}</Button>
      </div>
    </form>
  );
}