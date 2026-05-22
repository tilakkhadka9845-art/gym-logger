'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { getMovements, addMovement, updateMovement, deleteMovement } from '@/lib/firestore';
import BottomNav from '@/components/BottomNav';
import AuthGuard from '@/components/AuthGuard';
import { SkeletonList, StaggeredList } from '@/components/Skeleton';
import { Search, Plus, Trash2, Pencil, Check, X } from 'lucide-react';
import type { Movement, Category } from '@/types';

const CATEGORIES: Category[] = ['Legs', 'Back', 'Chest', 'Shoulders', 'Arms', 'Core', 'Cardio', 'Other'];

export default function MovementsPage() {
  return (
    <AuthGuard>
      <MovementsContent />
    </AuthGuard>
  );
}

function MovementsContent() {
  const { user } = useAuth();
  const [movements, setMovements] = useState<Movement[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>('All');
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<Category>('Legs');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editCategory, setEditCategory] = useState<Category>('Legs');

  const loadMovements = useCallback(async () => {
    if (!user) return;
    try {
      const data = await getMovements(user.uid);
      setMovements(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { loadMovements(); }, [loadMovements]);

  const filtered = useMemo(() => {
    let list = movements;
    if (selectedCategory !== 'All') list = list.filter((m) => m.category === selectedCategory);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((m) => m.name.toLowerCase().includes(q));
    }
    return list;
  }, [movements, selectedCategory, search]);

  const grouped = useMemo(() => {
    const map = new Map<string, Movement[]>();
    for (const m of filtered) {
      if (!map.has(m.category)) map.set(m.category, []);
      map.get(m.category)!.push(m);
    }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [filtered]);

  const handleAdd = async () => {
    if (!user || !newName.trim()) return;
    const id = await addMovement(user.uid, { name: newName.trim(), category: newCategory, isCustom: true });
    setMovements([...movements, { id, name: newName.trim(), category: newCategory, isCustom: true }]);
    setNewName('');
  };

  const handleDelete = async (id: string) => {
    if (!user) return;
    setMovements(movements.filter((m) => m.id !== id));
    await deleteMovement(user.uid, id);
  };

  const startEdit = (m: Movement) => {
    setEditingId(m.id);
    setEditName(m.name);
    setEditCategory(m.category);
  };

  const saveEdit = async () => {
    if (!user || !editingId) return;
    await updateMovement(user.uid, editingId, { name: editName, category: editCategory });
    setMovements(movements.map((m) => m.id === editingId ? { ...m, name: editName, category: editCategory } : m));
    setEditingId(null);
  };

  return (
    <main className="mx-auto max-w-lg px-4 pb-24" style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}>
      <h1 className="text-2xl font-bold pt-2 mb-4" style={{ color: 'var(--color-text-primary)' }}>Movements</h1>

      {/* Search */}
      <div className="relative mb-3">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--color-text-tertiary)' }} />
        <input
          type="text"
          placeholder="Search movements..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full py-3 pl-10 pr-4 rounded-xl outline-none text-sm"
          style={{ backgroundColor: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)', color: 'var(--color-text-primary)' }}
        />
      </div>

      {/* Category filters */}
      <div className="flex gap-2 overflow-x-auto pb-3 mb-4 no-scrollbar">
        {['All', ...CATEGORIES].map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat as Category | 'All')}
            className="px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap active:scale-95"
            style={{
              backgroundColor: selectedCategory === cat ? 'var(--color-accent)' : 'var(--color-bg-tertiary)',
              color: selectedCategory === cat ? 'var(--color-text-on-accent)' : 'var(--color-text-secondary)',
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Add form */}
      <div className="flex gap-2 mb-4">
        <input
          type="text"
          placeholder="New movement"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          className="flex-1 py-2.5 px-3 rounded-xl outline-none text-sm"
          style={{ backgroundColor: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)', color: 'var(--color-text-primary)' }}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
        />
        <select
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value as Category)}
          className="py-2.5 px-2 rounded-xl text-xs"
          style={{ backgroundColor: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)', color: 'var(--color-text-primary)' }}
        >
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <button
          onClick={handleAdd}
          disabled={!newName.trim()}
          className="p-2.5 rounded-xl active:scale-95 disabled:opacity-50"
          style={{ backgroundColor: 'var(--color-accent)', color: 'var(--color-text-on-accent)' }}
        >
          <Plus size={18} />
        </button>
      </div>

      {/* List */}
      {loading ? (
        <SkeletonList count={4} />
      ) : (
        <div className="flex flex-col gap-4">
          <StaggeredList>
            {grouped.map(([category, items]) => (
              <div key={category}>
                <h3 className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--color-accent)' }}>{category}</h3>
                <div className="rounded-2xl overflow-hidden" style={{ backgroundColor: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)' }}>
                  {items.map((m, idx) => (
                    <div key={m.id} className="flex items-center justify-between px-4 py-2.5" style={{ borderBottom: idx < items.length - 1 ? '1px solid var(--color-border)' : undefined }}>
                      {editingId === m.id ? (
                        <div className="flex items-center gap-2 flex-1">
                          <input value={editName} onChange={(e) => setEditName(e.target.value)} className="flex-1 py-1 px-2 rounded-lg text-sm outline-none" style={{ backgroundColor: 'var(--color-bg-tertiary)', color: 'var(--color-text-primary)' }} autoFocus />
                          <select value={editCategory} onChange={(e) => setEditCategory(e.target.value as Category)} className="py-1 px-1 rounded-lg text-xs" style={{ backgroundColor: 'var(--color-bg-tertiary)', color: 'var(--color-text-primary)' }}>
                            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                          </select>
                          <button onClick={saveEdit} className="p-1 rounded active:scale-90" style={{ color: 'var(--color-success)' }}><Check size={14} /></button>
                          <button onClick={() => setEditingId(null)} className="p-1 rounded active:scale-90" style={{ color: 'var(--color-text-tertiary)' }}><X size={14} /></button>
                        </div>
                      ) : (
                        <>
                          <span className="text-sm" style={{ color: 'var(--color-text-primary)' }}>
                            {m.name}
                            {m.isCustom && <span className="text-xs ml-1.5" style={{ color: 'var(--color-text-tertiary)' }}>(custom)</span>}
                          </span>
                          <div className="flex items-center gap-1">
                            <button onClick={() => startEdit(m)} className="p-1.5 rounded-lg active:scale-90" style={{ color: 'var(--color-text-tertiary)' }}><Pencil size={14} /></button>
                            <button onClick={() => handleDelete(m.id)} className="p-1.5 rounded-lg active:scale-90" style={{ color: 'var(--color-danger)' }}><Trash2 size={14} /></button>
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </StaggeredList>
        </div>
      )}

      <BottomNav />
    </main>
  );
}
