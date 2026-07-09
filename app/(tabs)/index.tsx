import React, { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { MacroRing } from '@/components/macro-ring';
import { MacroCard } from '@/components/macro-card';
import { useMacro } from '@/lib/macro-context';
import { useColors } from '@/hooks/use-colors';
import { formatDate, sumMacros } from '@/lib/types';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function DashboardScreen() {
  const colors = useColors();
  const router = useRouter();
  const { state } = useMacro();
  const { today, goals } = state;

  const totalMacros = today.totalMacros;
  const remaining = {
    calories: Math.max(goals.calories - totalMacros.calories, 0),
    protein: Math.max(goals.protein - totalMacros.protein, 0),
  };

  const mealsWithFood = today.meals.filter((m) => m.entries.length > 0);

  const styles = useMemo(() => StyleSheet.create({
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingTop: 8,
      paddingBottom: 16,
    },
    greeting: {
      fontSize: 22,
      fontWeight: '700',
      color: colors.foreground,
    },
    date: {
      fontSize: 13,
      color: colors.muted,
      marginTop: 2,
    },
    settingsBtn: {
      padding: 8,
    },
    ringSection: {
      alignItems: 'center',
      paddingVertical: 16,
    },
    summaryRow: {
      flexDirection: 'row',
      paddingHorizontal: 20,
      gap: 8,
      marginBottom: 20,
    },
    summaryCard: {
      flex: 1,
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 12,
      alignItems: 'center',
    },
    summaryLabel: {
      fontSize: 11,
      color: colors.muted,
      fontWeight: '500',
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    summaryValue: {
      fontSize: 20,
      fontWeight: '700',
      color: colors.foreground,
      marginTop: 4,
    },
    summaryUnit: {
      fontSize: 12,
      color: colors.muted,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.foreground,
      paddingHorizontal: 20,
      marginBottom: 12,
    },
    macroGrid: {
      flexDirection: 'row',
      paddingHorizontal: 20,
      gap: 8,
      marginBottom: 24,
    },
    mealsSection: {
      paddingHorizontal: 20,
      marginBottom: 24,
    },
    mealRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 14,
      marginBottom: 8,
    },
    mealName: {
      fontSize: 15,
      fontWeight: '600',
      color: colors.foreground,
    },
    mealEntries: {
      fontSize: 12,
      color: colors.muted,
      marginTop: 2,
    },
    mealCal: {
      fontSize: 15,
      fontWeight: '600',
      color: colors.accent,
    },
    mealCalUnit: {
      fontSize: 12,
      color: colors.muted,
    },
    addBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.primary,
      borderRadius: 14,
      padding: 16,
      marginHorizontal: 20,
      marginBottom: 32,
      gap: 8,
    },
    addBtnText: {
      fontSize: 16,
      fontWeight: '700',
      color: '#0D0D0D',
    },
    emptyMeals: {
      alignItems: 'center',
      padding: 24,
      backgroundColor: colors.surface,
      borderRadius: 12,
      marginBottom: 16,
    },
    emptyText: {
      fontSize: 14,
      color: colors.muted,
      marginTop: 8,
      textAlign: 'center',
    },
  }), [colors]);

  return (
    <ScreenContainer>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Olá! 👋</Text>
            <Text style={styles.date}>{formatDate(today.date)}</Text>
          </View>
          <Pressable
            style={({ pressed }) => [styles.settingsBtn, pressed && { opacity: 0.6 }]}
            onPress={() => router.push('/more' as any)}
          >
            <IconSymbol name="gear" size={24} color={colors.muted} />
          </Pressable>
        </View>

        {/* Calorie Ring */}
        <View style={styles.ringSection}>
          <MacroRing
            consumed={totalMacros.calories}
            goal={goals.calories}
            size={180}
            strokeWidth={16}
            color={colors.accent}
            label="kcal"
          />
        </View>

        {/* Quick Summary */}
        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Restante</Text>
            <Text style={styles.summaryValue}>{Math.round(remaining.calories)}</Text>
            <Text style={styles.summaryUnit}>kcal</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Prot. rest.</Text>
            <Text style={[styles.summaryValue, { color: colors.protein }]}>
              {Math.round(remaining.protein * 10) / 10}
            </Text>
            <Text style={styles.summaryUnit}>g</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Consumido</Text>
            <Text style={[styles.summaryValue, { color: colors.primary }]}>
              {Math.round(totalMacros.calories)}
            </Text>
            <Text style={styles.summaryUnit}>kcal</Text>
          </View>
        </View>

        {/* Macro Cards */}
        <Text style={styles.sectionTitle}>Macronutrientes</Text>
        <View style={styles.macroGrid}>
          <MacroCard
            label="Proteína"
            consumed={totalMacros.protein}
            goal={goals.protein}
            color={colors.protein}
          />
          <MacroCard
            label="Carbs"
            consumed={totalMacros.carbs}
            goal={goals.carbs}
            color={colors.carbs}
          />
          <MacroCard
            label="Gordura"
            consumed={totalMacros.fat}
            goal={goals.fat}
            color={colors.fat}
          />
        </View>

        {/* Meals Summary */}
        <Text style={styles.sectionTitle}>Refeições de hoje</Text>
        <View style={styles.mealsSection}>
          {mealsWithFood.length === 0 ? (
            <View style={styles.emptyMeals}>
              <IconSymbol name="fork.knife" size={32} color={colors.muted} />
              <Text style={styles.emptyText}>Nenhum alimento registrado ainda.</Text>
            </View>
          ) : (
            mealsWithFood.map((meal) => {
              const mealMacros = sumMacros(meal.entries);
              return (
                <Pressable
                  key={meal.id}
                  style={({ pressed }) => [styles.mealRow, pressed && { opacity: 0.7 }]}
                  onPress={() => router.push('/meals' as any)}
                >
                  <View>
                    <Text style={styles.mealName}>{meal.name}</Text>
                    <Text style={styles.mealEntries}>
                      {meal.entries.length} {meal.entries.length === 1 ? 'alimento' : 'alimentos'}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.mealCal}>{Math.round(mealMacros.calories)}</Text>
                    <Text style={styles.mealCalUnit}>kcal</Text>
                  </View>
                </Pressable>
              );
            })
          )}
        </View>

        {/* Add Food Button */}
        <Pressable
          style={({ pressed }) => [
            styles.addBtn,
            pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
          ]}
          onPress={() => router.push('/meals' as any)}
        >
          <IconSymbol name="plus" size={22} color="#0D0D0D" />
          <Text style={styles.addBtnText}>Registrar Alimento</Text>
        </Pressable>
      </ScrollView>
    </ScreenContainer>
  );
}
