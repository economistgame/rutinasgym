import { useNavigation } from '@react-navigation/native';
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Chip } from '../components/Chip';
import { ExerciseImage } from '../components/ExerciseImage';
import { useUI } from '../components/ui';
import { useStore } from '../store';
import { Colors, useStyles, useTheme } from '../theme';

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export function ExercisesScreen() {
  const nav = useNavigation<any>();
  const ui = useUI();
  const { colors } = useTheme();
  const st = useStyles(makeStyles);
  const { exercises, gyms, exerciseEdits, customExercises } = useStore();
  const [q, setQ] = useState('');
  const [muscle, setMuscle] = useState<string | null>(null);
  const [gym, setGym] = useState<string | null>(null);

  const muscles = useMemo(() => Array.from(new Set(exercises.map((e) => e.muscle))).sort(), [exercises]);
  const list = useMemo(() => {
    const words = norm(q.trim()).split(/\s+/).filter(Boolean);
    return exercises.filter(
      (e) =>
        (!muscle || e.muscle === muscle) &&
        (!gym || !e.gyms?.length || e.gyms.includes(gym)) &&
        words.every((w) => norm(e.name).includes(w)),
    );
  }, [exercises, q, muscle, gym]);

  const edited = Object.keys(exerciseEdits).length + customExercises.length;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ padding: 12, gap: 10 }}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TextInput
            style={st.search}
            value={q}
            onChangeText={setQ}
            placeholder="Buscar ejercicio…"
            placeholderTextColor={colors.muted}
            autoCorrect={false}
          />
          <Pressable style={st.addBtn} onPress={() => nav.navigate('ExerciseEdit', {})}>
            <Text style={{ color: colors.onAccent, fontWeight: '700' }}>+ Nuevo</Text>
          </Pressable>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          <Chip label="Todos" active={muscle === null} onPress={() => setMuscle(null)} />
          {muscles.map((m) => (
            <Chip key={m} label={m} active={muscle === m} onPress={() => setMuscle(muscle === m ? null : m)} />
          ))}
        </ScrollView>
        {gyms.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            <Chip label="Cualquier gimnasio" active={gym === null} onPress={() => setGym(null)} />
            {gyms.map((g) => (
              <Chip key={g} label={g} active={gym === g} onPress={() => setGym(gym === g ? null : g)} />
            ))}
          </ScrollView>
        )}
        <Text style={ui.muted}>
          {list.length} ejercicios · {edited} personalizados
        </Text>
      </View>
      <FlatList
        data={list}
        keyExtractor={(e) => e.id}
        keyboardShouldPersistTaps="handled"
        initialNumToRender={12}
        windowSize={6}
        renderItem={({ item }) => (
          <Pressable style={st.row} onPress={() => nav.navigate('ExerciseEdit', { id: item.id })}>
            <ExerciseImage exercise={item} size={48} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontSize: 16 }}>{item.name}</Text>
              <Text style={{ color: colors.muted, fontSize: 13 }}>
                {item.muscle} · {item.gyms?.length ? item.gyms.join(', ') : 'Todos los gimnasios'}
              </Text>
            </View>
            <Text style={{ color: colors.muted, fontSize: 18 }}>›</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    search: {
      flex: 1,
      backgroundColor: colors.card,
      color: colors.text,
      borderRadius: 12,
      padding: 12,
      borderWidth: 1,
      borderColor: colors.border,
      fontSize: 16,
    },
    addBtn: { backgroundColor: colors.accent, borderRadius: 12, paddingHorizontal: 14, justifyContent: 'center' },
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
