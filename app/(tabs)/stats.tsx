import React, { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import { useMacro } from '@/lib/macro-context';
import { formatDate } from '@/lib/types';
import Svg, { Line, Circle, Text as SvgText, Polyline } from 'react-native-svg';

const CHART_WIDTH = Dimensions.get('window').width - 32;
const CHART_HEIGHT = 200;
const PADDING = 30;

interface DataPoint {
  date: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

const SimpleLineChart = React.memo(function SimpleLineChart({
  data,
  dataKey,
  color,
  goalValue,
}: {
  data: DataPoint[];
  dataKey: keyof Omit<DataPoint, 'date'>;
  color: string;
  goalValue: number;
}) {
  const chart = useMemo(() => {
    if (data.length === 0) return null;

    const values = data.map((d) => d[dataKey] as number);
    const maxValue = Math.max(...values, goalValue) * 1.1;

    const scaleX = (index: number) =>
      PADDING + (index / (data.length - 1 || 1)) * (CHART_WIDTH - 2 * PADDING);
    const scaleY = (value: number) =>
      CHART_HEIGHT - PADDING - (value / maxValue) * (CHART_HEIGHT - 2 * PADDING);

    const points = data.map((d, i) => `${scaleX(i)},${scaleY(d[dataKey] as number)}`).join(' ');
    const goalY = scaleY(goalValue);
    const circles = data.map((d, i) => ({ x: scaleX(i), y: scaleY(d[dataKey] as number) }));

    return { points, goalY, circles };
  }, [data, dataKey, goalValue]);

  if (!chart) {
    return (
      <View style={{ height: CHART_HEIGHT, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: '#999', fontSize: 14 }}>Sem dados</Text>
      </View>
    );
  }

  const { points, goalY, circles } = chart;

  return (
    <Svg width={CHART_WIDTH} height={CHART_HEIGHT}>
      {/* Goal line */}
      <Line
        x1={PADDING}
        y1={goalY}
        x2={CHART_WIDTH - PADDING}
        y2={goalY}
        stroke="#666"
        strokeWidth="1"
        strokeDasharray="5,5"
      />

      {/* Polyline for data */}
      <Polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="2"
      />

      {/* Data points */}
      {circles.map((c, i) => (
        <Circle key={i} cx={c.x} cy={c.y} r="3" fill={color} />
      ))}

      {/* Y-axis labels */}
      <SvgText x={PADDING - 20} y={goalY + 4} fontSize="10" fill="#999">
        {Math.round(goalValue)}
      </SvgText>
      <SvgText x={PADDING - 20} y={CHART_HEIGHT - PADDING + 12} fontSize="10" fill="#999">
        0
      </SvgText>
    </Svg>
  );
});

export default function StatsScreen() {
  const colors = useColors();
  const { state } = useMacro();

  // Get last 7 days of data
  const last7Days = useMemo(() => {
    const data: DataPoint[] = [];
    const today = new Date();

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = formatDate(date.toISOString().split('T')[0]);

      const dayLog = dateStr === state.today.date ? state.today : state.history.find((h) => h.date === dateStr);

      if (dayLog) {
        data.push({
          date: dateStr,
          calories: dayLog.totalMacros.calories,
          protein: dayLog.totalMacros.protein,
          carbs: dayLog.totalMacros.carbs,
          fat: dayLog.totalMacros.fat,
        });
      }
    }

    return data;
  }, [state.today, state.history]);

  // Calculate averages
  const avgCalories = last7Days.length > 0 ? Math.round(last7Days.reduce((s, d) => s + d.calories, 0) / last7Days.length) : 0;
  const avgProtein = last7Days.length > 0 ? Math.round(last7Days.reduce((s, d) => s + d.protein, 0) / last7Days.length * 10) / 10 : 0;

  const styles = useMemo(() => StyleSheet.create({
    container: { flex: 1, paddingHorizontal: 16 },
    header: { paddingTop: 12, paddingBottom: 16 },
    title: { fontSize: 24, fontWeight: '700', color: colors.foreground },
    subtitle: { fontSize: 12, color: colors.muted, marginTop: 4 },
    card: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 14,
      marginBottom: 16,
      borderColor: colors.border,
      borderWidth: 1,
    },
    cardTitle: { fontSize: 14, fontWeight: '700', color: colors.foreground, marginBottom: 12 },
    statsRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 12 },
    statItem: { alignItems: 'center' },
    statLabel: { fontSize: 11, color: colors.muted, marginBottom: 4 },
    statValue: { fontSize: 18, fontWeight: '700', color: colors.primary },
    chartContainer: { marginBottom: 16 },
    chartLabel: { fontSize: 12, color: colors.muted, marginBottom: 8 },
  }), [colors]);

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Estatísticas</Text>
            <Text style={styles.subtitle}>Últimos 7 dias</Text>
          </View>

          {/* Summary Card */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Resumo</Text>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>Média Kcal</Text>
                <Text style={styles.statValue}>{avgCalories}</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>Média Proteína</Text>
                <Text style={styles.statValue}>{avgProtein}g</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>Dias com dados</Text>
                <Text style={styles.statValue}>{last7Days.length}</Text>
              </View>
            </View>
          </View>

          {/* Calories Chart */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Calorias (últimos 7 dias)</Text>
            <Text style={styles.chartLabel}>Meta: {state.goals.calories} kcal</Text>
            <View style={styles.chartContainer}>
              <SimpleLineChart
                data={last7Days}
                dataKey="calories"
                color={colors.primary}
                goalValue={state.goals.calories}
              />
            </View>
          </View>

          {/* Protein Chart */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Proteína (últimos 7 dias)</Text>
            <Text style={styles.chartLabel}>Meta: {state.goals.protein}g</Text>
            <View style={styles.chartContainer}>
              <SimpleLineChart
                data={last7Days}
                dataKey="protein"
                color="#4ADE80"
                goalValue={state.goals.protein}
              />
            </View>
          </View>

          {/* Carbs Chart */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Carboidratos (últimos 7 dias)</Text>
            <Text style={styles.chartLabel}>Meta: {state.goals.carbs}g</Text>
            <View style={styles.chartContainer}>
              <SimpleLineChart
                data={last7Days}
                dataKey="carbs"
                color="#FBBF24"
                goalValue={state.goals.carbs}
              />
            </View>
          </View>

          {/* Fat Chart */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Gordura (últimos 7 dias)</Text>
            <Text style={styles.chartLabel}>Meta: {state.goals.fat}g</Text>
            <View style={styles.chartContainer}>
              <SimpleLineChart
                data={last7Days}
                dataKey="fat"
                color="#F87171"
                goalValue={state.goals.fat}
              />
            </View>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
