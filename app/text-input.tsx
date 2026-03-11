import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  StyleSheet,
  Alert,
  FlatList,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import { useMacro } from '@/lib/macro-context';
import { parseTextFoodEntries, convertToGrams } from '@/lib/text-parser';
import { searchFoods } from '@/lib/food-api';
import { Food, calculateMacros } from '@/lib/types';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function TextInputScreen() {
  const colors = useColors();
  const router = useRouter();
  const { mealId } = useLocalSearchParams<{ mealId: string }>();
  const { addFoodEntry } = useMacro();

  const [textInput, setTextInput] = useState('');
  const [parsedEntries, setParsedEntries] = useState<
    Array<{ foodName: string; quantity: number; unit: string; food?: Food }>
  >([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedFoods, setSelectedFoods] = useState<Map<string, Food>>(new Map());

  const handleParse = async () => {
    const entries = parseTextFoodEntries(textInput);
    if (entries.length === 0) {
      Alert.alert('Nenhum alimento encontrado', 'Tente: "50g aveia 10g feijão"');
      return;
    }

    setIsSearching(true);
    const withFoods = await Promise.all(
      entries.map(async (entry) => {
        const results = await searchFoods(entry.foodName);
        return {
          ...entry,
          food: results[0], // Use first result
        };
      })
    );
    setIsSearching(false);

    setParsedEntries(withFoods);
  };

  const handleSelectFood = (index: number, food: Food) => {
    const key = `${index}-${food.id}`;
    const newSelected = new Map(selectedFoods);
    if (newSelected.has(key)) {
      newSelected.delete(key);
    } else {
      newSelected.set(key, food);
    }
    setSelectedFoods(newSelected);
  };

  const handleAddAll = () => {
    if (!mealId) return;

    let count = 0;
    selectedFoods.forEach((food, key) => {
      const [indexStr] = key.split('-');
      const index = parseInt(indexStr);
      const entry = parsedEntries[index];
      if (entry) {
        const quantityGrams = convertToGrams(entry.quantity, entry.unit as any);
        addFoodEntry(mealId, food, quantityGrams);
        count++;
      }
    });

    Alert.alert('Sucesso', `${count} alimento(s) adicionado(s)`);
    router.back();
  };

  const styles = StyleSheet.create({
    container: { flex: 1, paddingHorizontal: 16 },
    header: { paddingTop: 12, paddingBottom: 16 },
    title: { fontSize: 24, fontWeight: '700', color: colors.foreground },
    inputBox: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 12,
      marginBottom: 12,
      borderColor: colors.border,
      borderWidth: 1,
      minHeight: 80,
      color: colors.foreground,
    },
    parseBtn: {
      backgroundColor: colors.primary,
      borderRadius: 10,
      padding: 12,
      alignItems: 'center',
      marginBottom: 16,
    },
    parseBtnText: { color: colors.background, fontWeight: '600' },
    entryItem: {
      backgroundColor: colors.surface,
      borderRadius: 10,
      padding: 12,
      marginBottom: 8,
      borderColor: colors.border,
      borderWidth: 1,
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
    addBtn: {
      backgroundColor: colors.primary,
      borderRadius: 10,
      padding: 14,
      alignItems: 'center',
      marginTop: 16,
    },
    addBtnText: { color: colors.background, fontWeight: '600', fontSize: 16 },
  });

  return (
    <ScreenContainer className="bg-background">
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Registrar por Texto</Text>
          <Text style={{ fontSize: 12, color: colors.muted, marginTop: 4 }}>
            Ex: "50g aveia 10g feijão"
          </Text>
        </View>

        <TextInput
          style={styles.inputBox}
          placeholder="Digite os alimentos..."
          placeholderTextColor={colors.muted}
          value={textInput}
          onChangeText={setTextInput}
          multiline
        />

        <Pressable
          style={styles.parseBtn}
          onPress={handleParse}
          disabled={isSearching}
        >
          <Text style={styles.parseBtnText}>
            {isSearching ? 'Buscando...' : 'Analisar'}
          </Text>
        </Pressable>

        {parsedEntries.length > 0 && (
          <FlatList
            data={parsedEntries}
            keyExtractor={(_, i) => `${i}`}
            renderItem={({ item, index }) => {
              const key = `${index}-${item.food?.id}`;
              const isSelected = selectedFoods.has(key);
              return (
                <Pressable
                  style={styles.entryItem}
                  onPress={() => item.food && handleSelectFood(index, item.food)}
                >
                  <View style={styles.entryHeader}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.entryName}>
                        {item.food?.name || item.foodName}
                      </Text>
                      <Text style={styles.entryQty}>
                        {item.quantity}{item.unit}
                        {item.food && ` • ${Math.round(item.food.per100g.calories)}kcal/100g`}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.checkbox,
                        isSelected && styles.checkboxChecked,
                      ]}
                    >
                      {isSelected && (
                        <IconSymbol name="checkmark" size={16} color={colors.background} />
                      )}
                    </View>
                  </View>
                </Pressable>
              );
            }}
            scrollEnabled={false}
          />
        )}

        {selectedFoods.size > 0 && (
          <Pressable style={styles.addBtn} onPress={handleAddAll}>
            <Text style={styles.addBtnText}>
              Adicionar {selectedFoods.size} alimento(s)
            </Text>
          </Pressable>
        )}
      </View>
    </ScreenContainer>
  );
}
