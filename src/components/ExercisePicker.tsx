import React, { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useStore, uid } from '../store';
import { colors } from '../theme';
import { Button } from './ui';

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export function ExercisePicker({
  visible,
  onClose,
  onPick,
}: {
  visible: boolean;
  onClose: () => void;
  onPick: (id: string) => void;
}) {
  const { exercises, update } = useStore();
  const [q, setQ] = useState('');
  const [muscle, setMuscle] = useState<string | null>(null);

  const muscles = useMemo(() => Array.from(new Set(exercises.map((e) => e.muscle))).sort(), [exercises]);
  const indexed = useMemo(() => exercises.map((e) => ({ e, key: norm(e.name) })), [exercises]);

  const list = useMemo(() => {
    const nq = norm(q.trim());
    const words = nq ? nq.split(/\s+/) : [];
    return indexed
      .filter(({ e, key }) => (!muscle || e.muscle === muscle) && words.every((w) => key.includes(w)))
      .map(({ e }) => e);
  }, [indexed, q, muscle]);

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
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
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
          {q.trim() !== '' && !exact && <Button title={`Crear "${q.trim()}"`} onPress={createCustom} />}
          <Text style={{ color: colors.muted, fontSize: 12 }}>{list.length} ejercicios</Text>
        </View>
        <FlatList
          data={list}
          keyExtractor={(e) => e.id}
          keyboardShouldPersistTaps="handled"
          initialNumToRender={20}
          windowSize={8}
          renderItem={({ item }) => (
            <Pressable style={st.row} onPress={() => onPick(item.id)}>
              <Text style={{ color: colors.text, fontSize: 16, flex: 1 }}>{item.name}</Text>
              <Text style={{ color: colors.muted, textAlign: 'right' }}>
                {item.muscle}
                {item.equipment ? ` · ${item.equipment}` : ''}
              </Text>
            </Pressable>
          )}
        />
        <View style={{ padding: 12 }}>
          <Button title="Cerrar" kind="ghost" onPress={onClose} />
        </View>
      </SafeAreaView>
    </Modal>
  );
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        backgroundColor: active ? colors.accent : colors.card,
      }}
    >
      <Text style={{ color: colors.text, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}

const st = StyleSheet.create({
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
    gap: 12,
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
});
