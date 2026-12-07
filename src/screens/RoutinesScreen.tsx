import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { Button, Card, ui } from '../components/ui';
import { useStore } from '../store';
import { colors } from '../theme';
import { buildActive } from '../workout';

export function RoutinesScreen() {
  const nav = useNavigation<any>();
  const { routines, workouts, active, exerciseName, update } = useStore();

  const start = (routineId: string | null) => {
    const go = () => {
      const r = routines.find((x) => x.id === routineId) ?? null;
      update((s) => ({ ...s, active: buildActive(r, workouts, exerciseName) }));
      nav.navigate('Workout');
    };
    if (active) {
      Alert.alert('Ya hay un entreno en curso', '¿Descartarlo y empezar uno nuevo?', [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Descartar', style: 'destructive', onPress: go },
      ]);
    } else go();
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16, gap: 12 }}>
      <Text style={ui.h1}>Entrenar</Text>

      {active && (
        <Card style={{ borderColor: colors.accent }}>
          <Text style={ui.h2}>Entreno en curso</Text>
          <Text style={[ui.muted, { marginBottom: 10 }]}>{active.routineName}</Text>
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

      {routines.map((r) => (
        <Card key={r.id}>
          <Text style={ui.h2}>{r.name}</Text>
          <Text style={[ui.muted, { marginVertical: 6 }]}>
            {r.exercises.map((e) => `${exerciseName(e.exerciseId)} ${e.sets}×${e.reps}`).join(' · ') || 'Sin ejercicios'}
          </Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <View style={{ flex: 1 }}>
              <Button title="Empezar" onPress={() => start(r.id)} />
            </View>
            <View style={{ flex: 1 }}>
              <Button title="Editar" kind="ghost" onPress={() => nav.navigate('RoutineEditor', { id: r.id })} />
            </View>
          </View>
        </Card>
      ))}
    </ScrollView>
  );
}
