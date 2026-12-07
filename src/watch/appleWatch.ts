import { isSupported, updateApplicationContext, watchEvents } from 'react-native-watch-connectivity';
import { WatchBridge, WatchEvent } from './bridge';

/**
 * Protocolo móvil → reloj (application context, siempre el último estado):
 *   { v:1, ts, restEndsAt: number|null, workout: null | { name, exercises:[{name, sets:[{reps,weight,done}]}] } }
 * Protocolo reloj → móvil (mensajes):
 *   { type:'set-done', exerciseIndex, setIndex } | { type:'skip-rest' } | { type:'heart-rate', bpm }
 */
export const AppleWatchBridge: WatchBridge = {
  pushState({ workout, restEndsAt }) {
    if (!isSupported()) return;
    const ctx = {
      v: 1,
      ts: Date.now(),
      restEndsAt,
      workout: workout && {
        name: workout.routineName,
        exercises: workout.exercises.map((e) => ({
          name: e.name,
          sets: e.sets.map((s) => ({ reps: s.reps, weight: s.weight, done: s.done })),
        })),
      },
    };
    updateApplicationContext(ctx).catch(() => {
      // El reloj puede no estar emparejado o la app del reloj no instalada: no es un error para el entreno.
    });
  },

  subscribe(listener) {
    if (!isSupported()) return () => {};
    return watchEvents.on('message', (msg: any) => {
      if (!msg || typeof msg.type !== 'string') return;
      if (msg.type === 'set-done' && Number.isInteger(msg.exerciseIndex) && Number.isInteger(msg.setIndex)) {
        listener({ type: 'set-done', exerciseIndex: msg.exerciseIndex, setIndex: msg.setIndex } as WatchEvent);
      } else if (msg.type === 'skip-rest') {
        listener({ type: 'skip-rest' });
      } else if (msg.type === 'heart-rate' && typeof msg.bpm === 'number') {
        listener({ type: 'heart-rate', bpm: msg.bpm });
      }
    });
  },
};
