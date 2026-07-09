import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  TextInput,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { useMacro } from '@/lib/macro-context';
import { useColors } from '@/hooks/use-colors';
import { Goals, AppSettings } from '@/lib/types';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function MoreScreen() {
  const colors = useColors();
  const router = useRouter();
  const { state, setGoals, setSettings } = useMacro();
  const [activeSection, setActiveSection] = useState<'goals' | 'settings' | null>(null);

  // Goals form state
  const [goalForm, setGoalForm] = useState<Goals>({ ...state.goals });

  // Settings form state
  const [marginInput, setMarginInput] = useState(
    String(Math.round(state.settings.adherenceMargin * 100))
  );

  const styles = useMemo(() => StyleSheet.create({
    container: {
      flex: 1,
      paddingHorizontal: 20,
    },
    header: {
      paddingTop: 8,
      paddingBottom: 20,
    },
    title: {
      fontSize: 28,
      fontWeight: '700',
      color: colors.foreground,
    },
    menuItem: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderRadius: 14,
      padding: 16,
      marginBottom: 10,
      gap: 14,
    },
    menuIcon: {
      width: 40,
      height: 40,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
    },
    menuLabel: {
      flex: 1,
      fontSize: 16,
      fontWeight: '600',
      color: colors.foreground,
    },
    menuSub: {
      fontSize: 12,
      color: colors.muted,
      marginTop: 2,
    },
    section: {
      backgroundColor: colors.surface,
      borderRadius: 14,
      padding: 16,
      marginBottom: 16,
    },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.foreground,
    },
    inputRow: {
      marginBottom: 14,
    },
    inputLabel: {
      fontSize: 13,
      fontWeight: '500',
      color: colors.muted,
      marginBottom: 6,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    input: {
      backgroundColor: colors.surface2,
      borderRadius: 10,
      padding: 14,
      fontSize: 16,
      color: colors.foreground,
      borderWidth: 1,
      borderColor: colors.border,
    },
    inputUnit: {
      position: 'absolute',
      right: 14,
      top: 14,
      fontSize: 14,
      color: colors.muted,
    },
    saveBtn: {
      backgroundColor: colors.primary,
      borderRadius: 12,
      padding: 14,
      alignItems: 'center',
      marginTop: 8,
    },
    saveBtnText: {
      fontSize: 16,
      fontWeight: '700',
      color: '#0D0D0D',
    },
    divider: {
      height: 1,
      backgroundColor: colors.border,
      marginVertical: 16,
    },
    versionText: {
      textAlign: 'center',
      fontSize: 12,
      color: colors.muted,
      marginTop: 8,
      marginBottom: 32,
    },
  }), [colors]);

  const handleSaveGoals = () => {
    const goals: Goals = {
      calories: Number(goalForm.calories) || 2000,
      protein: Number(goalForm.protein) || 150,
      carbs: Number(goalForm.carbs) || 200,
      fat: Number(goalForm.fat) || 65,
    };
    setGoals(goals);
    Alert.alert('Metas salvas!', 'Suas metas diárias foram atualizadas.');
    setActiveSection(null);
  };

  const handleSaveSettings = () => {
    const margin = Math.min(Math.max(Number(marginInput) || 5, 0), 50) / 100;
    const settings: AppSettings = {
      ...state.settings,
      adherenceMargin: margin,
    };
    setSettings(settings);
    Alert.alert('Configurações salvas!', 'Suas preferências foram atualizadas.');
    setActiveSection(null);
  };

  const menuItems = [
    {
      id: 'goals',
      icon: 'target' as const,
      iconBg: colors.primary + '22',
      iconColor: colors.primary,
      label: 'Metas Diárias',
      sub: `${state.goals.calories} kcal · ${state.goals.protein}g prot`,
    },
    {
      id: 'favorites',
      icon: 'star.fill' as const,
      iconBg: colors.carbs + '22',
      iconColor: colors.carbs,
      label: 'Alimentos Favoritos',
      sub: `${state.favorites.length} favoritos`,
      onPress: () => router.push('/favorites' as any),
    },
    {
      id: 'saved-meals',
      icon: 'bookmark.fill' as const,
      iconBg: colors.protein + '22',
      iconColor: colors.protein,
      label: 'Refeições Salvas',
      sub: `${state.savedMeals.length} templates`,
      onPress: () => router.push('/saved-meals' as any),
    },
    {
      id: 'settings',
      icon: 'gear' as const,
      iconBg: colors.muted + '22',
      iconColor: colors.muted,
      label: 'Configurações',
      sub: `Margem: ±${Math.round(state.settings.adherenceMargin * 100)}%`,
    },
  ];

  return (
    <ScreenContainer>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Mais</Text>
          </View>

          {menuItems.map((item) => (
            <Pressable
              key={item.id}
              style={({ pressed }) => [styles.menuItem, pressed && { opacity: 0.7 }]}
              onPress={() => {
                if (item.onPress) {
                  item.onPress();
                } else {
                  setActiveSection(activeSection === item.id as any ? null : item.id as any);
                }
              }}
            >
              <View style={[styles.menuIcon, { backgroundColor: item.iconBg }]}>
                <IconSymbol name={item.icon} size={22} color={item.iconColor} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.menuLabel}>{item.label}</Text>
                <Text style={styles.menuSub}>{item.sub}</Text>
              </View>
              <IconSymbol
                name={activeSection === item.id ? 'chevron.up' : 'chevron.right'}
                size={18}
                color={colors.muted}
              />
            </Pressable>
          ))}

          {/* Goals Form */}
          {activeSection === 'goals' && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Metas Diárias</Text>
              </View>

              {[
                { key: 'calories', label: 'Calorias', unit: 'kcal', color: colors.accent },
                { key: 'protein', label: 'Proteína', unit: 'g', color: colors.protein },
                { key: 'carbs', label: 'Carboidrato', unit: 'g', color: colors.carbs },
                { key: 'fat', label: 'Gordura', unit: 'g', color: colors.fat },
              ].map(({ key, label, unit, color }) => (
                <View key={key} style={styles.inputRow}>
                  <Text style={[styles.inputLabel, { color }]}>{label}</Text>
                  <View>
                    <TextInput
                      style={styles.input}
                      value={String(goalForm[key as keyof Goals])}
                      onChangeText={(v) => setGoalForm((prev) => ({ ...prev, [key]: v }))}
                      keyboardType="numeric"
                      returnKeyType="done"
                      placeholderTextColor={colors.muted}
                    />
                    <Text style={styles.inputUnit}>{unit}</Text>
                  </View>
                </View>
              ))}

              <Pressable
                style={({ pressed }) => [styles.saveBtn, pressed && { opacity: 0.85 }]}
                onPress={handleSaveGoals}
              >
                <Text style={styles.saveBtnText}>Salvar Metas</Text>
              </Pressable>
            </View>
          )}

          {/* Settings Form */}
          {activeSection === 'settings' && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Configurações</Text>
              </View>

              <View style={styles.inputRow}>
                <Text style={styles.inputLabel}>Margem de aderência (%)</Text>
                <View>
                  <TextInput
                    style={styles.input}
                    value={marginInput}
                    onChangeText={setMarginInput}
                    keyboardType="numeric"
                    returnKeyType="done"
                    placeholderTextColor={colors.muted}
                  />
                  <Text style={styles.inputUnit}>%</Text>
                </View>
                <Text style={{ fontSize: 12, color: colors.muted, marginTop: 6 }}>
                  Dias dentro de ±{marginInput}% da meta de calorias são marcados como "no caminho".
                </Text>
              </View>

              <Pressable
                style={({ pressed }) => [styles.saveBtn, pressed && { opacity: 0.85 }]}
                onPress={handleSaveSettings}
              >
                <Text style={styles.saveBtnText}>Salvar Configurações</Text>
              </Pressable>
            </View>
          )}

          <View style={styles.divider} />
          <Text style={styles.versionText}>MacroTracker v1.0</Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
