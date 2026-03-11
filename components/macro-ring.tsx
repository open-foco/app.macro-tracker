import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useColors } from '@/hooks/use-colors';

interface MacroRingProps {
  consumed: number;
  goal: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  label?: string;
  unit?: string;
}

export function MacroRing({
  consumed,
  goal,
  size = 160,
  strokeWidth = 14,
  color,
  label = 'kcal',
  unit = '',
}: MacroRingProps) {
  const colors = useColors();
  const ringColor = color ?? colors.primary;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = goal > 0 ? Math.min(consumed / goal, 1) : 0;
  const strokeDashoffset = circumference * (1 - progress);
  const remaining = Math.max(goal - consumed, 0);
  const isOver = consumed > goal;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size} style={styles.svg}>
        {/* Background track */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.border}
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Progress arc */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={isOver ? colors.error : ringColor}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      <View style={styles.center}>
        <Text style={[styles.consumed, { color: colors.foreground }]}>
          {Math.round(consumed)}
        </Text>
        <Text style={[styles.unit, { color: colors.muted }]}>{label}</Text>
        <Text style={[styles.remaining, { color: isOver ? colors.error : colors.muted }]}>
          {isOver ? `+${Math.round(consumed - goal)}` : `${Math.round(remaining)} rest.`}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  svg: {
    position: 'absolute',
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  consumed: {
    fontSize: 32,
    fontWeight: '700',
    lineHeight: 38,
  },
  unit: {
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 18,
  },
  remaining: {
    fontSize: 12,
    lineHeight: 16,
    marginTop: 2,
  },
});
