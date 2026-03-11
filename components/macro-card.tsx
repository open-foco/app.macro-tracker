import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useColors } from '@/hooks/use-colors';

interface MacroCardProps {
  label: string;
  consumed: number;
  goal: number;
  color: string;
  unit?: string;
  compact?: boolean;
}

export function MacroCard({ label, consumed, goal, color, unit = 'g', compact = false }: MacroCardProps) {
  const colors = useColors();
  const progress = goal > 0 ? Math.min(consumed / goal, 1) : 0;
  const isOver = consumed > goal;
  const barColor = isOver ? colors.error : color;

  if (compact) {
    return (
      <View style={[styles.compactContainer, { backgroundColor: colors.surface }]}>
        <View style={[styles.dot, { backgroundColor: color }]} />
        <Text style={[styles.compactLabel, { color: colors.muted }]}>{label}</Text>
        <Text style={[styles.compactValue, { color: colors.foreground }]}>
          {Math.round(consumed * 10) / 10}
          <Text style={[styles.compactUnit, { color: colors.muted }]}>{unit}</Text>
        </Text>
        <View style={[styles.compactTrack, { backgroundColor: colors.border }]}>
          <View style={[styles.compactFill, { backgroundColor: barColor, width: `${progress * 100}%` }]} />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.surface }]}>
      <View style={[styles.colorBar, { backgroundColor: color }]} />
      <View style={styles.content}>
        <Text style={[styles.label, { color: colors.muted }]}>{label}</Text>
        <Text style={[styles.value, { color: colors.foreground }]}>
          {Math.round(consumed * 10) / 10}
          <Text style={[styles.unit, { color: colors.muted }]}>{unit}</Text>
        </Text>
        <Text style={[styles.goal, { color: colors.muted }]}>/ {Math.round(goal)}{unit}</Text>
        <View style={[styles.track, { backgroundColor: colors.border }]}>
          <View style={[styles.fill, { backgroundColor: barColor, width: `${progress * 100}%` }]} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
    padding: 12,
  },
  colorBar: {
    height: 3,
    borderRadius: 2,
    marginBottom: 8,
  },
  content: {},
  label: {
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  value: {
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 26,
  },
  unit: {
    fontSize: 14,
    fontWeight: '400',
  },
  goal: {
    fontSize: 12,
    marginTop: 2,
    marginBottom: 8,
  },
  track: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 2,
  },
  // Compact styles
  compactContainer: {
    flex: 1,
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
    gap: 4,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  compactLabel: {
    fontSize: 11,
    fontWeight: '500',
  },
  compactValue: {
    fontSize: 16,
    fontWeight: '700',
  },
  compactUnit: {
    fontSize: 11,
    fontWeight: '400',
  },
  compactTrack: {
    width: '100%',
    height: 3,
    borderRadius: 2,
    overflow: 'hidden',
  },
  compactFill: {
    height: '100%',
    borderRadius: 2,
  },
});
