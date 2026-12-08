import React from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme';

/** Contenedor de pantalla que respeta el notch / isla dinámica / barra de estado (iOS y Android edge-to-edge). */
export function Screen({ children, bottom = false }: { children: React.ReactNode; bottom?: boolean }) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top, paddingBottom: bottom ? insets.bottom : 0 }}>
      {children}
    </View>
  );
}
