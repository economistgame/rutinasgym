import React, { createContext, useContext, useMemo } from 'react';
import { useStore } from './store';

export type Colors = {
  bg: string;
  card: string;
  border: string;
  text: string;
  muted: string;
  accent: string;
  onAccent: string;
  good: string;
  danger: string;
};

export const ACCENTS = ['#2563eb', '#16a34a', '#ea580c', '#9333ea', '#e11d48', '#0f766e'];
export const radius = 14;

const light: Omit<Colors, 'accent'> = {
  bg: '#ffffff',
  card: '#f5f6f8',
  border: '#e4e7ec',
  text: '#101828',
  muted: '#667085',
  onAccent: '#ffffff',
  good: '#16a34a',
  danger: '#dc2626',
};

const dark: Omit<Colors, 'accent'> = {
  bg: '#0f1115',
  card: '#1a1d24',
  border: '#2a2e38',
  text: '#f2f4f8',
  muted: '#8b93a3',
  onAccent: '#ffffff',
  good: '#3ecf8e',
  danger: '#ff5d5d',
};

type ThemeCtx = { colors: Colors; mode: 'light' | 'dark' };
const Ctx = createContext<ThemeCtx>({ colors: { ...light, accent: ACCENTS[0] }, mode: 'light' });

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { theme, accent } = useStore();
  const value = useMemo<ThemeCtx>(
    () => ({ mode: theme, colors: { ...(theme === 'dark' ? dark : light), accent } }),
    [theme, accent],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useTheme = () => useContext(Ctx);

/** Crea estilos que se recalculan cuando cambia el tema. */
export function useStyles<T>(factory: (c: Colors) => T): T {
  const { colors } = useTheme();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => factory(colors), [colors]);
}
