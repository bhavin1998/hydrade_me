import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Line, Rect, Defs, LinearGradient, Stop } from 'react-native-svg';

import { useTheme } from '@/theme/ThemeContext';
import { weekdayLabel } from '@/utils/date';

type Point = { key: string; total: number };

type Props = {
  data: Point[];
  goalMl: number;
  width: number;
  height?: number;
};

/** Weekly consumption bar chart with a dashed goal line. */
export function WeeklyChart({ data, goalMl, width, height = 180 }: Props) {
  const { colors } = useTheme();

  const maxValue = Math.max(goalMl, ...data.map((d) => d.total), 1);
  const chartHeight = height - 28; // leave room for x-axis labels
  const gap = 14;
  const barWidth = (width - gap * (data.length - 1)) / data.length;
  const goalY = chartHeight - (goalMl / maxValue) * chartHeight;

  return (
    <View>
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.accent} />
            <Stop offset="1" stopColor={colors.primary} />
          </LinearGradient>
        </Defs>

        {/* Goal line */}
        <Line
          x1={0}
          y1={goalY}
          x2={width}
          y2={goalY}
          stroke={colors.textMuted}
          strokeWidth={1}
          strokeDasharray="5 5"
        />

        {data.map((point, i) => {
          const x = i * (barWidth + gap);
          const barHeight = Math.max(2, (point.total / maxValue) * chartHeight);
          const y = chartHeight - barHeight;
          const metGoal = point.total >= goalMl;
          return (
            <Rect
              key={point.key}
              x={x}
              y={y}
              width={barWidth}
              height={barHeight}
              rx={barWidth / 2.5}
              fill={metGoal ? 'url(#barGradient)' : colors.track}
            />
          );
        })}
      </Svg>

      <View style={[styles.labels, { width }]}>
        {data.map((point) => (
          <Text key={point.key} style={[styles.label, { color: colors.textMuted }]}>
            {weekdayLabel(point.key)[0]}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  labels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  label: { flex: 1, textAlign: 'center', fontSize: 12, fontWeight: '600' },
});
