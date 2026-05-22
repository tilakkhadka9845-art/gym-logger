'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { seedMovements, seedTemplates } from '@/lib/firestore';
import { DEFAULT_MOVEMENTS, DEFAULT_TEMPLATES } from '@/lib/defaultData';
import AuthGuard from '@/components/AuthGuard';
import { Database, CheckCircle } from 'lucide-react';

export default function SeedPage() {
  return <AuthGuard><SeedContent /></AuthGuard>;
}

function SeedContent() {
  const { user } = useAuth();
  const [status, setStatus] = useState<string>('');

  const handleSeedMovements = async () => {
    if (!user) return;
    setStatus('Seeding movements...');
    try {
      await seedMovements(user.uid, DEFAULT_MOVEMENTS);
      setStatus('Movements seeded (or already exist).');
    } catch (err) {
      setStatus('Error seeding movements.');
      console.error(err);
    }
  };

  const handleSeedTemplates = async () => {
    if (!user) return;
    setStatus('Seeding templates...');
    try {
      await seedTemplates(user.uid, DEFAULT_TEMPLATES);
      setStatus('Templates seeded (or already exist).');
    } catch (err) {
      setStatus('Error seeding templates.');
      console.error(err);
    }
  };

  return (
    <main className="mx-auto max-w-lg px-4 py-12">
      <h1 className="text-2xl font-bold mb-6" style={{ color: 'var(--color-text-primary)' }}>
        <Database size={24} className="inline mr-2 -mt-1" style={{ color: 'var(--color-accent)' }} />
        Seed Data (Dev)
      </h1>
      <div className="flex flex-col gap-3">
        <button onClick={handleSeedMovements} className="w-full py-3 rounded-xl font-semibold text-sm active:scale-95" style={{ backgroundColor: 'var(--color-accent)', color: 'var(--color-text-on-accent)' }}>
          Seed Default Movements (~60)
        </button>
        <button onClick={handleSeedTemplates} className="w-full py-3 rounded-xl font-semibold text-sm active:scale-95" style={{ backgroundColor: 'var(--color-accent)', color: 'var(--color-text-on-accent)' }}>
          Seed Default Templates (3)
        </button>
        {status && (
          <div className="flex items-center gap-2 p-3 rounded-xl animate-fade-in" style={{ backgroundColor: 'var(--color-bg-accent)' }}>
            <CheckCircle size={16} style={{ color: 'var(--color-success)' }} />
            <span className="text-sm" style={{ color: 'var(--color-text-primary)' }}>{status}</span>
          </div>
        )}
      </div>
    </main>
  );
}
