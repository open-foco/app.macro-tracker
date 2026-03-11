import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
  TextInput,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import { useMacro } from '@/lib/macro-context';
import { searchFoodsByBarcode } from '@/lib/food-api';
import { Food } from '@/lib/types';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function BarcodeScannerScreen() {
  const colors = useColors();
  const router = useRouter();
  const { mealId } = useLocalSearchParams<{ mealId: string }>();
  const { addFoodEntry } = useMacro();

  const [isScanning, setIsScanning] = useState(false);
  const [scannedBarcode, setScannedBarcode] = useState('');
  const [foundFood, setFoundFood] = useState<Food | null>(null);
  const [quantity, setQuantity] = useState('100');
  const [isSearching, setIsSearching] = useState(false);

  const handleScanBarcode = async () => {
    // Note: Expo doesn't have built-in barcode scanning
    // This requires expo-camera + expo-barcode-scanner
    Alert.alert(
      'Câmera não disponível',
      'Para usar o leitor de código de barras, instale:\n\nnpm install expo-camera expo-barcode-scanner\n\nOu use o campo de entrada abaixo para digitar o código manualmente.',
      [{ text: 'OK' }]
    );
  };

  const handleSearchBarcode = async () => {
    if (!scannedBarcode.trim()) {
      Alert.alert('Vazio', 'Digite um código de barras válido');
      return;
    }

    setIsSearching(true);
    try {
      const food = await searchFoodsByBarcode(scannedBarcode);
      if (food) {
        setFoundFood(food);
      } else {
        Alert.alert('Não encontrado', 'Código de barras não encontrado na base de dados');
        setFoundFood(null);
      }
    } catch (error) {
      Alert.alert('Erro', 'Falha ao buscar o alimento');
    } finally {
      setIsSearching(false);
    }
  };

  const handleAddFood = () => {
    if (!foundFood || !mealId) return;

    const qty = parseFloat(quantity) || 100;
    addFoodEntry(mealId, foundFood, qty);
    Alert.alert('Sucesso', `${foundFood.name} adicionado(a)`);
    router.back();
  };

  const styles = StyleSheet.create({
    container: { flex: 1, paddingHorizontal: 16 },
    header: { paddingTop: 12, paddingBottom: 16 },
    title: { fontSize: 24, fontWeight: '700', color: colors.foreground },
    subtitle: { fontSize: 12, color: colors.muted, marginTop: 4 },
    cameraBtn: {
      backgroundColor: colors.primary,
      borderRadius: 12,
      paddingVertical: 16,
      alignItems: 'center',
      marginBottom: 16,
      flexDirection: 'row',
      justifyContent: 'center',
      gap: 8,
    },
    cameraBtnText: { color: colors.background, fontWeight: '600', fontSize: 16 },
    divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 16 },
    dividerLine: { flex: 1, height: 1, backgroundColor: colors.border },
    dividerText: { color: colors.muted, marginHorizontal: 8, fontSize: 12 },
    inputBox: {
      backgroundColor: colors.surface,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 10,
      marginBottom: 8,
      borderColor: colors.border,
      borderWidth: 1,
      color: colors.foreground,
      fontSize: 14,
    },
    searchBtn: {
      backgroundColor: colors.primary,
      borderRadius: 10,
      paddingVertical: 12,
      alignItems: 'center',
      marginBottom: 16,
    },
    searchBtnText: { color: colors.background, fontWeight: '600' },
    foodCard: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 14,
      marginBottom: 16,
      borderColor: colors.border,
      borderWidth: 1,
    },
    foodName: { fontSize: 16, fontWeight: '700', color: colors.foreground, marginBottom: 4 },
    foodInfo: { fontSize: 12, color: colors.muted, marginBottom: 8 },
    macrosRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
    macroItem: { flex: 1, backgroundColor: colors.background, borderRadius: 8, padding: 8 },
    macroLabel: { fontSize: 10, color: colors.muted },
    macroValue: { fontSize: 14, fontWeight: '700', color: colors.primary, marginTop: 4 },
    qtyLabel: { fontSize: 12, color: colors.muted, marginBottom: 4 },
    qtyInput: {
      backgroundColor: colors.background,
      borderRadius: 8,
      paddingHorizontal: 10,
      paddingVertical: 8,
      borderColor: colors.border,
      borderWidth: 1,
      color: colors.foreground,
      fontSize: 14,
      marginBottom: 12,
    },
    addBtn: {
      backgroundColor: colors.primary,
      borderRadius: 10,
      paddingVertical: 12,
      alignItems: 'center',
    },
    addBtnText: { color: colors.background, fontWeight: '600', fontSize: 16 },
  });

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Leitor de Código</Text>
            <Text style={styles.subtitle}>
              Escaneie ou digite o código de barras do produto
            </Text>
          </View>

          <Pressable
            style={styles.cameraBtn}
            onPress={handleScanBarcode}
          >
            <IconSymbol name="camera.fill" size={20} color={colors.background} />
            <Text style={styles.cameraBtnText}>Abrir câmera</Text>
          </Pressable>

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>ou</Text>
            <View style={styles.dividerLine} />
          </View>

          <Text style={styles.qtyLabel}>Código de barras:</Text>
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
            <TextInput
              style={[styles.inputBox, { flex: 1 }]}
              placeholder="Ex: 7891000000000"
              placeholderTextColor={colors.muted}
              value={scannedBarcode}
              onChangeText={setScannedBarcode}
              keyboardType="numeric"
            />
            <Pressable
              style={[styles.searchBtn, { width: 50 }]}
              onPress={handleSearchBarcode}
              disabled={isSearching}
            >
              {isSearching ? (
                <ActivityIndicator color={colors.background} />
              ) : (
                <IconSymbol name="magnifyingglass" size={20} color={colors.background} />
              )}
            </Pressable>
          </View>

          {foundFood && (
            <View style={styles.foodCard}>
              <Text style={styles.foodName}>{foundFood.name}</Text>
              {foundFood.brand && (
                <Text style={styles.foodInfo}>{foundFood.brand}</Text>
              )}
              <Text style={styles.foodInfo}>
                {Math.round(foundFood.per100g.calories)} kcal / 100g
              </Text>

              <View style={styles.macrosRow}>
                <View style={styles.macroItem}>
                  <Text style={styles.macroLabel}>Proteína</Text>
                  <Text style={styles.macroValue}>
                    {Math.round(foundFood.per100g.protein * 10) / 10}g
                  </Text>
                </View>
                <View style={styles.macroItem}>
                  <Text style={styles.macroLabel}>Carbs</Text>
                  <Text style={styles.macroValue}>
                    {Math.round(foundFood.per100g.carbs * 10) / 10}g
                  </Text>
                </View>
                <View style={styles.macroItem}>
                  <Text style={styles.macroLabel}>Gordura</Text>
                  <Text style={styles.macroValue}>
                    {Math.round(foundFood.per100g.fat * 10) / 10}g
                  </Text>
                </View>
              </View>

              <Text style={styles.qtyLabel}>Quantidade (g):</Text>
              <TextInput
                style={styles.qtyInput}
                placeholder="100"
                placeholderTextColor={colors.muted}
                value={quantity}
                onChangeText={setQuantity}
                keyboardType="decimal-pad"
              />

              <Pressable style={styles.addBtn} onPress={handleAddFood}>
                <Text style={styles.addBtnText}>Adicionar</Text>
              </Pressable>
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
