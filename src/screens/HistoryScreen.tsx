import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Card, useUI } from '../components/ui';
import { useStore, volume } from '../store';
import { Colors, useStyles, useTheme } from '../theme';
import { dayKey } from '../workout';

const DAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const MONTHS = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];

export function HistoryScreen() {
  const ui = useUI();
  const { colors } = useTheme();
  const st = useStyles(makeStyles);
  const { workouts } = useStore();
  const today = new Date();
  const [cursor, setCursor] = useState({ y: today.getFullYear(), m: today.getMonth() });
  const [selected, setSelected] = useState<string | null>(dayKey(Date.now()));

  const byDay = useMemo(() => {
    const map: Record<string, typeof workouts> = {};
    workouts.forEach((w) => (map[dayKey(w.startedAt)] ??= []).push(w));
    return map;
  }, [workouts]);

  const first = new Date(cursor.y, cursor.m, 1);
  const offset = (first.getDay() + 6) % 7; // lunes = 0
  const daysInMonth = new Date(cursor.y, cursor.m + 1, 0).getDate();
  const cells = [...Array(offset).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];

  const move = (d: number) =>
    setCursor((c) => {
      const dt = new Date(c.y, c.m + d, 1);
      return { y: dt.getFullYear(), m: dt.getMonth() };
    });

  const shown = selected ? byDay[selected] ?? [] : [];
  const recent = [...workouts].sort((a, b) => b.startedAt - a.startedAt).slice(0, 20);
  const list = selected && byDay[selected] ? shown : selected ? [] : recent;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16, gap: 12 }}>
      <Text style={ui.h1}>Historial</Text>
      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
          <Pressable onPress={() => move(-1)}><Text style={st.nav}>‹</Text></Pressable>
          <Text style={ui.h2}>{MONTHS[cursor.m]} {cursor.y}</Text>
          <Pressable onPress={() => move(1)}><Text style={st.nav}>›</Text></Pressable>
        </View>
        <View style={st.grid}>
          {DAYS.map((d) => (
            <Text key={d} style={[st.cell, ui.muted, { textAlign: 'center' }]}>{d}</Text>
          ))}
          {cells.map((d, i) => {
            if (d === null) return <View key={i} style={st.cell} />;
            const key = `${cursor.y}-${String(cursor.m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            const has = !!byDay[key];
            const sel = selected === key;
            return (
              <Pressable key={i} style={st.cell} onPress={() => setSelected(sel ? null : key)}>
                <View style={[st.day, has && { backgroundColor: colors.accent }, sel && { borderWidth: 2, borderColor: colors.text }]}>
                  <Text style={{ color: has ? colors.onAccent : colors.text }}>{d}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </Card>

      <Text style={ui.h2}>{selected ? `Entrenos del ${selected}` : 'Últimos entrenos'}</Text>
      {list.length === 0 && <Text style={ui.muted}>No hay entrenos en este día.</Text>}
      {list.map((w) => (
        <Card key={w.id}>
          <Text style={ui.h2}>{w.routineName}</Text>
          <Text style={[ui.muted, { marginBottom: 6 }]}>
            {new Date(w.startedAt).toLocaleDateString('es-ES')}{w.gym ? ` · ${w.gym}` : ''} · {Math.max(1, Math.round((w.endedAt - w.startedAt) / 60000))} min · {Math.round(volume(w))} kg de volumen
          </Text>
          {w.exercises.map((e, i) => (
            <Text key={i} style={ui.text}>
              {e.name}: <Text style={{ color: colors.muted }}>{e.sets.map((s) => `${s.weight}×${s.reps}`).join('  ')}</Text>
            </Text>
          ))}
        </Card>
      ))}
    </ScrollView>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  nav: { color: colors.text, fontSize: 28, paddingHorizontal: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, alignItems: 'center', paddingVertical: 4 },
  day: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  });
