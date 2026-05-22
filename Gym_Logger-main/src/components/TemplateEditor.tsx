'use client';

import { useState, useMemo } from 'react';
import { Search, Plus, Trash2, ArrowUp, ArrowDown, Copy, X } from 'lucide-react';
import type { TemplateEntry, Movement, WeightUnit } from '@/types';

interface TemplateEditorProps {
  initialName: string;
  initialEntries: TemplateEntry[];
  movements: Movement[];
  unit: WeightUnit;
  onSave: (name: string, entries: TemplateEntry[]) => void;
  onCancel: () => void;
}

export default function TemplateEditor({
  initialName,
  initialEntries,
  movements,
  unit,
  onSave,
  onCancel,
}: TemplateEditorProps) {
  const [name, setName] = useState(initialName);
  const [entries, setEntries] = useState<TemplateEntry[]>(initialEntries);
  const [search, setSearch] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [undoEntry, setUndoEntry] = useState<{ entry: TemplateEntry; index: number } | null>(null);
  const [undoTimer, setUndoTimer] = useState<NodeJS.Timeout | null>(null);

  const filtered = useMemo(() => {
    if (!search.trim()) return [];
    const q = search.toLowerCase();
    return movements.filter((m) => m.name.toLowerCase().includes(q)).slice(0, 8);
  }, [search, movements]);

  const addMovement = (movementName: string) => {
    setEntries([...entries, { movementName, reps: 10, weight: 0, unit }]);
    setSearch('');
    setShowSearch(false);
  };

  const updateEntry = (index: number, updates: Partial<TemplateEntry>) => {
    setEntries(entries.map((e, i) => (i === index ? { ...e, ...updates } : e)));
  };

  const deleteEntry = (index: number) => {
    const removed = entries[index];
    setUndoEntry({ entry: removed, index });
    setEntries(entries.filter((_, i) => i !== index));

    if (undoTimer) clearTimeout(undoTimer);
    const timer = setTimeout(() => setUndoEntry(null), 5000);
    setUndoTimer(timer);
  };

  const handleUndo = () => {
    if (!undoEntry) return;
    const newEntries = [...entries];
    newEntries.splice(undoEntry.index, 0, undoEntry.entry);
    setEntries(newEntries);
    setUndoEntry(null);
    if (undoTimer) clearTimeout(undoTimer);
  };

  const moveEntry = (index: number, direction: -1 | 1) => {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= entries.length) return;
    const newEntries = [...entries];
    [newEntries[index], newEntries[newIndex]] = [newEntries[newIndex], newEntries[index]];
    setEntries(newEntries);
  };

  const duplicateEntry = (index: number) => {
    const newEntries = [...entries];
    newEntries.splice(index + 1, 0, { ...entries[index] });
    setEntries(newEntries);
  };

  const inputStyle = {
    backgroundColor: 'var(--color-bg-tertiary)',
    color: 'var(--color-text-primary)',
  };

  return (
    <div className="flex flex-col gap-4 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={onCancel}
          className="text-sm font-medium px-3 py-1.5 rounded-lg active:scale-95"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          Cancel
        </button>
        <button
          onClick={() => onSave(name, entries)}
          className="text-sm font-bold px-4 py-1.5 rounded-lg active:scale-95"
          style={{
            backgroundColor: 'var(--color-accent)',
            color: 'var(--color-text-on-accent)',
          }}
        >
          Save
        </button>
      </div>

      {/* Name */}
      <input
        type="text"
        placeholder="Template name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="text-lg py-3 px-4 rounded-xl outline-none font-bold"
        style={inputStyle}
      />

      {/* Add movement */}
      <div className="relative">
        {showSearch ? (
          <div className="flex flex-col gap-2">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2"
                style={{ color: 'var(--color-text-tertiary)' }}
              />
              <input
                type="text"
                placeholder="Search movements..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full py-3 pl-10 pr-4 rounded-xl outline-none text-sm"
                style={inputStyle}
                autoFocus
              />
            </div>
            {filtered.length > 0 && (
              <div
                className="rounded-xl overflow-hidden"
                style={{ border: '1px solid var(--color-border)' }}
              >
                {filtered.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => addMovement(m.name)}
                    className="w-full text-left px-4 py-3 text-sm hover:opacity-80"
                    style={{
                      color: 'var(--color-text-primary)',
                      backgroundColor: 'var(--color-bg-secondary)',
                      borderBottom: '1px solid var(--color-border)',
                    }}
                  >
                    {m.name}
                    <span className="text-xs ml-2" style={{ color: 'var(--color-text-tertiary)' }}>
                      {m.category}
                    </span>
                  </button>
                ))}
              </div>
            )}
            <button
              onClick={() => { setShowSearch(false); setSearch(''); }}
              className="text-xs self-center py-1"
              style={{ color: 'var(--color-text-tertiary)' }}
            >
              Close
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowSearch(true)}
            className="w-full py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2 active:scale-95"
            style={{
              backgroundColor: 'var(--color-bg-accent)',
              color: 'var(--color-accent)',
              border: '1px dashed var(--color-accent)',
            }}
          >
            <Plus size={16} />
            Add Movement
          </button>
        )}
      </div>

      {/* Entries */}
      <div className="flex flex-col gap-2">
        {entries.map((entry, i) => (
          <div
            key={i}
            className="rounded-xl p-3 flex flex-col gap-2"
            style={{
              backgroundColor: 'var(--color-bg-secondary)',
              border: '1px solid var(--color-border)',
            }}
          >
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm" style={{ color: 'var(--color-text-primary)' }}>
                {entry.movementName}
              </span>
              <div className="flex items-center gap-1">
                <button onClick={() => moveEntry(i, -1)} className="p-1 rounded active:scale-90" style={{ color: 'var(--color-text-tertiary)' }}><ArrowUp size={14} /></button>
                <button onClick={() => moveEntry(i, 1)} className="p-1 rounded active:scale-90" style={{ color: 'var(--color-text-tertiary)' }}><ArrowDown size={14} /></button>
                <button onClick={() => duplicateEntry(i)} className="p-1 rounded active:scale-90" style={{ color: 'var(--color-text-tertiary)' }}><Copy size={14} /></button>
                <button onClick={() => deleteEntry(i)} className="p-1 rounded active:scale-90" style={{ color: 'var(--color-danger)' }}><Trash2 size={14} /></button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                value={entry.reps}
                onChange={(e) => updateEntry(i, { reps: Number(e.target.value) })}
                placeholder="Reps"
                className="px-3 py-2 rounded-lg text-sm text-center outline-none"
                style={inputStyle}
              />
              <input
                type="number"
                value={entry.weight}
                onChange={(e) => updateEntry(i, { weight: Number(e.target.value) })}
                placeholder={`Weight (${unit})`}
                className="px-3 py-2 rounded-lg text-sm text-center outline-none"
                style={inputStyle}
                step={0.5}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Undo toast */}
      {undoEntry && (
        <div
          className="fixed bottom-24 left-4 right-4 max-w-lg mx-auto rounded-xl px-4 py-3 flex items-center justify-between z-50 animate-slide-up"
          style={{
            backgroundColor: 'var(--color-bg-tertiary)',
            border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-card-lg)',
          }}
        >
          <span className="text-sm" style={{ color: 'var(--color-text-primary)' }}>
            Removed {undoEntry.entry.movementName}
          </span>
          <button
            onClick={handleUndo}
            className="text-sm font-bold px-3 py-1 rounded-lg active:scale-95"
            style={{ color: 'var(--color-accent)' }}
          >
            Undo
          </button>
        </div>
      )}
    </div>
  );
}
