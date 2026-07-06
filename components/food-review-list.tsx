import React from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView, Modal } from 'react-native';
import { useColors } from '@/hooks/use-colors';
import { Food } from '@/lib/types';
import { ReviewEntry } from '@/lib/use-food-review';
import { convertToGrams, formatUnit } from '@/lib/text-parser';
import { IconSymbol } from '@/components/ui/icon-symbol';

interface FoodReviewListProps {
  entries: ReviewEntry[];
  selectedFoods: Map<string, Food>;
  pickerIndex: number | null;
  onSelectFood: (index: number, food: Food) => void;
  onOpenPicker: (index: number) => void;
  onClosePicker: () => void;
  onPickCandidate: (index: number, food: Food) => void;
  onToggleSelectAll: () => void;
  allSelected: boolean;
}

export function FoodReviewList({
  entries,
  selectedFoods,
  pickerIndex,
  onSelectFood,
  onOpenPicker,
  onClosePicker,
  onPickCandidate,
  onToggleSelectAll,
  allSelected,
}: FoodReviewListProps) {
  const colors = useColors();

  const styles = StyleSheet.create({
    listHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
    },
    listHeaderText: { fontSize: 12, color: colors.muted },
    selectAllText: { fontSize: 12, color: colors.primary, fontWeight: '600' },
    entryItem: {
      backgroundColor: colors.surface,
      borderRadius: 10,
      padding: 12,
      marginBottom: 8,
      borderColor: colors.border,
      borderWidth: 1,
    },
    entryItemSelected: {
      backgroundColor: colors.primary + '15',
      borderColor: colors.primary,
    },
    entryHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    entryName: { fontSize: 14, fontWeight: '600', color: colors.foreground, flex: 1 },
    entryQty: { fontSize: 12, color: colors.muted },
    checkbox: {
      width: 24,
      height: 24,
      borderRadius: 6,
      borderWidth: 2,
      borderColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      marginLeft: 8,
    },
    checkboxChecked: { backgroundColor: colors.primary },
    swapBtn: { alignSelf: 'flex-start', marginTop: 6 },
    swapBtnText: { fontSize: 11, color: colors.primary, fontWeight: '600' },
    pickerOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.7)',
      justifyContent: 'flex-end',
    },
    pickerContent: {
      backgroundColor: colors.surface,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      padding: 20,
      paddingBottom: 36,
      maxHeight: '70%',
    },
    pickerTitle: { fontSize: 17, fontWeight: '700', color: colors.foreground, marginBottom: 12 },
    pickerItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: colors.surface2,
      borderRadius: 10,
      padding: 12,
      marginBottom: 8,
      borderWidth: 1,
      borderColor: colors.border,
    },
    pickerItemActive: { borderColor: colors.primary },
    pickerItemName: { fontSize: 14, fontWeight: '600', color: colors.foreground, flex: 1, marginRight: 8 },
    pickerItemKcal: { fontSize: 12, color: colors.muted },
  });

  if (entries.length === 0) return null;

  const foundCount = entries.filter((e) => e.food).length;
  const activeEntry = pickerIndex !== null ? entries[pickerIndex] : null;

  return (
    <>
      {foundCount > 1 && (
        <View style={styles.listHeader}>
          <Text style={styles.listHeaderText}>{entries.length} alimento(s) encontrado(s)</Text>
          <Pressable onPress={onToggleSelectAll}>
            <Text style={styles.selectAllText}>
              {allSelected ? 'Limpar seleção' : 'Selecionar todos'}
            </Text>
          </Pressable>
        </View>
      )}

      {entries.map((item, index) => {
        const key = `${index}-${item.food?.id}`;
        const isSelected = selectedFoods.has(key);
        return (
          <Pressable
            key={index}
            style={[styles.entryItem, isSelected && styles.entryItemSelected]}
            onPress={() => item.food && onSelectFood(index, item.food)}
          >
            <View style={styles.entryHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.entryName}>{item.food?.name || item.foodName}</Text>
                <Text style={styles.entryQty}>
                  {item.quantity} {formatUnit(item.unit)}
                  {item.unit !== 'g' &&
                    ` (≈${Math.round(convertToGrams(item.quantity, item.unit, item.food?.name))}g)`}
                  {item.food ? (
                    ` • ${Math.round(item.food.per100g.calories)}kcal/100g`
                  ) : (
                    <Text style={{ color: colors.error }}> • não encontrado</Text>
                  )}
                </Text>
              </View>
              <View style={[styles.checkbox, isSelected && styles.checkboxChecked]}>
                {isSelected && <IconSymbol name="checkmark" size={16} color={colors.background} />}
              </View>
            </View>
            {item.candidates.length > 1 && (
              <Pressable style={styles.swapBtn} onPress={() => onOpenPicker(index)} hitSlop={8}>
                <Text style={styles.swapBtnText}>Trocar ({item.candidates.length} opções)</Text>
              </Pressable>
            )}
          </Pressable>
        );
      })}

      <Modal visible={pickerIndex !== null} transparent animationType="slide" onRequestClose={onClosePicker}>
        <Pressable style={styles.pickerOverlay} onPress={onClosePicker}>
          <Pressable style={styles.pickerContent}>
            <Text style={styles.pickerTitle}>
              Qual alimento é &quot;{activeEntry?.foodName ?? ''}&quot;?
            </Text>
            <ScrollView>
              {activeEntry?.candidates.map((candidate) => {
                const isActive = activeEntry.food?.id === candidate.id;
                return (
                  <Pressable
                    key={candidate.id}
                    style={[styles.pickerItem, isActive && styles.pickerItemActive]}
                    onPress={() => pickerIndex !== null && onPickCandidate(pickerIndex, candidate)}
                  >
                    <Text style={styles.pickerItemName} numberOfLines={2}>
                      {candidate.name}
                      {candidate.brand ? ` (${candidate.brand})` : ''}
                    </Text>
                    <Text style={styles.pickerItemKcal}>
                      {Math.round(candidate.per100g.calories)}kcal/100g
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}
