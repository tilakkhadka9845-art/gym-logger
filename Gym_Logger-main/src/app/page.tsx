'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useSettings } from '@/contexts/SettingsContext';
import {
  getTodayWorkout,
  createWorkout,
  addEntryToWorkout,
  updateWorkoutEntries,
  completeWorkout,
  getMovements,
} from '@/lib/firestore';
import WorkoutForm from '@/components/WorkoutForm';
import WorkoutList from '@/components/WorkoutList';
import BottomNav from '@/components/BottomNav';
import AuthGuard from '@/components/AuthGuard';
import { SkeletonList } from '@/components/Skeleton';
import type { Workout, WorkoutEntry, Movement } from '@/types';
import { Trophy, CheckCircle } from 'lucide-react';

export default function HomePage() {
  return (
    <AuthGuard>
      <HomeContent />
    </AuthGuard>
  );
}

function HomeContent() {
  const { user } = useAuth();
  const { settings } = useSettings();
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [loading, setLoading] = useState(true);
  const [undoData, setUndoData] = useState<{ name: string; entries: WorkoutEntry[] } | null>(null);
  const [undoTimer, setUndoTimer] = useState<NodeJS.Timeout | null>(null);
  const [finishState, setFinishState] = useState<'idle' | 'confirming' | 'done'>('idle');
  const [toast, setToast] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!user) return;
    try {
      const [w, m] = await Promise.all([
        getTodayWorkout(user.uid),
        getMovements(user.uid),
      ]);
      setWorkout(w);
      setMovements(m);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleLog = async (entry: Omit<WorkoutEntry, 'id' | 'createdAt'>) => {
    if (!user) return;
    const newEntry: WorkoutEntry = {
      ...entry,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
    };

    let w = workout;
    if (!w) {
      w = await createWorkout(user.uid);
    }

    // Optimistic update
    const updated = { ...w, entries: [...w.entries, newEntry] };
    setWorkout(updated);

    await addEntryToWorkout(user.uid, w.id, newEntry);
  };

  const handleDeleteEntry = async (entryId: string) => {
    if (!user || !workout) return;
    const newEntries = workout.entries.filter((e) => e.id !== entryId);
    setWorkout({ ...workout, entries: newEntries });
    await updateWorkoutEntries(user.uid, workout.id, newEntries);
    if (newEntries.length === 0) setWorkout(null);
  };

  const handleDeleteMovement = (movementName: string) => {
    if (!user || !workout) return;
    const removed = workout.entries.filter((e) => e.movementName === movementName);
    const remaining = workout.entries.filter((e) => e.movementName !== movementName);

    setUndoData({ name: movementName, entries: removed });
    setWorkout({ ...workout, entries: remaining });

    if (undoTimer) clearTimeout(undoTimer);
    const timer = setTimeout(async () => {
      setUndoData(null);
      await updateWorkoutEntries(user.uid, workout.id, remaining);
      if (remaining.length === 0) setWorkout(null);
    }, 5000);
    setUndoTimer(timer);
  };

  const handleUndo = () => {
    if (!undoData || !workout) return;
    setWorkout({ ...workout, entries: [...workout.entries, ...undoData.entries] });
    setUndoData(null);
    if (undoTimer) clearTimeout(undoTimer);
  };

  const handleDuplicate = async (entry: WorkoutEntry) => {
    const dup: WorkoutEntry = { ...entry, id: crypto.randomUUID(), createdAt: Date.now() };
    await handleLog(dup);
  };

  const handleUpdateEntry = async (entryId: string, updates: Partial<WorkoutEntry>) => {
    if (!user || !workout) return;
    const newEntries = workout.entries.map((e) =>
      e.id === entryId ? { ...e, ...updates } : e
    );
    setWorkout({ ...workout, entries: newEntries });
    await updateWorkoutEntries(user.uid, workout.id, newEntries);
  };

  const handleFinish = async () => {
    if (finishState === 'idle') {
      setFinishState('confirming');
      setTimeout(() => setFinishState('idle'), 3000);
      return;
    }
    if (finishState === 'confirming' && user && workout) {
      await completeWorkout(user.uid, workout.id);
      const count = workout.entries.length;
      const vol = workout.entries.reduce((s, e) => s + e.weight * e.reps, 0);
      setToast(`🎉 ${count} sets · ${vol} ${settings.unit} total volume`);
      setFinishState('done');
      setWorkout(null);
      setTimeout(() => {
        setToast(null);
        setFinishState('idle');
      }, 3000);
    }
  };

  const entries = workout?.entries || [];
  const lastEntry = entries.length > 0 ? entries[entries.length - 1] : null;
  const totalSets = entries.length;
  const totalVolume = entries.reduce((s, e) => s + e.weight * e.reps, 0);

  return (
    <main
      className="mx-auto max-w-lg px-4 pb-24"
      style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}
    >
      <div className="flex flex-col gap-4">
        {/* Header */}
        <div className="flex items-center justify-between pt-2">
          <h1 className="text-2xl font-bold" style={{ color: 'var(--color-text-primary)' }}>
            <Trophy size={24} className="inline mr-2 -mt-1" style={{ color: 'var(--color-accent)' }} />
            Today&apos;s Workout
          </h1>
        </div>

        {/* Form */}
        <WorkoutForm
          movements={movements}
          lastEntry={lastEntry}
          unit={settings.unit}
          onLog={handleLog}
        />

        {/* Logged Sets */}
        {loading ? (
          <SkeletonList count={2} />
        ) : entries.length > 0 ? (
          <>
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                Logged Sets
              </h2>
              <span className="text-xs font-medium" style={{ color: 'var(--color-text-tertiary)' }}>
                {totalSets} sets · {totalVolume} {settings.unit} total
              </span>
            </div>

            <WorkoutList
              entries={entries}
              onDeleteEntry={handleDeleteEntry}
              onDeleteMovement={handleDeleteMovement}
              onDuplicate={handleDuplicate}
              onUpdateEntry={handleUpdateEntry}
            />

            {/* Finish button */}
            <button
              onClick={handleFinish}
              className="w-full py-4 rounded-xl text-base font-bold active:scale-95 mt-2"
              style={{
                backgroundColor: finishState === 'confirming'
                  ? 'var(--color-warning)'
                  : 'var(--color-success)',
                color: finishState === 'confirming' ? '#000' : '#fff',
              }}
            >
              <CheckCircle size={18} className="inline mr-2 -mt-0.5" />
              {finishState === 'confirming' ? 'Tap again to confirm' : 'Finish Workout'}
            </button>
          </>
        ) : (
          <div className="text-center py-12">
            <p className="text-sm" style={{ color: 'var(--color-text-tertiary)' }}>
              No sets logged yet. Start typing a movement above!
            </p>
          </div>
        )}
      </div>

      {/* Undo toast */}
      {undoData && (
        <div
          className="fixed bottom-24 left-4 right-4 max-w-lg mx-auto rounded-xl px-4 py-3 flex items-center justify-between z-50 animate-slide-up"
          style={{
            backgroundColor: 'var(--color-bg-tertiary)',
            border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-card-lg)',
          }}
        >
          <span className="text-sm" style={{ color: 'var(--color-text-primary)' }}>
            Deleted {undoData.name}
          </span>
          <button
            onClick={handleUndo}
            className="text-sm font-bold px-3 py-1 rounded-lg"
            style={{ color: 'var(--color-accent)' }}
          >
            Undo
          </button>
        </div>
      )}

      {/* Success toast */}
      {toast && (
        <div
          className="fixed bottom-24 left-4 right-4 max-w-lg mx-auto rounded-xl px-4 py-3 text-center z-50 animate-slide-up"
          style={{
            backgroundColor: 'var(--color-success)',
            color: '#fff',
            boxShadow: 'var(--shadow-card-lg)',
          }}
        >
          {toast}
        </div>
      )}

      <BottomNav />
    </main>
  );
}
