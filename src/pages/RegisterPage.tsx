import { LogIn, Mail, User } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthField } from '../components/auth/AuthField';
import { PasswordField } from '../components/auth/PasswordField';
import { WalletLogo } from '../components/auth/WalletLogo';
import { Card } from '../components/ui/Card';
import { useApp } from '../context/AppContext';
import { validateRegistration } from '../utils/validation';

export function RegisterPage() {
  const { register, showToast } = useApp();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateRegistration(name, email, password, confirmPassword);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    setLoading(true);
    const regErr = await register(name, email, password);
    setLoading(false);
    if (regErr) {
      setError(regErr);
      return;
    }
    showToast('success', 'Account created successfully');
    navigate('/onboarding', { replace: true });
  };

  return (
    <Card className="auth-card auth-card--modern auth-card--register" elevated>
      <header className="auth-card-head">
        <WalletLogo size={56} className="auth-card-logo" />
        <p className="auth-card-app-name">
          <span className="auth-card-app-name-personal">Personal </span>
          <span className="auth-card-app-name-product">Expense Tracker</span>
        </p>
        <h1 className="auth-card-title">Create your account</h1>
        <p className="auth-card-subtitle">Start tracking your income, expenses, and goals</p>
      </header>

      <form className="auth-form auth-form--register" onSubmit={handleSubmit}>
        <AuthField
          id="name"
          label="Name"
          type="text"
          hideLabel
          icon={<User size={18} strokeWidth={2} />}
          autoComplete="name"
          placeholder="Enter your full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <AuthField
          id="email"
          label="Email"
          type="email"
          hideLabel
          icon={<Mail size={18} strokeWidth={2} />}
          autoComplete="email"
          placeholder="Enter your email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <PasswordField
          id="password"
          label="Password"
          hideLabel
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          placeholder="Create a password"
        />
        <PasswordField
          id="confirm"
          label="Confirm password"
          hideLabel
          value={confirmPassword}
          onChange={setConfirmPassword}
          autoComplete="new-password"
          placeholder="Confirm your password"
        />
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="auth-submit-btn" disabled={loading}>
          {!loading && <LogIn size={18} strokeWidth={2.25} aria-hidden />}
          <span>{loading ? 'Creating account…' : 'Register'}</span>
        </button>
      </form>

      <div className="auth-card-divider" role="presentation">
        <span>or</span>
      </div>

      <p className="auth-card-footer">
        Already have an account?{' '}
        <Link to="/login" className="auth-link">
          Sign in <span aria-hidden>&gt;</span>
        </Link>
      </p>
    </Card>
  );
}