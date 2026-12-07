import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import Svg, { Circle, Line, Polyline, Text as SvgText } from 'react-native-svg';
import { Card, ui } from '../components/ui';
import { e1rm, useStore } from '../store';
import { colors } from '../theme';

type Point = { t: number; value: number };

export function ProgressScreen() {
  const { workouts, exercises } = useStore();
  const used = useMemo(() => {
    const ids = new Set<string>();
    workouts.forEach((w) => w.exercises.forEach((e) => ids.add(e.exerciseId)));
    return exercises.filter((e) => ids.has(e.id));
  }, [workouts, exercises]);
  const [sel, setSel] = useState<string | null>(null);
  const current = sel ?? used[0]?.id ?? null;

  const points: Point[] = useMemo(() => {
    if (!current) return [];
    return [...workouts]
      .sort((a, b) => a.startedAt - b.startedAt)
      .flatMap((w) => {
        const e = w.exercises.find((x) => x.exerciseId === current);
        if (!e) return [];
        const best = Math.max(0, ...e.sets.filter((s) => s.weight > 0).map((s) => e1rm(s.weight, s.reps)));
        return best > 0 ? [{ t: w.startedAt, value: best }] : [];
      });
  }, [workouts, current]);

  const pr = points.length ? Math.max(...points.map((p) => p.value)) : 0;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16, gap: 12 }}>
      <Text style={ui.h1}>Progreso</Text>
      {used.length === 0 ? (
        <Text style={ui.muted}>Registra tu primer entreno para ver tu evolución.</Text>
      ) : (
        <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {used.map((e) => (
              <Pressable
                key={e.id}
                onPress={() => setSel(e.id)}
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 8,
                  borderRadius: 20,
                  backgroundColor: e.id === current ? colors.accent : colors.card,
                }}
              >
                <Text style={{ color: colors.text, fontWeight: '600' }}>{e.name}</Text>
              </Pressable>
            ))}
          </ScrollView>
          <Card>
            <Text style={ui.muted}>1RM estimado (fórmula de Epley)</Text>
            <Text style={[ui.h1, { marginBottom: 8 }]}>{pr ? `${pr.toFixed(1)} kg` : '—'}</Text>
            <Chart points={points} />
          </Card>
        </>
      )}
    </ScrollView>
  );
}

function Chart({ points }: { points: Point[] }) {
  const W = 320, H = 180, P = 28;
  if (points.length < 2) {
    return <Text style={ui.muted}>Necesitas al menos 2 sesiones para ver la gráfica.</Text>;
  }
  const minT = points[0].t, maxT = points[points.length - 1].t;
  const vals = points.map((p) => p.value);
  const minV = Math.min(...vals), maxV = Math.max(...vals);
  const spanV = maxV - minV || 1;
  const x = (t: number) => P + ((t - minT) / (maxT - minT || 1)) * (W - 2 * P);
  const y = (v: number) => H - P - ((v - minV) / spanV) * (H - 2 * P);
  return (
    <View style={{ alignItems: 'center' }}>
      <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`}>
        <Line x1={P} y1={H - P} x2={W - P} y2={H - P} stroke={colors.border} />
        <SvgText x={4} y={y(maxV) + 4} fill={colors.muted} fontSize="10">{maxV.toFixed(0)}</SvgText>
        <SvgText x={4} y={y(minV) + 4} fill={colors.muted} fontSize="10">{minV.toFixed(0)}</SvgText>
        <Polyline points={points.map((p) => `${x(p.t)},${y(p.value)}`).join(' ')} fill="none" stroke={colors.accent} strokeWidth="3" />
        {points.map((p, i) => (
          <Circle key={i} cx={x(p.t)} cy={y(p.value)} r="4" fill={colors.accent} />
        ))}
      </Svg>
    </View>
  );
}
