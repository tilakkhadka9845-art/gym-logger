'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useSettings } from '@/contexts/SettingsContext';
import { getWorkouts } from '@/lib/firestore';
import BottomNav from '@/components/BottomNav';
import AuthGuard from '@/components/AuthGuard';
import { LogOut, Download, Sun, Moon, Monitor } from 'lucide-react';
import type { ThemeMode, WeightUnit } from '@/types';

export default function SettingsPage() {
  return <AuthGuard><SettingsContent /></AuthGuard>;
}

function SettingsContent() {
  const { user, logout } = useAuth();
  const { settings, setUnit, setThemeMode } = useSettings();

  const themes: { value: ThemeMode; label: string; icon: React.ReactNode }[] = [
    { value: 'system', label: 'System', icon: <Monitor size={16} /> },
    { value: 'light', label: 'Light', icon: <Sun size={16} /> },
    { value: 'dark', label: 'Dark', icon: <Moon size={16} /> },
  ];

  const units: WeightUnit[] = ['kg', 'lbs'];

  const handleExport = async () => {
    if (!user) return;
    const workouts = await getWorkouts(user.uid);
    const rows = [['Date', 'Movement', 'Weight', 'Unit', 'Reps', 'Notes']];
    for (const w of workouts) {
      for (const e of w.entries) {
        rows.push([w.date, `"${e.movementName}"`, String(e.weight), e.unit, String(e.reps), `"${e.notes || ''}"`]);
      }
    }
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gym-log-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const cs = { backgroundColor: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)' };

  return (
    <main className="mx-auto max-w-lg px-4 pb-24" style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}>
      <h1 className="text-2xl font-bold pt-2 mb-4" style={{ color: 'var(--color-text-primary)' }}>Settings</h1>
      <div className="flex flex-col gap-4">
        <div className="rounded-2xl p-4 card-depth" style={cs}>
          <h2 className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: 'var(--color-text-tertiary)' }}>Profile</h2>
          <p className="text-sm mb-3" style={{ color: 'var(--color-text-secondary)' }}>{user?.email}</p>
          <button onClick={logout} className="w-full py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 active:scale-95" style={{ backgroundColor: 'var(--color-danger)', color: '#fff' }}>
            <LogOut size={16} /> Log Out
          </button>
        </div>
        <div className="rounded-2xl p-4 card-depth" style={cs}>
          <h2 className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: 'var(--color-text-tertiary)' }}>Appearance</h2>
          <div className="grid grid-cols-3 gap-2">
            {themes.map((t) => (
              <button key={t.value} onClick={() => setThemeMode(t.value)} className="py-3 rounded-xl text-sm font-semibold flex flex-col items-center gap-1.5 active:scale-95" style={{ backgroundColor: settings.theme === t.value ? 'var(--color-accent)' : 'var(--color-bg-tertiary)', color: settings.theme === t.value ? 'var(--color-text-on-accent)' : 'var(--color-text-secondary)', boxShadow: settings.theme === t.value ? 'var(--shadow-btn)' : 'none' }}>
                {t.icon}{t.label}
              </button>
            ))}
          </div>
        </div>
        <div className="rounded-2xl p-4 card-depth" style={cs}>
          <h2 className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: 'var(--color-text-tertiary)' }}>Weight Unit</h2>
          <div className="grid grid-cols-2 gap-2">
            {units.map((u) => (
              <button key={u} onClick={() => setUnit(u)} className="py-3 rounded-xl text-sm font-bold active:scale-95" style={{ backgroundColor: settings.unit === u ? 'var(--color-accent)' : 'var(--color-bg-tertiary)', color: settings.unit === u ? 'var(--color-text-on-accent)' : 'var(--color-text-secondary)', boxShadow: settings.unit === u ? 'var(--shadow-btn)' : 'none' }}>
                {u.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
        <div className="rounded-2xl p-4 card-depth" style={cs}>
          <h2 className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: 'var(--color-text-tertiary)' }}>Data</h2>
          <button onClick={handleExport} className="w-full py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 active:scale-95" style={{ backgroundColor: 'var(--color-bg-tertiary)', color: 'var(--color-text-primary)' }}>
            <Download size={16} /> Export All Data as CSV
          </button>
        </div>
        <p className="text-center text-xs py-4" style={{ color: 'var(--color-text-tertiary)' }}>Gym Logger • Built with Next.js & Firebase</p>
      </div>
      <BottomNav />
    </main>
  );
}
