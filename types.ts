export enum Difficulty {
  Easy = 'Easy',
  Medium = 'Medium',
  Hard = 'Hard',
}

export interface Subject {
  id: string;
  name: string;
  examDate: string; // YYYY-MM-DD
  difficulty: Difficulty;
  color: string;
}

export interface StudySession {
  id: string;
  subjectId: string;
  date: string; // YYYY-MM-DD
  durationMinutes: number;
  topic: string;
  completed: boolean;
}

export interface DailyPlan {
  date: string;
  sessions: StudySession[];
}

export interface PlannerState {
  subjects: Subject[];
  sessions: StudySession[];
}

// Colors for subjects to make the UI pop
export const SUBJECT_COLORS = [
  '#3b82f6', // blue-500
  '#ef4444', // red-500
  '#10b981', // emerald-500
  '#f59e0b', // amber-500
  '#8b5cf6', // violet-500
  '#ec4899', // pink-500
  '#06b6d4', // cyan-500
  '#f97316', // orange-500
];
