'use client';

import { useState } from 'react';
import { Trash2, Copy, Pencil, Check, X } from 'lucide-react';
import type { WorkoutEntry } from '@/types';

interface WorkoutListProps {
  entries: WorkoutEntry[];
  onDeleteEntry: (entryId: string) => void;
  onDeleteMovement: (movementName: string) => void;
  onDuplicate: (entry: WorkoutEntry) => void;
  onUpdateEntry: (entryId: string, updates: Partial<WorkoutEntry>) => void;
  showDeleteMovement?: boolean;
}

export default function WorkoutList({
  entries,
  onDeleteEntry,
  onDeleteMovement,
  onDuplicate,
  onUpdateEntry,
  showDeleteMovement = true,
}: WorkoutListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editReps, setEditReps] = useState('');
  const [editWeight, setEditWeight] = useState('');

  // Group by movement name
  const grouped = entries.reduce<Record<string, WorkoutEntry[]>>((acc, entry) => {
    if (!acc[entry.movementName]) acc[entry.movementName] = [];
    acc[entry.movementName].push(entry);
    return acc;
  }, {});

  const startEdit = (entry: WorkoutEntry) => {
    setEditingId(entry.id);
    setEditReps(String(entry.reps));
    setEditWeight(String(entry.weight));
  };

  const saveEdit = (entryId: string) => {
    onUpdateEntry(entryId, {
      reps: Number(editReps),
      weight: Number(editWeight),
    });
    setEditingId(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  return (
    <div className="flex flex-col gap-4">
      {Object.entries(grouped).map(([movementName, sets]) => (
        <div
          key={movementName}
          className="rounded-2xl overflow-hidden"
          style={{
            backgroundColor: 'var(--color-bg-secondary)',
            border: '1px solid var(--color-border)',
          }}
        >
          {/* Movement header */}
          <div
            className="flex items-center justify-between px-4 py-3"
            style={{ borderBottom: '1px solid var(--color-border)' }}
          >
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-sm" style={{ color: 'var(--color-text-primary)' }}>
                {movementName}
              </h3>
              <span
                className="text-xs px-2 py-0.5 rounded-full font-medium"
                style={{
                  backgroundColor: 'var(--color-bg-accent)',
                  color: 'var(--color-accent)',
                }}
              >
                {sets.length} {sets.length === 1 ? 'set' : 'sets'}
              </span>
            </div>
            {showDeleteMovement && (
              <button
                onClick={() => onDeleteMovement(movementName)}
                className="p-1.5 rounded-lg active:scale-90"
                style={{ color: 'var(--color-danger)' }}
                title="Delete all sets"
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>

          {/* Sets */}
          {sets.map((entry, idx) => (
            <div
              key={entry.id}
              className="flex items-center justify-between px-4 py-2.5 text-sm"
              style={{
                borderBottom: idx < sets.length - 1 ? '1px solid var(--color-border)' : undefined,
              }}
            >
              <div className="flex items-center gap-3">
                <span
                  className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                  style={{
                    backgroundColor: 'var(--color-bg-tertiary)',
                    color: 'var(--color-text-tertiary)',
                  }}
                >
                  {idx + 1}
                </span>

                {editingId === entry.id ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={editReps}
                      onChange={(e) => setEditReps(e.target.value)}
                      className="w-14 px-2 py-1 rounded-lg text-center text-sm outline-none"
                      style={{
                        backgroundColor: 'var(--color-bg-tertiary)',
                        color: 'var(--color-text-primary)',
                      }}
                      autoFocus
                      onKeyDown={(e) => e.key === 'Enter' && saveEdit(entry.id)}
                    />
                    <span style={{ color: 'var(--color-text-tertiary)' }}>×</span>
                    <input
                      type="number"
                      value={editWeight}
                      onChange={(e) => setEditWeight(e.target.value)}
                      className="w-16 px-2 py-1 rounded-lg text-center text-sm outline-none"
                      style={{
                        backgroundColor: 'var(--color-bg-tertiary)',
                        color: 'var(--color-text-primary)',
                      }}
                      onKeyDown={(e) => e.key === 'Enter' && saveEdit(entry.id)}
                    />
                    <span className="text-xs" style={{ color: 'var(--color-text-tertiary)' }}>
                      {entry.unit}
                    </span>
                  </div>
                ) : (
                  <span style={{ color: 'var(--color-text-primary)' }}>
                    <button
                      onClick={() => startEdit(entry)}
                      className="hover:underline"
                    >
                      {entry.reps} × {entry.weight} {entry.unit}
                    </button>
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1">
                {editingId === entry.id ? (
                  <>
                    <button
                      onClick={() => saveEdit(entry.id)}
                      className="p-1.5 rounded-lg active:scale-90"
                      style={{ color: 'var(--color-success)' }}
                    >
                      <Check size={14} />
                    </button>
                    <button
                      onClick={cancelEdit}
                      className="p-1.5 rounded-lg active:scale-90"
                      style={{ color: 'var(--color-text-tertiary)' }}
                    >
                      <X size={14} />
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => startEdit(entry)}
                      className="p-1.5 rounded-lg active:scale-90"
                      style={{ color: 'var(--color-text-tertiary)' }}
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => onDuplicate(entry)}
                      className="p-1.5 rounded-lg active:scale-90"
                      style={{ color: 'var(--color-text-tertiary)' }}
                    >
                      <Copy size={14} />
                    </button>
                    <button
                      onClick={() => onDeleteEntry(entry.id)}
                      className="p-1.5 rounded-lg active:scale-90"
                      style={{ color: 'var(--color-danger)' }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
