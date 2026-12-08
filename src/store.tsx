import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { CATALOG_EXERCISES, DEFAULT_EXERCISES } from './exercises';
import { ActiveWorkout, Exercise, ExerciseEdit, Routine, WorkoutLog } from './types';

type State = {
  routines: Routine[];
  workouts: WorkoutLog[];
  customExercises: Exercise[];
  restSeconds: number;
  active: ActiveWorkout | null;
  theme: 'light' | 'dark';
  accent: string;
  gyms: string[];
  lastGym: string;
  exerciseEdits: Record<string, ExerciseEdit>;
};

const KEY = 'entrenos:v1';
const initial: State = {
  routines: [],
  workouts: [],
  customExercises: [],
  restSeconds: 90,
  active: null,
  theme: 'light',
  accent: '#2563eb',
  gyms: [],
  lastGym: '',
  exerciseEdits: {},
};

type Ctx = State & {
  ready: boolean;
  exercises: Exercise[];
  exerciseName: (id: string) => string;
  exerciseById: (id: string) => Exercise | undefined;
  update: (fn: (s: State) => State) => void;
};

const StoreCtx = createContext<Ctx | null>(null);

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(initial);
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setState({ ...initial, ...JSON.parse(raw) });
      })
      .catch(() => {})
      .finally(() => {
        loaded.current = true;
        setReady(true);
      });
  }, []);

  useEffect(() => {
    if (loaded.current) AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
  }, [state]);

  const update = useCallback((fn: (s: State) => State) => setState(fn), []);
  const exercises = useMemo(
    () =>
      [...DEFAULT_EXERCISES, ...state.customExercises, ...CATALOG_EXERCISES].map((e) => {
        const ed = state.exerciseEdits[e.id];
        return ed ? { ...e, ...ed } : e;
      }),
    [state.customExercises, state.exerciseEdits],
  );
  const byId = useMemo(() => new Map(exercises.map((e) => [e.id, e] as const)), [exercises]);
  const exerciseById = useCallback((id: string) => byId.get(id), [byId]);
  const exerciseName = useCallback((id: string) => byId.get(id)?.name ?? id, [byId]);

  return (
    <StoreCtx.Provider value={{ ...state, ready, exercises, exerciseName, exerciseById, update }}>
      {children}
    </StoreCtx.Provider>
  );
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('StoreProvider missing');
  return c;
}

/** Estimated 1RM (Epley) */
export const e1rm = (weight: number, reps: number) => (reps <= 1 ? weight : weight * (1 + reps / 30));
export const volume = (w: WorkoutLog) =>
  w.exercises.reduce(
    (a, e) => a + e.sets.filter((s) => s.done).reduce((b, s) => b + s.reps * s.weight, 0),
    0,
  );
