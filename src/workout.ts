import { ActiveWorkout, ExerciseLog, Routine, SetLog, WorkoutLog } from './types';

/** 1RM estimado (Epley). */
export const e1rm = (weight: number, reps: number) => (reps <= 1 ? weight : weight * (1 + reps / 30));

/** Series que cuentan para volumen, récords y músculos (los calentamientos no). */
export const isWork = (s: SetLog) => s.type !== 'warmup';

export const dayKey = (t: number) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const byDateDesc = (workouts: WorkoutLog[]) => [...workouts].sort((a, b) => b.startedAt - a.startedAt);

/** Último registro de un ejercicio para precargar peso/reps. */
export function lastSets(workouts: WorkoutLog[], exerciseId: string) {
  for (const w of byDateDesc(workouts)) {
    const e = w.exercises.find((x) => x.exerciseId === exerciseId);
    if (e && e.sets.some((s) => s.done)) return e.sets.filter((s) => s.done);
  }
  return null;
}

/** Última nota escrita para un ejercicio (se recuerda en el siguiente entreno). */
export function lastNote(workouts: WorkoutLog[], exerciseId: string): string | undefined {
  for (const w of byDateDesc(workouts)) {
    const e = w.exercises.find((x) => x.exerciseId === exerciseId);
    if (e?.note?.trim()) return e.note;
  }
  return undefined;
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
      note: lastNote(workouts, re.exerciseId),
      sets: Array.from({ length: re.sets }, (_, i) => {
        const p = prev?.[i] ?? prev?.[prev.length - 1];
        return { reps: p?.reps ?? re.reps, weight: p?.weight ?? 0, done: false, type: prev?.[i]?.type };
      }),
    };
  });
  return { routineName: routine?.name ?? 'Entreno libre', startedAt: Date.now(), exercises };
}

/** Repite un entreno pasado: mismos ejercicios, series, pesos y reps, todo sin completar. */
export function buildFromWorkout(w: WorkoutLog): ActiveWorkout {
  return {
    routineName: w.routineName,
    name: w.name,
    gym: w.gym,
    startedAt: Date.now(),
    exercises: w.exercises.map((e) => ({
      exerciseId: e.exerciseId,
      name: e.name,
      note: e.note,
      sets: e.sets.map((s) => ({ reps: s.reps, weight: s.weight, done: false, type: s.type })),
    })),
  };
}

// ---------------------------------------------------------------------------
// Récords personales
// ---------------------------------------------------------------------------

export type PRKind = 'weight' | 'e1rm' | 'volume';
export type Best = { weight: number; e1rm: number; volume: number };
export const PR_LABEL: Record<PRKind, string> = {
  weight: 'Peso máximo',
  e1rm: '1RM estimado',
  volume: 'Mejor volumen de serie',
};

const counts = (s: SetLog) => s.done && isWork(s) && s.weight > 0 && s.reps > 0;

export function prKinds(best: Best, s: SetLog): PRKind[] {
  if (!counts(s)) return [];
  const out: PRKind[] = [];
  if (s.weight > best.weight) out.push('weight');
  if (e1rm(s.weight, s.reps) > best.e1rm + 1e-9) out.push('e1rm');
  if (s.weight * s.reps > best.volume) out.push('volume');
  return out;
}

export function mergeBest(best: Best, s: SetLog): Best {
  if (!counts(s)) return best;
  return {
    weight: Math.max(best.weight, s.weight),
    e1rm: Math.max(best.e1rm, e1rm(s.weight, s.reps)),
    volume: Math.max(best.volume, s.weight * s.reps),
  };
}

const ZERO: Best = { weight: 0, e1rm: 0, volume: 0 };

/** Mejores marcas de un ejercicio en todo el historial; null si nunca se ha hecho con peso. */
export function bestOf(workouts: WorkoutLog[], exerciseId: string): Best | null {
  let best: Best | null = null;
  for (const w of workouts)
    for (const e of w.exercises)
      if (e.exerciseId === exerciseId)
        for (const s of e.sets) if (counts(s)) best = mergeBest(best ?? ZERO, s);
  return best;
}

/**
 * Récords de cada serie guardada, reconstruidos cronológicamente.
 * La primera vez que se hace un ejercicio fija la base y no cuenta como récord.
 * Clave: `${workoutId}:${ejercicioIdx}:${serieIdx}`
 */
export function computePRs(workouts: WorkoutLog[]): Map<string, PRKind[]> {
  const out = new Map<string, PRKind[]>();
  const best: Record<string, Best> = {};
  for (const w of [...workouts].sort((a, b) => a.startedAt - b.startedAt)) {
    w.exercises.forEach((e, ei) => {
      const hasBase = !!best[e.exerciseId];
      let run = best[e.exerciseId] ?? ZERO;
      e.sets.forEach((s, si) => {
        const kinds = hasBase ? prKinds(run, s) : [];
        if (kinds.length) out.set(`${w.id}:${ei}:${si}`, kinds);
        run = mergeBest(run, s);
      });
      if (run !== ZERO) best[e.exerciseId] = run;
    });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Estadísticas
// ---------------------------------------------------------------------------

/** Series de trabajo por grupo muscular desde `since` (ms). */
export function setsByMuscle(
  workouts: WorkoutLog[],
  muscleOf: (exerciseId: string) => string,
  since: number,
): { muscle: string; sets: number }[] {
  const acc: Record<string, number> = {};
  for (const w of workouts) {
    if (w.startedAt < since) continue;
    for (const e of w.exercises) {
      const n = e.sets.filter((s) => s.done && isWork(s)).length;
      if (n) acc[muscleOf(e.exerciseId)] = (acc[muscleOf(e.exerciseId)] ?? 0) + n;
    }
  }
  return Object.entries(acc)
    .map(([muscle, sets]) => ({ muscle, sets }))
    .sort((a, b) => b.sets - a.sets);
}

/** Entrenos en los que aparece un ejercicio, del más reciente al más antiguo. */
export function exerciseHistory(workouts: WorkoutLog[], exerciseId: string) {
  return byDateDesc(workouts).flatMap((w) =>
    w.exercises
      .map((e, ei) => ({ w, e, ei }))
      .filter((x) => x.e.exerciseId === exerciseId && x.e.sets.length > 0),
  );
}

/** Mejor 1RM estimado de cada sesión, en orden cronológico (para las gráficas). */
export function e1rmSeries(workouts: WorkoutLog[], exerciseId: string): { t: number; value: number }[] {
  return [...workouts]
    .sort((a, b) => a.startedAt - b.startedAt)
    .flatMap((w) => {
      const e = w.exercises.find((x) => x.exerciseId === exerciseId);
      if (!e) return [];
      const best = Math.max(0, ...e.sets.filter(counts).map((s) => e1rm(s.weight, s.reps)));
      return best > 0 ? [{ t: w.startedAt, value: best }] : [];
    });
}
