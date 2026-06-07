import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { hapticLight } from '@/services/haptics';
import { useTheme } from '@/theme/ThemeContext';

type Props = {
  amount: number;
  unitLabel: string;
  onAdd: (amount: number) => void;
};

/** Quick-add cup button. Fires light haptic on tap. */
export function WaterButton({ amount, unitLabel, onAdd }: Props) {
  const { colors, radius } = useTheme();

  const handlePress = () => {
    hapticLight();
    onAdd(amount);
  };

  return (
    <Pressable
      onPress={handlePress}
      hitSlop={8}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: colors.primarySoft,
          borderColor: colors.border,
          borderRadius: radius.lg,
          opacity: pressed ? 0.7 : 1,
          transform: [{ scale: pressed ? 0.96 : 1 }],
        },
      ]}
    >
      <Text style={styles.emoji}>💧</Text>
      <Text style={[styles.amount, { color: colors.primary }]}>{amount}</Text>
      <Text style={[styles.unit, { color: colors.textMuted }]}>{unitLabel}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flex: 1,
    minWidth: 90,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderWidth: StyleSheet.hairlineWidth,
  },
  emoji: { fontSize: 22, marginBottom: 4 },
  amount: { fontSize: 20, fontWeight: '800' },
  unit: { fontSize: 12, fontWeight: '600', marginTop: 2 },
});
