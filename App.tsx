import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DarkTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { Platform, Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { HistoryScreen } from './src/screens/HistoryScreen';
import { ProgressScreen } from './src/screens/ProgressScreen';
import { RoutineEditorScreen } from './src/screens/RoutineEditorScreen';
import { RoutinesScreen } from './src/screens/RoutinesScreen';
import { WorkoutScreen } from './src/screens/WorkoutScreen';
import { StoreProvider } from './src/store';
import { colors } from './src/theme';
import { AppleWatchBridge } from './src/watch/appleWatch';
import { setWatchBridge } from './src/watch/bridge';

if (Platform.OS === 'ios') setWatchBridge(AppleWatchBridge);

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const icon = (e: string) => () => <Text style={{ fontSize: 18 }}>{e}</Text>;

function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
      }}
    >
      <Tab.Screen name="Entrenar" component={RoutinesScreen} options={{ tabBarIcon: icon('🏋️') }} />
      <Tab.Screen name="Historial" component={HistoryScreen} options={{ tabBarIcon: icon('📅') }} />
      <Tab.Screen name="Progreso" component={ProgressScreen} options={{ tabBarIcon: icon('📈') }} />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <NavigationContainer theme={{ ...DarkTheme, colors: { ...DarkTheme.colors, background: colors.bg, card: colors.card, border: colors.border, primary: colors.accent } }}>
          <StatusBar style="light" />
          <Stack.Navigator>
            <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
            <Stack.Screen name="RoutineEditor" component={RoutineEditorScreen} options={{ title: 'Rutina' }} />
            <Stack.Screen name="Workout" component={WorkoutScreen} options={{ title: 'Entreno' }} />
          </Stack.Navigator>
        </NavigationContainer>
      </StoreProvider>
    </SafeAreaProvider>
  );
}
