import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  FlatList,
  Modal,
  Alert,
  ScrollView,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { useMacro } from '@/lib/macro-context';
import { useColors } from '@/hooks/use-colors';
import { SavedMeal, FoodEntry } from '@/lib/types';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function SavedMealsScreen() {
  const colors = useColors();
  const router = useRouter();
  const { state, removeSavedMeal, applySavedMeal, addSavedMeal } = useMacro();

  const [selectedMeal, setSelectedMeal] = useState<SavedMeal | null>(null);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newMealName, setNewMealName] = useState('');
  const [selectedEntries, setSelectedEntries] = useState<string[]>([]);

  const styles = useMemo(() => StyleSheet.create({
    container: { flex: 1, paddingHorizontal: 16 },
    header: { flexDirection: 'row', alignItems: 'center', paddingTop: 8, paddingBottom: 16, gap: 10 },
    backBtn: { padding: 8 },
    title: { fontSize: 24, fontWeight: '700', color: colors.foreground, flex: 1 },
    addBtn: {
      backgroundColor: colors.primary + '22',
      borderRadius: 10,
      padding: 8,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: 14,
      padding: 14,
      marginBottom: 10,
    },
    cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
    cardName: { fontSize: 16, fontWeight: '700', color: colors.foreground, flex: 1 },
    cardActions: { flexDirection: 'row', gap: 8 },
    cardBtn: { padding: 6 },
    macroRow: { flexDirection: 'row', gap: 12, marginBottom: 8 },
    macroBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: colors.surface2,
      borderRadius: 8,
      paddingHorizontal: 8,
      paddingVertical: 4,
    },
    macroBadgeText: { fontSize: 12, fontWeight: '600' },
    foodList: { marginTop: 4 },
    foodItem: { fontSize: 13, color: colors.muted, lineHeight: 20 },
    applyBtn: {
      backgroundColor: colors.primary,
      borderRadius: 10,
      padding: 10,
      alignItems: 'center',
      marginTop: 10,
    },
    applyBtnText: { fontSize: 14, fontWeight: '700', color: '#0D0D0D' },
    emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 60 },
    emptyText: { fontSize: 16, color: colors.muted, marginTop: 16, textAlign: 'center' },
    emptySub: { fontSize: 13, color: colors.muted + '88', marginTop: 8, textAlign: 'center', paddingHorizontal: 32 },
    // Modals
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
    modalContent: {
      backgroundColor: colors.surface,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      padding: 20,
      paddingBottom: 40,
      maxHeight: '70%',
    },
    modalTitle: { fontSize: 20, fontWeight: '700', color: colors.foreground, marginBottom: 4 },
    modalSub: { fontSize: 13, color: colors.muted, marginBottom: 16 },
    mealItem: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 14,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    mealItemText: { fontSize: 16, color: colors.foreground, flex: 1 },
    mealItemCount: { fontSize: 13, color: colors.muted },
    // Create modal
    input: {
      backgroundColor: colors.surface2,
      borderRadius: 10,
      padding: 14,
      fontSize: 16,
      color: colors.foreground,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 16,
    },
    entryCheckRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      gap: 10,
    },
    checkbox: {
      width: 22,
      height: 22,
      borderRadius: 6,
      borderWidth: 2,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    checkboxChecked: { backgroundColor: colors.primary, borderColor: colors.primary },
    entryInfo: { flex: 1 },
    entryName: { fontSize: 14, color: colors.foreground, fontWeight: '500' },
    entryQty: { fontSize: 12, color: colors.muted },
    saveBtn: { backgroundColor: colors.primary, borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 16 },
    saveBtnText: { fontSize: 16, fontWeight: '700', color: '#0D0D0D' },
    cancelBtn: { borderRadius: 12, padding: 12, alignItems: 'center', marginTop: 8 },
    cancelBtnText: { fontSize: 15, color: colors.muted },
    sectionLabel: { fontSize: 13, fontWeight: '600', color: colors.muted, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  }), [colors]);

  const allEntries: Array<{ entry: FoodEntry; mealName: string }> = state.today.meals.flatMap((m) =>
    m.entries.map((e) => ({ entry: e, mealName: m.name }))
  );

  const handleApply = (meal: SavedMeal) => {
    setSelectedMeal(meal);
    setShowApplyModal(true);
  };

  const handleMealSelected = (mealId: string) => {
    if (!selectedMeal) return;
    applySavedMeal(mealId, selectedMeal.id);
    setShowApplyModal(false);
    setSelectedMeal(null);
    Alert.alert('Aplicado!', `"${selectedMeal.name}" foi adicionado à refeição.`);
  };

  const handleDelete = (meal: SavedMeal) => {
    Alert.alert(
      'Excluir refeição',
      `Deseja excluir "${meal.name}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Excluir', style: 'destructive', onPress: () => removeSavedMeal(meal.id) },
      ]
    );
  };

  const handleCreateFromToday = () => {
    if (allEntries.length === 0) {
      Alert.alert('Sem alimentos', 'Adicione alimentos às refeições de hoje primeiro.');
      return;
    }
    setSelectedEntries([]);
    setNewMealName('');
    setShowCreateModal(true);
  };

  const toggleEntry = (entryId: string) => {
    setSelectedEntries((prev) =>
      prev.includes(entryId) ? prev.filter((id) => id !== entryId) : [...prev, entryId]
    );
  };

  const handleSaveTemplate = () => {
    if (!newMealName.trim()) {
      Alert.alert('Nome obrigatório', 'Dê um nome para esta refeição salva.');
      return;
    }
    if (selectedEntries.length === 0) {
      Alert.alert('Selecione alimentos', 'Selecione pelo menos um alimento.');
      return;
    }
    const entries = allEntries
      .filter((e) => selectedEntries.includes(e.entry.id))
      .map((e) => ({ food: e.entry.food, quantity: e.entry.quantity }));
    addSavedMeal(newMealName.trim(), entries);
    setShowCreateModal(false);
    Alert.alert('Salvo!', `"${newMealName}" foi salvo como template.`);
  };

  const getMealMacros = (meal: SavedMeal) => {
    const total = meal.entries.reduce(
      (acc, e) => {
        const m = { calories: e.food.per100g.calories * e.quantity / 100, protein: e.food.per100g.protein * e.quantity / 100, carbs: e.food.per100g.carbs * e.quantity / 100, fat: e.food.per100g.fat * e.quantity / 100 };
        return { calories: acc.calories + m.calories, protein: acc.protein + m.protein, carbs: acc.carbs + m.carbs, fat: acc.fat + m.fat };
      },
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
    return total;
  };

  return (
    <ScreenContainer>
      <View style={styles.container}>
        <View style={styles.header}>
          <Pressable
            style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.6 }]}
            onPress={() => router.back()}
          >
            <IconSymbol name="arrow.left" size={24} color={colors.foreground} />
          </Pressable>
          <Text style={styles.title}>Refeições Salvas</Text>
          <Pressable
            style={({ pressed }) => [styles.addBtn, pressed && { opacity: 0.6 }]}
            onPress={handleCreateFromToday}
          >
            <IconSymbol name="plus" size={22} color={colors.primary} />
          </Pressable>
        </View>

        {state.savedMeals.length === 0 ? (
          <View style={styles.emptyContainer}>
            <IconSymbol name="bookmark" size={56} color={colors.muted} />
            <Text style={styles.emptyText}>Nenhuma refeição salva</Text>
            <Text style={styles.emptySub}>
              Toque no "+" para criar um template a partir dos alimentos de hoje.
            </Text>
          </View>
        ) : (
          <FlatList
            data={state.savedMeals}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => {
              const macros = getMealMacros(item);
              return (
                <View style={styles.card}>
                  <View style={styles.cardHeader}>
                    <Text style={styles.cardName}>{item.name}</Text>
                    <View style={styles.cardActions}>
                      <Pressable
                        style={({ pressed }) => [styles.cardBtn, pressed && { opacity: 0.5 }]}
                        onPress={() => handleDelete(item)}
                      >
                        <IconSymbol name="trash" size={18} color={colors.error} />
                      </Pressable>
                    </View>
                  </View>

                  <View style={styles.macroRow}>
                    {[
                      { label: `${Math.round(macros.calories)} kcal`, color: colors.accent },
                      { label: `P: ${Math.round(macros.protein)}g`, color: colors.protein },
                      { label: `C: ${Math.round(macros.carbs)}g`, color: colors.carbs },
                      { label: `G: ${Math.round(macros.fat)}g`, color: colors.fat },
                    ].map(({ label, color }) => (
                      <View key={label} style={styles.macroBadge}>
                        <Text style={[styles.macroBadgeText, { color }]}>{label}</Text>
                      </View>
                    ))}
                  </View>

                  <View style={styles.foodList}>
                    {item.entries.slice(0, 3).map((e, i) => (
                      <Text key={i} style={styles.foodItem}>
                        · {e.food.name} ({e.quantity}g)
                      </Text>
                    ))}
                    {item.entries.length > 3 && (
                      <Text style={styles.foodItem}>+ {item.entries.length - 3} mais...</Text>
                    )}
                  </View>

                  <Pressable
                    style={({ pressed }) => [styles.applyBtn, pressed && { opacity: 0.85 }]}
                    onPress={() => handleApply(item)}
                  >
                    <Text style={styles.applyBtnText}>Adicionar à refeição</Text>
                  </Pressable>
                </View>
              );
            }}
          />
        )}
      </View>

      {/* Apply Modal - choose meal section */}
      <Modal visible={showApplyModal} transparent animationType="slide" onRequestClose={() => setShowApplyModal(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setShowApplyModal(false)}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Adicionar a qual refeição?</Text>
            <Text style={styles.modalSub}>{selectedMeal?.name}</Text>
            <ScrollView>
              {state.today.meals.map((meal) => (
                <Pressable
                  key={meal.id}
                  style={({ pressed }) => [styles.mealItem, pressed && { opacity: 0.7 }]}
                  onPress={() => handleMealSelected(meal.id)}
                >
                  <Text style={styles.mealItemText}>{meal.name}</Text>
                  <Text style={styles.mealItemCount}>{meal.entries.length} alimentos</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>

      {/* Create Template Modal */}
      <Modal visible={showCreateModal} transparent animationType="slide" onRequestClose={() => setShowCreateModal(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setShowCreateModal(false)}>
          <View style={[styles.modalContent, { maxHeight: '85%' }]}>
            <Text style={styles.modalTitle}>Criar Template</Text>
            <Text style={styles.modalSub}>Selecione os alimentos de hoje para salvar</Text>

            <TextInput
              style={styles.input}
              placeholder="Nome da refeição salva..."
              placeholderTextColor={colors.muted}
              value={newMealName}
              onChangeText={setNewMealName}
              returnKeyType="done"
              autoFocus
            />

            <Text style={styles.sectionLabel}>Alimentos de hoje</Text>
            <ScrollView style={{ maxHeight: 300 }}>
              {allEntries.map(({ entry, mealName }) => {
                const checked = selectedEntries.includes(entry.id);
                return (
                  <Pressable
                    key={entry.id}
                    style={({ pressed }) => [styles.entryCheckRow, pressed && { opacity: 0.7 }]}
                    onPress={() => toggleEntry(entry.id)}
                  >
                    <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
                      {checked && <IconSymbol name="checkmark" size={14} color="#0D0D0D" />}
                    </View>
                    <View style={styles.entryInfo}>
                      <Text style={styles.entryName}>{entry.food.name}</Text>
                      <Text style={styles.entryQty}>{entry.quantity}g · {mealName}</Text>
                    </View>
                  </Pressable>
                );
              })}
            </ScrollView>

            <Pressable
              style={({ pressed }) => [styles.saveBtn, pressed && { opacity: 0.85 }]}
              onPress={handleSaveTemplate}
            >
              <Text style={styles.saveBtnText}>Salvar Template</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [styles.cancelBtn, pressed && { opacity: 0.6 }]}
              onPress={() => setShowCreateModal(false)}
            >
              <Text style={styles.cancelBtnText}>Cancelar</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </ScreenContainer>
  );
}
