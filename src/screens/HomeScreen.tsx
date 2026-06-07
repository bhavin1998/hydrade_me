import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card } from '@/components/Card';
import { ProgressRing } from '@/components/ProgressRing';
import { SyncBadge } from '@/components/SyncBadge';
import { WaterButton } from '@/components/WaterButton';
import { useTheme } from '@/theme/ThemeContext';
import { useWaterStore } from '@/store/useWaterStore';
import { dayKey } from '@/utils/date';

export function HomeScreen() {
  const { colors, radius, spacing } = useTheme();
  const insets = useSafeAreaInsets();

  const today = dayKey();
  const total = useWaterStore((s) => s.dailyTotals[today] ?? 0);
  const goal = useWaterStore((s) => s.settings.goalMl);
  const cupSizes = useWaterStore((s) => s.settings.cupSizes);
  const logs = useWaterStore((s) => s.logs);
  const addDrink = useWaterStore((s) => s.addDrink);
  const removeDrink = useWaterStore((s) => s.removeDrink);
  const streak = useWaterStore((s) => s.currentStreak());

  const [modalOpen, setModalOpen] = useState(false);
  const [custom, setCustom] = useState('');

  const progress = goal > 0 ? total / goal : 0;
  const remaining = Math.max(0, goal - total);

  const todayLogs = useMemo(() => logs.filter((l) => l.day === today).slice(0, 8), [logs, today]);

  const submitCustom = () => {
    const value = parseInt(custom, 10);
    if (!Number.isNaN(value) && value > 0) addDrink(value);
    setCustom('');
    setModalOpen(false);
  };

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: 32, paddingHorizontal: 20 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: colors.textMuted }]}>Stay hydrated</Text>
          <Text style={[styles.brand, { color: colors.text }]}>Hydrade Me</Text>
        </View>
        <SyncBadge />
      </View>

      <View style={styles.ringWrap}>
        <ProgressRing
          progress={progress}
          centerLabel={`${Math.round(progress * 100)}%`}
          centerSubLabel={`${total} / ${goal} ml`}
        />
      </View>

      <View style={styles.statsRow}>
        <Stat label="Remaining" value={`${remaining} ml`} colors={colors} radius={radius} />
        <Stat label="Streak" value={`${streak} 🔥`} colors={colors} radius={radius} />
        <Stat label="Drinks" value={`${todayLogs.length}`} colors={colors} radius={radius} />
      </View>

      <Text style={[styles.sectionTitle, { color: colors.text, marginTop: spacing.xl }]}>
        Quick add
      </Text>
      <Text style={[styles.sectionHint, { color: colors.textMuted }]}>
        Tap a cup to log a drink
      </Text>
      <View style={styles.cupRow}>
        {cupSizes.map((size) => (
          <WaterButton key={size} amount={size} unitLabel="ml" onAdd={addDrink} />
        ))}
        <Pressable
          onPress={() => setModalOpen(true)}
          style={({ pressed }) => [
            styles.customBtn,
            { backgroundColor: colors.primary, borderRadius: radius.lg, opacity: pressed ? 0.8 : 1 },
          ]}
        >
          <Text style={[styles.customPlus, { color: colors.textInverse }]}>＋</Text>
          <Text style={[styles.customLabel, { color: colors.textInverse }]}>Custom</Text>
        </Pressable>
      </View>

      <Text style={[styles.sectionTitle, { color: colors.text, marginTop: spacing.xl }]}>
        Today's log
      </Text>
      <Card style={{ marginTop: spacing.md, padding: spacing.sm }}>
        {todayLogs.length === 0 ? (
          <View style={styles.emptyLog}>
            <Text style={styles.emptyEmoji}>🥤</Text>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No drinks yet today</Text>
            <Text style={[styles.emptySub, { color: colors.textMuted }]}>
              Tap a cup above to log your first drink
            </Text>
          </View>
        ) : (
          todayLogs.map((log, i) => (
            <View
              key={log.id}
              style={[
                styles.logRow,
                i < todayLogs.length - 1 && {
                  borderBottomWidth: StyleSheet.hairlineWidth,
                  borderBottomColor: colors.border,
                },
              ]}
            >
              <Text style={styles.logEmoji}>💧</Text>
              <Text style={[styles.logAmount, { color: colors.text }]}>{log.amount} ml</Text>
              <Text style={[styles.logTime, { color: colors.textMuted }]}>
                {new Date(log.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </Text>
              <Pressable onPress={() => removeDrink(log.id)} hitSlop={10}>
                <Text style={[styles.logRemove, { color: colors.danger }]}>Undo</Text>
              </Pressable>
            </View>
          ))
        )}
      </Card>

      <Modal visible={modalOpen} transparent animationType="fade" onRequestClose={() => setModalOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setModalOpen(false)}>
          <Pressable
            style={[styles.modal, { backgroundColor: colors.card, borderRadius: radius.xl }]}
            onPress={(e) => e.stopPropagation()}
          >
            <Text style={[styles.modalTitle, { color: colors.text }]}>Custom amount</Text>
            <TextInput
              value={custom}
              onChangeText={setCustom}
              keyboardType="number-pad"
              placeholder="e.g. 350"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                {
                  color: colors.text,
                  borderColor: colors.border,
                  borderRadius: radius.md,
                  backgroundColor: colors.surfaceAlt,
                },
              ]}
              autoFocus
            />
            <Pressable
              onPress={submitCustom}
              style={({ pressed }) => [
                styles.modalBtn,
                { backgroundColor: colors.primary, borderRadius: radius.md, opacity: pressed ? 0.85 : 1 },
              ]}
            >
              <Text style={[styles.modalBtnText, { color: colors.textInverse }]}>Add</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </ScrollView>
  );
}

