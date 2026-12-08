export type Exercise = {
  id: string;
  name: string;
  muscle: string;
  equipment?: string;
  image?: string;
  gyms?: string[];
  rest?: number; // descanso propio de este ejercicio (s); si falta, se usa el general
};
export type RoutineExercise = { exerciseId: string; sets: number; reps: number };
export type Routine = { id: string; name: string; folder?: string; exercises: RoutineExercise[] };
export type SetType = 'normal' | 'warmup' | 'drop' | 'failure';
export type SetLog = { reps: number; weight: number; done: boolean; type?: SetType; rpe?: number };
export type ExerciseLog = { exerciseId: string; name: string; note?: string; sets: SetLog[] };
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
export type ExerciseEdit = { name?: string; muscle?: string; gyms?: string[]; rest?: number };
