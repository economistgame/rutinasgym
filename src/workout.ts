import { ActiveWorkout, ExerciseLog, Routine, WorkoutLog } from './types';

/** Último registro de un ejercicio para precargar peso/reps. */
export function lastSets(workouts: WorkoutLog[], exerciseId: string) {
  for (const w of [...workouts].sort((a, b) => b.startedAt - a.startedAt)) {
    const e = w.exercises.find((x) => x.exerciseId === exerciseId);
    if (e && e.sets.some((s) => s.done)) return e.sets.filter((s) => s.done);
  }
  return null;
}

export function buildActive(
  routine: Routine | null,
  workouts: WorkoutLog[],
  nameOf: (id: string) => string,
): ActiveWorkout {
  const exercises: ExerciseLog[] = (routine?.exercises ?? []).map((re) => {
    const prev = lastSets(workouts, re.exerciseId);
    return {
      exerciseId: re.exerciseId,
      name: nameOf(re.exerciseId),
      sets: Array.from({ length: re.sets }, (_, i) => ({
        reps: prev?.[i]?.reps ?? prev?.[prev.length - 1]?.reps ?? re.reps,
        weight: prev?.[i]?.weight ?? prev?.[prev.length - 1]?.weight ?? 0,
        done: false,
      })),
    };
  });
  return { routineName: routine?.name ?? 'Entreno libre', startedAt: Date.now(), exercises };
}

export const dayKey = (t: number) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
