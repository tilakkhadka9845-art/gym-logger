'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import { Plus, RotateCcw, ChevronDown } from 'lucide-react';
import type { WorkoutEntry, Movement, WeightUnit } from '@/types';

interface WorkoutFormProps {
  movements: Movement[];
  lastEntry: WorkoutEntry | null;
  unit: WeightUnit;
  onLog: (entry: Omit<WorkoutEntry, 'id' | 'createdAt'>) => void;
  disabled?: boolean;
}

export default function WorkoutForm({ movements, lastEntry, unit, onLog, disabled }: WorkoutFormProps) {
  const [movementName, setMovementName] = useState('');
  const [reps, setReps] = useState<string>('');
  const [weight, setWeight] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [showNotes, setShowNotes] = useState(false);
  const [showAutocomplete, setShowAutocomplete] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const autocompleteRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    if (!movementName.trim()) return [];
    const q = movementName.toLowerCase();
    return movements
      .filter((m) => m.name.toLowerCase().includes(q))
      .slice(0, 8);
  }, [movementName, movements]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (autocompleteRef.current && !autocompleteRef.current.contains(e.target as Node)) {
        setShowAutocomplete(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Smart defaults: prefill from last set of same movement
  useEffect(() => {
    if (!movementName) return;
    if (lastEntry && lastEntry.movementName.toLowerCase() === movementName.toLowerCase()) {
      if (!reps) setReps(String(lastEntry.reps));
      if (!weight) setWeight(String(lastEntry.weight));
    }
  }, [movementName, lastEntry, reps, weight]);

  const handleSubmit = () => {
    if (!movementName.trim() || !reps) return;
    onLog({
      movementName: movementName.trim(),
      reps: Number(reps),
      weight: Number(weight) || 0,
      unit,
      notes: notes.trim(),
    });
    setMovementName('');
    setReps('');
    setWeight('');
    setNotes('');
    setShowNotes(false);
    inputRef.current?.focus();
  };

  const handleRepeatLast = () => {
    if (!lastEntry) return;
    onLog({
      movementName: lastEntry.movementName,
      reps: lastEntry.reps,
      weight: lastEntry.weight,
      unit: lastEntry.unit,
      notes: '',
    });
  };

  const selectMovement = (name: string) => {
    setMovementName(name);
    setShowAutocomplete(false);
  };

  const inputStyle = {
    backgroundColor: 'var(--color-bg-secondary)',
    border: '1px solid var(--color-border)',
    color: 'var(--color-text-primary)',
  };

  return (
    <div
      className="rounded-2xl p-4 card-depth"
      style={{ backgroundColor: 'var(--color-bg-secondary)' }}
    >
      <div className="flex flex-col gap-3">
        {/* Movement name */}
        <div className="relative" ref={autocompleteRef}>
          <input
            ref={inputRef}
            type="text"
            placeholder="Movement name"
            value={movementName}
            onChange={(e) => {
              setMovementName(e.target.value);
              setShowAutocomplete(true);
            }}
            onFocus={() => movementName && setShowAutocomplete(true)}
            className="w-full text-lg py-3.5 px-4 rounded-xl outline-none focus:ring-2"
            style={{
              ...inputStyle,
              '--tw-ring-color': 'var(--color-accent)',
            } as React.CSSProperties}
            disabled={disabled}
          />
          {showAutocomplete && filtered.length > 0 && (
            <div
              className="absolute top-full left-0 right-0 mt-1 rounded-xl overflow-hidden z-20 max-h-64 overflow-y-auto"
              style={{
                backgroundColor: 'var(--color-bg-secondary)',
                border: '1px solid var(--color-border)',
                boxShadow: 'var(--shadow-card-lg)',
              }}
            >
              {filtered.map((m) => (
                <button
                  key={m.id}
                  onClick={() => selectMovement(m.name)}
                  className="w-full text-left px-4 py-3 text-sm hover:opacity-80"
                  style={{
                    color: 'var(--color-text-primary)',
                    borderBottom: '1px solid var(--color-border)',
                  }}
                >
                  <span className="font-medium">{m.name}</span>
                  <span className="ml-2 text-xs" style={{ color: 'var(--color-text-tertiary)' }}>
                    {m.category}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Reps and Weight */}
        <div className="grid grid-cols-2 gap-3">
          <input
            type="number"
            placeholder="Reps"
            value={reps}
            onChange={(e) => setReps(e.target.value)}
            className="text-lg py-3.5 px-4 rounded-xl outline-none focus:ring-2"
            style={{
              ...inputStyle,
              '--tw-ring-color': 'var(--color-accent)',
            } as React.CSSProperties}
            disabled={disabled}
            min={0}
          />
          <input
            type="number"
            placeholder={`Weight (${unit})`}
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            className="text-lg py-3.5 px-4 rounded-xl outline-none focus:ring-2"
            style={{
              ...inputStyle,
              '--tw-ring-color': 'var(--color-accent)',
            } as React.CSSProperties}
            disabled={disabled}
            min={0}
            step={0.5}
          />
        </div>

        {/* Notes toggle */}
        <button
          onClick={() => setShowNotes(!showNotes)}
          className="flex items-center gap-1 text-sm self-start px-2 py-1"
          style={{ color: 'var(--color-text-tertiary)' }}
        >
          <ChevronDown
            size={14}
            style={{ transform: showNotes ? 'rotate(180deg)' : 'rotate(0deg)' }}
          />
          Notes
        </button>
        {showNotes && (
          <textarea
            placeholder="Optional notes..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="text-sm py-3 px-4 rounded-xl outline-none focus:ring-2 resize-none"
            style={{
              ...inputStyle,
              '--tw-ring-color': 'var(--color-accent)',
            } as React.CSSProperties}
            rows={2}
          />
        )}

        {/* Buttons */}
        <button
          onClick={handleSubmit}
          disabled={disabled || !movementName.trim() || !reps}
          className="w-full py-4 rounded-xl text-lg font-bold active:scale-95 disabled:opacity-50"
          style={{
            backgroundColor: 'var(--color-accent)',
            color: 'var(--color-text-on-accent)',
            boxShadow: 'var(--shadow-btn)',
          }}
        >
          <Plus size={20} className="inline mr-2 -mt-0.5" />
          Log Set
        </button>

        {lastEntry && (
          <button
            onClick={handleRepeatLast}
            disabled={disabled}
            className="w-full py-3 rounded-xl text-sm font-semibold active:scale-95"
            style={{
              backgroundColor: 'var(--color-bg-tertiary)',
              color: 'var(--color-text-secondary)',
            }}
          >
            <RotateCcw size={14} className="inline mr-1.5 -mt-0.5" />
            Repeat: {lastEntry.movementName} ({lastEntry.reps}×{lastEntry.weight}{lastEntry.unit})
          </button>
        )}
      </div>
    </div>
  );
}
