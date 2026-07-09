import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  Modal,
  Alert,
} from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useMacro } from '@/lib/macro-context';
import { useColors } from '@/hooks/use-colors';
import { DayLog, formatDate, formatDateShort, getTodayDate } from '@/lib/types';
import { IconSymbol } from '@/components/ui/icon-symbol';

// ============================================================
// Calendar Component
// ============================================================
function CalendarView() {
  const colors = useColors();
  const { getAdherenceForDate, markDayManual } = useMacro();
  const today = getTodayDate();

  const [viewDate, setViewDate] = useState(() => {
    const d = new Date();
    return { year: d.getFullYear(), month: d.getMonth() };
  });

  const daysInMonth = useMemo(() => {
    const { year, month } = viewDate;
    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    return { firstDay, totalDays };
  }, [viewDate]);

  const monthName = useMemo(() => {
    const d = new Date(viewDate.year, viewDate.month, 1);
    return d.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  }, [viewDate]);

  const getDateStr = (day: number) => {
    const { year, month } = viewDate;
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'on-track': return colors.primary;
      case 'manual': return colors.protein;
      case 'off-track': return colors.error;
      default: return 'transparent';
    }
  };

  const handleDayPress = (day: number) => {
    const dateStr = getDateStr(day);
    const status = getAdherenceForDate(dateStr);
    if (status === 'no-data') return;

    Alert.alert(
      `${formatDateShort(dateStr)}`,
      'Marcar este dia como:',
      [
        { text: 'Dentro da dieta ✓', onPress: () => markDayManual(dateStr, true) },
        { text: 'Fora da dieta ✗', onPress: () => markDayManual(dateStr, false) },
        { text: 'Cancelar', style: 'cancel' },
      ]
    );
  };

  const s = useMemo(() => StyleSheet.create({
    container: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 16,
      marginBottom: 20,
    },
    navRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
    },
    monthText: { fontSize: 16, fontWeight: '700', color: colors.foreground, textTransform: 'capitalize' },
    navBtn: { padding: 8 },
    weekRow: { flexDirection: 'row', marginBottom: 8 },
    weekDay: { flex: 1, alignItems: 'center' },
    weekDayText: { fontSize: 12, fontWeight: '600', color: colors.muted },
    grid: { flexDirection: 'row', flexWrap: 'wrap' },
    dayCell: { width: '14.28%', aspectRatio: 1, alignItems: 'center', justifyContent: 'center' },
    dayInner: {
      width: 32,
      height: 32,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
    },
    dayText: { fontSize: 14, color: colors.foreground },
    todayText: { fontWeight: '700', color: colors.primary },
    legend: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: 16,
      marginTop: 12,
    },
    legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    legendDot: { width: 10, height: 10, borderRadius: 5 },
    legendText: { fontSize: 12, color: colors.muted },
  }), [colors]);

  const prevMonth = () => {
    setViewDate((prev) => {
      if (prev.month === 0) return { year: prev.year - 1, month: 11 };
      return { ...prev, month: prev.month - 1 };
    });
  };

  const nextMonth = () => {
    setViewDate((prev) => {
      if (prev.month === 11) return { year: prev.year + 1, month: 0 };
      return { ...prev, month: prev.month + 1 };
    });
  };

  const weekDays = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
  const cells: (number | null)[] = [
    ...Array(daysInMonth.firstDay).fill(null),
    ...Array.from({ length: daysInMonth.totalDays }, (_, i) => i + 1),
  ];

  return (
    <View style={s.container}>
      <View style={s.navRow}>
        <Pressable style={({ pressed }) => [s.navBtn, pressed && { opacity: 0.5 }]} onPress={prevMonth}>
          <IconSymbol name="chevron.left" size={20} color={colors.foreground} />
        </Pressable>
        <Text style={s.monthText}>{monthName}</Text>
        <Pressable style={({ pressed }) => [s.navBtn, pressed && { opacity: 0.5 }]} onPress={nextMonth}>
          <IconSymbol name="chevron.right" size={20} color={colors.foreground} />
        </Pressable>
      </View>

      <View style={s.weekRow}>
        {weekDays.map((d, i) => (
          <View key={i} style={s.weekDay}>
            <Text style={s.weekDayText}>{d}</Text>
          </View>
        ))}
      </View>

      <View style={s.grid}>
        {cells.map((day, i) => {
          if (!day) return <View key={`empty-${i}`} style={s.dayCell} />;
          const dateStr = getDateStr(day);
          const status = getAdherenceForDate(dateStr);
          const isToday = dateStr === today;
          const statusColor = getStatusColor(status);
          const hasBg = status !== 'no-data';

          return (
            <Pressable
              key={day}
              style={({ pressed }) => [s.dayCell, pressed && { opacity: 0.7 }]}
              onPress={() => handleDayPress(day)}
            >
              <View
                style={[
                  s.dayInner,
                  hasBg && { backgroundColor: statusColor + '33' },
                  isToday && !hasBg && { borderWidth: 1.5, borderColor: colors.primary },
                ]}
              >
                <Text style={[s.dayText, isToday && s.todayText, hasBg && { color: statusColor, fontWeight: '600' }]}>
                  {day}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      <View style={s.legend}>
        <View style={s.legendItem}>
          <View style={[s.legendDot, { backgroundColor: colors.primary }]} />
          <Text style={s.legendText}>Na meta</Text>
        </View>
        <View style={s.legendItem}>
          <View style={[s.legendDot, { backgroundColor: colors.error }]} />
          <Text style={s.legendText}>Fora</Text>
        </View>
        <View style={s.legendItem}>
          <View style={[s.legendDot, { backgroundColor: colors.protein }]} />
          <Text style={s.legendText}>Manual</Text>
        </View>
      </View>
    </View>
  );
}

// ============================================================
// Day Detail Modal
// ============================================================
interface DayDetailModalProps {
  dayLog: DayLog | null;
  onClose: () => void;
  colors: ReturnType<typeof useColors>;
}

function DayDetailModal({ dayLog, onClose, colors }: DayDetailModalProps) {
  const s = useMemo(() => StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
    content: {
      backgroundColor: colors.surface,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      padding: 20,
      maxHeight: '80%',
    },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    title: { fontSize: 18, fontWeight: '700', color: colors.foreground },
    closeBtn: { padding: 4 },
    macroRow: { flexDirection: 'row', justifyContent: 'space-around', backgroundColor: colors.surface2, borderRadius: 12, padding: 14, marginBottom: 16 },
    macroItem: { alignItems: 'center' },
    macroValue: { fontSize: 18, fontWeight: '700', color: colors.foreground },
    macroLabel: { fontSize: 11, color: colors.muted, marginTop: 2 },
    mealTitle: { fontSize: 15, fontWeight: '600', color: colors.foreground, marginBottom: 8, marginTop: 4 },
    entryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: colors.border },
    entryName: { fontSize: 14, color: colors.foreground, flex: 1 },
    entryQty: { fontSize: 13, color: colors.muted, marginRight: 8 },
    entryCal: { fontSize: 13, fontWeight: '600', color: colors.accent },
  }), [colors]);

  if (!dayLog) return null;

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={s.overlay} onPress={onClose}>
        <Pressable style={s.content} onPress={() => {}}>
          <View style={s.header}>
            <Text style={s.title}>{formatDate(dayLog.date)}</Text>
            <Pressable style={({ pressed }) => [s.closeBtn, pressed && { opacity: 0.5 }]} onPress={onClose}>
              <IconSymbol name="xmark" size={22} color={colors.muted} />
            </Pressable>
          </View>

          <View style={s.macroRow}>
            {[
              { label: 'Calorias', value: Math.round(dayLog.totalMacros.calories), unit: 'kcal', color: colors.accent },
              { label: 'Proteína', value: Math.round(dayLog.totalMacros.protein * 10) / 10, unit: 'g', color: colors.protein },
              { label: 'Carbs', value: Math.round(dayLog.totalMacros.carbs * 10) / 10, unit: 'g', color: colors.carbs },
              { label: 'Gordura', value: Math.round(dayLog.totalMacros.fat * 10) / 10, unit: 'g', color: colors.fat },
            ].map(({ label, value, unit, color }) => (
              <View key={label} style={s.macroItem}>
                <Text style={[s.macroValue, { color }]}>{value}</Text>
                <Text style={s.macroLabel}>{label}</Text>
                <Text style={[s.macroLabel, { color: colors.muted }]}>{unit}</Text>
              </View>
            ))}
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {dayLog.meals.filter((m) => m.entries.length > 0).map((meal) => (
              <View key={meal.id}>
                <Text style={s.mealTitle}>{meal.name}</Text>
                {meal.entries.map((entry) => (
                  <View key={entry.id} style={s.entryRow}>
                    <Text style={s.entryName} numberOfLines={1}>{entry.food.name}</Text>
                    <Text style={s.entryQty}>{entry.quantity}g</Text>
                    <Text style={s.entryCal}>{Math.round(entry.macros.calories)} kcal</Text>
                  </View>
                ))}
              </View>
            ))}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

// ============================================================
// Main Screen
// ============================================================
export default function HistoryScreen() {
  const colors = useColors();
  const { state, getAdherenceForDate } = useMacro();
  const [activeTab, setActiveTab] = useState<'list' | 'calendar'>('calendar');
  const [selectedDay, setSelectedDay] = useState<DayLog | null>(null);

  const styles = useMemo(() => StyleSheet.create({
    container: { paddingHorizontal: 16, paddingBottom: 32 },
    header: { paddingTop: 8, paddingBottom: 16 },
    title: { fontSize: 28, fontWeight: '700', color: colors.foreground },
    tabs: { flexDirection: 'row', gap: 8, marginBottom: 16 },
    tab: { flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center', backgroundColor: colors.surface },
    tabActive: { backgroundColor: colors.primary },
    tabText: { fontSize: 14, fontWeight: '600', color: colors.muted },
    tabTextActive: { color: '#0D0D0D' },
    dayCard: {
      backgroundColor: colors.surface,
      borderRadius: 14,
      padding: 14,
      marginBottom: 10,
      flexDirection: 'row',
      alignItems: 'center',
    },
    statusDot: { width: 10, height: 10, borderRadius: 5, marginRight: 12 },
    dayInfo: { flex: 1 },
    dayDate: { fontSize: 15, fontWeight: '600', color: colors.foreground },
    dayMacros: { fontSize: 12, color: colors.muted, marginTop: 2 },
    dayCal: { fontSize: 16, fontWeight: '700', color: colors.accent },
    dayCalUnit: { fontSize: 12, color: colors.muted },
    emptyContainer: { alignItems: 'center', paddingTop: 40 },
    emptyText: { fontSize: 15, color: colors.muted, marginTop: 12 },
  }), [colors]);

  const getStatusDotColor = (status: string) => {
    switch (status) {
      case 'on-track': return colors.primary;
      case 'manual': return colors.protein;
      case 'off-track': return colors.error;
      default: return colors.muted;
    }
  };

  const allDays = useMemo(() => {
    const today = state.today;
    const history = state.history;
    // Include today if it has data
    const todayHasData = today.totalMacros.calories > 0;
    return todayHasData ? [today, ...history] : history;
  }, [state.today, state.history]);

  return (
    <ScreenContainer>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Histórico</Text>
          </View>

          <View style={styles.tabs}>
            <Pressable
              style={({ pressed }) => [styles.tab, activeTab === 'calendar' && styles.tabActive, pressed && { opacity: 0.8 }]}
              onPress={() => setActiveTab('calendar')}
            >
              <Text style={[styles.tabText, activeTab === 'calendar' && styles.tabTextActive]}>Calendário</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [styles.tab, activeTab === 'list' && styles.tabActive, pressed && { opacity: 0.8 }]}
              onPress={() => setActiveTab('list')}
            >
              <Text style={[styles.tabText, activeTab === 'list' && styles.tabTextActive]}>Lista</Text>
            </Pressable>
          </View>

          {activeTab === 'calendar' && <CalendarView />}

          {activeTab === 'list' && (
            <>
              {allDays.length === 0 ? (
                <View style={styles.emptyContainer}>
                  <IconSymbol name="calendar" size={48} color={colors.muted} />
                  <Text style={styles.emptyText}>Nenhum histórico ainda</Text>
                </View>
              ) : (
                allDays.map((day) => {
                  const status = getAdherenceForDate(day.date);
                  return (
                    <Pressable
                      key={day.date}
                      style={({ pressed }) => [styles.dayCard, pressed && { opacity: 0.7 }]}
                      onPress={() => setSelectedDay(day)}
                    >
                      <View style={[styles.statusDot, { backgroundColor: getStatusDotColor(status) }]} />
                      <View style={styles.dayInfo}>
                        <Text style={styles.dayDate}>{formatDate(day.date)}</Text>
                        <Text style={styles.dayMacros}>
                          P: {Math.round(day.totalMacros.protein)}g · C: {Math.round(day.totalMacros.carbs)}g · G: {Math.round(day.totalMacros.fat)}g
                        </Text>
                      </View>
                      <View style={{ alignItems: 'flex-end' }}>
                        <Text style={styles.dayCal}>{Math.round(day.totalMacros.calories)}</Text>
                        <Text style={styles.dayCalUnit}>kcal</Text>
                      </View>
                    </Pressable>
                  );
                })
              )}
            </>
          )}
        </View>
      </ScrollView>

      <DayDetailModal
        dayLog={selectedDay}
        onClose={() => setSelectedDay(null)}
        colors={colors}
      />
    </ScreenContainer>
  );
}