function Stat({
  label,
  value,
  colors,
  radius,
}: {
  label: string;
  value: string;
  colors: ReturnType<typeof useTheme>['colors'];
  radius: ReturnType<typeof useTheme>['radius'];
}) {
  return (
    <View
      style={[
        styles.stat,
        { backgroundColor: colors.surfaceAlt, borderRadius: radius.md, borderColor: colors.border },
      ]}
    >
      <Text style={[styles.statValue, { color: colors.text }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.textMuted }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  greeting: { fontSize: 14, fontWeight: '600' },
  brand: { fontSize: 26, fontWeight: '800', letterSpacing: -0.5, marginTop: 2 },
  ringWrap: { alignItems: 'center', marginTop: 24 },
  statsRow: { flexDirection: 'row', gap: 10, marginTop: 24 },
  stat: { flex: 1, paddingVertical: 14, alignItems: 'center', borderWidth: StyleSheet.hairlineWidth },
  statValue: { fontSize: 18, fontWeight: '800' },
  statLabel: { fontSize: 12, fontWeight: '600', marginTop: 2 },
  sectionTitle: { fontSize: 18, fontWeight: '700' },
  sectionHint: { fontSize: 13, fontWeight: '500', marginTop: 2 },
  emptyLog: { alignItems: 'center', paddingVertical: 24, paddingHorizontal: 16 },
  emptyEmoji: { fontSize: 32 },
  emptyTitle: { fontSize: 15, fontWeight: '700', marginTop: 8 },
  emptySub: { fontSize: 13, fontWeight: '500', marginTop: 2, textAlign: 'center' },
  cupRow: { flexDirection: 'row', gap: 10, marginTop: 12, flexWrap: 'wrap' },
  customBtn: { flex: 1, minWidth: 90, alignItems: 'center', justifyContent: 'center', paddingVertical: 16 },
  customPlus: { fontSize: 22, fontWeight: '800' },
  customLabel: { fontSize: 12, fontWeight: '700', marginTop: 2 },
  logRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 8 },
  logEmoji: { fontSize: 18, marginRight: 10 },
  logAmount: { fontSize: 15, fontWeight: '700', flex: 1 },
  logTime: { fontSize: 13, fontWeight: '500', marginRight: 14 },
  logRemove: { fontSize: 13, fontWeight: '700' },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  modal: { width: '100%', padding: 24 },
  modalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 16 },
  input: { borderWidth: 1, paddingHorizontal: 16, paddingVertical: 14, fontSize: 18, fontWeight: '600' },
  modalBtn: { marginTop: 16, paddingVertical: 16, alignItems: 'center' },
  modalBtnText: { fontSize: 16, fontWeight: '700' },
});
