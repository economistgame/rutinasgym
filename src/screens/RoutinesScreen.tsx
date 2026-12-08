import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { ExerciseImage } from '../components/ExerciseImage';
import { Button, Card, useUI } from '../components/ui';
import { Screen } from '../components/Screen';
import { uid, useStore } from '../store';
import { useTheme } from '../theme';
import { buildActive } from '../workout';

export function RoutinesScreen() {
  const nav = useNavigation<any>();
  const ui = useUI();
  const { colors } = useTheme();
  const { routines, workouts, active, exerciseName, exerciseById, update } = useStore();

  const start = (routineId: string | null) => {
    const go = () => {
      const r = routines.find((x) => x.id === routineId) ?? null;
      update((s) => ({
        ...s,
        active: { ...buildActive(r, workouts, exerciseName), gym: s.lastGym || undefined },
      }));
      nav.navigate('Workout');
    };
    if (active) {
      Alert.alert('Ya hay un entreno en curso', '¿Descartarlo y empezar uno nuevo?', [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Descartar', style: 'destructive', onPress: go },
      ]);
    } else go();
  };

  const duplicate = (id: string) =>
    update((s) => {
      const r = s.routines.find((x) => x.id === id);
      if (!r) return s;
      return { ...s, routines: [...s.routines, { ...r, id: uid(), name: `${r.name} (copia)`, exercises: r.exercises.map((e) => ({ ...e })) }] };
    });

  const groups = [
    ...Array.from(new Set(routines.map((r) => r.folder).filter((f): f is string => !!f))).map((f) => ({
      name: f as string | null,
      items: routines.filter((r) => r.folder === f),
    })),
    { name: null as string | null, items: routines.filter((r) => !r.folder) },
  ].filter((g) => g.items.length > 0);

  return (
    <Screen>
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, gap: 12 }}>
      <Text style={ui.h1}>Rutinas</Text>

      {active && (
        <Card style={{ borderColor: colors.accent }}>
          <Text style={ui.h2}>Entreno en curso</Text>
          <Text style={[ui.muted, { marginBottom: 10 }]}>
            {active.routineName}
            {active.gym ? ` · ${active.gym}` : ''}
          </Text>
          <Button title="Continuar" onPress={() => nav.navigate('Workout')} />
        </Card>
      )}

      <Button title="Entreno libre" kind="ghost" onPress={() => start(null)} />

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
        <Text style={ui.h2}>Mis rutinas</Text>
        <Button title="+ Nueva" onPress={() => nav.navigate('RoutineEditor', {})} />
      </View>

      {routines.length === 0 && (
        <Text style={ui.muted}>Aún no tienes rutinas. Crea una plantilla (p. ej. "Push", "Pierna") y reutilízala.</Text>
      )}

      {groups.map((g) => (
        <View key={g.name ?? '_'} style={{ gap: 12 }}>
          {g.name && <Text style={[ui.muted, { fontWeight: '700', marginTop: 4 }]}>📁 {g.name}</Text>}
      {g.items.map((r) => (
        <Card key={r.id}>
          <Text style={ui.h2}>{r.name}</Text>
          {r.exercises.length > 0 && (
            <View style={{ flexDirection: 'row', gap: 6, marginTop: 8 }}>
              {r.exercises.slice(0, 6).map((e, i) => (
                <ExerciseImage key={i} exercise={exerciseById(e.exerciseId)} size={40} />
              ))}
            </View>
          )}
          <Text style={[ui.muted, { marginVertical: 8 }]}>
            {r.exercises.map((e) => `${exerciseName(e.exerciseId)} ${e.sets}×${e.reps}`).join(' · ') || 'Sin ejercicios'}
          </Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <View style={{ flex: 1 }}>
              <Button title="Empezar" onPress={() => start(r.id)} />
            </View>
            <View style={{ flex: 1 }}>
              <Button title="Editar" kind="ghost" onPress={() => nav.navigate('RoutineEditor', { id: r.id })} />
            </View>
            <View style={{ flex: 1 }}>
              <Button title="Duplicar" kind="ghost" onPress={() => duplicate(r.id)} />
            </View>
          </View>
        </Card>
      ))}
        </View>
      ))}
    </ScrollView>
    </Screen>
  );
}
