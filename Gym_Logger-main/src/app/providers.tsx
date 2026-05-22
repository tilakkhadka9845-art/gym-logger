'use client';

import { AuthContextProvider } from '@/contexts/AuthContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { SettingsProvider } from '@/contexts/SettingsContext';
import ErrorBoundary from '@/components/ErrorBoundary';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthContextProvider>
      <ThemeProvider>
        <SettingsProvider>
          <ErrorBoundary>
            {children}
          </ErrorBoundary>
        </SettingsProvider>
      </ThemeProvider>
    </AuthContextProvider>
  );
}
