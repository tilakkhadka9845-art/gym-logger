'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { getWorkouts, updateWorkoutEntries, deleteWorkout } from '@/lib/firestore';
import WorkoutList from '@/components/WorkoutList';
import BottomNav from '@/components/BottomNav';
import AuthGuard from '@/components/AuthGuard';
import { SkeletonList, StaggeredList } from '@/components/Skeleton';
import { ChevronDown, ChevronUp, Trash2, X } from 'lucide-react';
import type { Workout, WorkoutEntry } from '@/types';

export default function HistoryPage() {
  return (
    <AuthGuard>
      <HistoryContent />
    </AuthGuard>
  );
}

function getWeekStart(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  const day = d.getDay();
  d.setDate(d.getDate() - day);
  return d.toISOString().split('T')[0];
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.floor((today.getTime() - d.getTime()) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  if (diff < 7) return d.toLocaleDateString('en', { weekday: 'long' });
  return d.toLocaleDateString('en', { month: 'short', day: 'numeric' });
}

function formatWeekRange(startStr: string): string {
  const start = new Date(startStr + 'T00:00:00');
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  const fmt = (d: Date) => d.toLocaleDateString('en', { month: 'short', day: 'numeric' });
  return `Week of ${fmt(start)} — ${fmt(end)}`;
}

function HistoryContent() {
  const { user } = useAuth();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [deleteModal, setDeleteModal] = useState<{ type: 'workout' | 'movement'; workoutId: string; movementName?: string } | null>(null);

  const loadWorkouts = useCallback(async () => {
    if (!user) return;
    try {
      const data = await getWorkouts(user.uid);
      setWorkouts(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { loadWorkouts(); }, [loadWorkouts]);

  const grouped = useMemo(() => {
    const map = new Map<string, Workout[]>();
    for (const w of workouts) {
      const week = getWeekStart(w.date);
      if (!map.has(week)) map.set(week, []);
      map.get(week)!.push(w);
    }
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [workouts]);

  const handleDeleteEntry = async (workoutId: string, entryId: string) => {
    if (!user) return;
    const w = workouts.find((x) => x.id === workoutId);
    if (!w) return;
    const newEntries = w.entries.filter((e) => e.id !== entryId);
    setWorkouts(workouts.map((x) => x.id === workoutId ? { ...x, entries: newEntries } : x).filter((x) => x.entries.length > 0));
    await updateWorkoutEntries(user.uid, workoutId, newEntries);
  };

  const handleDeleteMovement = (workoutId: string, movementName: string) => {
    setDeleteModal({ type: 'movement', workoutId, movementName });
  };

  const handleDeleteWorkout = (workoutId: string) => {
    setDeleteModal({ type: 'workout', workoutId });
  };

  const confirmDelete = async () => {
    if (!user || !deleteModal) return;
    if (deleteModal.type === 'workout') {
      setWorkouts(workouts.filter((w) => w.id !== deleteModal.workoutId));
      await deleteWorkout(user.uid, deleteModal.workoutId);
    } else if (deleteModal.type === 'movement' && deleteModal.movementName) {
      const w = workouts.find((x) => x.id === deleteModal.workoutId);
      if (w) {
        const newEntries = w.entries.filter((e) => e.movementName !== deleteModal.movementName);
        setWorkouts(workouts.map((x) => x.id === deleteModal.workoutId ? { ...x, entries: newEntries } : x).filter((x) => x.entries.length > 0));
        await updateWorkoutEntries(user.uid, deleteModal.workoutId, newEntries);
      }
    }
    setDeleteModal(null);
  };

  const handleDuplicate = async (workoutId: string, entry: WorkoutEntry) => {
    if (!user) return;
    const w = workouts.find((x) => x.id === workoutId);
    if (!w) return;
    const dup: WorkoutEntry = { ...entry, id: crypto.randomUUID(), createdAt: Date.now() };
    const newEntries = [...w.entries, dup];
    setWorkouts(workouts.map((x) => x.id === workoutId ? { ...x, entries: newEntries } : x));
    await updateWorkoutEntries(user.uid, workoutId, newEntries);
  };

  const handleUpdateEntry = async (workoutId: string, entryId: string, updates: Partial<WorkoutEntry>) => {
    if (!user) return;
    const w = workouts.find((x) => x.id === workoutId);
    if (!w) return;
    const newEntries = w.entries.map((e) => e.id === entryId ? { ...e, ...updates } : e);
    setWorkouts(workouts.map((x) => x.id === workoutId ? { ...x, entries: newEntries } : x));
    await updateWorkoutEntries(user.uid, workoutId, newEntries);
  };

  return (
    <main className="mx-auto max-w-lg px-4 pb-24" style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}>
      <h1 className="text-2xl font-bold pt-2 mb-4" style={{ color: 'var(--color-text-primary)' }}>
        History
      </h1>

      {loading ? (
        <SkeletonList count={3} />
      ) : workouts.length === 0 ? (
        <p className="text-center py-12 text-sm" style={{ color: 'var(--color-text-tertiary)' }}>
          No workouts yet. Start logging!
        </p>
      ) : (
        <div className="flex flex-col gap-6">
          <StaggeredList>
            {grouped.map(([weekStart, weekWorkouts]) => (
              <div key={weekStart} className="flex flex-col gap-3">
                <h2 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--color-accent)' }}>
                  {formatWeekRange(weekStart)}
                </h2>
                {weekWorkouts.map((w) => {
                  const isExpanded = expandedId === w.id;
                  const uniqueMovements = [...new Set(w.entries.map((e) => e.movementName))];
                  return (
                    <div key={w.id} className="rounded-2xl card-depth overflow-hidden" style={{ backgroundColor: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)' }}>
                      <button
                        onClick={() => setExpandedId(isExpanded ? null : w.id)}
                        className="w-full flex items-center justify-between px-4 py-3 text-left"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm" style={{ color: 'var(--color-text-primary)' }}>{formatDate(w.date)}</span>
                            <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ backgroundColor: 'var(--color-bg-accent)', color: 'var(--color-accent)' }}>{w.entries.length} sets</span>
                          </div>
                          <p className="text-xs truncate mt-0.5" style={{ color: 'var(--color-text-tertiary)' }}>
                            {uniqueMovements.slice(0, 3).join(', ')}{uniqueMovements.length > 3 && ` +${uniqueMovements.length - 3}`}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={(e) => { e.stopPropagation(); handleDeleteWorkout(w.id); }}
                            className="p-1.5 rounded-lg active:scale-90"
                            style={{ color: 'var(--color-danger)' }}
                          >
                            <Trash2 size={14} />
                          </button>
                          {isExpanded ? <ChevronUp size={18} style={{ color: 'var(--color-text-tertiary)' }} /> : <ChevronDown size={18} style={{ color: 'var(--color-text-tertiary)' }} />}
                        </div>
                      </button>
                      {isExpanded && (
                        <div className="px-4 pb-4 animate-fade-in">
                          <WorkoutList
                            entries={w.entries}
                            onDeleteEntry={(id) => handleDeleteEntry(w.id, id)}
                            onDeleteMovement={(name) => handleDeleteMovement(w.id, name)}
                            onDuplicate={(entry) => handleDuplicate(w.id, entry)}
                            onUpdateEntry={(id, updates) => handleUpdateEntry(w.id, id, updates)}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </StaggeredList>
        </div>
      )}

      {/* Confirmation Modal */}
      {deleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }} onClick={() => setDeleteModal(null)}>
          <div className="rounded-2xl p-6 w-full max-w-sm animate-modal-in" style={{ backgroundColor: 'var(--color-bg-secondary)', boxShadow: 'var(--shadow-card-lg)' }} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold" style={{ color: 'var(--color-text-primary)' }}>
                Delete {deleteModal.type === 'workout' ? 'Workout' : 'Movement'}?
              </h3>
              <button onClick={() => setDeleteModal(null)} className="p-1 rounded-lg" style={{ color: 'var(--color-text-tertiary)' }}><X size={18} /></button>
            </div>
            <p className="text-sm mb-6" style={{ color: 'var(--color-text-secondary)' }}>
              {deleteModal.type === 'workout'
                ? 'This will permanently delete this workout and all its sets.'
                : `This will delete all sets of "${deleteModal.movementName}" from this workout.`}
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteModal(null)} className="flex-1 py-3 rounded-xl font-semibold text-sm" style={{ backgroundColor: 'var(--color-bg-tertiary)', color: 'var(--color-text-primary)' }}>Cancel</button>
              <button onClick={confirmDelete} className="flex-1 py-3 rounded-xl font-semibold text-sm" style={{ backgroundColor: 'var(--color-danger)', color: '#fff' }}>Delete</button>
            </div>
          </div>
        </div>
      )}

      <BottomNav />
    </main>
  );
}
