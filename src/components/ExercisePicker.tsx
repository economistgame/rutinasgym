import React, { useState } from 'react';
import { FlatList, Modal, Pressable, SafeAreaView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useStore, uid } from '../store';
import { colors } from '../theme';
import { Button } from './ui';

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
  const list = exercises.filter((e) => e.name.toLowerCase().includes(q.toLowerCase()));

  const createCustom = () => {
    const name = q.trim();
    if (!name) return;
    const id = 'c-' + uid();
    update((s) => ({ ...s, customExercises: [...s.customExercises, { id, name, muscle: 'Otro' }] }));
    setQ('');
    onPick(id);
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
        <View style={{ padding: 12, gap: 10 }}>
          <TextInput
            style={st.search}
            value={q}
            onChangeText={setQ}
            placeholder="Buscar o crear ejercicio…"
            placeholderTextColor={colors.muted}
          />
          {q.trim() !== '' && !list.some((e) => e.name.toLowerCase() === q.trim().toLowerCase()) && (
            <Button title={`Crear "${q.trim()}"`} onPress={createCustom} />
          )}
        </View>
        <FlatList
          data={list}
          keyExtractor={(e) => e.id}
          renderItem={({ item }) => (
            <Pressable style={st.row} onPress={() => onPick(item.id)}>
              <Text style={{ color: colors.text, fontSize: 16 }}>{item.name}</Text>
              <Text style={{ color: colors.muted }}>{item.muscle}</Text>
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
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
});
