import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { ExercisePicker } from '../components/ExercisePicker';
import { NumInput } from '../components/NumInput';
import { ExerciseImage } from '../components/ExerciseImage';
import { Chip } from '../components/Chip';
import { Button, Card, useUI } from '../components/ui';
import { uid, useStore } from '../store';
import { useTheme } from '../theme';
import { Routine } from '../types';

export function RoutineEditorScreen() {
  const nav = useNavigation<any>();
  const { params } = useRoute<any>();
  const ui = useUI();
  const { colors } = useTheme();
  const { routines, exerciseName, exerciseById, update } = useStore();
  const folders = Array.from(new Set(routines.map((r) => r.folder).filter((f): f is string => !!f)));
  const [newFolder, setNewFolder] = useState(false);
  const existing = routines.find((r) => r.id === params?.id);
  const [routine, setRoutine] = useState<Routine>(existing ?? { id: uid(), name: '', exercises: [] });
  const [picking, setPicking] = useState(false);

  const save = () => {
    if (!routine.name.trim()) return Alert.alert('Ponle un nombre a la rutina');
    update((s) => ({
      ...s,
      routines: existing
        ? s.routines.map((r) => (r.id === routine.id ? { ...routine, name: routine.name.trim(), folder: routine.folder?.trim() || undefined } : r))
        : [...s.routines, { ...routine, name: routine.name.trim(), folder: routine.folder?.trim() || undefined }],
    }));
    nav.goBack();
  };

  const remove = () =>
    Alert.alert('Eliminar rutina', '¿Seguro? El historial no se borra.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () => {
          update((s) => ({ ...s, routines: s.routines.filter((r) => r.id !== routine.id) }));
          nav.goBack();
        },
      },
    ]);

  const patch = (i: number, p: Partial<Routine['exercises'][number]>) =>
    setRoutine((r) => ({ ...r, exercises: r.exercises.map((e, j) => (j === i ? { ...e, ...p } : e)) }));

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16, gap: 12 }}>
      <TextInput
        style={{
          backgroundColor: colors.card,
          color: colors.text,
          borderRadius: 12,
          padding: 12,
          fontSize: 18,
          fontWeight: '700',
          borderWidth: 1,
          borderColor: colors.border,
        }}
        value={routine.name}
        onChangeText={(name) => setRoutine((r) => ({ ...r, name }))}
        placeholder="Nombre (p. ej. Push)"
        placeholderTextColor={colors.muted}
      />

      <View>
        <Text style={[ui.muted, { marginBottom: 6 }]}>Carpeta</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Chip label="Sin carpeta" active={!routine.folder && !newFolder} onPress={() => { setNewFolder(false); setRoutine((r) => ({ ...r, folder: undefined })); }} />
          {folders.map((f) => (
            <Chip key={f} label={f} active={routine.folder === f && !newFolder} onPress={() => { setNewFolder(false); setRoutine((r) => ({ ...r, folder: f })); }} />
          ))}
          <Chip label="+ Nueva" active={newFolder} onPress={() => { setNewFolder(true); setRoutine((r) => ({ ...r, folder: '' })); }} />
        </View>
        {newFolder && (
          <TextInput
            style={{ backgroundColor: colors.card, color: colors.text, borderRadius: 12, padding: 10, marginTop: 8, borderWidth: 1, borderColor: colors.border }}
            value={routine.folder ?? ''}
            onChangeText={(folder) => setRoutine((r) => ({ ...r, folder }))}
            placeholder="Nombre de la carpeta"
            placeholderTextColor={colors.muted}
            autoFocus
          />
        )}
      </View>

      {routine.exercises.map((e, i) => (
        <Card key={i}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
            <ExerciseImage exercise={exerciseById(e.exerciseId)} size={44} />
            <Text style={[ui.h2, { flex: 1 }]}>{exerciseName(e.exerciseId)}</Text>
            <Pressable onPress={() => setRoutine((r) => ({ ...r, exercises: r.exercises.filter((_, j) => j !== i) }))}>
              <Text style={{ color: colors.danger }}>Quitar</Text>
            </Pressable>
          </View>
          <View style={{ flexDirection: 'row', gap: 16, marginTop: 10, alignItems: 'center' }}>
            <Text style={ui.muted}>Series</Text>
            <NumInput value={e.sets} onChange={(n) => patch(i, { sets: Math.max(1, Math.round(n)) })} />
            <Text style={ui.muted}>Reps</Text>
            <NumInput value={e.reps} onChange={(n) => patch(i, { reps: Math.max(1, Math.round(n)) })} />
          </View>
        </Card>
      ))}

      <Button title="+ Añadir ejercicio" kind="ghost" onPress={() => setPicking(true)} />
      <Button title="Guardar rutina" onPress={save} />
      {existing && <Button title="Eliminar rutina" kind="danger" onPress={remove} />}

      <ExercisePicker
        visible={picking}
        onClose={() => setPicking(false)}
        onPick={(id) => {
          setRoutine((r) => ({ ...r, exercises: [...r.exercises, { exerciseId: id, sets: 3, reps: 10 }] }));
          setPicking(false);
        }}
      />
    </ScrollView>
  );
}
