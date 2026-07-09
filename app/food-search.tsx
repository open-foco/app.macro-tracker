import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  FlatList,
  ActivityIndicator,
  Modal,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { useMacro } from '@/lib/macro-context';
import { useColors } from '@/hooks/use-colors';
import { Food, generateId, calculateMacros } from '@/lib/types';
import { searchFoods } from '@/lib/food-api';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { FoodUnit, convertToGrams, formatUnit, parseTextFoodEntries } from '@/lib/text-parser';
import { useSpeechToText } from '@/lib/use-speech-to-text';
import { useFoodReview } from '@/lib/use-food-review';
import { FoodReviewList } from '@/components/food-review-list';

const UNIT_OPTIONS: FoodUnit[] = ['g', 'un', 'colher-sopa', 'colher-cha', 'xicara'];

const OFF_BASE = 'https://br.openfoodfacts.org';
const DEBOUNCE_MS = 700;
const MIN_QUERY_LENGTH = 3;

interface FoodResultCardProps {
  food: Food;
  onSelect: (food: Food) => void;
  isFavorite: boolean;
  onToggleFavorite: (food: Food) => void;
  colors: ReturnType<typeof useColors>;
}

function FoodResultCard({
  food,
  onSelect,
  isFavorite,
  onToggleFavorite,
  colors,
}: FoodResultCardProps) {
  const s = useMemo(() => StyleSheet.create({
    card: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 14,
      marginBottom: 8,
      flexDirection: 'row',
      alignItems: 'center',
    },
    info: { flex: 1 },
    name: { fontSize: 15, fontWeight: '600', color: colors.foreground },
    brand: { fontSize: 12, color: colors.muted, marginTop: 2 },
    macros: { fontSize: 12, color: colors.muted, marginTop: 4 },
    calBadge: {
      backgroundColor: colors.accent + '22',
      borderRadius: 8,
      paddingHorizontal: 8,
      paddingVertical: 4,
      marginRight: 8,
    },
    calText: { fontSize: 13, fontWeight: '700', color: colors.accent },
    favBtn: { padding: 6 },
  }), [colors]);

  return (
    <Pressable
      style={({ pressed }) => [s.card, pressed && { opacity: 0.7 }]}
      onPress={() => onSelect(food)}
    >
      <View style={s.info}>
        <Text style={s.name} numberOfLines={2}>
          {food.name}
        </Text>
        {food.brand && <Text style={s.brand}>{food.brand}</Text>}
        <Text style={s.macros}>
          P: {food.per100g.protein}g · C: {food.per100g.carbs}g · G: {food.per100g.fat}g (por 100g)
        </Text>
      </View>
      <View style={s.calBadge}>
        <Text style={s.calText}>{Math.round(food.per100g.calories)}</Text>
        <Text style={[s.calText, { fontSize: 10, fontWeight: '400' }]}>kcal</Text>
      </View>
      <Pressable
        style={({ pressed }) => [s.favBtn, pressed && { opacity: 0.5 }]}
        onPress={() => onToggleFavorite(food)}
      >
        <IconSymbol
          name={isFavorite ? 'star.fill' : 'star'}
          size={20}
          color={isFavorite ? colors.carbs : colors.muted}
        />
      </Pressable>
    </Pressable>
  );
}

