import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { Button, Card, useUI } from '../components/ui';
import { Screen } from '../components/Screen';
import { useStore } from '../store';
import { ACCENTS, useTheme } from '../theme';

const fmtRest = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export function SettingsScreen() {
  const nav = useNavigation<any>();
  const ui = useUI();
  const { colors } = useTheme();
  const { theme, accent, restSeconds, showRpe, gyms, workouts, update } = useStore();
  const [gymText, setGymText] = useState('');

  const addGym = () => {
    const name = gymText.trim();
    if (!name) return;
    update((s) => ({ ...s, gyms: s.gyms.includes(name) ? s.gyms : [...s.gyms, name] }));
    setGymText('');
  };

  const removeGym = (g: string) =>
    Alert.alert('Quitar gimnasio', `"${g}" dejará de salir en la lista. Los entrenos ya guardados lo conservan.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Quitar',
        style: 'destructive',
        onPress: () =>
          update((s) => {
            const strip = (arr?: string[]) => {
              const out = arr?.filter((x) => x !== g);
              return out && out.length !== arr?.length ? out : arr;
            };
            const edits = Object.fromEntries(
              Object.entries(s.exerciseEdits).map(([k, v]) => [k, v.gyms ? { ...v, gyms: strip(v.gyms) } : v]),
            );
            return {
              ...s,
              gyms: s.gyms.filter((x) => x !== g),
              lastGym: s.lastGym === g ? '' : s.lastGym,
              customExercises: s.customExercises.map((e) => (e.gyms ? { ...e, gyms: strip(e.gyms) } : e)),
              exerciseEdits: edits,
            };
          }),
      },
    ]);

  const setRest = (delta: number) =>
    update((s) => ({ ...s, restSeconds: Math.min(600, Math.max(15, s.restSeconds + delta)) }));

  const Segment = ({ label, value }: { label: string; value: 'light' | 'dark' }) => (
    <Pressable
      onPress={() => update((s) => ({ ...s, theme: value }))}
      style={{
        flex: 1,
        paddingVertical: 10,
        alignItems: 'center',
        borderRadius: 10,
        backgroundColor: theme === value ? colors.accent : 'transparent',
      }}
    >
      <Text style={{ color: theme === value ? colors.onAccent : colors.text, fontWeight: '700' }}>{label}</Text>
    </Pressable>
  );

  return (
    <Screen>
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, gap: 12 }}>
      <Text style={ui.h1}>Ajustes</Text>

      <Card>
        <Text style={[ui.h2, { marginBottom: 10 }]}>Apariencia</Text>
        <View
          style={{
            flexDirection: 'row',
            backgroundColor: colors.bg,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: colors.border,
            padding: 3,
          }}
        >
          <Segment label="Claro" value="light" />
          <Segment label="Oscuro" value="dark" />
        </View>
        <Text style={[ui.muted, { marginTop: 14, marginBottom: 8 }]}>Color principal</Text>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          {ACCENTS.map((c) => (
            <Pressable
              key={c}
              onPress={() => update((s) => ({ ...s, accent: c }))}
              style={{
                width: 38,
                height: 38,
                borderRadius: 19,
                backgroundColor: c,
                borderWidth: accent === c ? 3 : 0,
                borderColor: colors.text,
              }}
            />
          ))}
        </View>
      </Card>

      <Card>
        <Text style={ui.h2}>Descanso entre series</Text>
        <Text style={[ui.muted, { marginBottom: 10 }]}>Se aplica al marcar una serie como hecha.</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ width: 56 }}>
            <Button title="−" kind="ghost" onPress={() => setRest(-15)} />
          </View>
          <Text style={[ui.h1, { flex: 1, textAlign: 'center' }]}>{fmtRest(restSeconds)}</Text>
          <View style={{ width: 56 }}>
            <Button title="+" kind="ghost" onPress={() => setRest(15)} />
          </View>
        </View>
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ flex: 1 }}>
            <Text style={ui.h2}>Mostrar RPE en las series</Text>
            <Text style={ui.muted}>Esfuerzo percibido de 1 a 10 en cada serie.</Text>
          </View>
          <Switch
            value={showRpe}
            onValueChange={(v) => update((s) => ({ ...s, showRpe: v }))}
            trackColor={{ true: colors.accent, false: colors.border }}
          />
        </View>
      </Card>

      <Card>
        <Text style={ui.h2}>Ejercicios</Text>
        <Text style={[ui.muted, { marginBottom: 10 }]}>
          Edita nombres y músculos, crea los tuyos y marca en qué gimnasios puedes hacer cada uno.
        </Text>
        <Button title="Gestionar ejercicios" onPress={() => nav.navigate('Exercises')} />
      </Card>

      <Card>
        <Text style={ui.h2}>Mis gimnasios</Text>
        <Text style={[ui.muted, { marginBottom: 10 }]}>Elige uno al empezar cada entreno.</Text>
        {gyms.length === 0 && <Text style={ui.muted}>Todavía no hay ninguno.</Text>}
        {gyms.map((g) => (
          <View
            key={g}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingVertical: 10,
              borderBottomWidth: 1,
              borderBottomColor: colors.border,
            }}
          >
            <Text style={[ui.text, { flex: 1 }]}>{g}</Text>
            <Pressable onPress={() => removeGym(g)}>
              <Text style={{ color: colors.danger, fontWeight: '600' }}>Quitar</Text>
            </Pressable>
          </View>
        ))}
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
          <TextInput
            style={{
              flex: 1,
              backgroundColor: colors.bg,
              color: colors.text,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: colors.border,
              paddingHorizontal: 12,
              paddingVertical: 10,
              fontSize: 15,
            }}
            value={gymText}
            onChangeText={setGymText}
            placeholder="Nombre del gimnasio"
            placeholderTextColor={colors.muted}
            onSubmitEditing={addGym}
          />
          <Button title="Añadir" onPress={addGym} />
        </View>
      </Card>

      <Text style={[ui.muted, { textAlign: 'center', marginTop: 4 }]}>
        {workouts.length} entrenos guardados en este móvil
      </Text>
    </ScrollView>
    </Screen>
  );
}
