'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useSettings } from '@/contexts/SettingsContext';
import { useRouter } from 'next/navigation';
import {
  getTemplates,
  addTemplate,
  updateTemplate,
  deleteTemplate,
  getMovements,
  getTodayWorkout,
  createWorkout,
  addEntriesToWorkout,
} from '@/lib/firestore';
import TemplateEditor from '@/components/TemplateEditor';
import BottomNav from '@/components/BottomNav';
import AuthGuard from '@/components/AuthGuard';
import { SkeletonList, StaggeredList } from '@/components/Skeleton';
import { ArrowUp, ArrowDown, Trash2, Pencil, Play, CheckCircle, Loader2, Save } from 'lucide-react';
import type { Template, Movement, WorkoutEntry } from '@/types';

export default function TemplatesPage() {
  return (
    <AuthGuard>
      <TemplatesContent />
    </AuthGuard>
  );
}

function TemplatesContent() {
  const { user } = useAuth();
  const { settings } = useSettings();
  const router = useRouter();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loadingTemplateId, setLoadingTemplateId] = useState<string | null>(null);
  const [loadedTemplateId, setLoadedTemplateId] = useState<string | null>(null);
  const [hasWorkout, setHasWorkout] = useState(false);

  const loadData = useCallback(async () => {
    if (!user) return;
    try {
      const [t, m, w] = await Promise.all([
        getTemplates(user.uid),
        getMovements(user.uid),
        getTodayWorkout(user.uid),
      ]);
      setTemplates(t);
      setMovements(m);
      setHasWorkout(!!w && w.entries.length > 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleLoad = async (template: Template) => {
    if (!user) return;
    setLoadingTemplateId(template.id);
    try {
      let w = await getTodayWorkout(user.uid);
      if (!w) w = await createWorkout(user.uid);

      const entries: WorkoutEntry[] = template.entries.map((e) => ({
        id: crypto.randomUUID(),
        movementName: e.movementName,
        reps: e.reps,
        weight: e.weight,
        unit: e.unit,
        notes: '',
        createdAt: Date.now(),
      }));

      await addEntriesToWorkout(user.uid, w.id, entries);
      setLoadingTemplateId(null);
      setLoadedTemplateId(template.id);
      setTimeout(() => {
        setLoadedTemplateId(null);
        router.push('/');
      }, 1200);
    } catch (err) {
      console.error(err);
      setLoadingTemplateId(null);
    }
  };

  const handleReorder = async (index: number, direction: -1 | 1) => {
    if (!user) return;
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= templates.length) return;
    const reordered = [...templates];
    [reordered[index], reordered[newIndex]] = [reordered[newIndex], reordered[index]];
    reordered.forEach((t, i) => (t.order = i));
    setTemplates(reordered);
    // Background save
    for (const t of reordered) {
      updateTemplate(user.uid, t.id, { order: t.order }).catch(console.error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!user) return;
    setTemplates(templates.filter((t) => t.id !== id));
    await deleteTemplate(user.uid, id);
  };

  const handleSaveEdit = async (name: string, entries: Template['entries']) => {
    if (!user || !editingId) return;
    await updateTemplate(user.uid, editingId, { name, entries });
    setTemplates(templates.map((t) => t.id === editingId ? { ...t, name, entries } : t));
    setEditingId(null);
  };

  const handleSaveCurrentWorkout = async () => {
    if (!user) return;
    const w = await getTodayWorkout(user.uid);
    if (!w || w.entries.length === 0) return;
    const templateEntries = w.entries.map((e) => ({
      movementName: e.movementName,
      reps: e.reps,
      weight: e.weight,
      unit: e.unit,
    }));
    const name = `Workout ${new Date().toLocaleDateString('en', { month: 'short', day: 'numeric' })}`;
    await addTemplate(user.uid, {
      name,
      entries: templateEntries,
      createdAt: Date.now(),
      order: templates.length,
    });
    await loadData();
  };

  if (editingId) {
    const t = templates.find((x) => x.id === editingId);
    if (t) {
      return (
        <main className="mx-auto max-w-lg px-4 pb-24" style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}>
          <TemplateEditor
            initialName={t.name}
            initialEntries={t.entries}
            movements={movements}
            unit={settings.unit}
            onSave={handleSaveEdit}
            onCancel={() => setEditingId(null)}
          />
          <BottomNav />
        </main>
      );
    }
  }

  return (
    <main className="mx-auto max-w-lg px-4 pb-24" style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}>
      <h1 className="text-2xl font-bold pt-2 mb-4" style={{ color: 'var(--color-text-primary)' }}>Templates</h1>

      {loading ? (
        <SkeletonList count={3} />
      ) : (
        <div className="flex flex-col gap-3">
          <StaggeredList>
            {templates.map((t, idx) => (
              <div key={t.id} className="rounded-2xl card-depth p-4" style={{ backgroundColor: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)' }}>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold text-sm" style={{ color: 'var(--color-text-primary)' }}>{t.name}</h3>
                  <div className="flex items-center gap-1">
                    <button onClick={() => handleReorder(idx, -1)} className="p-1 rounded active:scale-90" style={{ color: 'var(--color-text-tertiary)' }}><ArrowUp size={14} /></button>
                    <button onClick={() => handleReorder(idx, 1)} className="p-1 rounded active:scale-90" style={{ color: 'var(--color-text-tertiary)' }}><ArrowDown size={14} /></button>
                  </div>
                </div>
                <p className="text-xs mb-3 truncate" style={{ color: 'var(--color-text-tertiary)' }}>
                  {t.entries.map((e) => e.movementName).join(', ')}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleLoad(t)}
                    disabled={loadingTemplateId === t.id || loadedTemplateId === t.id}
                    className="flex-1 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-1.5 active:scale-95"
                    style={{
                      backgroundColor: loadedTemplateId === t.id ? 'var(--color-success)' : 'var(--color-accent)',
                      color: 'var(--color-text-on-accent)',
                    }}
                  >
                    {loadingTemplateId === t.id ? <Loader2 size={14} className="animate-spin" /> : loadedTemplateId === t.id ? <><CheckCircle size={14} /> Loaded!</> : <><Play size={14} /> Load</>}
                  </button>
                  <button onClick={() => setEditingId(t.id)} className="py-2.5 px-3 rounded-xl text-sm active:scale-95" style={{ backgroundColor: 'var(--color-bg-tertiary)', color: 'var(--color-text-secondary)' }}><Pencil size={14} /></button>
                  <button onClick={() => handleDelete(t.id)} className="py-2.5 px-3 rounded-xl text-sm active:scale-95" style={{ backgroundColor: 'var(--color-bg-tertiary)', color: 'var(--color-danger)' }}><Trash2 size={14} /></button>
                </div>
              </div>
            ))}
          </StaggeredList>

          {hasWorkout && (
            <button
              onClick={handleSaveCurrentWorkout}
              className="w-full py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 active:scale-95 mt-2"
              style={{ backgroundColor: 'var(--color-bg-accent)', color: 'var(--color-accent)', border: '1px dashed var(--color-accent)' }}
            >
              <Save size={16} />
              Save current workout as template
            </button>
          )}

          {templates.length === 0 && (
            <p className="text-center py-12 text-sm" style={{ color: 'var(--color-text-tertiary)' }}>
              No templates yet. Create one or save a workout!
            </p>
          )}
        </div>
      )}

      <BottomNav />
    </main>
  );
}
