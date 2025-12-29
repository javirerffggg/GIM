export interface Phase {
  id: number;
  title: string;
  subtitle?: string;
  start: string;
  end: string;
  rir: string;
  volume: number; // 1.0 is 100%, 0.5 is 50%
  color: string;
  calories: string;
  cardio: string;
  protein: string;
  focus: string;
}

export interface Routine {
  id: 'push' | 'pull' | 'legs';
  name: string;
  exercises: string[];
}

export interface ExerciseLog {
  weight: string;
  reps: string;
  done: boolean;
}

export interface WorkoutSession {
  date: string;
  routineId: string;
  exercises: Record<string, ExerciseLog>;
  energyLevel?: number;
}

export interface DailyLog {
  date: string;
  weight?: number;
  energy?: number; // 1-5
  sleep?: number;  // 1-5
  stress?: number; // 1-5
}

// Alias for backward compatibility if needed, but we use DailyLog now
export type WeightLog = DailyLog;

export type Tab = 'dashboard' | 'workout' | 'plan' | 'stats';