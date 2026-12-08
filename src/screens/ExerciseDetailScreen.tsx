import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Chart } from '../components/Chart';
import { ExerciseImage } from '../components/ExerciseImage';
import { Button, Card, useUI } from '../components/ui';
import { fmtShortDate } from '../format';
import { useStore } from '../store';
import { Colors, useStyles, useTheme } from '../theme';
import { SetType } from '../types';
import { bestOf, computePRs, e1rmSeries, exerciseHistory } from '../workout';

const TAG: Record<SetType, string> = { normal: '', warmup: 'W', drop: 'D', failure: 'F' };

export function ExerciseDetailScreen() {
  const nav = useNavigation<any>();
  const { params } = useRoute<any>();
  const id: string = params?.id;
  const ui = useUI();
  const { colors } = useTheme();
  const st = useStyles(makeStyles);
  const { workouts, exerciseById } = useStore();

  const ex = exerciseById(id);
  const hist = useMemo(() => exerciseHistory(workouts, id), [workouts, id]);
  const best = useMemo(() => bestOf(workouts, id), [workouts, id]);
  const points = useMemo(() => e1rmSeries(workouts, id), [workouts, id]);
  const prs = useMemo(() => computePRs(workouts), [workouts]);

  if (!ex) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, padding: 16 }}>
        <Text style={ui.muted}>Este ejercicio ya no existe.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16, gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <ExerciseImage exercise={ex} size={72} />
        <View style={{ flex: 1 }}>
          <Text style={ui.h1}>{ex.name}</Text>
          <Text style={ui.muted}>
            {ex.muscle}
            {ex.equipment ? ` · ${ex.equipment}` : ''}
          </Text>
        </View>
      </View>

      <Card>
        <Text style={[ui.h2, { marginBottom: 10 }]}>Récords personales</Text>
        {best ? (
          <View style={st.statsGrid}>
            <Stat label="1RM estimado" value={`${best.e1rm.toFixed(1)} kg`} />
            <Stat label="Peso máximo" value={`${best.weight} kg`} />
            <Stat label="Mejor serie (kg × reps)" value={`${Math.round(best.volume)} kg`} />
            <Stat label="Sesiones" value={`${hist.length}`} />
          </View>
        ) : (
          <Text style={ui.muted}>Aún no hay series con peso registradas.</Text>
        )}
      </Card>

      <Card>
        <Text style={ui.muted}>Evolución del 1RM estimado</Text>
        <Chart points={points} />
      </Card>

      <Text style={ui.h2}>Historial</Text>
      {hist.length === 0 && <Text style={ui.muted}>Todavía no has hecho este ejercicio.</Text>}
      {hist.map(({ w, e, ei }) => (
        <Card key={`${w.id}:${ei}`}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={ui.h2}>{fmtShortDate(w.startedAt)}</Text>
            <Text style={ui.muted}>{w.name?.trim() || w.routineName}</Text>
          </View>
          {w.gym ? <Text style={ui.muted}>{w.gym}</Text> : null}
          <View style={{ marginTop: 8 }}>
            {e.sets.map((s, si) => {
              const kinds = prs.get(`${w.id}:${ei}:${si}`);
              const tag = TAG[s.type ?? 'normal'];
              return (
                <View key={si} style={st.setRow}>
                  <Text style={[ui.muted, { width: 28 }]}>{si + 1}</Text>
                  <Text style={[ui.text, { flex: 1 }]}>
                    {s.weight} kg × {s.reps}
                    {tag ? `  (${tag})` : ''}
                    {s.rpe ? `  · RPE ${s.rpe}` : ''}
                  </Text>
                  {kinds?.length ? <Text>🏆</Text> : null}
                </View>
              );
            })}
          </View>
          {e.note?.trim() ? <Text style={[ui.muted, { marginTop: 8, fontStyle: 'italic' }]}>{e.note}</Text> : null}
        </Card>
      ))}

      <Button title="Editar ejercicio" kind="ghost" onPress={() => nav.navigate('ExerciseEdit', { id })} />
    </ScrollView>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  const ui = useUI();
  return (
    <View style={{ width: '50%', paddingVertical: 6 }}>
      <Text style={ui.muted}>{label}</Text>
      <Text style={ui.h2}>{value}</Text>
    </View>
  );
}

const makeStyles = (_colors: Colors) =>
  StyleSheet.create({
    statsGrid: { flexDirection: 'row', flexWrap: 'wrap' },
    setRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 3 },
  });
