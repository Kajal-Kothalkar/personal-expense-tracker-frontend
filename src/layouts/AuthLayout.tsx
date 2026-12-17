import {
  BarChart3,
  CalendarCheck,
  FileText,
  PieChart,
  PiggyBank,
  Target,
} from 'lucide-react';
import { Outlet } from 'react-router-dom';
import { WalletLogo } from '../components/auth/WalletLogo';
import { ToastContainer } from '../components/ui/ToastContainer';
import { AUTH_HERO_IMAGE_SRC } from '../constants/auth';

const FEATURES = [
  { label: 'Track Expenses', icon: BarChart3 },
  { label: 'Grow Savings', icon: PiggyBank },
  { label: 'Achieve Goals', icon: Target },
] as const;

export function AuthLayout() {
  return (
    <div className="auth-layout">
      <section className="auth-hero" aria-label="Personal Expense Tracker">
        <div className="auth-hero-glow auth-hero-glow--one" aria-hidden />
        <div className="auth-hero-glow auth-hero-glow--two" aria-hidden />
        <div className="auth-hero-ring auth-hero-ring--lg" aria-hidden />
        <div className="auth-hero-ring auth-hero-ring--md" aria-hidden />

        <div className="auth-hero-inner">
          <div className="auth-hero-top">
            <WalletLogo size={32} className="auth-hero-logo" />
            <span className="auth-hero-brand">
              <span className="auth-hero-brand-personal">Personal</span>{' '}
              <span className="auth-hero-brand-product">Expense Tracker</span>
            </span>
          </div>

          <div className="auth-hero-copy">
            <h1>
              Take control of your <span className="auth-hero-highlight">money</span> with clarity.
            </h1>
            <p>Track your income, expenses, savings, and financial goals in one place.</p>
          </div>

          <div className="auth-hero-visual">
            <div className="auth-hero-float auth-hero-float--target" aria-hidden>
              <Target size={20} strokeWidth={2} />
            </div>
            <div className="auth-hero-float auth-hero-float--calendar" aria-hidden>
              <CalendarCheck size={18} strokeWidth={2} />
            </div>
            <div className="auth-hero-float auth-hero-float--chart" aria-hidden>
              <BarChart3 size={18} strokeWidth={2} />
            </div>
            <div className="auth-hero-float auth-hero-float--pie" aria-hidden>
              <PieChart size={16} strokeWidth={2} />
            </div>
            <div className="auth-hero-float auth-hero-float--doc" aria-hidden>
              <FileText size={16} strokeWidth={2} />
            </div>
            <img
              className="auth-hero-illustration"
              src={AUTH_HERO_IMAGE_SRC}
              alt="Woman placing a rupee coin into a savings jar beside a calendar"
              width={560}
              height={420}
              loading="eager"
              decoding="async"
            />
          </div>

          <ul className="auth-hero-features">
            {FEATURES.map(({ label, icon: Icon }) => (
              <li key={label}>
                <span className="auth-hero-feature-icon" aria-hidden>
                  <Icon size={17} strokeWidth={2} />
                </span>
                <span className="auth-hero-feature-label">{label}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-panel-inner">
          <Outlet />
        </div>
      </section>
      <ToastContainer />
    </div>
  );
}