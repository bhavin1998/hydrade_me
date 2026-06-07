import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { COMPANY } from '@/constants/app';
import { useTheme } from '@/theme/ThemeContext';
import { useWaterStore } from '@/store/useWaterStore';
import { requestPermissions } from '@/services/notifications';

const PRESETS = [1500, 2000, 2500, 3000];

export function OnboardingScreen() {
  const { colors, radius, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const completeOnboarding = useWaterStore((s) => s.completeOnboarding);

  const [goal, setGoal] = useState(2000);

  const adjust = (delta: number) => setGoal((g) => Math.max(500, Math.min(6000, g + delta)));

  const start = async () => {
    await requestPermissions();
    // Flips `onboarded` -> RootNavigator swaps to the tabs automatically.
    completeOnboarding(goal);
  };

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.container,
        { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 24 },
      ]}
    >
      <Text style={styles.logo}>💧</Text>
      <Text style={[styles.brand, { color: colors.primary }]}>Hydrade Me</Text>
      <Text style={[styles.tagline, { color: colors.textMuted }]}>
        Your refreshing daily hydration companion
      </Text>

      <View
        style={[
          styles.panel,
          { backgroundColor: colors.card, borderRadius: radius.xl, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.question, { color: colors.text }]}>What's your daily goal?</Text>

        <View style={styles.stepperRow}>
          <Stepper label="−" onPress={() => adjust(-100)} colors={colors} radius={radius} />
          <View style={styles.goalDisplay}>
            <Text style={[styles.goalValue, { color: colors.primary }]}>{goal}</Text>
            <Text style={[styles.goalUnit, { color: colors.textMuted }]}>ml / day</Text>
          </View>
          <Stepper label="+" onPress={() => adjust(100)} colors={colors} radius={radius} />
        </View>

        <View style={styles.presets}>
          {PRESETS.map((p) => {
            const active = goal === p;
            return (
              <Pressable
                key={p}
                onPress={() => setGoal(p)}
                style={[
                  styles.preset,
                  {
                    backgroundColor: active ? colors.primary : colors.surfaceAlt,
                    borderRadius: radius.pill,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text style={{ color: active ? colors.textInverse : colors.text, fontWeight: '700' }}>
                  {p}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={{ flex: 1 }} />

      <Pressable
        onPress={start}
        style={({ pressed }) => [
          styles.cta,
          { backgroundColor: colors.primary, borderRadius: radius.lg, opacity: pressed ? 0.85 : 1 },
        ]}
      >
        <Text style={[styles.ctaText, { color: colors.textInverse }]}>Start Hydrating</Text>
      </Pressable>
      <Text style={[styles.footer, { color: colors.textMuted, marginTop: spacing.lg }]}>
        a product of {COMPANY}
      </Text>
    </ScrollView>
  );
}

function Stepper({
  label,
  onPress,
  colors,
  radius,
}: {
  label: string;
  onPress: () => void;
  colors: ReturnType<typeof useTheme>['colors'];
  radius: ReturnType<typeof useTheme>['radius'];
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.stepper,
        { backgroundColor: colors.primarySoft, borderRadius: radius.md, opacity: pressed ? 0.6 : 1 },
      ]}
    >
      <Text style={[styles.stepperLabel, { color: colors.primary }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, paddingHorizontal: 24, alignItems: 'center' },
  logo: { fontSize: 72 },
  brand: { fontSize: 34, fontWeight: '800', marginTop: 8, letterSpacing: -0.5 },
  tagline: { fontSize: 15, fontWeight: '500', marginTop: 6, textAlign: 'center' },
  panel: { width: '100%', padding: 24, marginTop: 36, borderWidth: StyleSheet.hairlineWidth },
  question: { fontSize: 18, fontWeight: '700', textAlign: 'center' },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  stepper: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center' },
  stepperLabel: { fontSize: 28, fontWeight: '700' },
  goalDisplay: { alignItems: 'center' },
  goalValue: { fontSize: 44, fontWeight: '800', letterSpacing: -1 },
  goalUnit: { fontSize: 14, fontWeight: '600' },
  presets: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 20, gap: 8 },
  preset: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
  },
  cta: { width: '100%', paddingVertical: 18, alignItems: 'center' },
  ctaText: { fontSize: 17, fontWeight: '700' },
  footer: { fontSize: 13, fontWeight: '500' },
});
