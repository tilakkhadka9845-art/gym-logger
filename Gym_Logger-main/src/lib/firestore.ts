import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  query,
  orderBy,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from './firebase';
import type { Movement, Workout, WorkoutEntry, Template, TemplateEntry, UserSettings } from '@/types';

// ============================================
// HELPERS
// ============================================

function userCol(userId: string, col: string) {
  return collection(db, 'users', userId, col);
}

function userDoc(userId: string, col: string, docId: string) {
  return doc(db, 'users', userId, col, docId);
}

function generateId(): string {
  return crypto.randomUUID();
}

function todayString(): string {
  return new Date().toISOString().split('T')[0];
}

// ============================================
// MOVEMENTS
// ============================================

export async function getMovements(userId: string): Promise<Movement[]> {
  const snap = await getDocs(query(userCol(userId, 'movements'), orderBy('name')));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Movement));
}

export async function addMovement(userId: string, movement: Omit<Movement, 'id'>): Promise<string> {
  const ref = await addDoc(userCol(userId, 'movements'), movement);
  return ref.id;
}

export async function updateMovement(userId: string, id: string, data: Partial<Movement>): Promise<void> {
  await updateDoc(userDoc(userId, 'movements', id), data);
}

export async function deleteMovement(userId: string, id: string): Promise<void> {
  await deleteDoc(userDoc(userId, 'movements', id));
}

export async function seedMovements(userId: string, movements: Omit<Movement, 'id'>[]): Promise<void> {
  const existing = await getMovements(userId);
  if (existing.length > 0) return; // idempotent

  const batch = writeBatch(db);
  for (const m of movements) {
    const ref = doc(userCol(userId, 'movements'));
    batch.set(ref, m);
  }
  await batch.commit();
}

// ============================================
// WORKOUTS
// ============================================

export async function getWorkouts(userId: string): Promise<Workout[]> {
  const snap = await getDocs(query(userCol(userId, 'workouts'), orderBy('createdAt', 'desc')));
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() } as Workout))
    .filter((w) => w.entries && w.entries.length > 0);
}

export async function getTodayWorkout(userId: string): Promise<Workout | null> {
  const today = todayString();
  const snap = await getDocs(
    query(userCol(userId, 'workouts'), where('date', '==', today))
  );
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { id: d.id, ...d.data() } as Workout;
}

export async function createWorkout(userId: string): Promise<Workout> {
  const workout: Omit<Workout, 'id'> = {
    date: todayString(),
    entries: [],
    createdAt: Date.now(),
    completed: false,
  };
  const ref = await addDoc(userCol(userId, 'workouts'), workout);
  return { id: ref.id, ...workout };
}

export async function addEntriesToWorkout(
  userId: string,
  workoutId: string,
  newEntries: WorkoutEntry[]
): Promise<void> {
  const ref = userDoc(userId, 'workouts', workoutId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return;
  const existing = (snap.data().entries || []) as WorkoutEntry[];
  await updateDoc(ref, { entries: [...existing, ...newEntries] });
}

export async function addEntryToWorkout(
  userId: string,
  workoutId: string,
  entry: WorkoutEntry
): Promise<void> {
  await addEntriesToWorkout(userId, workoutId, [entry]);
}

export async function updateWorkoutEntries(
  userId: string,
  workoutId: string,
  entries: WorkoutEntry[]
): Promise<void> {
  const ref = userDoc(userId, 'workouts', workoutId);
  if (entries.length === 0) {
    await deleteDoc(ref);
  } else {
    await updateDoc(ref, { entries });
  }
}

export async function completeWorkout(userId: string, workoutId: string): Promise<void> {
  await updateDoc(userDoc(userId, 'workouts', workoutId), { completed: true });
}

export async function deleteWorkout(userId: string, workoutId: string): Promise<void> {
  await deleteDoc(userDoc(userId, 'workouts', workoutId));
}

// ============================================
// TEMPLATES
// ============================================

export async function getTemplates(userId: string): Promise<Template[]> {
  const snap = await getDocs(query(userCol(userId, 'templates'), orderBy('order')));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Template));
}

export async function addTemplate(userId: string, template: Omit<Template, 'id'>): Promise<string> {
  const ref = await addDoc(userCol(userId, 'templates'), template);
  return ref.id;
}

export async function updateTemplate(userId: string, id: string, data: Partial<Template>): Promise<void> {
  await updateDoc(userDoc(userId, 'templates', id), data);
}

export async function deleteTemplate(userId: string, id: string): Promise<void> {
  await deleteDoc(userDoc(userId, 'templates', id));
}

export async function seedTemplates(userId: string, templates: Omit<Template, 'id'>[]): Promise<void> {
  const existing = await getTemplates(userId);
  if (existing.length > 0) return; // idempotent

  const batch = writeBatch(db);
  for (const t of templates) {
    const ref = doc(userCol(userId, 'templates'));
    batch.set(ref, t);
  }
  await batch.commit();
}

// ============================================
// SETTINGS
// ============================================

export async function getUserSettings(userId: string): Promise<UserSettings> {
  const ref = doc(db, 'users', userId, 'settings', 'current');
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    const defaults: UserSettings = { unit: 'kg', theme: 'system' };
    await setDoc(ref, defaults);
    return defaults;
  }
  return snap.data() as UserSettings;
}

export async function updateUserSettings(userId: string, settings: Partial<UserSettings>): Promise<void> {
  const ref = doc(db, 'users', userId, 'settings', 'current');
  await setDoc(ref, settings, { merge: true });
}
