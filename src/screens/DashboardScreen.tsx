import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card } from '@/components/Card';
import { WeeklyChart } from '@/components/WeeklyChart';
import { useTheme } from '@/theme/ThemeContext';
import { useWaterStore, useWeeklyData } from '@/store/useWaterStore';

export function DashboardScreen() {
  const { colors, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const goal = useWaterStore((s) => s.settings.goalMl);
  const weekly = useWeeklyData();

  const stats = useMemo(() => {
    const totals = weekly.map((d) => d.total);
    const sum = totals.reduce((a, b) => a + b, 0);
    const avg = Math.round(sum / weekly.length);
    const best = Math.max(...totals, 0);
    const goalDays = totals.filter((t) => t >= goal).length;
    const consistency = Math.round((goalDays / weekly.length) * 100);
    return { sum, avg, best, goalDays, consistency };
  }, [weekly, goal]);

  const chartWidth = width - 40 - 40; // screen padding + card padding

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: 32, paddingHorizontal: 20 }}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.title, { color: colors.text }]}>Weekly Trends</Text>
      <Text style={[styles.subtitle, { color: colors.textMuted }]}>
        Your hydration over the last 7 days
      </Text>

      <Card style={{ marginTop: spacing.lg }}>
        <View style={styles.chartHeader}>
          <Text style={[styles.cardLabel, { color: colors.textMuted }]}>Daily intake (ml)</Text>
          <View style={styles.legend}>
            <View style={[styles.legendDot, { backgroundColor: colors.primary }]} />
            <Text style={[styles.legendText, { color: colors.textMuted }]}>Goal met</Text>
          </View>
        </View>
        <WeeklyChart data={weekly} goalMl={goal} width={chartWidth} />
      </Card>

      <View style={styles.grid}>
        <StatCard label="Weekly total" value={`${(stats.sum / 1000).toFixed(1)} L`} colors={colors} spacing={spacing} />
        <StatCard label="Daily average" value={`${stats.avg} ml`} colors={colors} spacing={spacing} />
        <StatCard label="Best day" value={`${stats.best} ml`} colors={colors} spacing={spacing} />
        <StatCard label="Goal days" value={`${stats.goalDays} / 7`} colors={colors} spacing={spacing} />
      </View>

      <Card style={{ marginTop: spacing.lg }}>
        <Text style={[styles.cardLabel, { color: colors.textMuted }]}>Consistency</Text>
        <Text style={[styles.consistency, { color: colors.primary }]}>{stats.consistency}%</Text>
        <View style={[styles.bar, { backgroundColor: colors.track }]}>
          <View
            style={[styles.barFill, { backgroundColor: colors.primary, width: `${stats.consistency}%` }]}
          />
        </View>
        <Text style={[styles.consistencyHint, { color: colors.textMuted }]}>
          {stats.consistency >= 70
            ? 'Excellent rhythm — keep it flowing! 🌊'
            : 'Small sips add up. Aim for your goal each day.'}
        </Text>
      </Card>
    </ScrollView>
  );
}

function StatCard({
  label,
  value,
  colors,
  spacing,
}: {
  label: string;
  value: string;
  colors: ReturnType<typeof useTheme>['colors'];
  spacing: ReturnType<typeof useTheme>['spacing'];
}) {
  return (
    <Card style={[styles.statCard, { marginTop: spacing.md }]}>
      <Text style={[styles.statValue, { color: colors.text }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.textMuted }]}>{label}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  subtitle: { fontSize: 14, fontWeight: '500', marginTop: 4 },
  chartHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  cardLabel: { fontSize: 13, fontWeight: '600' },
  legend: { flexDirection: 'row', alignItems: 'center' },
  legendDot: { width: 10, height: 10, borderRadius: 5, marginRight: 6 },
  legendText: { fontSize: 12, fontWeight: '500' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  statCard: { width: '48%' },
  statValue: { fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
  statLabel: { fontSize: 13, fontWeight: '600', marginTop: 4 },
  consistency: { fontSize: 36, fontWeight: '800', marginTop: 8 },
  bar: { height: 10, borderRadius: 5, marginTop: 12, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 5 },
  consistencyHint: { fontSize: 13, fontWeight: '500', marginTop: 12 },
});
