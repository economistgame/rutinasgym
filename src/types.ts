export type Exercise = { id: string; name: string; muscle: string; equipment?: string; image?: string; gyms?: string[] };
export type RoutineExercise = { exerciseId: string; sets: number; reps: number };
export type Routine = { id: string; name: string; exercises: RoutineExercise[] };
export type SetLog = { reps: number; weight: number; done: boolean };
export type ExerciseLog = { exerciseId: string; name: string; sets: SetLog[] };
export type WorkoutLog = {
  id: string;
  routineName: string;
  name?: string; // nombre elegido por el usuario; por defecto, la rutina
  gym?: string;
  avgHr?: number; // pulsaciones medias (LPM)
  startedAt: number;
  endedAt: number;
  exercises: ExerciseLog[];
};
export type ActiveWorkout = {
  routineName: string;
  name?: string;
  gym?: string;
  hrSum?: number;
  hrCount?: number;
  startedAt: number;
  exercises: ExerciseLog[];
};

/** Cambios del usuario sobre un ejercicio (del catálogo o propio). gyms vacío/ausente = disponible en todos. */
export type ExerciseEdit = { name?: string; muscle?: string; gyms?: string[] };
