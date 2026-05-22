import type { Category, Movement, Template, TemplateEntry } from '@/types';

type MovementSeed = Omit<Movement, 'id'>;

function m(name: string, category: Category): MovementSeed {
  return { name, category, isCustom: false };
}

export const DEFAULT_MOVEMENTS: MovementSeed[] = [
  // Legs
  m('Squat', 'Legs'), m('Front Squat', 'Legs'), m('Hack Squat', 'Legs'),
  m('Leg Press', 'Legs'), m('Romanian Deadlift', 'Legs'), m('Walking Lunge', 'Legs'),
  m('Bulgarian Split Squat', 'Legs'), m('Leg Extension', 'Legs'), m('Leg Curl', 'Legs'),
  m('Hip Thrust', 'Legs'), m('Calf Raise', 'Legs'), m('Goblet Squat', 'Legs'),
  // Back
  m('Deadlift', 'Back'), m('Barbell Row', 'Back'), m('Dumbbell Row', 'Back'),
  m('Seated Cable Row', 'Back'), m('T-Bar Row', 'Back'), m('Pull-Up', 'Back'),
  m('Chin-Up', 'Back'), m('Lat Pulldown', 'Back'), m('Face Pull', 'Back'),
  m('Shrug', 'Back'),
  // Chest
  m('Bench Press', 'Chest'), m('Incline Bench Press', 'Chest'), m('Dumbbell Bench Press', 'Chest'),
  m('Incline Dumbbell Press', 'Chest'), m('Cable Fly', 'Chest'), m('Dumbbell Fly', 'Chest'),
  m('Chest Dip', 'Chest'), m('Push-Up', 'Chest'), m('Machine Chest Press', 'Chest'),
  // Shoulders
  m('Overhead Press', 'Shoulders'), m('Dumbbell Shoulder Press', 'Shoulders'),
  m('Arnold Press', 'Shoulders'), m('Lateral Raise', 'Shoulders'),
  m('Front Raise', 'Shoulders'), m('Reverse Fly', 'Shoulders'), m('Upright Row', 'Shoulders'),
  // Arms
  m('Barbell Curl', 'Arms'), m('Dumbbell Curl', 'Arms'), m('Hammer Curl', 'Arms'),
  m('Preacher Curl', 'Arms'), m('Cable Curl', 'Arms'), m('Tricep Pushdown', 'Arms'),
  m('Overhead Tricep Extension', 'Arms'), m('Skull Crusher', 'Arms'),
  m('Close-Grip Bench Press', 'Arms'), m('Tricep Dip', 'Arms'),
  // Core
  m('Plank', 'Core'), m('Hanging Leg Raise', 'Core'), m('Cable Crunch', 'Core'),
  m('Ab Wheel Rollout', 'Core'), m('Dead Bug', 'Core'), m('Russian Twist', 'Core'),
  m('Decline Sit-Up', 'Core'),
  // Cardio
  m('Running', 'Cardio'), m('Rowing Machine', 'Cardio'), m('Stationary Bike', 'Cardio'),
  m('Jump Rope', 'Cardio'), m('Stair Climber', 'Cardio'),
];

function te(movementName: string, reps: number, weight: number): TemplateEntry {
  return { movementName, reps, weight, unit: 'kg' };
}

export const DEFAULT_TEMPLATES: Omit<Template, 'id'>[] = [
  {
    name: 'Majestic Push',
    entries: [
      te('Bench Press', 5, 80), te('Incline Dumbbell Press', 10, 28),
      te('Overhead Press', 8, 50), te('Lateral Raise', 12, 10),
      te('Tricep Pushdown', 12, 25), te('Cable Fly', 12, 15),
    ],
    createdAt: Date.now(),
    order: 0,
  },
  {
    name: 'Majestic Pull',
    entries: [
      te('Deadlift', 5, 120), te('Barbell Row', 8, 70),
      te('Pull-Up', 8, 0), te('Face Pull', 15, 15),
      te('Barbell Curl', 10, 30), te('Hammer Curl', 10, 14),
    ],
    createdAt: Date.now(),
    order: 1,
  },
  {
    name: 'Majestic Legs',
    entries: [
      te('Squat', 5, 100), te('Romanian Deadlift', 10, 80),
      te('Leg Press', 12, 150), te('Leg Curl', 12, 35),
      te('Leg Extension', 12, 40), te('Calf Raise', 15, 60),
    ],
    createdAt: Date.now(),
    order: 2,
  },
];
