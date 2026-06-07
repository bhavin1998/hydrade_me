import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Badge } from '@/constants/badges';
import { useTheme } from '@/theme/ThemeContext';

type Props = {
  badge: Badge;
  unlocked: boolean;
};

/** Single gamification badge tile — greyed + locked icon until earned. */
export function BadgeCard({ badge, unlocked }: Props) {
  const { colors, radius } = useTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: unlocked ? colors.primarySoft : colors.surfaceAlt,
          borderColor: unlocked ? colors.primary : colors.border,
          borderRadius: radius.lg,
          opacity: unlocked ? 1 : 0.55,
        },
      ]}
    >
      <Text style={styles.icon}>{unlocked ? badge.icon : '🔒'}</Text>
      <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
        {badge.title}
      </Text>
      <Text style={[styles.desc, { color: colors.textMuted }]} numberOfLines={2}>
        {badge.description}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 140,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  icon: { fontSize: 38, marginBottom: 8 },
  title: { fontSize: 15, fontWeight: '700', textAlign: 'center' },
  desc: { fontSize: 12, fontWeight: '500', textAlign: 'center', marginTop: 4 },
});
