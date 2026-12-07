export type Exercise = { id: string; name: string; muscle: string; equipment?: string };
export type RoutineExercise = { exerciseId: string; sets: number; reps: number };
export type Routine = { id: string; name: string; exercises: RoutineExercise[] };
export type SetLog = { reps: number; weight: number; done: boolean };
export type ExerciseLog = { exerciseId: string; name: string; sets: SetLog[] };
export type WorkoutLog = {
  id: string;
  routineName: string;
  startedAt: number;
  endedAt: number;
  exercises: ExerciseLog[];
};
export type ActiveWorkout = {
  routineName: string;
  startedAt: number;
  exercises: ExerciseLog[];
};
