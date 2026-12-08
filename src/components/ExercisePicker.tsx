import React, { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useStore, uid } from '../store';
import { Colors, useStyles, useTheme } from '../theme';
import { Chip } from './Chip';
import { ExerciseImage } from './ExerciseImage';
import { Button } from './ui';

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export function ExercisePicker({
  visible,
  onClose,
  onPick,
  gym,
}: {
  gym?: string;
  visible: boolean;
  onClose: () => void;
  onPick: (id: string) => void;
}) {
  const { exercises, update } = useStore();
  const { colors } = useTheme();
  const st = useStyles(makeStyles);
  const [q, setQ] = useState('');
  const [muscle, setMuscle] = useState<string | null>(null);
  const [onlyGym, setOnlyGym] = useState(true);

  const muscles = useMemo(() => Array.from(new Set(exercises.map((e) => e.muscle))).sort(), [exercises]);
  const indexed = useMemo(() => exercises.map((e) => ({ e, key: norm(e.name) })), [exercises]);

  const list = useMemo(() => {
    const nq = norm(q.trim());
    const words = nq ? nq.split(/\s+/) : [];
    return indexed
      .filter(
        ({ e, key }) =>
          (!muscle || e.muscle === muscle) &&
          (!gym || !onlyGym || !e.gyms?.length || e.gyms.includes(gym)) &&
          words.every((w) => key.includes(w)),
      )
      .map(({ e }) => e);
  }, [indexed, q, muscle, gym, onlyGym]);

  const createCustom = () => {
    const name = q.trim();
    if (!name) return;
    const id = 'c-' + uid();
    update((s) => ({ ...s, customExercises: [...s.customExercises, { id, name, muscle: 'Otro' }] }));
    setQ('');
    onPick(id);
  };

  const exact = list.some((e) => norm(e.name) === norm(q.trim()));

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top', 'bottom', 'left', 'right']}>
        <View style={{ padding: 12, gap: 10 }}>
          <TextInput
            style={st.search}
            value={q}
            onChangeText={setQ}
            placeholder="Buscar ejercicio (p. ej. bench, squat, curl)…"
            placeholderTextColor={colors.muted}
            autoCorrect={false}
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            <Chip label="Todos" active={muscle === null} onPress={() => setMuscle(null)} />
            {muscles.map((m) => (
              <Chip key={m} label={m} active={muscle === m} onPress={() => setMuscle(muscle === m ? null : m)} />
            ))}
          </ScrollView>
          {gym ? (
            <View style={{ flexDirection: 'row' }}>
              <Chip label={`Solo ejercicios de ${gym}`} active={onlyGym} onPress={() => setOnlyGym((v) => !v)} />
            </View>
          ) : null}
          {q.trim() !== '' && !exact && <Button title={`Crear "${q.trim()}"`} onPress={createCustom} />}
          <Text style={{ color: colors.muted, fontSize: 12 }}>{list.length} ejercicios</Text>
        </View>
        <FlatList
          data={list}
          keyExtractor={(e) => e.id}
          keyboardShouldPersistTaps="handled"
          initialNumToRender={12}
          windowSize={6}
          renderItem={({ item }) => (
            <Pressable style={st.row} onPress={() => onPick(item.id)}>
              <ExerciseImage exercise={item} size={48} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontSize: 16 }}>{item.name}</Text>
                <Text style={{ color: colors.muted, fontSize: 13 }}>
                  {item.muscle}
                  {item.equipment ? ` · ${item.equipment}` : ''}
                </Text>
              </View>
            </Pressable>
          )}
        />
        <View style={{ padding: 12 }}>
          <Button title="Cerrar" kind="ghost" onPress={onClose} />
        </View>
      </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    search: {
      backgroundColor: colors.card,
      color: colors.text,
      borderRadius: 12,
      padding: 12,
      borderWidth: 1,
      borderColor: colors.border,
      fontSize: 16,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
  });
