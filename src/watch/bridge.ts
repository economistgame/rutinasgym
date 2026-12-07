import { ActiveWorkout } from '../types';

/**
 * Contrato entre la app del móvil y las apps de reloj (Apple Watch, Wear OS, Amazfit).
 * Cada plataforma implementa este puente con su canal nativo:
 *  - Apple Watch: WatchConnectivity (módulo nativo Swift)
 *  - Wear OS: Wearable Data Layer API (módulo nativo Kotlin)
 *  - Amazfit/Zepp OS: Zepp OS app-side messaging
 * Mientras no haya módulos nativos instalados, se usa NoopBridge.
 */
export type WatchEvent =
  | { type: 'set-done'; exerciseIndex: number; setIndex: number }
  | { type: 'skip-rest' }
  | { type: 'heart-rate'; bpm: number };

export interface WatchBridge {
  /** Envía al reloj el estado actual (ejercicio, serie, descanso). */
  pushState(state: {
    workout: ActiveWorkout | null;
    restEndsAt: number | null;
  }): void;
  /** Escucha eventos del reloj (serie completada, pulso...). */
  subscribe(listener: (e: WatchEvent) => void): () => void;
}

export const NoopBridge: WatchBridge = {
  pushState() {},
  subscribe() {
    return () => {};
  },
};

export let watchBridge: WatchBridge = NoopBridge;
export const setWatchBridge = (b: WatchBridge) => {
  watchBridge = b;
};
