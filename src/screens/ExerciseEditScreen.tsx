import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Chip } from '../components/Chip';
import { ExerciseImage } from '../components/ExerciseImage';
import { Button, Card, useUI } from '../components/ui';
import { uid, useStore } from '../store';
import { Colors, useStyles, useTheme } from '../theme';

export function ExerciseEditScreen() {
  const nav = useNavigation<any>();
  const { params } = useRoute<any>();
  const ui = useUI();
  const { colors } = useTheme();
  const st = useStyles(makeStyles);
  const { exercises, gyms, customExercises, exerciseEdits, update } = useStore();

  const id: string | undefined = params?.id;
  const current = exercises.find((e) => e.id === id);
  const isCustom = !!id && id.startsWith('c-');
  const isNew = !id;

  const [name, setName] = useState(current?.name ?? '');
  const [muscle, setMuscle] = useState(current?.muscle ?? 'Otro');
  const [sel, setSel] = useState<string[]>(current?.gyms ?? []);

  const muscles = useMemo(() => Array.from(new Set([...exercises.map((e) => e.muscle), 'Otro'])).sort(), [exercises]);
  const toggle = (g: string) => setSel((s) => (s.includes(g) ? s.filter((x) => x !== g) : [...s, g]));

  const save = () => {
    const n = name.trim();
    if (!n) return Alert.alert('Ponle un nombre al ejercicio');
    // Solo se guardan gimnasios que existen todavía
    const g = sel.filter((x) => gyms.includes(x));
    if (isNew) {
      update((s) => ({
        ...s,
        customExercises: [...s.customExercises, { id: 'c-' + uid(), name: n, muscle, gyms: g }],
      }));
    } else if (isCustom) {
      update((s) => ({
        ...s,
        customExercises: s.customExercises.map((e) => (e.id === id ? { ...e, name: n, muscle, gyms: g } : e)),
      }));
    } else {
      update((s) => ({
        ...s,
        exerciseEdits: { ...s.exerciseEdits, [id!]: { ...s.exerciseEdits[id!], name: n, muscle, gyms: g } },
      }));
    }
    nav.goBack();
  };

  const reset = () =>
    Alert.alert('Restablecer ejercicio', 'Vuelve al nombre, músculo y disponibilidad originales.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Restablecer',
        onPress: () => {
          update((s) => {
            const { [id!]: _removed, ...rest } = s.exerciseEdits;
            return { ...s, exerciseEdits: rest };
          });
          nav.goBack();
        },
      },
    ]);

  const remove = () =>
    Alert.alert('Eliminar ejercicio', 'Se quitará también de tus rutinas. Los entrenos ya guardados no cambian.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () => {
          update((s) => ({
            ...s,
            customExercises: s.customExercises.filter((e) => e.id !== id),
            routines: s.routines.map((r) => ({ ...r, exercises: r.exercises.filter((x) => x.exerciseId !== id) })),
          }));
          nav.goBack();
        },
      },
    ]);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16, gap: 12 }} keyboardShouldPersistTaps="handled">
      {current && (
        <View style={{ alignItems: 'center' }}>
          <ExerciseImage exercise={current} size={96} />
        </View>
      )}

      <Card>
        <Text style={[ui.muted, { marginBottom: 6 }]}>Nombre</Text>
        <TextInput
          style={st.input}
          value={name}
          onChangeText={setName}
          placeholder="Nombre del ejercicio"
          placeholderTextColor={colors.muted}
        />
        <Text style={[ui.muted, { marginTop: 14, marginBottom: 8 }]}>Músculo principal</Text>
        <View style={st.wrap}>
          {muscles.map((m) => (
            <Chip key={m} label={m} active={muscle === m} onPress={() => setMuscle(m)} />
          ))}
        </View>
      </Card>

      <Card>
        <Text style={ui.h2}>Gimnasios</Text>
        <Text style={[ui.muted, { marginBottom: 10 }]}>
          Elige en cuáles puedes hacerlo. Sin ninguno marcado, estará disponible en todos.
        </Text>
        {gyms.length === 0 ? (
          <Text style={ui.muted}>Aún no tienes gimnasios. Añádelos en Ajustes → Mis gimnasios.</Text>
        ) : (
          <View style={st.wrap}>
            {gyms.map((g) => (
              <Chip key={g} label={g} active={sel.includes(g)} onPress={() => toggle(g)} />
            ))}
          </View>
        )}
      </Card>

      <Button title={isNew ? 'Crear ejercicio' : 'Guardar cambios'} onPress={save} />
      {!isNew && !isCustom && exerciseEdits[id!] && <Button title="Restablecer original" kind="ghost" onPress={reset} />}
      {isCustom && <Button title="Eliminar ejercicio" kind="danger" onPress={remove} />}
    </ScrollView>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    input: {
      backgroundColor: colors.bg,
      color: colors.text,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: 12,
      paddingVertical: 12,
      fontSize: 16,
    },
    wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  });
