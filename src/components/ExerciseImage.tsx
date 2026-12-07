import React, { useState } from 'react';
import { Image, Text, View } from 'react-native';
import { Exercise } from '../types';
import { useTheme } from '../theme';

// Imágenes de free-exercise-db (Unlicense), servidas desde GitHub.
const BASE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/';

export function ExerciseImage({ exercise, size = 44 }: { exercise?: Exercise; size?: number }) {
  const { colors } = useTheme();
  const [failed, setFailed] = useState(false);
  const box = { width: size, height: size, borderRadius: Math.round(size / 4), backgroundColor: colors.card };

  if (exercise?.image && !failed) {
    return (
      <Image
        source={{ uri: BASE + encodeURI(exercise.image) }}
        style={box}
        resizeMode="cover"
        onError={() => setFailed(true)}
      />
    );
  }
  return (
    <View style={[box, { alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border }]}>
      <Text style={{ color: colors.muted, fontWeight: '700', fontSize: Math.round(size / 2.4) }}>
        {(exercise?.name ?? '?').trim().charAt(0).toUpperCase()}
      </Text>
    </View>
  );
}
