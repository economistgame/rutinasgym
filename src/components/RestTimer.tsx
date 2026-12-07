import * as Haptics from 'expo-haptics';
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors, radius, useStyles } from '../theme';

type Props = { endsAt: number | null; onAdd: (s: number) => void; onSkip: () => void };

export function RestTimer({ endsAt, onAdd, onSkip }: Props) {
  const s = useStyles(makeStyles);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (!endsAt) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [endsAt]);

  const left = endsAt ? Math.max(0, Math.ceil((endsAt - now) / 1000)) : 0;

  useEffect(() => {
    if (endsAt && left === 0) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      onSkip();
    }
  }, [left, endsAt, onSkip]);

  if (!endsAt) return null;
  const mm = Math.floor(left / 60);
  const ss = String(left % 60).padStart(2, '0');

  return (
    <View style={s.bar}>
      <Text style={s.label}>Descanso</Text>
      <Text style={s.time}>
        {mm}:{ss}
      </Text>
      <Pressable style={s.btn} onPress={() => onAdd(15)}>
        <Text style={s.btnText}>+15s</Text>
      </Pressable>
      <Pressable style={s.btn} onPress={onSkip}>
        <Text style={s.btnText}>Saltar</Text>
      </Pressable>
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.accent,
    padding: 12,
    borderRadius: radius,
    margin: 12,
  },
  label: { color: '#fff', fontWeight: '600' },
  time: { color: '#fff', fontSize: 28, fontWeight: '800', flex: 1, fontVariant: ['tabular-nums'] },
  btn: { backgroundColor: 'rgba(255,255,255,0.22)', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  btnText: { color: '#fff', fontWeight: '700' },
  });
