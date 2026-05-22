'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { getUserSettings, updateUserSettings } from '@/lib/firestore';
import { useTheme } from './ThemeContext';
import type { UserSettings, WeightUnit, ThemeMode } from '@/types';

interface SettingsContextType {
  settings: UserSettings;
  setUnit: (unit: WeightUnit) => void;
  setThemeMode: (theme: ThemeMode) => void;
  loading: boolean;
}

const defaultSettings: UserSettings = { unit: 'kg', theme: 'system' };

const SettingsContext = createContext<SettingsContextType>({
  settings: defaultSettings,
  setUnit: () => {},
  setThemeMode: () => {},
  loading: true,
});

export function useSettings() {
  return useContext(SettingsContext);
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { setTheme } = useTheme();
  const [settings, setSettings] = useState<UserSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setSettings(defaultSettings);
      setLoading(false);
      return;
    }
    getUserSettings(user.uid)
      .then((s) => {
        setSettings(s);
        setTheme(s.theme);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user, setTheme]);

  const setUnit = (unit: WeightUnit) => {
    setSettings((prev) => ({ ...prev, unit }));
    if (user) updateUserSettings(user.uid, { unit }).catch(console.error);
  };

  const setThemeMode = (theme: ThemeMode) => {
    setSettings((prev) => ({ ...prev, theme }));
    setTheme(theme);
    if (user) updateUserSettings(user.uid, { theme }).catch(console.error);
  };

  return (
    <SettingsContext.Provider value={{ settings, setUnit, setThemeMode, loading }}>
      {children}
    </SettingsContext.Provider>
  );
}
