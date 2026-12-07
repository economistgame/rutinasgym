import React, { useEffect, useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';
import { Colors, useStyles, useTheme } from '../theme';

export function NumInput({
  value,
  onChange,
  decimal = false,
}: {
  value: number;
  onChange: (n: number) => void;
  decimal?: boolean;
}) {
  const st = useStyles(makeStyles);
  const { colors } = useTheme();
  const [text, setText] = useState(value ? String(value) : '');
  useEffect(() => {
    const parsed = parseFloat(text.replace(',', '.'));
    if ((isNaN(parsed) ? 0 : parsed) !== value) setText(value ? String(value) : '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <TextInput
      style={st.input}
      value={text}
      keyboardType={decimal ? 'decimal-pad' : 'number-pad'}
      placeholder="0"
      placeholderTextColor={colors.muted}
      selectTextOnFocus
      onChangeText={(t) => {
        setText(t);
        const n = parseFloat(t.replace(',', '.'));
        onChange(isNaN(n) ? 0 : n);
      }}
    />
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  input: {
    backgroundColor: colors.bg,
    color: colors.text,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    textAlign: 'center',
    paddingVertical: 8,
    minWidth: 64,
    fontSize: 16,
    fontWeight: '600',
  },
  });
