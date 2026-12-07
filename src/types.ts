export type Exercise = { id: string; name: string; muscle: string; equipment?: string; image?: string };
export type RoutineExercise = { exerciseId: string; sets: number; reps: number };
export type Routine = { id: string; name: string; exercises: RoutineExercise[] };
export type SetLog = { reps: number; weight: number; done: boolean };
export type ExerciseLog = { exerciseId: string; name: string; sets: SetLog[] };
export type WorkoutLog = {
  id: string;
  routineName: string;
  gym?: string;
  startedAt: number;
  endedAt: number;
  exercises: ExerciseLog[];
};
export type ActiveWorkout = {
  routineName: string;
  gym?: string;
  startedAt: number;
  exercises: ExerciseLog[];
};
