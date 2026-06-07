import React from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card } from '@/components/Card';
import { COMPANY, VERSION } from '@/constants/app';
import { useTheme, ThemePreference } from '@/theme/ThemeContext';
import { useWaterStore } from '@/store/useWaterStore';

const INTERVALS = [1, 2, 3, 4];
const THEME_OPTIONS: { key: ThemePreference; label: string }[] = [
  { key: 'light', label: 'Light' },
  { key: 'dark', label: 'Dark' },
  { key: 'system', label: 'System' },
];

export function SettingsScreen() {
  const { colors, radius, spacing, preference, setPreference } = useTheme();
  const insets = useSafeAreaInsets();

  const settings = useWaterStore((s) => s.settings);
  const setGoal = useWaterStore((s) => s.setGoal);
  const updateSettings = useWaterStore((s) => s.updateSettings);

  const adjustGoal = (delta: number) =>
    setGoal(Math.max(500, Math.min(6000, settings.goalMl + delta)));

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: 40, paddingHorizontal: 20 }}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.title, { color: colors.text }]}>Settings</Text>

      <SectionLabel text="DAILY GOAL" colors={colors} />
      <Card style={{ marginTop: spacing.sm }}>
        <View style={styles.goalRow}>
          <Pressable
            onPress={() => adjustGoal(-100)}
            style={[styles.round, { backgroundColor: colors.primarySoft, borderRadius: radius.md }]}
          >
            <Text style={[styles.roundText, { color: colors.primary }]}>−</Text>
          </Pressable>
          <View style={styles.goalCenter}>
            <Text style={[styles.goalValue, { color: colors.text }]}>{settings.goalMl}</Text>
            <Text style={[styles.goalUnit, { color: colors.textMuted }]}>ml per day</Text>
          </View>
          <Pressable
            onPress={() => adjustGoal(100)}
            style={[styles.round, { backgroundColor: colors.primarySoft, borderRadius: radius.md }]}
          >
            <Text style={[styles.roundText, { color: colors.primary }]}>+</Text>
          </Pressable>
        </View>
      </Card>

      <SectionLabel text="REMINDERS" colors={colors} />
      <Card style={{ marginTop: spacing.sm }}>
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.rowTitle, { color: colors.text }]}>Push reminders</Text>
            <Text style={[styles.rowSub, { color: colors.textMuted }]}>
              Gentle nudges to keep you on track
            </Text>
          </View>
          <Switch
            value={settings.notificationsEnabled}
            onValueChange={(v) => updateSettings({ notificationsEnabled: v })}
            trackColor={{ true: colors.primary, false: colors.border }}
            thumbColor="#fff"
          />
        </View>

        {settings.notificationsEnabled && (
          <>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <Text style={[styles.rowTitle, { color: colors.text, marginBottom: 10 }]}>
              Remind me every
            </Text>
            <View style={styles.chips}>
              {INTERVALS.map((h) => {
                const active = settings.reminderIntervalHours === h;
                return (
                  <Pressable
                    key={h}
                    onPress={() => updateSettings({ reminderIntervalHours: h })}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active ? colors.primary : colors.surfaceAlt,
                        borderColor: active ? colors.primary : colors.border,
                        borderRadius: radius.pill,
                      },
                    ]}
                  >
                    <Text style={{ color: active ? colors.textInverse : colors.text, fontWeight: '700' }}>
                      {h}h
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <Text style={[styles.rowSub, { color: colors.textMuted, marginTop: 10 }]}>
              Active {settings.reminderStartHour}:00 – {settings.reminderEndHour}:00
            </Text>
          </>
        )}
      </Card>

      <SectionLabel text="APPEARANCE" colors={colors} />
      <Card style={{ marginTop: spacing.sm }}>
        <Text style={[styles.rowTitle, { color: colors.text, marginBottom: 10 }]}>Theme</Text>
        <View style={styles.chips}>
          {THEME_OPTIONS.map((opt) => {
            const active = preference === opt.key;
            return (
              <Pressable
                key={opt.key}
                onPress={() => setPreference(opt.key)}
                style={[
                  styles.chip,
                  {
                    flex: 1,
                    backgroundColor: active ? colors.primary : colors.surfaceAlt,
                    borderColor: active ? colors.primary : colors.border,
                    borderRadius: radius.md,
                  },
                ]}
              >
                <Text style={{ color: active ? colors.textInverse : colors.text, fontWeight: '700' }}>
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={[styles.rowSub, { color: colors.textMuted, marginTop: 10 }]}>
          Dark mode reduces eye strain in low light.
        </Text>
      </Card>

      <SectionLabel text="ABOUT" colors={colors} />
      <Card style={{ marginTop: spacing.sm, alignItems: 'center' }}>
        <Text style={styles.logo}>💧</Text>
        <Text style={[styles.appName, { color: colors.text }]}>Hydrade Me</Text>
        <Text style={[styles.version, { color: colors.textMuted }]}>Version {VERSION}</Text>
        <Text style={[styles.company, { color: colors.primary }]}>a product of {COMPANY}</Text>
      </Card>
    </ScrollView>
  );
}

function SectionLabel({ text, colors }: { text: string; colors: ReturnType<typeof useTheme>['colors'] }) {
  return <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>{text}</Text>;
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: '800', letterSpacing: -0.5, marginBottom: 8 },
  sectionLabel: { fontSize: 12, fontWeight: '700', letterSpacing: 1, marginTop: 24 },
  goalRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  round: { width: 52, height: 52, alignItems: 'center', justifyContent: 'center' },
  roundText: { fontSize: 28, fontWeight: '700' },
  goalCenter: { alignItems: 'center' },
  goalValue: { fontSize: 36, fontWeight: '800', letterSpacing: -1 },
  goalUnit: { fontSize: 13, fontWeight: '600' },
  row: { flexDirection: 'row', alignItems: 'center' },
  rowTitle: { fontSize: 16, fontWeight: '700' },
  rowSub: { fontSize: 13, fontWeight: '500', marginTop: 2 },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: 16 },
  chips: { flexDirection: 'row', gap: 8 },
  chip: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
  },
  logo: { fontSize: 44 },
  appName: { fontSize: 20, fontWeight: '800', marginTop: 6 },
  version: { fontSize: 13, fontWeight: '500', marginTop: 2 },
  company: { fontSize: 14, fontWeight: '700', marginTop: 8 },
});
