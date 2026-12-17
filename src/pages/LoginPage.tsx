import { LogIn, Mail } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthField } from '../components/auth/AuthField';
import { PasswordField } from '../components/auth/PasswordField';
import { WalletLogo } from '../components/auth/WalletLogo';
import { Card } from '../components/ui/Card';
import { useApp } from '../context/AppContext';
import { validateLogin } from '../utils/validation';

export function LoginPage() {
  const { login, showToast } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo =
    (location.state as { from?: { pathname: string } } | null)?.from?.pathname ??
    '/dashboard';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateLogin(email, password);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    setLoading(true);
    const loginErr = await login(email, password);
    setLoading(false);
    if (loginErr) {
      setError(loginErr);
      return;
    }
    showToast('success', 'Welcome back!');
    navigate(redirectTo === '/dashboard' ? '/dashboard' : redirectTo, { replace: true });
  };

  return (
    <Card className="auth-card auth-card--modern" elevated>
      <header className="auth-card-head">
        <WalletLogo size={56} className="auth-card-logo" />
        <p className="auth-card-app-name">
          <span className="auth-card-app-name-personal">Personal </span>
          <span className="auth-card-app-name-product">Expense Tracker</span>
        </p>
        <h1 className="auth-card-title">Welcome Back!</h1>
        <p className="auth-card-subtitle">Sign in to continue to your account</p>
      </header>

      <form className="auth-form" onSubmit={handleSubmit}>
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
          autoComplete="current-password"
        />
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="auth-submit-btn" disabled={loading}>
          {!loading && <LogIn size={18} strokeWidth={2.25} aria-hidden />}
          <span>{loading ? 'Signing in…' : 'Sign In'}</span>
        </button>
      </form>

      <div className="auth-card-divider" role="presentation">
        <span>or</span>
      </div>

      <p className="auth-card-footer">
        Don&apos;t have an account?{' '}
        <Link to="/register" className="auth-link">
          Register <span aria-hidden>&gt;</span>
        </Link>
      </p>
    </Card>
  );
}