export default function FoodSearchScreen() {
  const colors = useColors();
  const router = useRouter();
  const { mealId } = useLocalSearchParams<{ mealId: string }>();
  const { addFoodEntry, toggleFavorite, isFavorite, state } = useMacro();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Food[]>([]);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<'search' | 'favorites' | 'manual'>('search');
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const review = useFoodReview();

  // Quantity modal
  const [selectedFood, setSelectedFood] = useState<Food | null>(null);
  const [quantity, setQuantity] = useState('100');
  const [quantityUnit, setQuantityUnit] = useState<FoodUnit>('g');
  const [showQuantityModal, setShowQuantityModal] = useState(false);

  // Manual add form
  const [manualForm, setManualForm] = useState({
    name: '',
    calories: '',
    protein: '',
    carbs: '',
    fat: '',
  });

  // Prefetch: warm up the connection as soon as the screen mounts
  useEffect(() => {
    fetch(`${OFF_BASE}/cgi/search.pl`, { method: 'HEAD' }).catch(() => {});
  }, []);

  const styles = useMemo(() => StyleSheet.create({
    container: { flex: 1 },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingTop: 8,
      paddingBottom: 12,
      gap: 10,
    },
    backBtn: { padding: 8 },
    title: { fontSize: 20, fontWeight: '700', color: colors.foreground, flex: 1 },
    searchBar: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderRadius: 12,
      marginHorizontal: 16,
      marginBottom: 12,
      paddingHorizontal: 14,
      gap: 8,
      borderWidth: 1,
      borderColor: colors.border,
    },
    searchInput: {
      flex: 1,
      padding: 12,
      fontSize: 16,
      color: colors.foreground,
    },
    tabs: {
      flexDirection: 'row',
      paddingHorizontal: 16,
      marginBottom: 12,
      gap: 8,
    },
    tab: {
      flex: 1,
      paddingVertical: 8,
      borderRadius: 10,
      alignItems: 'center',
      backgroundColor: colors.surface,
    },
    tabActive: { backgroundColor: colors.primary },
    tabText: { fontSize: 13, fontWeight: '600', color: colors.muted },
    tabTextActive: { color: '#0D0D0D' },
    listContainer: { paddingHorizontal: 16, paddingBottom: 32 },
    emptyContainer: {
      alignItems: 'center',
      paddingTop: 40,
      paddingHorizontal: 32,
    },
    emptyText: { fontSize: 15, color: colors.muted, textAlign: 'center', marginTop: 12 },
    emptySubtext: {
      fontSize: 13,
      color: colors.muted + '88',
      textAlign: 'center',
      marginTop: 8,
    },
    manualContainer: { paddingHorizontal: 16 },
    inputRow: { marginBottom: 14 },
    inputLabel: {
      fontSize: 13,
      fontWeight: '500',
      color: colors.muted,
      marginBottom: 6,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    input: {
      backgroundColor: colors.surface,
      borderRadius: 10,
      padding: 14,
      fontSize: 16,
      color: colors.foreground,
      borderWidth: 1,
      borderColor: colors.border,
    },
    addManualBtn: {
      backgroundColor: colors.primary,
      borderRadius: 12,
      padding: 16,
      alignItems: 'center',
      marginTop: 8,
    },
    addManualBtnText: { fontSize: 16, fontWeight: '700', color: '#0D0D0D' },
    // Quantity Modal
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.7)',
      justifyContent: 'flex-end',
    },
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
    previewCard: {
      backgroundColor: colors.surface2,
      borderRadius: 12,
      padding: 14,
      marginBottom: 20,
    },
    previewTitle: { fontSize: 13, color: colors.muted, marginBottom: 10, fontWeight: '500' },
    previewRow: { flexDirection: 'row', justifyContent: 'space-around' },
    previewItem: { alignItems: 'center' },
    previewValue: { fontSize: 18, fontWeight: '700', color: colors.foreground },
    previewLabel: { fontSize: 11, color: colors.muted, marginTop: 2 },
    confirmBtn: {
      backgroundColor: colors.primary,
      borderRadius: 14,
      padding: 16,
      alignItems: 'center',
    },
    confirmBtnText: { fontSize: 16, fontWeight: '700', color: '#0D0D0D' },
    cancelBtn: {
      borderRadius: 14,
      padding: 14,
      alignItems: 'center',
      marginTop: 8,
    },
    cancelBtnText: { fontSize: 15, color: colors.muted },
    unitRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
    unitChip: {
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: 10,
      backgroundColor: colors.surface2,
      borderWidth: 1,
      borderColor: colors.border,
    },
    unitChipActive: { backgroundColor: colors.primary + '33', borderColor: colors.primary },
    unitChipText: { fontSize: 13, fontWeight: '600', color: colors.foreground },
    gramsHint: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: -8, marginBottom: 16 },
    quickQtyRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
    quickQtyBtn: {
      flex: 1,
      backgroundColor: colors.surface2,
      borderRadius: 10,
      padding: 10,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.border,
    },
    quickQtyText: { fontSize: 14, fontWeight: '600', color: colors.foreground },
    hintText: {
      fontSize: 12,
      color: colors.muted + '99',
      textAlign: 'center',
      marginTop: 4,
      marginBottom: 4,
    },
  }), [colors]);

  const handleSearch = useCallback((text: string) => {
    setQuery(text);

    if (searchTimer.current) clearTimeout(searchTimer.current);

    if (text.trim().length < MIN_QUERY_LENGTH) {
      setResults([]);
      review.reset();
      return;
    }

    searchTimer.current = setTimeout(async () => {
      // More than one food parsed out of the text ("50g aveia 10g feijão")
      // means the user is registering a sequence — switch to the review-list
      // flow instead of treating the whole string as one search query.
      if (parseTextFoodEntries(text).length > 1) {
        setResults([]);
        await review.parseAndSearch(text);
        return;
      }

      review.reset();
      setLoading(true);
      const foods = await searchFoods(text);
      setResults(foods);
      setLoading(false);
    }, DEBOUNCE_MS);
  }, []);

  const handleAddSequence = () => {
    if (!mealId) return;

    let count = 0;
    review.selectedFoods.forEach((food, key) => {
      const [indexStr] = key.split('-');
      const index = parseInt(indexStr);
      const entry = review.parsedEntries[index];
      if (entry) {
        const grams = convertToGrams(entry.quantity, entry.unit, food.name);
        addFoodEntry(mealId, food, grams);
        count++;
      }
    });

    Alert.alert('Sucesso', `${count} alimento(s) adicionado(s)`);
    setQuery('');
    review.reset();
    router.back();
  };

  const textBeforeListening = useRef('');
  const { isListening, startListening, stopListening } = useSpeechToText((transcript) => {
    const base = textBeforeListening.current;
    handleSearch(base ? `${base} ${transcript}` : transcript);
  });

  const handleStartListening = () => {
    textBeforeListening.current = query.trim();
    startListening();
  };

  const handleSelectFood = (food: Food, prefill?: { quantity: number; unit: FoodUnit }) => {
    setSelectedFood(food);
    setQuantity(String(prefill?.quantity ?? 100));
    setQuantityUnit(prefill?.unit ?? 'g');
    setShowQuantityModal(true);
  };

  const gramsForInput = (food: Food | null, qty: string, unit: FoodUnit) =>
    food ? convertToGrams(Number(qty) || 0, unit, food.name) : 0;

  const handleConfirmAdd = () => {
    if (!selectedFood || !mealId) return;
    const grams = gramsForInput(selectedFood, quantity, quantityUnit);
    if (!grams || grams <= 0) {
      Alert.alert('Quantidade inválida', 'Informe uma quantidade válida.');
      return;
    }
    addFoodEntry(mealId, selectedFood, grams);
    setShowQuantityModal(false);
    setSelectedFood(null);
    router.back();
  };

  const handleAddManual = () => {
    if (!manualForm.name.trim()) {
      Alert.alert('Nome obrigatório', 'Informe o nome do alimento.');
      return;
    }
    const food: Food = {
      id: generateId(),
      name: manualForm.name.trim(),
      per100g: {
        calories: Number(manualForm.calories) || 0,
        protein: Number(manualForm.protein) || 0,
        carbs: Number(manualForm.carbs) || 0,
        fat: Number(manualForm.fat) || 0,
      },
      source: 'manual',
    };
    handleSelectFood(food);
  };

  const previewGrams = gramsForInput(selectedFood, quantity, quantityUnit);
  const previewMacros = selectedFood ? calculateMacros(selectedFood, previewGrams) : null;

  const renderContent = () => {
    if (tab === 'favorites') {
      if (state.favorites.length === 0) {
        return (
          <View style={styles.emptyContainer}>
            <IconSymbol name="star" size={48} color={colors.muted} />
            <Text style={styles.emptyText}>Nenhum favorito ainda</Text>
            <Text style={styles.emptySubtext}>
              Toque na estrela ao lado de um alimento para salvá-lo como favorito.
            </Text>
          </View>
        );
      }
      return (
        <FlatList
          data={state.favorites}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          renderItem={({ item }) => (
            <FoodResultCard
              food={item}
              onSelect={handleSelectFood}
              isFavorite={isFavorite(item.id)}
              onToggleFavorite={toggleFavorite}
              colors={colors}
            />
          )}
        />
      );
    }

    if (tab === 'manual') {
      return (
        <ScrollView>
          <View style={styles.manualContainer}>
            <View style={styles.inputRow}>
              <Text style={styles.inputLabel}>Nome do alimento *</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: Arroz cozido"
                placeholderTextColor={colors.muted}
                value={manualForm.name}
                onChangeText={(v) => setManualForm((p) => ({ ...p, name: v }))}
                returnKeyType="next"
              />
            </View>
            <Text style={{ fontSize: 13, color: colors.muted, marginBottom: 12 }}>
              Valores por 100g:
            </Text>
            {[
              { key: 'calories', label: 'Calorias', unit: 'kcal', color: colors.accent },
              { key: 'protein', label: 'Proteína', unit: 'g', color: colors.protein },
              { key: 'carbs', label: 'Carboidrato', unit: 'g', color: colors.carbs },
              { key: 'fat', label: 'Gordura', unit: 'g', color: colors.fat },
            ].map(({ key, label, unit, color }) => (
              <View key={key} style={styles.inputRow}>
                <Text style={[styles.inputLabel, { color }]}>
                  {label} ({unit}/100g)
                </Text>
                <TextInput
                  style={styles.input}
                  placeholder="0"
                  placeholderTextColor={colors.muted}
                  value={manualForm[key as keyof typeof manualForm]}
                  onChangeText={(v) => setManualForm((p) => ({ ...p, [key]: v }))}
                  keyboardType="numeric"
                  returnKeyType="next"
                />
              </View>
            ))}
            <Pressable
              style={({ pressed }) => [styles.addManualBtn, pressed && { opacity: 0.85 }]}
              onPress={handleAddManual}
            >
              <Text style={styles.addManualBtnText}>Adicionar Alimento</Text>
            </Pressable>
          </View>
        </ScrollView>
      );
    }

    // Search tab
    return (
      <>
        <View style={styles.searchBar}>
          <IconSymbol name="magnifyingglass" size={20} color={colors.muted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar alimento..."
            placeholderTextColor={colors.muted}
            value={query}
            onChangeText={handleSearch}
            returnKeyType="search"
            autoFocus
          />
          {(loading || review.isSearching) && (
            <ActivityIndicator size="small" color={colors.primary} />
          )}
          {query.length > 0 && !loading && !review.isSearching && (
            <Pressable onPress={() => { setQuery(''); setResults([]); review.reset(); }}>
              <IconSymbol name="xmark.circle.fill" size={20} color={colors.muted} />
            </Pressable>
          )}
          <Pressable onPress={isListening ? stopListening : handleStartListening}>
            <IconSymbol
              name={isListening ? 'mic.slash.fill' : 'mic.fill'}
              size={20}
              color={isListening ? colors.error : colors.primary}
            />
          </Pressable>
        </View>

        {/* Min-chars hint */}
        {query.length > 0 && query.trim().length < MIN_QUERY_LENGTH && (
          <Text style={styles.hintText}>
            Digite ao menos {MIN_QUERY_LENGTH} letras para buscar
          </Text>
        )}

        {review.parsedEntries.length > 0 ? (
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.listContainer}>
            <Text style={styles.hintText}>
              {review.parsedEntries.length} alimento(s) reconhecido(s) — confira e selecione
            </Text>
            <FoodReviewList
              entries={review.parsedEntries}
              selectedFoods={review.selectedFoods}
              pickerIndex={review.pickerIndex}
              onSelectFood={review.handleSelectFood}
              onOpenPicker={review.setPickerIndex}
              onClosePicker={() => review.setPickerIndex(null)}
              onPickCandidate={review.handlePickCandidate}
              onToggleSelectAll={review.handleToggleSelectAll}
              allSelected={review.allSelected}
            />
            {review.selectedFoods.size > 0 && (
              <Pressable
                style={({ pressed }) => [styles.addManualBtn, pressed && { opacity: 0.85 }]}
                onPress={handleAddSequence}
              >
                <Text style={styles.addManualBtnText}>
                  Adicionar {review.selectedFoods.size} alimento(s)
                </Text>
              </Pressable>
            )}
          </ScrollView>
        ) : (
          <>
            {results.length === 0 && !loading && query.trim().length >= MIN_QUERY_LENGTH && (
              <View style={styles.emptyContainer}>
                <IconSymbol name="magnifyingglass" size={40} color={colors.muted} />
                <Text style={styles.emptyText}>Nenhum resultado encontrado</Text>
                <Text style={styles.emptySubtext}>Tente outro nome ou adicione manualmente.</Text>
              </View>
            )}

            {results.length === 0 && !loading && query.length === 0 && (
              <View style={styles.emptyContainer}>
                <IconSymbol name="magnifyingglass" size={40} color={colors.muted} />
                <Text style={styles.emptyText}>Busque um alimento</Text>
                <Text style={styles.emptySubtext}>
                  Digite o nome do alimento, ou vários de uma vez ("50g aveia 10g feijão").
                </Text>
              </View>
            )}

            <FlatList
              data={results}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.listContainer}
              renderItem={({ item }) => (
                <FoodResultCard
                  food={item}
                  onSelect={(food) => {
                    // Pre-fill the quantity from whatever the user typed in the
                    // search box (e.g. "4 ovos" -> 4 un instead of always 100g).
                    const parsed = parseTextFoodEntries(query)[0];
                    handleSelectFood(food, parsed ? { quantity: parsed.quantity, unit: parsed.unit } : undefined);
                  }}
                  isFavorite={isFavorite(item.id)}
                  onToggleFavorite={toggleFavorite}
                  colors={colors}
                />
              )}
            />
          </>
        )}
      </>
    );
  };

  return (
    <ScreenContainer>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable
            style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.6 }]}
            onPress={() => router.back()}
          >
            <IconSymbol name="arrow.left" size={24} color={colors.foreground} />
          </Pressable>
          <Text style={styles.title}>Adicionar Alimento</Text>
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
          {[
            { id: 'search', label: 'Buscar' },
            { id: 'favorites', label: 'Favoritos' },
            { id: 'manual', label: 'Manual' },
          ].map(({ id, label }) => (
            <Pressable
              key={id}
              style={({ pressed }) => [
                styles.tab,
                tab === id && styles.tabActive,
                pressed && { opacity: 0.8 },
              ]}
              onPress={() => setTab(id as any)}
            >
              <Text style={[styles.tabText, tab === id && styles.tabTextActive]}>{label}</Text>
            </Pressable>
          ))}
        </View>

        {renderContent()}
      </KeyboardAvoidingView>

      {/* Quantity Modal */}
      <Modal
        visible={showQuantityModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowQuantityModal(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <Pressable style={{ flex: 1 }} onPress={() => setShowQuantityModal(false)} />
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{selectedFood?.name}</Text>
            <Text style={styles.modalSub}>Informe a quantidade</Text>

            {/* Unit selector */}
            <View style={styles.unitRow}>
              {UNIT_OPTIONS.map((u) => (
                <Pressable
                  key={u}
                  style={[styles.unitChip, quantityUnit === u && styles.unitChipActive]}
                  onPress={() => setQuantityUnit(u)}
                >
                  <Text style={styles.unitChipText}>{formatUnit(u)}</Text>
                </Pressable>
              ))}
            </View>

            {/* Quick qty buttons (grams only) */}
            {quantityUnit === 'g' && (
              <View style={styles.quickQtyRow}>
                {['50', '100', '150', '200'].map((q) => (
                  <Pressable
                    key={q}
                    style={({ pressed }) => [
                      styles.quickQtyBtn,
                      quantity === q && {
                        backgroundColor: colors.primary + '33',
                        borderColor: colors.primary,
                      },
                      pressed && { opacity: 0.7 },
                    ]}
                    onPress={() => setQuantity(q)}
                  >
                    <Text style={styles.quickQtyText}>{q}g</Text>
                  </Pressable>
                ))}
              </View>
            )}

            <View style={styles.qtyRow}>
              <TextInput
                style={styles.qtyInput}
                value={quantity}
                onChangeText={setQuantity}
                keyboardType="numeric"
                returnKeyType="done"
                onSubmitEditing={handleConfirmAdd}
                selectTextOnFocus
              />
              <View style={styles.qtyUnit}>
                <Text style={styles.qtyUnitText}>{quantityUnit === 'g' ? 'g' : formatUnit(quantityUnit)}</Text>
              </View>
            </View>

            {quantityUnit !== 'g' && (
              <Text style={styles.gramsHint}>≈ {Math.round(previewGrams)}g</Text>
            )}

            {/* Preview */}
            {previewMacros && (
              <View style={styles.previewCard}>
                <Text style={styles.previewTitle}>Macros para {Math.round(previewGrams)}g</Text>
                <View style={styles.previewRow}>
                  {[
                    {
                      label: 'Calorias',
                      value: Math.round(previewMacros.calories),
                      unit: 'kcal',
                      color: colors.accent,
                    },
                    {
                      label: 'Proteína',
                      value: Math.round(previewMacros.protein * 10) / 10,
                      unit: 'g',
                      color: colors.protein,
                    },
                    {
                      label: 'Carbs',
                      value: Math.round(previewMacros.carbs * 10) / 10,
                      unit: 'g',
                      color: colors.carbs,
                    },
                    {
                      label: 'Gordura',
                      value: Math.round(previewMacros.fat * 10) / 10,
                      unit: 'g',
                      color: colors.fat,
                    },
                  ].map(({ label, value, unit, color }) => (
                    <View key={label} style={styles.previewItem}>
                      <Text style={[styles.previewValue, { color }]}>{value}</Text>
                      <Text style={styles.previewLabel}>{label}</Text>
                      <Text style={[styles.previewLabel, { color: colors.muted }]}>{unit}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            <Pressable
              style={({ pressed }) => [styles.confirmBtn, pressed && { opacity: 0.85 }]}
              onPress={handleConfirmAdd}
            >
              <Text style={styles.confirmBtnText}>Adicionar</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [styles.cancelBtn, pressed && { opacity: 0.6 }]}
              onPress={() => setShowQuantityModal(false)}
            >
              <Text style={styles.cancelBtnText}>Cancelar</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </ScreenContainer>
  );
}
