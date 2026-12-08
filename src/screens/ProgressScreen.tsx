import { useNavigation } from '@react-navigation/native';
import React, { useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Chart } from '../components/Chart';
import { Chip } from '../components/Chip';
import { Screen } from '../components/Screen';
import { Button, Card, useUI } from '../components/ui';
import { useStore } from '../store';
import { useTheme } from '../theme';
import { e1rmSeries, setsByMuscle } from '../workout';

const PERIODS = [
  { label: '7 días', days: 7 },
  { label: '30 días', days: 30 },
  { label: 'Todo', days: 0 },
] as const;

export function ProgressScreen() {
  const nav = useNavigation<any>();
  const ui = useUI();
  const { colors } = useTheme();
  const { workouts, exercises, exerciseById } = useStore();
  const [period, setPeriod] = useState(0);

  const used = useMemo(() => {
    const ids = new Set<string>();
    workouts.forEach((w) => w.exercises.forEach((e) => ids.add(e.exerciseId)));
    return exercises.filter((e) => ids.has(e.id));
  }, [workouts, exercises]);
  const [sel, setSel] = useState<string | null>(null);
  const current = sel ?? used[0]?.id ?? null;

  const points = useMemo(() => (current ? e1rmSeries(workouts, current) : []), [workouts, current]);
  const pr = points.length ? Math.max(...points.map((p) => p.value)) : 0;

  const muscles = useMemo(() => {
    const days = PERIODS[period].days;
    const since = days ? Date.now() - days * 86400000 : 0;
    return setsByMuscle(workouts, (id) => exerciseById(id)?.muscle ?? 'Otro', since);
  }, [workouts, period, exerciseById]);
  const maxSets = Math.max(1, ...muscles.map((m) => m.sets));

  return (
    <Screen>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, gap: 12 }}>
        <Text style={ui.h1}>Progreso</Text>
        {used.length === 0 ? (
          <Text style={ui.muted}>Registra tu primer entreno para ver tu evolución.</Text>
        ) : (
          <>
            <Card>
              <Text style={ui.h2}>Músculos trabajados</Text>
              <Text style={[ui.muted, { marginBottom: 10 }]}>Series de trabajo (sin calentamiento) por grupo muscular.</Text>
              <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
                {PERIODS.map((p, i) => (
                  <Chip key={p.label} label={p.label} active={period === i} onPress={() => setPeriod(i)} />
                ))}
              </View>
              {muscles.length === 0 && <Text style={ui.muted}>Sin series en este periodo.</Text>}
              {muscles.map((m) => (
                <View key={m.muscle} style={{ marginBottom: 8 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 3 }}>
                    <Text style={ui.text}>{m.muscle}</Text>
                    <Text style={ui.muted}>{m.sets}</Text>
                  </View>
                  <View style={{ height: 8, borderRadius: 4, backgroundColor: colors.border }}>
                    <View style={{ width: `${(m.sets / maxSets) * 100}%`, height: 8, borderRadius: 4, backgroundColor: colors.accent }} />
                  </View>
                </View>
              ))}
            </Card>

            <Text style={ui.h2}>Por ejercicio</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {used.map((e) => (
                <Chip key={e.id} label={e.name} active={e.id === current} onPress={() => setSel(e.id)} />
              ))}
            </ScrollView>
            <Card>
              <Text style={ui.muted}>1RM estimado (fórmula de Epley)</Text>
              <Text style={[ui.h1, { marginBottom: 8 }]}>{pr ? `${pr.toFixed(1)} kg` : '—'}</Text>
              <Chart points={points} />
            </Card>
            {current && <Button title="Ver ficha completa" onPress={() => nav.navigate('ExerciseDetail', { id: current })} />}
          </>
        )}
      </ScrollView>
    </Screen>
  );
}
