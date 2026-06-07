import React from 'react';
import { Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { useTheme } from '@/theme/ThemeContext';
import { useWaterStore } from '@/store/useWaterStore';
import { OnboardingScreen } from '@/screens/OnboardingScreen';
import { HomeScreen } from '@/screens/HomeScreen';
import { DashboardScreen } from '@/screens/DashboardScreen';
import { BadgesScreen } from '@/screens/BadgesScreen';
import { SettingsScreen } from '@/screens/SettingsScreen';

export type RootStackParamList = {
  Onboarding: undefined;
  Main: undefined;
};

export type TabParamList = {
  Today: undefined;
  Trends: undefined;
  Badges: undefined;
  Settings: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

/** Emoji tab icon — icon-font free, fully cross-platform. */
function TabIcon({ glyph, focused }: { glyph: string; focused: boolean }) {
  return <Text style={{ fontSize: focused ? 24 : 21, opacity: focused ? 1 : 0.55 }}>{glyph}</Text>;
}

function MainTabs() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  // Add the system nav-bar inset so the tab bar clears Android gesture/button nav.
  // Setting an explicit height disables React Navigation's automatic inset, so we
  // must fold insets.bottom into both height and paddingBottom ourselves.
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 64 + insets.bottom,
          paddingBottom: 8 + insets.bottom,
          paddingTop: 6,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      }}
    >
      <Tab.Screen
        name="Today"
        component={HomeScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon glyph="💧" focused={focused} /> }}
      />
      <Tab.Screen
        name="Trends"
        component={DashboardScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon glyph="📊" focused={focused} /> }}
      />
      <Tab.Screen
        name="Badges"
        component={BadgesScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon glyph="🏅" focused={focused} /> }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon glyph="⚙️" focused={focused} /> }}
      />
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  const onboarded = useWaterStore((s) => s.onboarded);
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
      {onboarded ? (
        <Stack.Screen name="Main" component={MainTabs} />
      ) : (
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      )}
    </Stack.Navigator>
  );
}
