'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Dumbbell } from 'lucide-react';

export default function LoginPage() {
  const { user, loading, loginWithGoogle, loginWithRedirect } = useAuth();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  useEffect(() => {
    if (!loading && user) router.replace('/');
  }, [user, loading, router]);

  const handlePopup = async () => {
    setIsLoggingIn(true);
    setError(null);
    try {
      await loginWithGoogle();
    } catch (err: unknown) {
      const e = err as { message?: string };
      setError(e.message || 'Sign-in failed');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleRedirect = async () => {
    setIsLoggingIn(true);
    setError(null);
    try {
      await loginWithRedirect();
    } catch (err: unknown) {
      const e = err as { message?: string };
      setError(e.message || 'Sign-in failed');
      setIsLoggingIn(false);
    }
  };

  if (loading) return null;
  if (user) return null;

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ backgroundColor: 'var(--color-bg-primary)' }}>
      <div className="w-full max-w-sm rounded-2xl p-8 card-depth animate-fade-in" style={{ backgroundColor: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)' }}>
        <div className="flex flex-col items-center gap-4 mb-8">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ backgroundColor: 'var(--color-accent)', boxShadow: 'var(--shadow-btn)' }}>
            <Dumbbell size={32} style={{ color: 'var(--color-text-on-accent)' }} />
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-bold" style={{ color: 'var(--color-text-primary)' }}>Gym Logger</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--color-text-tertiary)' }}>Log your lifts, track your gains</p>
          </div>
        </div>

        <button
          onClick={handlePopup}
          disabled={isLoggingIn}
          className="w-full py-3.5 rounded-xl font-semibold flex items-center justify-center gap-3 active:scale-95 disabled:opacity-60 mb-3"
          style={{ backgroundColor: 'var(--color-accent)', color: 'var(--color-text-on-accent)', boxShadow: 'var(--shadow-btn)' }}
        >
          <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
          {isLoggingIn ? 'Signing in...' : 'Sign in with Google'}
        </button>

        <button
          onClick={handleRedirect}
          disabled={isLoggingIn}
          className="w-full py-3 rounded-xl text-sm font-medium active:scale-95 disabled:opacity-60"
          style={{ backgroundColor: 'var(--color-bg-tertiary)', color: 'var(--color-text-secondary)' }}
        >
          Sign in with redirect
        </button>

        {error && (
          <div className="mt-4 p-3 rounded-xl text-sm animate-fade-in flex items-center justify-between" style={{ backgroundColor: 'rgba(239,68,68,0.1)', color: 'var(--color-danger)' }}>
            <span>{error}</span>
            <button onClick={() => setError(null)} className="ml-2 font-bold">×</button>
          </div>
        )}
      </div>
    </div>
  );
}
