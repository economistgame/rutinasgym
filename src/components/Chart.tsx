import React from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Line, Polyline, Text as SvgText } from 'react-native-svg';
import { useTheme } from '../theme';
import { useUI } from './ui';

export type Point = { t: number; value: number };

export function Chart({ points }: { points: Point[] }) {
  const ui = useUI();
  const { colors } = useTheme();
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
