import { Download, IndianRupee, LogOut, Mail, Upload, User } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../utils/format';
import { getTotalAccountBalance } from '../utils/finance';

function userInitials(name: string): string {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function SettingsPage() {
  const {
    user,
    accounts,
    monthlyBudget,
    updateUser,
    setMonthlyBudget,
    showToast,
    exportBackup,
    restoreBackup,
    logout,
  } = useApp();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [restoreOpen, setRestoreOpen] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [signOutOpen, setSignOutOpen] = useState(false);

  const [name, setName] = useState(user.name);
  const email = user.email;
  const [budget, setBudget] = useState(String(monthlyBudget));

  useEffect(() => {
    setName(user.name);
  }, [user.name]);

  useEffect(() => {
    setBudget(String(monthlyBudget));
  }, [monthlyBudget]);

  const totalBalance = getTotalAccountBalance(accounts);
  const profileDirty = name.trim() !== user.name;
  const budgetNum = parseFloat(budget);
  const budgetDirty =
    !Number.isNaN(budgetNum) && budgetNum > 0 && budgetNum !== monthlyBudget;

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('error', 'Name is required');
      return;
    }
    const err = await updateUser({ name: name.trim() });
    if (err) {
      showToast('error', err);
      return;
    }
    showToast('success', 'Profile saved');
  };

  const saveBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(budget);
    if (Number.isNaN(num) || num <= 0) {
      showToast('error', 'Enter a valid monthly budget');
      return;
    }
    const err = await setMonthlyBudget(num);
    if (err) {
      showToast('error', err);
      return;
    }
    showToast('success', 'Monthly budget saved');
  };

  return (
    <div className="settings-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">Profile, budget, and data</p>
        </div>
      </div>

      <Card className="settings-profile-card" glass elevated>
        <div className="settings-profile-card__inner">
          <div className="settings-profile-card__avatar" aria-hidden>
            {userInitials(user.name || '?')}
          </div>
          <div className="settings-profile-card__copy">
            <p className="settings-profile-card__name">{user.name || 'Your profile'}</p>
            <p className="settings-profile-card__email">
              <Mail size={14} strokeWidth={2} aria-hidden />
              {user.email}
            </p>
          </div>
          <h2 className="settings-profile-card__stat">
            <span className="settings-profile-card__stat-label">Total balance</span>
            <span className="settings-profile-card__stat-value">{formatCurrency(totalBalance)}</span>
          </h2>
        </div>
      </Card>

      <div className="settings-section settings-section--grid">
        <div className="settings-section__column">
          <h2 className="settings-section__heading">
            <span className="settings-section__icon" aria-hidden>
              <User size={18} strokeWidth={2} />
            </span>
            Profile
          </h2>
          <Card subtitle="How your name appears in the app">
            <form onSubmit={saveProfile} className="settings-form">
              <div className="form-group">
                <label className="form-label" htmlFor="settings-name">
                  Display name
                </label>
                <input
                  id="settings-name"
                  className="form-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="settings-email">
                  Email
                </label>
                <input
                  id="settings-email"
                  className="form-input"
                  type="email"
                  value={email}
                  disabled
                />
                <p className="settings-field-note">Email is managed by your login and cannot be changed here.</p>
              </div>
              <div className="settings-form__actions">
                <Button type="submit" disabled={!profileDirty}>
                  Save profile
                </Button>
              </div>
            </form>
          </Card>
        </div>

        <div className="settings-section__column">
          <h2 className="settings-section__heading">
            <span className="settings-section__icon" aria-hidden>
              <IndianRupee size={18} strokeWidth={2} />
            </span>
            Monthly budget
          </h2>
          <Card subtitle="Used on the Expenses page each calendar month">
            <form onSubmit={saveBudget} className="settings-form">
              <div className="form-group">
                <label className="form-label" htmlFor="settings-budget">
                  Budget amount
                </label>
                <input
                  id="settings-budget"
                  className="form-input"
                  type="number"
                  min="0"
                  step="0.01"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                />
              </div>
              <p className="settings-hint settings-hint--tight">
                Resets every month. Unused budget does not carry forward.
              </p>
              <div className="settings-form__actions">
                <Button type="submit" disabled={!budgetDirty}>
                  Save budget
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </div>

      <div className="settings-section settings-section--grid">
        <div className="settings-section__column">
          <h2 className="settings-section__heading">
            <span className="settings-section__icon" aria-hidden>
              <Download size={18} strokeWidth={2} />
            </span>
            Backup &amp; restore
          </h2>
          <Card subtitle="Export or replace all financial data from a JSON file">
            <p className="settings-lead">
              Download a full backup from the server, or restore from a previous export. Restore
              replaces accounts, transactions, budgets, plans, and PF/ESI records.
            </p>
            <div className="settings-action-row">
              <Button
                type="button"
                variant="secondary"
                onClick={async () => {
                  const err = await exportBackup();
                  if (err) showToast('error', err);
                  else showToast('success', 'Backup downloaded');
                }}
              >
                <Download size={18} />
                Export backup
              </Button>
              <Button type="button" variant="secondary" onClick={() => fileInputRef.current?.click()}>
                <Upload size={18} />
                Restore from file
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                className="settings-file-input"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (file) {
                    setPendingFile(file);
                    setRestoreOpen(true);
                  }
                }}
              />
            </div>
          </Card>
        </div>

        <div className="settings-section__column">
          <h2 className="settings-section__heading">
            <span className="settings-section__icon" aria-hidden>
              <LogOut size={18} strokeWidth={2} />
            </span>
            Session
          </h2>
          <Card className="settings-session-card" subtitle="Sign out on this device">
            <p className="settings-lead">
              You will return to the login screen. Your data stays saved on the server.
            </p>
            <div className="settings-form__actions">
              <Button type="button" variant="danger" onClick={() => setSignOutOpen(true)}>
                <LogOut size={18} />
                Sign out
              </Button>
            </div>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={restoreOpen}
        title="Restore backup?"
        message="This will replace all accounts, transactions, budgets, plans, and statutory records with the file contents. This cannot be undone."
        confirmLabel="Restore"
        danger
        onCancel={() => {
          setRestoreOpen(false);
          setPendingFile(null);
        }}
        onConfirm={async () => {
          if (!pendingFile) return;
          const err = await restoreBackup(pendingFile);
          setRestoreOpen(false);
          setPendingFile(null);
          if (err) showToast('error', err);
          else showToast('success', 'Backup restored');
        }}
      />

      <ConfirmDialog
        open={signOutOpen}
        title="Sign out?"
        message="You can sign back in anytime with your email and password."
        confirmLabel="Sign out"
        onCancel={() => setSignOutOpen(false)}
        onConfirm={async () => {
          setSignOutOpen(false);
          await logout();
          navigate('/login');
        }}
      />
    </div>
  );
}