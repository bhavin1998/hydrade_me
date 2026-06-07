import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BadgeCard } from '@/components/BadgeCard';
import { Card } from '@/components/Card';
import { BADGES } from '@/constants/badges';
import { useTheme } from '@/theme/ThemeContext';
import { useWaterStore } from '@/store/useWaterStore';

export function BadgesScreen() {
  const { colors, spacing } = useTheme();
  const insets = useSafeAreaInsets();

  const unlocked = useWaterStore((s) => s.unlockedBadges);
  const unlockedCount = Object.keys(unlocked).length;

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: 32, paddingHorizontal: 20 }}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.title, { color: colors.text }]}>Achievements</Text>
      <Text style={[styles.subtitle, { color: colors.textMuted }]}>
        Build the habit, earn the badges
      </Text>

      <Card style={{ marginTop: spacing.lg, alignItems: 'center' }}>
        <Text style={[styles.bigNumber, { color: colors.primary }]}>
          {unlockedCount}
          <Text style={[styles.bigNumberTotal, { color: colors.textMuted }]}> / {BADGES.length}</Text>
        </Text>
        <Text style={[styles.bigLabel, { color: colors.textMuted }]}>badges unlocked</Text>
        <View style={[styles.progressTrack, { backgroundColor: colors.track }]}>
          <View
            style={[
              styles.progressFill,
              { backgroundColor: colors.primary, width: `${(unlockedCount / BADGES.length) * 100}%` },
            ]}
          />
        </View>
      </Card>

      <View style={styles.grid}>
        {BADGES.map((badge) => (
          <View key={badge.id} style={styles.cell}>
            <BadgeCard badge={badge} unlocked={Boolean(unlocked[badge.id])} />
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  subtitle: { fontSize: 14, fontWeight: '500', marginTop: 4 },
  bigNumber: { fontSize: 48, fontWeight: '800', letterSpacing: -1 },
  bigNumberTotal: { fontSize: 24, fontWeight: '700' },
  bigLabel: { fontSize: 14, fontWeight: '600', marginTop: 2 },
  progressTrack: { width: '100%', height: 10, borderRadius: 5, marginTop: 16, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 5 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8, marginHorizontal: -6 },
  cell: { width: '50%', padding: 6 },
});
