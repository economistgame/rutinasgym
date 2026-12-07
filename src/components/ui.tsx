import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { colors, radius } from '../theme';

export const Card = ({ children, style }: { children: React.ReactNode; style?: ViewStyle }) => (
  <View style={[ui.card, style]}>{children}</View>
);

export const Button = ({
  title,
  onPress,
  kind = 'primary',
}: {
  title: string;
  onPress: () => void;
  kind?: 'primary' | 'ghost' | 'danger';
}) => (
  <Pressable
    onPress={onPress}
    style={[
      ui.btn,
      kind === 'ghost' && { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border },
      kind === 'danger' && { backgroundColor: colors.danger },
    ]}
  >
    <Text style={ui.btnText}>{title}</Text>
  </Pressable>
);

export const ui = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: radius, padding: 14, borderWidth: 1, borderColor: colors.border },
  btn: { backgroundColor: colors.accent, paddingVertical: 12, paddingHorizontal: 16, borderRadius: 12, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  h1: { color: colors.text, fontSize: 24, fontWeight: '800' },
  h2: { color: colors.text, fontSize: 17, fontWeight: '700' },
  muted: { color: colors.muted, fontSize: 13 },
  text: { color: colors.text, fontSize: 15 },
});
