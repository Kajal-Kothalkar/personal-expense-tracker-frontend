import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useApp } from '../context/AppContext';

export function OnboardingPage() {
  const { initializeAccounts, showToast } = useApp();
  const navigate = useNavigate();
  const [salary, setSalary] = useState('');
  const [savings, setSavings] = useState('');
  const [cash, setCash] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const s = parseFloat(salary);
    const sv = parseFloat(savings);
    const c = parseFloat(cash);
    if ([s, sv, c].some((n) => Number.isNaN(n) || n < 0)) {
      setError('Enter valid balances (0 or greater) for all accounts');
      return;
    }
    setError(null);
    setLoading(true);
    const err = await initializeAccounts(s, sv, c);
    setLoading(false);
    if (err) {
      setError(err);
      return;
    }
    showToast('success', 'Accounts initialized');
    navigate('/dashboard', { replace: true });
  };

  return (
  <div className="onboarding-wrap">
    <Card className="auth-card" elevated title="Set up your accounts">
      <p style={{ marginTop: 0, color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
        Enter starting balances for your three accounts. You can only do this once.
      </p>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Salary Account balance</label>
          <input
            className="form-input"
            type="number"
            min="0"
            step="0.01"
            value={salary}
            onChange={(e) => setSalary(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Savings Account balance</label>
          <input
            className="form-input"
            type="number"
            min="0"
            step="0.01"
            value={savings}
            onChange={(e) => setSavings(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Cash Wallet balance</label>
          <input
            className="form-input"
            type="number"
            min="0"
            step="0.01"
            value={cash}
            onChange={(e) => setCash(e.target.value)}
          />
        </div>
        {error && <p className="form-error">{error}</p>}
        <Button type="submit" style={{ width: '100%' }} disabled={loading}>
          {loading ? 'Saving…' : 'Continue to dashboard'}
        </Button>
      </form>
    </Card>
  </div>
  );
}