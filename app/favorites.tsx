import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  FlatList,
  Modal,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { useMacro } from '@/lib/macro-context';
import { useColors } from '@/hooks/use-colors';
import { Food, calculateMacros } from '@/lib/types';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function FavoritesScreen() {
  const colors = useColors();
  const router = useRouter();
  const { state, toggleFavorite, addFoodEntry } = useMacro();

  const [selectedFood, setSelectedFood] = useState<Food | null>(null);
  const [quantity, setQuantity] = useState('100');
  const [showModal, setShowModal] = useState(false);
  const [targetMealId, setTargetMealId] = useState<string | null>(null);
  const [showMealPicker, setShowMealPicker] = useState(false);

  const styles = useMemo(() => StyleSheet.create({
    container: { flex: 1, paddingHorizontal: 16 },
    header: { flexDirection: 'row', alignItems: 'center', paddingTop: 8, paddingBottom: 16, gap: 10 },
    backBtn: { padding: 8 },
    title: { fontSize: 24, fontWeight: '700', color: colors.foreground },
    card: {
      backgroundColor: colors.surface,
      borderRadius: 14,
      padding: 14,
      marginBottom: 10,
      flexDirection: 'row',
      alignItems: 'center',
    },
    info: { flex: 1 },
    name: { fontSize: 15, fontWeight: '600', color: colors.foreground },
    macros: { fontSize: 12, color: colors.muted, marginTop: 3 },
    calBadge: {
      backgroundColor: colors.accent + '22',
      borderRadius: 8,
      paddingHorizontal: 8,
      paddingVertical: 4,
      marginRight: 8,
      alignItems: 'center',
    },
    calText: { fontSize: 13, fontWeight: '700', color: colors.accent },
    calUnit: { fontSize: 10, color: colors.accent },
    addBtn: {
      backgroundColor: colors.primary + '22',
      borderRadius: 10,
      padding: 8,
      marginRight: 6,
    },
    removeBtn: { padding: 8 },
    emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 60 },
    emptyText: { fontSize: 16, color: colors.muted, marginTop: 16, textAlign: 'center' },
    emptySub: { fontSize: 13, color: colors.muted + '88', marginTop: 8, textAlign: 'center', paddingHorizontal: 32 },
    // Modal
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
    modalContent: {
      backgroundColor: colors.surface,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      padding: 24,
      paddingBottom: 40,
    },
    modalTitle: { fontSize: 20, fontWeight: '700', color: colors.foreground, marginBottom: 4 },
    modalSub: { fontSize: 13, color: colors.muted, marginBottom: 20 },
    qtyRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
    qtyInput: {
      flex: 1,
      backgroundColor: colors.surface2,
      borderRadius: 12,
      padding: 16,
      fontSize: 24,
      fontWeight: '700',
      color: colors.foreground,
      borderWidth: 1,
      borderColor: colors.border,
      textAlign: 'center',
    },
    qtyUnit: {
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: colors.surface2,
      borderRadius: 12,
      paddingHorizontal: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    qtyUnitText: { fontSize: 16, fontWeight: '600', color: colors.muted },
    quickRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
    quickBtn: {
      flex: 1,
      backgroundColor: colors.surface2,
      borderRadius: 10,
      padding: 10,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.border,
    },
    quickText: { fontSize: 14, fontWeight: '600', color: colors.foreground },
    previewCard: {
      backgroundColor: colors.surface2,
      borderRadius: 12,
      padding: 14,
      marginBottom: 20,
    },
    previewTitle: { fontSize: 13, color: colors.muted, marginBottom: 10 },
    previewRow: { flexDirection: 'row', justifyContent: 'space-around' },
    previewItem: { alignItems: 'center' },
    previewValue: { fontSize: 18, fontWeight: '700' },
    previewLabel: { fontSize: 11, color: colors.muted, marginTop: 2 },
    confirmBtn: { backgroundColor: colors.primary, borderRadius: 14, padding: 16, alignItems: 'center' },
    confirmBtnText: { fontSize: 16, fontWeight: '700', color: '#0D0D0D' },
    cancelBtn: { borderRadius: 14, padding: 14, alignItems: 'center', marginTop: 8 },
    cancelBtnText: { fontSize: 15, color: colors.muted },
    mealItem: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 14,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    mealItemText: { fontSize: 16, color: colors.foreground, flex: 1 },
    mealItemCount: { fontSize: 13, color: colors.muted },
  }), [colors]);

  const handleAddToMeal = (food: Food) => {
    setSelectedFood(food);
    setQuantity('100');
    setShowMealPicker(true);
  };

  const handleMealSelected = (mealId: string) => {
    setTargetMealId(mealId);
    setShowMealPicker(false);
    setShowModal(true);
  };

  const handleConfirm = () => {
    if (!selectedFood || !targetMealId) return;
    const qty = Number(quantity);
    if (!qty || qty <= 0) {
      Alert.alert('Quantidade inválida', 'Informe uma quantidade válida.');
      return;
    }
    addFoodEntry(targetMealId, selectedFood, qty);
    setShowModal(false);
    setSelectedFood(null);
    Alert.alert('Adicionado!', `${selectedFood.name} foi adicionado à refeição.`);
  };

  const previewMacros = selectedFood && quantity
    ? calculateMacros(selectedFood, Number(quantity) || 0)
    : null;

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
          <Text style={styles.title}>Favoritos</Text>
        </View>

        {state.favorites.length === 0 ? (
          <View style={styles.emptyContainer}>
            <IconSymbol name="star" size={56} color={colors.muted} />
            <Text style={styles.emptyText}>Nenhum favorito ainda</Text>
            <Text style={styles.emptySub}>
              Ao buscar alimentos, toque na estrela para salvá-los aqui para acesso rápido.
            </Text>
          </View>
        ) : (
          <FlatList
            data={state.favorites}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <View style={styles.info}>
                  <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
                  <Text style={styles.macros}>
                    P: {item.per100g.protein}g · C: {item.per100g.carbs}g · G: {item.per100g.fat}g (por 100g)
                  </Text>
                </View>
                <View style={styles.calBadge}>
                  <Text style={styles.calText}>{Math.round(item.per100g.calories)}</Text>
                  <Text style={styles.calUnit}>kcal</Text>
                </View>
                <Pressable
                  style={({ pressed }) => [styles.addBtn, pressed && { opacity: 0.6 }]}
                  onPress={() => handleAddToMeal(item)}
                >
                  <IconSymbol name="plus" size={20} color={colors.primary} />
                </Pressable>
                <Pressable
                  style={({ pressed }) => [styles.removeBtn, pressed && { opacity: 0.5 }]}
                  onPress={() => toggleFavorite(item)}
                >
                  <IconSymbol name="star.fill" size={20} color={colors.carbs} />
                </Pressable>
              </View>
            )}
          />
        )}
      </View>

      {/* Meal Picker Modal */}
      <Modal visible={showMealPicker} transparent animationType="slide" onRequestClose={() => setShowMealPicker(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setShowMealPicker(false)}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Adicionar a qual refeição?</Text>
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
          </View>
        </Pressable>
      </Modal>

      {/* Quantity Modal */}
      <Modal visible={showModal} transparent animationType="slide" onRequestClose={() => setShowModal(false)}>
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <Pressable style={{ flex: 1 }} onPress={() => setShowModal(false)} />
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{selectedFood?.name}</Text>
            <Text style={styles.modalSub}>Informe a quantidade em gramas</Text>

            <View style={styles.quickRow}>
              {['50', '100', '150', '200'].map((q) => (
                <Pressable
                  key={q}
                  style={({ pressed }) => [
                    styles.quickBtn,
                    quantity === q && { backgroundColor: colors.primary + '33', borderColor: colors.primary },
                    pressed && { opacity: 0.7 },
                  ]}
                  onPress={() => setQuantity(q)}
                >
                  <Text style={styles.quickText}>{q}g</Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.qtyRow}>
              <TextInput
                style={styles.qtyInput}
                value={quantity}
                onChangeText={setQuantity}
                keyboardType="numeric"
                returnKeyType="done"
                selectTextOnFocus
              />
              <View style={styles.qtyUnit}>
                <Text style={styles.qtyUnitText}>g</Text>
              </View>
            </View>

            {previewMacros && (
              <View style={styles.previewCard}>
                <Text style={styles.previewTitle}>Macros para {quantity}g</Text>
                <View style={styles.previewRow}>
                  {[
                    { label: 'Calorias', value: Math.round(previewMacros.calories), color: colors.accent },
                    { label: 'Proteína', value: Math.round(previewMacros.protein * 10) / 10, color: colors.protein },
                    { label: 'Carbs', value: Math.round(previewMacros.carbs * 10) / 10, color: colors.carbs },
                    { label: 'Gordura', value: Math.round(previewMacros.fat * 10) / 10, color: colors.fat },
                  ].map(({ label, value, color }) => (
                    <View key={label} style={styles.previewItem}>
                      <Text style={[styles.previewValue, { color }]}>{value}</Text>
                      <Text style={styles.previewLabel}>{label}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            <Pressable
              style={({ pressed }) => [styles.confirmBtn, pressed && { opacity: 0.85 }]}
              onPress={handleConfirm}
            >
              <Text style={styles.confirmBtnText}>Adicionar</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [styles.cancelBtn, pressed && { opacity: 0.6 }]}
              onPress={() => setShowModal(false)}
            >
              <Text style={styles.cancelBtnText}>Cancelar</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </ScreenContainer>
  );
}
