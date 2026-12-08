import { useNavigation } from '@react-navigation/native';
import React, { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { ExerciseImage } from '../components/ExerciseImage';
import { NumInput } from '../components/NumInput';
import { Screen } from '../components/Screen';
import { Button, Card, useUI } from '../components/ui';
import { fmtDate, fmtDuration, fmtLongDay, MONTHS, pad } from '../format';
import { useStore, volume } from '../store';
import { Colors, useStyles, useTheme } from '../theme';
import { SetType, WorkoutLog } from '../types';
import { PRKind, buildFromWorkout, computePRs, dayKey } from '../workout';

const WEEK = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const PAGE = 30;

export function HomeScreen() {
  const nav = useNavigation<any>();
  const ui = useUI();
  const { colors } = useTheme();
  const st = useStyles(makeStyles);
  const { workouts, active } = useStore();

  const today = new Date();
  const [calOpen, setCalOpen] = useState(false);
  const [cursor, setCursor] = useState({ y: today.getFullYear(), m: today.getMonth() });
  const [selected, setSelected] = useState<string | null>(null);
  const [shown, setShown] = useState(PAGE);

  const byDay = useMemo(() => {
    const map: Record<string, WorkoutLog[]> = {};
    workouts.forEach((w) => (map[dayKey(w.startedAt)] ??= []).push(w));
    return map;
  }, [workouts]);

  const prs = useMemo(() => computePRs(workouts), [workouts]);
  const sorted = useMemo(() => [...workouts].sort((a, b) => b.startedAt - a.startedAt), [workouts]);
  const list = selected ? [...(byDay[selected] ?? [])].sort((a, b) => b.startedAt - a.startedAt) : sorted.slice(0, shown);

  const first = new Date(cursor.y, cursor.m, 1);
  const offset = (first.getDay() + 6) % 7; // lunes = 0
  const daysInMonth = new Date(cursor.y, cursor.m + 1, 0).getDate();
  const cells = [...Array(offset).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  const move = (d: number) =>
    setCursor((c) => {
      const dt = new Date(c.y, c.m + d, 1);
      return { y: dt.getFullYear(), m: dt.getMonth() };
    });

  return (
    <Screen>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, gap: 12 }}>
        <View style={st.header}>
          <Text style={[ui.h1, { flex: 1 }]}>Inicio</Text>
          <Pressable
            onPress={() => setCalOpen((v) => !v)}
            style={[st.iconBtn, calOpen && { backgroundColor: colors.accent, borderColor: colors.accent }]}
            accessibilityLabel="Mostrar calendario"
          >
            <Text style={{ fontSize: 18 }}>📅</Text>
          </Pressable>
          <Pressable onPress={() => nav.navigate('Rutinas')} style={st.addBtn}>
            <Text style={{ color: colors.onAccent, fontWeight: '700' }}>+ Entrenar</Text>
          </Pressable>
        </View>

        {active && (
          <Card style={{ borderColor: colors.accent }}>
            <Text style={ui.h2}>Entreno en curso</Text>
            <Text style={[ui.muted, { marginBottom: 10 }]}>
              {active.name || active.routineName}
              {active.gym ? ` · ${active.gym}` : ''}
            </Text>
            <Button title="Continuar" onPress={() => nav.navigate('Workout')} />
          </Card>
        )}

        {calOpen && (
          <Card>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <Pressable onPress={() => move(-1)} hitSlop={10}>
                <Text style={st.nav}>‹</Text>
              </Pressable>
              <Text style={ui.h2}>
                {MONTHS[cursor.m]} {cursor.y}
              </Text>
              <Pressable onPress={() => move(1)} hitSlop={10}>
                <Text style={st.nav}>›</Text>
              </Pressable>
            </View>
            <View style={st.grid}>
              {WEEK.map((d) => (
                <Text key={d} style={[st.cell, ui.muted, { textAlign: 'center' }]}>
                  {d}
                </Text>
              ))}
              {cells.map((d, i) => {
                if (d === null) return <View key={i} style={st.cell} />;
                const key = `${cursor.y}-${pad(cursor.m + 1)}-${pad(d)}`;
                const has = !!byDay[key];
                const sel = selected === key;
                return (
                  <Pressable key={i} style={st.cell} onPress={() => setSelected(sel ? null : key)}>
                    <View
                      style={[
                        st.day,
                        has && { backgroundColor: colors.accent },
                        sel && { borderWidth: 2, borderColor: colors.text },
                      ]}
                    >
                      <Text style={{ color: has ? colors.onAccent : colors.text }}>{d}</Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </Card>
        )}

        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={[ui.h2, { flex: 1 }]}>{selected ? fmtLongDay(selected) : 'Últimos entrenos'}</Text>
          {selected && (
            <Pressable onPress={() => setSelected(null)} hitSlop={8}>
              <Text style={{ color: colors.accent, fontWeight: '600' }}>Ver todos</Text>
            </Pressable>
          )}
        </View>

        {list.length === 0 && (
          <Text style={ui.muted}>
            {selected ? 'No hay entrenos ese día.' : 'Todavía no has registrado ningún entreno. Pulsa "+ Entrenar" para empezar.'}
          </Text>
        )}
        {list.map((w) => (
          <WorkoutCard key={w.id} w={w} prs={prs} />
        ))}
        {!selected && sorted.length > shown && <Button title="Ver más" kind="ghost" onPress={() => setShown((n) => n + PAGE)} />}
      </ScrollView>
    </Screen>
  );
}

function WorkoutCard({ w, prs }: { w: WorkoutLog; prs: Map<string, PRKind[]> }) {
  const nav = useNavigation<any>();
  const ui = useUI();
  const { colors } = useTheme();
  const st = useStyles(makeStyles);
  const { exerciseById, update, active } = useStore();
  const [open, setOpen] = useState(false);
  const prCount = w.exercises.reduce((n, e, ei) => n + e.sets.filter((_, si) => prs.has(`${w.id}:${ei}:${si}`)).length, 0);

  const repeat = () => {
    const go = () => {
      update((s) => ({ ...s, active: buildFromWorkout(w) }));
      nav.navigate('Workout');
    };
    if (active) {
      Alert.alert('Ya hay un entreno en curso', '¿Descartarlo y repetir este?', [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Descartar', style: 'destructive', onPress: go },
      ]);
    } else go();
  };

  const title = w.name?.trim() || w.routineName;
  const sets = w.exercises.reduce((n, e) => n + e.sets.length, 0);
  const patch = (p: Partial<WorkoutLog>) =>
    update((s) => ({ ...s, workouts: s.workouts.map((x) => (x.id === w.id ? { ...x, ...p } : x)) }));

  const remove = () =>
    Alert.alert('Eliminar entreno', `¿Borrar "${title}"? No se puede deshacer.`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => update((s) => ({ ...s, workouts: s.workouts.filter((x) => x.id !== w.id) })) },
    ]);

  return (
    <Card>
      <Pressable onPress={() => setOpen((v) => !v)}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1 }}>
            <Text style={ui.h2}>{title}{prCount ? `  🏆 ${prCount}` : ''}</Text>
            <Text style={ui.muted}>
              {fmtDate(w.startedAt)}
              {w.gym ? ` · ${w.gym}` : ''}
            </Text>
          </View>
          <Text style={{ color: colors.muted, fontSize: 18 }}>{open ? '▴' : '▾'}</Text>
        </View>
        <View style={st.stats}>
          <Stat label="Tiempo" value={fmtDuration(w.endedAt - w.startedAt)} />
          <Stat label="LPM medio" value={w.avgHr ? `${w.avgHr}` : '—'} />
          <Stat label="Series" value={`${sets}`} />
        </View>
      </Pressable>

      {open && (
        <View style={{ marginTop: 12, gap: 12 }}>
          {w.exercises.map((e, i) => (
            <View key={i}>
              <Pressable
                onPress={() => nav.navigate('ExerciseDetail', { id: e.exerciseId })}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 6 }}
              >
                <ExerciseImage exercise={exerciseById(e.exerciseId)} size={32} />
                <Text style={[ui.text, { fontWeight: '700', flex: 1 }]}>{e.name}</Text>
                <Text style={{ color: colors.muted }}>›</Text>
              </Pressable>
              {e.sets.map((s, j) => {
                const t: SetType = s.type ?? 'normal';
                const tag = t === 'warmup' ? 'W' : t === 'drop' ? 'D' : t === 'failure' ? 'F' : '';
                return (
                  <View key={j} style={st.setRow}>
                    <Text style={[ui.muted, { width: 28 }]}>{j + 1}</Text>
                    <Text style={[ui.text, { flex: 1 }]}>
                      {s.weight} kg × {s.reps}
                      {tag ? `  (${tag})` : ''}
                      {s.rpe ? `  · RPE ${s.rpe}` : ''}
                    </Text>
                    {prs.has(`${w.id}:${i}:${j}`) ? <Text>🏆</Text> : null}
                  </View>
                );
              })}
              {e.note?.trim() ? <Text style={[ui.muted, { fontStyle: 'italic', paddingLeft: 42, marginTop: 2 }]}>{e.note}</Text> : null}
            </View>
          ))}
          <Text style={ui.muted}>Volumen total: {Math.round(volume(w))} kg</Text>

          <View style={st.editBox}>
            <Text style={[ui.muted, { marginBottom: 6 }]}>Nombre del entreno</Text>
            <TextInput
              style={st.input}
              defaultValue={w.name ?? w.routineName}
              placeholder={w.routineName}
              placeholderTextColor={colors.muted}
              onEndEditing={(ev) => {
                const t = ev.nativeEvent.text.trim();
                patch({ name: t && t !== w.routineName ? t : undefined });
              }}
            />
            <Text style={[ui.muted, { marginTop: 10, marginBottom: 6 }]}>LPM medio (se rellena solo si el reloj lo envía)</Text>
            <NumInput value={w.avgHr ?? 0} onChange={(n) => patch({ avgHr: n > 0 ? Math.round(n) : undefined })} />
          </View>
          <Button title="Repetir este entreno" onPress={repeat} />
          <Button title="Eliminar entreno" kind="danger" onPress={remove} />
        </View>
      )}
    </Card>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  const ui = useUI();
  return (
    <View style={{ flex: 1 }}>
      <Text style={ui.muted}>{label}</Text>
      <Text style={[ui.h2, { marginTop: 2 }]}>{value}</Text>
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    iconBtn: {
      width: 42,
      height: 42,
      borderRadius: 21,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.card,
    },
    addBtn: { backgroundColor: colors.accent, paddingHorizontal: 14, height: 42, borderRadius: 21, justifyContent: 'center' },
    nav: { color: colors.text, fontSize: 28, paddingHorizontal: 12 },
    grid: { flexDirection: 'row', flexWrap: 'wrap' },
    cell: { width: `${100 / 7}%`, alignItems: 'center', paddingVertical: 4 },
    day: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
    stats: { flexDirection: 'row', marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.border },
    setRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 2, paddingLeft: 42 },
    editBox: { padding: 12, borderRadius: 12, backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border },
    input: {
      backgroundColor: colors.card,
      color: colors.text,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: 12,
      paddingVertical: 10,
      fontSize: 15,
    },
  });
