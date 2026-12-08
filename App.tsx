import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { Platform, Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ExerciseEditScreen } from './src/screens/ExerciseEditScreen';
import { ExerciseDetailScreen } from './src/screens/ExerciseDetailScreen';
import { ExercisesScreen } from './src/screens/ExercisesScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { ProgressScreen } from './src/screens/ProgressScreen';
import { RoutineEditorScreen } from './src/screens/RoutineEditorScreen';
import { RoutinesScreen } from './src/screens/RoutinesScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { WorkoutScreen } from './src/screens/WorkoutScreen';
import { StoreProvider, useStore } from './src/store';
import { ThemeProvider, useTheme } from './src/theme';
import { AppleWatchBridge } from './src/watch/appleWatch';
import { setWatchBridge } from './src/watch/bridge';

if (Platform.OS === 'ios') setWatchBridge(AppleWatchBridge);

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const icon = (e: string) => () => <Text style={{ fontSize: 18 }}>{e}</Text>;

function Tabs() {
  const { colors } = useTheme();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: colors.bg, borderTopColor: colors.border },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
      }}
    >
      <Tab.Screen name="Inicio" component={HomeScreen} options={{ tabBarIcon: icon('🏠') }} />
      <Tab.Screen name="Rutinas" component={RoutinesScreen} options={{ tabBarIcon: icon('🏋️') }} />
      <Tab.Screen name="Progreso" component={ProgressScreen} options={{ tabBarIcon: icon('📈') }} />
      <Tab.Screen name="Ajustes" component={SettingsScreen} options={{ tabBarIcon: icon('⚙️') }} />
    </Tab.Navigator>
  );
}

function Root() {
  const { ready } = useStore();
  const { colors, mode } = useTheme();
  if (!ready) return null; // evita el parpadeo de tema mientras se cargan los datos

  const base = mode === 'dark' ? DarkTheme : DefaultTheme;
  return (
    <NavigationContainer
      theme={{
        ...base,
        colors: {
          ...base.colors,
          background: colors.bg,
          card: colors.bg,
          text: colors.text,
          border: colors.border,
          primary: colors.accent,
        },
      }}
    >
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <Stack.Navigator>
        <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
        <Stack.Screen name="RoutineEditor" component={RoutineEditorScreen} options={{ title: 'Rutina' }} />
        <Stack.Screen name="Workout" component={WorkoutScreen} options={{ title: 'Entreno' }} />
        <Stack.Screen name="Exercises" component={ExercisesScreen} options={{ title: 'Ejercicios' }} />
        <Stack.Screen name="ExerciseEdit" component={ExerciseEditScreen} options={{ title: 'Ejercicio' }} />
        <Stack.Screen name="ExerciseDetail" component={ExerciseDetailScreen} options={{ title: 'Ficha' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <ThemeProvider>
          <Root />
        </ThemeProvider>
      </StoreProvider>
    </SafeAreaProvider>
  );
}
