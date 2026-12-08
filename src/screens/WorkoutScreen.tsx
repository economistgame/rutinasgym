import { useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Chip } from '../components/Chip';
import { ExerciseImage } from '../components/ExerciseImage';
import { ExercisePicker } from '../components/ExercisePicker';
import { NumInput } from '../components/NumInput';
import { RestTimer } from '../components/RestTimer';
import { Button, Card, useUI } from '../components/ui';
import { uid, useStore } from '../store';
import { Colors, useStyles, useTheme } from '../theme';
import { ActiveWorkout, SetType } from '../types';
import { watchBridge } from '../watch/bridge';
import { PR_LABEL, bestOf, lastNote, lastSets, mergeBest, prKinds } from '../workout';

export function WorkoutScreen() {
  const nav = useNavigation<any>();
  const ui = useUI();
  const { colors } = useTheme();
  const st = useStyles(makeStyles);
  const { active, workouts, restSeconds, showRpe, gyms, exerciseName, exerciseById, update } = useStore();
  const [prMsg, setPrMsg] = useState<string | null>(null);
  const [addingGym, setAddingGym] = useState(false);
  const [gymText, setGymText] = useState('');
  const [restEndsAt, setRestEndsAt] = useState<number | null>(null);
  const [picking, setPicking] = useState(false);
  const clearRest = useCallback(() => setRestEndsAt(null), []);

  const setActive = useCallback(
    (fn: (a: ActiveWorkout) => ActiveWorkout) =>
      update((s) => (s.active ? { ...s, active: fn(s.active) } : s)),
    [update],
  );

  const markDone = useCallback(
    (ei: number, si: number) => {
      const ex = active?.exercises[ei];
      const cur = ex?.sets[si];
      if (!active || !ex || !cur) return;
      setActive((a) => ({
        ...a,
        exercises: a.exercises.map((e, i) =>
          i !== ei ? e : { ...e, sets: e.sets.map((x, j) => (j === si ? { ...x, done: !x.done } : x)) },
        ),
      }));
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});

      if (cur.done) {
        setRestEndsAt(null); // al desmarcar se cancela el descanso
        return;
      }
      const rest = exerciseById(ex.exerciseId)?.rest ?? restSeconds;
      setRestEndsAt(Date.now() + rest * 1000);

      // ¿Récord? La base es el historial; las series ya hechas hoy también cuentan.
      const base = bestOf(workouts, ex.exerciseId);
      if (base) {
        let run = base;
        active.exercises.forEach((e, i) =>
          e.sets.forEach((x, j) => {
            if (e.exerciseId === ex.exerciseId && !(i === ei && j === si)) run = mergeBest(run, x);
          }),
        );
        const kinds = prKinds(run, { ...cur, done: true });
        if (kinds.length) {
          setPrMsg(`🏆 ${ex.name}: ${kinds.map((k) => PR_LABEL[k]).join(' · ')}`);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        }
      }
    },
    [active, workouts, restSeconds, exerciseById, setActive],
  );

  useEffect(() => {
    if (!prMsg) return;
    const t = setTimeout(() => setPrMsg(null), 5000);
    return () => clearTimeout(t);
  }, [prMsg]);

  // Sincroniza con el reloj
  useEffect(() => {
    watchBridge.pushState({ workout: active, restEndsAt });
  }, [active, restEndsAt]);

  // Eventos desde el reloj
  useEffect(
    () =>
      watchBridge.subscribe((e) => {
        if (e.type === 'set-done') markDone(e.exerciseIndex, e.setIndex);
        if (e.type === 'skip-rest') setRestEndsAt(null);
        if (e.type === 'heart-rate' && e.bpm > 30 && e.bpm < 250) {
          setActive((a) => ({ ...a, hrSum: (a.hrSum ?? 0) + e.bpm, hrCount: (a.hrCount ?? 0) + 1 }));
        }
      }),
    [markDone, setActive],
  );

  if (!active) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, padding: 16 }}>
        <Text style={ui.muted}>No hay entreno en curso.</Text>
      </View>
    );
  }

  const finish = () => {
    const exercises = active.exercises
      .map((e) => ({ ...e, sets: e.sets.filter((s) => s.done) }))
      .filter((e) => e.sets.length > 0);
    if (exercises.length === 0) {
      return Alert.alert('Sin series completadas', 'Marca al menos una serie o descarta el entreno.');
    }
    update((s) => ({
      ...s,
      workouts: [
        ...s.workouts,
        {
          id: uid(),
          routineName: active.routineName,
          name: active.name?.trim() && active.name.trim() !== active.routineName ? active.name.trim() : undefined,
          avgHr: active.hrCount ? Math.round((active.hrSum ?? 0) / active.hrCount) : undefined,
          gym: active.gym,
          startedAt: active.startedAt,
          endedAt: Date.now(),
          exercises,
        },
      ],
      gyms: active.gym && !s.gyms.includes(active.gym) ? [...s.gyms, active.gym] : s.gyms,
      lastGym: active.gym ?? '',
      active: null,
    }));
    setRestEndsAt(null);
    nav.goBack();
  };

  const addGym = () => {
    const name = gymText.trim();
    if (!name) return;
    update((s) => ({
      ...s,
      gyms: s.gyms.includes(name) ? s.gyms : [...s.gyms, name],
      active: s.active ? { ...s.active, gym: name } : s.active,
    }));
    setGymText('');
    setAddingGym(false);
  };

  const discard = () =>
    Alert.alert('Descartar entreno', 'Se perderán las series de esta sesión.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Descartar',
        style: 'destructive',
        onPress: () => {
          update((s) => ({ ...s, active: null }));
          setRestEndsAt(null);
          nav.goBack();
        },
      },
    ]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <RestTimer
        endsAt={restEndsAt}
        onAdd={(sec) => setRestEndsAt((t) => (t ? t + sec * 1000 : t))}
        onSkip={clearRest}
      />
      {prMsg && (
        <Pressable onPress={() => setPrMsg(null)} style={st.prBanner}>
          <Text style={{ color: colors.onAccent, fontWeight: '700' }}>{prMsg}</Text>
        </Pressable>
      )}
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }} keyboardShouldPersistTaps="handled">
        <TextInput
          style={st.titleInput}
          value={active.name ?? active.routineName}
          onChangeText={(t) => setActive((a) => ({ ...a, name: t }))}
          placeholder="Nombre del entreno"
          placeholderTextColor={colors.muted}
        />

        <Card>
          <Text style={[ui.muted, { marginBottom: 8 }]}>Gimnasio</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {gyms.map((g) => (
              <Chip
                key={g}
                label={g}
                active={active.gym === g}
                onPress={() => setActive((a) => ({ ...a, gym: a.gym === g ? undefined : g }))}
              />
            ))}
            <Chip label={gyms.length ? '+ Otro' : '+ Añadir gimnasio'} onPress={() => setAddingGym((v) => !v)} />
          </ScrollView>
          {addingGym && (
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
              <TextInput
                style={st.gymInput}
                value={gymText}
                onChangeText={setGymText}
                placeholder="Nombre del gimnasio"
                placeholderTextColor={colors.muted}
                onSubmitEditing={addGym}
                autoFocus
              />
              <Button title="Añadir" onPress={addGym} />
            </View>
          )}
        </Card>

        {active.exercises.map((e, ei) => {
          const prev = lastSets(workouts, e.exerciseId);
          const exRest = exerciseById(e.exerciseId)?.rest ?? restSeconds;
          const patchSet = (si: number, p: Partial<ActiveWorkout['exercises'][number]['sets'][number]>) =>
            setActive((a) => ({
              ...a,
              exercises: a.exercises.map((ex, i) =>
                i !== ei ? ex : { ...ex, sets: ex.sets.map((q, j) => (j === si ? { ...q, ...p } : q)) },
              ),
            }));
          const setRest = (v: number) =>
            update((s2) => ({
              ...s2,
              exerciseEdits: {
                ...s2.exerciseEdits,
                [e.exerciseId]: { ...s2.exerciseEdits[e.exerciseId], rest: Math.min(600, Math.max(15, v)) },
              },
            }));
          let normalCount = 0;
          return (
            <Card key={ei}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <ExerciseImage exercise={exerciseById(e.exerciseId)} size={48} />
                <Text style={[ui.h2, { flex: 1 }]}>{e.name}</Text>
              </View>
              {prev && (
                <Text style={[ui.muted, { marginBottom: 8 }]}>
                  Última vez: {prev.map((s2) => `${s2.weight}kg×${s2.reps}`).join(' · ')}
                </Text>
              )}
              <TextInput
                style={st.noteInput}
                value={e.note ?? ''}
                onChangeText={(t) =>
                  setActive((a) => ({
                    ...a,
                    exercises: a.exercises.map((ex, i) => (i === ei ? { ...ex, note: t } : ex)),
                  }))
                }
                placeholder="Notas del ejercicio…"
                placeholderTextColor={colors.muted}
                multiline
              />
              <View style={st.head}>
                <Text style={[ui.muted, { width: 32, textAlign: 'center' }]}>Set</Text>
                <Text style={[ui.muted, { flex: 1, textAlign: 'center' }]}>Kg</Text>
                <Text style={[ui.muted, { flex: 1, textAlign: 'center' }]}>Reps</Text>
                {showRpe && <Text style={[ui.muted, { flex: 0.8, textAlign: 'center' }]}>RPE</Text>}
                <View style={{ width: 44 }} />
              </View>
              {e.sets.map((x, si) => {
                const t: SetType = x.type ?? 'normal';
                if (t === 'normal') normalCount += 1;
                const label = t === 'warmup' ? 'W' : t === 'drop' ? 'D' : t === 'failure' ? 'F' : String(normalCount);
                const badgeColor = t === 'warmup' ? '#ea580c' : t === 'drop' ? '#9333ea' : t === 'failure' ? colors.danger : colors.muted;
                const next: SetType = t === 'normal' ? 'warmup' : t === 'warmup' ? 'drop' : t === 'drop' ? 'failure' : 'normal';
                return (
                  <View key={si} style={[st.row, x.done && { opacity: 0.6 }]}>
                    <Pressable
                      onPress={() => patchSet(si, { type: next === 'normal' ? undefined : next })}
                      style={[st.badge, { borderColor: badgeColor }]}
                      accessibilityLabel="Cambiar tipo de serie"
                    >
                      <Text style={{ color: badgeColor, fontWeight: '800' }}>{label}</Text>
                    </Pressable>
                    <View style={{ flex: 1, alignItems: 'center' }}>
                      <NumInput decimal value={x.weight} onChange={(n) => patchSet(si, { weight: n })} />
                    </View>
                    <View style={{ flex: 1, alignItems: 'center' }}>
                      <NumInput value={x.reps} onChange={(n) => patchSet(si, { reps: n })} />
                    </View>
                    {showRpe && (
                      <View style={{ flex: 0.8, alignItems: 'center' }}>
                        <NumInput decimal value={x.rpe ?? 0} onChange={(n) => patchSet(si, { rpe: n > 0 ? Math.min(10, n) : undefined })} />
                      </View>
                    )}
                    <Pressable onPress={() => markDone(ei, si)} style={[st.check, x.done && { backgroundColor: colors.good }]}>
                      <Text style={{ color: colors.onAccent, fontWeight: '800' }}>✓</Text>
                    </Pressable>
                  </View>
                );
              })}
              <Text style={[ui.muted, { marginBottom: 8 }]}>Toca el número de serie: W calentamiento · D dropset · F al fallo</Text>

              <View style={st.restRow}>
                <Text style={ui.muted}>Descanso de este ejercicio</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Pressable style={st.stepBtn} onPress={() => setRest(exRest - 15)}>
                    <Text style={st.stepTxt}>−</Text>
                  </Pressable>
                  <Text style={[ui.text, { minWidth: 44, textAlign: 'center', fontWeight: '700' }]}>
                    {Math.floor(exRest / 60)}:{String(exRest % 60).padStart(2, '0')}
                  </Text>
                  <Pressable style={st.stepBtn} onPress={() => setRest(exRest + 15)}>
                    <Text style={st.stepTxt}>+</Text>
                  </Pressable>
                </View>
              </View>

              <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                <View style={{ flex: 1 }}>
                  <Button
                    title="+ Serie"
                    kind="ghost"
                    onPress={() =>
                      setActive((a) => ({
                        ...a,
                        exercises: a.exercises.map((ex, i) => {
                          if (i !== ei) return ex;
                          const last = ex.sets[ex.sets.length - 1];
                          return { ...ex, sets: [...ex.sets, { reps: last?.reps ?? 10, weight: last?.weight ?? 0, done: false }] };
                        }),
                      }))
                    }
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Button
                    title="Quitar ejercicio"
                    kind="ghost"
                    onPress={() => setActive((a) => ({ ...a, exercises: a.exercises.filter((_, i) => i !== ei) }))}
                  />
                </View>
              </View>
            </Card>
          );
        })}

        <Button title="+ Añadir ejercicio" kind="ghost" onPress={() => setPicking(true)} />
        <Button title="Terminar entreno" onPress={finish} />
        <Button title="Descartar" kind="danger" onPress={discard} />
      </ScrollView>

      <ExercisePicker
        gym={active.gym}
        visible={picking}
        onClose={() => setPicking(false)}
        onPick={(id) => {
          const prev = lastSets(workouts, id);
          setActive((a) => ({
            ...a,
            exercises: [
              ...a.exercises,
              {
                exerciseId: id,
                name: exerciseName(id),
                note: lastNote(workouts, id),
                sets: Array.from({ length: 3 }, (_, i) => ({
                  reps: prev?.[i]?.reps ?? 10,
                  weight: prev?.[i]?.weight ?? 0,
                  done: false,
                  type: prev?.[i]?.type,
                })),
              },
            ],
          }));
          setPicking(false);
        }}
      />
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  titleInput: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '800',
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  gymInput: {
    flex: 1,
    backgroundColor: colors.bg,
    color: colors.text,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    fontSize: 15,
  },
  prBanner: { backgroundColor: colors.accent, paddingVertical: 10, paddingHorizontal: 14, marginHorizontal: 12, marginTop: 4, borderRadius: 12 },
  noteInput: {
    color: colors.text,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 10,
    fontSize: 14,
    minHeight: 40,
  },
  badge: { width: 32, height: 32, borderRadius: 16, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  restRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  stepBtn: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  stepTxt: { color: colors.text, fontSize: 18, fontWeight: '700' },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  check: { width: 44, height: 40, borderRadius: 10, backgroundColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  });
