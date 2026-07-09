import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  Alert,
  TextInput,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { useMacro } from '@/lib/macro-context';
import { useColors } from '@/hooks/use-colors';
import { sumMacros, formatDate, MealSection, FoodEntry } from '@/lib/types';
import { IconSymbol } from '@/components/ui/icon-symbol';

interface FoodEntryRowProps {
  entry: FoodEntry;
  mealId: string;
  onRemove: (mealId: string, entryId: string) => void;
  colors: ReturnType<typeof useColors>;
}

const FoodEntryRow = React.memo(function FoodEntryRow({
  entry,
  mealId,
  onRemove,
  colors,
}: FoodEntryRowProps) {
  const s = useMemo(
    () =>
      StyleSheet.create({
        row: {
          flexDirection: 'row',
          alignItems: 'center',
          paddingVertical: 10,
          paddingHorizontal: 14,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
        },
        info: { flex: 1 },
        name: { fontSize: 14, fontWeight: '600', color: colors.foreground },
        macros: { fontSize: 12, color: colors.muted, marginTop: 2 },
        qty: { fontSize: 13, color: colors.muted, marginRight: 12 },
        cal: { fontSize: 14, fontWeight: '700', color: colors.accent, marginRight: 12 },
        removeBtn: { padding: 4 },
      }),
    [colors]
  );

  return (
    <View style={s.row}>
      <View style={s.info}>
        <Text style={s.name} numberOfLines={1}>{entry.food.name}</Text>
        <Text style={s.macros}>
          P: {Math.round(entry.macros.protein * 10) / 10}g · C: {Math.round(entry.macros.carbs * 10) / 10}g · G: {Math.round(entry.macros.fat * 10) / 10}g
        </Text>
      </View>
      <Text style={s.qty}>{entry.quantity}g</Text>
      <Text style={s.cal}>{Math.round(entry.macros.calories)} kcal</Text>
      <Pressable
        style={({ pressed }) => [s.removeBtn, pressed && { opacity: 0.5 }]}
        onPress={() => onRemove(mealId, entry.id)}
      >
        <IconSymbol name="xmark.circle.fill" size={20} color={colors.error} />
      </Pressable>
    </View>
  );
});

interface MealSectionCardProps {
  meal: MealSection;
  onAddFood: (mealId: string) => void;
  onRemoveEntry: (mealId: string, entryId: string) => void;
  onRename: (meal: MealSection) => void;
  onRemove: (mealId: string) => void;
  colors: ReturnType<typeof useColors>;
}

const MealSectionCard = React.memo(function MealSectionCard({
  meal,
  onAddFood,
  onRemoveEntry,
  onRename,
  onRemove,
  colors,
}: MealSectionCardProps) {
  const [expanded, setExpanded] = useState(true);
  const mealMacros = useMemo(() => sumMacros(meal.entries), [meal.entries]);

  const s = useMemo(
    () =>
      StyleSheet.create({
        card: {
          backgroundColor: colors.surface,
          borderRadius: 14,
          marginBottom: 12,
          overflow: 'hidden',
        },
        header: {
          flexDirection: 'row',
          alignItems: 'center',
          padding: 14,
        },
        headerLeft: { flex: 1 },
        mealName: {
          fontSize: 16,
          fontWeight: '700',
          color: colors.foreground,
        },
        mealTotal: {
          fontSize: 12,
          color: colors.muted,
          marginTop: 2,
        },
        headerActions: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
        },
        actionBtn: { padding: 6 },
        addBtn: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: 4,
          backgroundColor: colors.primary + '22',
          borderRadius: 8,
          paddingHorizontal: 10,
          paddingVertical: 6,
        },
        addBtnText: {
          fontSize: 13,
          fontWeight: '600',
          color: colors.primary,
        },
        emptyRow: {
          padding: 16,
          alignItems: 'center',
        },
        emptyText: {
          fontSize: 13,
          color: colors.muted,
        },
      }),
    [colors]
  );

  return (
    <View style={s.card}>
      <Pressable
        style={({ pressed }) => [s.header, pressed && { opacity: 0.8 }]}
        onPress={() => setExpanded(!expanded)}
      >
        <View style={s.headerLeft}>
          <Text style={s.mealName}>{meal.name}</Text>
          <Text style={s.mealTotal}>
            {meal.entries.length} alimento{meal.entries.length !== 1 ? 's' : ''} · {Math.round(mealMacros.calories)} kcal
          </Text>
        </View>
        <View style={s.headerActions}>
          <Pressable
            style={({ pressed }) => [s.actionBtn, pressed && { opacity: 0.5 }]}
            onPress={() => onRename(meal)}
          >
            <IconSymbol name="pencil" size={18} color={colors.muted} />
          </Pressable>
          <Pressable
            style={({ pressed }) => [s.actionBtn, pressed && { opacity: 0.5 }]}
            onPress={() => onRemove(meal.id)}
          >
            <IconSymbol name="trash" size={18} color={colors.error} />
          </Pressable>
          <IconSymbol
            name={expanded ? 'chevron.up' : 'chevron.down'}
            size={18}
            color={colors.muted}
          />
        </View>
      </Pressable>

      {expanded && (
        <>
          {meal.entries.length === 0 ? (
            <View style={s.emptyRow}>
              <Text style={s.emptyText}>Nenhum alimento nesta refeição</Text>
            </View>
          ) : (
            meal.entries.map((entry) => (
              <FoodEntryRow
                key={entry.id}
                entry={entry}
                mealId={meal.id}
                onRemove={onRemoveEntry}
                colors={colors}
              />
            ))
          )}
          <View style={{ padding: 12, gap: 8 }}>
            <Pressable
              style={({ pressed }) => [s.addBtn, pressed && { opacity: 0.7 }]}
              onPress={() => onAddFood(meal.id)}
            >
              <IconSymbol name="plus" size={16} color={colors.primary} />
              <Text style={s.addBtnText}>Adicionar alimento</Text>
            </Pressable>
          </View>
        </>
      )}
    </View>
  );
});

