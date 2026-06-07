import React, { useEffect, useState } from 'react';
import { StatusBar } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  NavigationContainer,
  DarkTheme,
  DefaultTheme,
  Theme,
} from '@react-navigation/native';

import { ThemeProvider, useTheme } from '@/theme/ThemeContext';
import { useWaterStore } from '@/store/useWaterStore';
import { syncService } from '@/services/sync';
import { initNotifications } from '@/services/notifications';
import { RootNavigator } from '@/navigation/RootNavigator';

function navTheme(isDark: boolean, colors: ReturnType<typeof useTheme>['colors']): Theme {
  const base = isDark ? DarkTheme : DefaultTheme;
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      notification: colors.accent,
    },
  };
}

function Root() {
  const { colors, isDark } = useTheme();
  const [hydrated, setHydrated] = useState(useWaterStore.persist.hasHydrated());

  useEffect(() => {
    syncService.start();
    initNotifications();

    const onHydrated = () => {
      setHydrated(true);
      useWaterStore.getState().applyReminders();
    };
    const unsub = useWaterStore.persist.onFinishHydration(onHydrated);
    if (useWaterStore.persist.hasHydrated()) onHydrated();
    return unsub;
  }, []);

  if (!hydrated) return null;

  return (
    <NavigationContainer theme={navTheme(isDark, colors)}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor="transparent"
        translucent
      />
      <RootNavigator />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <Root />
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
