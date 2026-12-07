import React from 'react';
import { Pressable, Text } from 'react-native';
import { useTheme } from '../theme';

export function Chip({ label, active = false, onPress }: { label: string; active?: boolean; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={{
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 16,
        backgroundColor: active ? colors.accent : colors.card,
        borderWidth: 1,
        borderColor: active ? colors.accent : colors.border,
      }}
    >
      <Text style={{ color: active ? colors.onAccent : colors.text, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}