export default function MealsScreen() {
  const colors = useColors();
  const router = useRouter();
  const { state, removeFoodEntry, addMealSection, renameMealSection, removeMealSection, copyPreviousDay } = useMacro();
  const { today } = state;

  const [showAddSection, setShowAddSection] = useState(false);
  const [newSectionName, setNewSectionName] = useState('');
  const [renameModal, setRenameModal] = useState<{ id: string; name: string } | null>(null);

  const styles = useMemo(() => StyleSheet.create({
    container: { paddingHorizontal: 16, paddingBottom: 32 },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingTop: 8,
      paddingBottom: 16,
    },
    title: { fontSize: 24, fontWeight: '700', color: colors.foreground },
    date: { fontSize: 13, color: colors.muted, marginTop: 2 },
    headerActions: { flexDirection: 'row', gap: 8 },
    headerBtn: {
      padding: 8,
      backgroundColor: colors.surface,
      borderRadius: 10,
    },
    totalCard: {
      backgroundColor: colors.surface,
      borderRadius: 14,
      padding: 14,
      marginBottom: 16,
      flexDirection: 'row',
      justifyContent: 'space-around',
    },
    totalItem: { alignItems: 'center' },
    totalValue: { fontSize: 18, fontWeight: '700', color: colors.foreground },
    totalLabel: { fontSize: 11, color: colors.muted, marginTop: 2 },
    addSectionCard: {
      backgroundColor: colors.surface,
      borderRadius: 14,
      padding: 14,
      marginBottom: 12,
    },
    addSectionTitle: { fontSize: 15, fontWeight: '600', color: colors.foreground, marginBottom: 10 },
    addSectionRow: { flexDirection: 'row', gap: 8 },
    addSectionInput: {
      flex: 1,
      backgroundColor: colors.surface2,
      borderRadius: 10,
      padding: 12,
      fontSize: 15,
      color: colors.foreground,
      borderWidth: 1,
      borderColor: colors.border,
    },
    addSectionBtn: {
      backgroundColor: colors.primary,
      borderRadius: 10,
      paddingHorizontal: 16,
      justifyContent: 'center',
    },
    addSectionBtnText: { fontSize: 14, fontWeight: '700', color: '#0D0D0D' },
    bottomRow: {
      flexDirection: 'row',
      gap: 8,
      marginTop: 4,
    },
    outlineBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 14,
      borderWidth: 1,
      borderColor: colors.border,
    },
    outlineBtnText: { fontSize: 14, fontWeight: '600', color: colors.foreground },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.7)',
      justifyContent: 'flex-end',
    },
    modalContent: {
      backgroundColor: colors.surface,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      padding: 20,
      paddingBottom: 40,
    },
    modalTitle: { fontSize: 18, fontWeight: '700', color: colors.foreground, marginBottom: 16 },
    modalInput: {
      backgroundColor: colors.surface2,
      borderRadius: 10,
      padding: 14,
      fontSize: 16,
      color: colors.foreground,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 12,
    },
    modalBtn: {
      backgroundColor: colors.primary,
      borderRadius: 12,
      padding: 14,
      alignItems: 'center',
    },
    modalBtnText: { fontSize: 16, fontWeight: '700', color: '#0D0D0D' },
  }), [colors]);

  const totalMacros = today.totalMacros;

  const handleAddSection = () => {
    if (!newSectionName.trim()) return;
    addMealSection(newSectionName.trim());
    setNewSectionName('');
    setShowAddSection(false);
  };

  const handleRename = useCallback((meal: MealSection) => {
    setRenameModal({ id: meal.id, name: meal.name });
  }, []);

  const handleConfirmRename = () => {
    if (!renameModal || !renameModal.name.trim()) return;
    renameMealSection(renameModal.id, renameModal.name.trim());
    setRenameModal(null);
  };

  const handleRemoveMeal = useCallback(
    (mealId: string) => {
      Alert.alert(
        'Remover refeição',
        'Deseja remover esta seção e todos os alimentos nela?',
        [
          { text: 'Cancelar', style: 'cancel' },
          { text: 'Remover', style: 'destructive', onPress: () => removeMealSection(mealId) },
        ]
      );
    },
    [removeMealSection]
  );

  const handleAddFood = useCallback(
    (mealId: string) => {
      router.push(`/food-search?mealId=${mealId}` as any);
    },
    [router]
  );

  const handleCopyPrevious = () => {
    if (state.history.length === 0) {
      Alert.alert('Sem histórico', 'Não há dia anterior para copiar.');
      return;
    }
    Alert.alert(
      'Copiar dia anterior',
      'Isso substituirá as refeições atuais pelas do dia anterior. Continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Copiar', onPress: copyPreviousDay },
      ]
    );
  };

  return (
    <ScreenContainer>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Refeições</Text>
              <Text style={styles.date}>{formatDate(today.date)}</Text>
            </View>
            <View style={styles.headerActions}>
              <Pressable
                style={({ pressed }) => [
                  styles.headerBtn,
                  { flexDirection: 'row', alignItems: 'center' },
                  pressed && { opacity: 0.6 },
                ]}
                onPress={handleCopyPrevious}
              >
                <IconSymbol name="doc.on.doc" size={20} color={colors.muted} />
                <Text style={{ fontSize: 12, color: colors.muted, marginLeft: 6 }}>
                  Copiar dia anterior
                </Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [styles.headerBtn, pressed && { opacity: 0.6 }]}
                onPress={() => setShowAddSection(!showAddSection)}
              >
                <IconSymbol name="plus" size={20} color={colors.primary} />
              </Pressable>
            </View>
          </View>

          {/* Total Summary */}
          <View style={styles.totalCard}>
            {[
              { label: 'Calorias', value: Math.round(totalMacros.calories), unit: 'kcal', color: colors.accent },
              { label: 'Proteína', value: Math.round(totalMacros.protein * 10) / 10, unit: 'g', color: colors.protein },
              { label: 'Carboidrato', value: Math.round(totalMacros.carbs * 10) / 10, unit: 'g', color: colors.carbs },
              { label: 'Gordura', value: Math.round(totalMacros.fat * 10) / 10, unit: 'g', color: colors.fat },
            ].map(({ label, value, unit, color }) => (
              <View key={label} style={styles.totalItem}>
                <Text style={[styles.totalValue, { color }]}>{value}</Text>
                <Text style={styles.totalLabel}>{label}</Text>
                <Text style={[styles.totalLabel, { color: colors.muted }]}>{unit}</Text>
              </View>
            ))}
          </View>

          {/* Add Section Form */}
          {showAddSection && (
            <View style={styles.addSectionCard}>
              <Text style={styles.addSectionTitle}>Nova seção de refeição</Text>
              <View style={styles.addSectionRow}>
                <TextInput
                  style={styles.addSectionInput}
                  placeholder="Ex: Pré-treino, Ceia..."
                  placeholderTextColor={colors.muted}
                  value={newSectionName}
                  onChangeText={setNewSectionName}
                  returnKeyType="done"
                  onSubmitEditing={handleAddSection}
                  autoFocus
                />
                <Pressable
                  style={({ pressed }) => [styles.addSectionBtn, pressed && { opacity: 0.8 }]}
                  onPress={handleAddSection}
                >
                  <Text style={styles.addSectionBtnText}>Criar</Text>
                </Pressable>
              </View>
            </View>
          )}

          {/* Meal Sections */}
          {today.meals.map((meal) => (
            <MealSectionCard
              key={meal.id}
              meal={meal}
              onAddFood={handleAddFood}
              onRemoveEntry={removeFoodEntry}
              onRename={handleRename}
              onRemove={handleRemoveMeal}
              colors={colors}
            />
          ))}

          {/* Bottom Actions */}
          <View style={styles.bottomRow}>
            <Pressable
              style={({ pressed }) => [styles.outlineBtn, pressed && { opacity: 0.7 }]}
              onPress={() => router.push('/saved-meals' as any)}
            >
              <IconSymbol name="bookmark.fill" size={18} color={colors.protein} />
              <Text style={styles.outlineBtnText}>Refeições Salvas</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      {/* Rename Modal */}
      <Modal
        visible={renameModal !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setRenameModal(null)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setRenameModal(null)}>
          <Pressable style={styles.modalContent} onPress={() => {}}>
            <Text style={styles.modalTitle}>Renomear refeição</Text>
            <TextInput
              style={styles.modalInput}
              value={renameModal?.name ?? ''}
              onChangeText={(v) => setRenameModal((prev) => prev ? { ...prev, name: v } : null)}
              returnKeyType="done"
              onSubmitEditing={handleConfirmRename}
              autoFocus
              placeholderTextColor={colors.muted}
            />
            <Pressable
              style={({ pressed }) => [styles.modalBtn, pressed && { opacity: 0.85 }]}
              onPress={handleConfirmRename}
            >
              <Text style={styles.modalBtnText}>Salvar</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </ScreenContainer>
  );
}
