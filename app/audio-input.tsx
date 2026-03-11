import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import { useMacro } from '@/lib/macro-context';
import { parseTextFoodEntries, convertToGrams } from '@/lib/text-parser';
import { searchFoods } from '@/lib/food-api';
import { Food } from '@/lib/types';
import { IconSymbol } from '@/components/ui/icon-symbol';
// Speech recognition would require react-native-voice or Google Cloud Speech API
// For now, we'll use a text-based approach

export default function AudioInputScreen() {
  const colors = useColors();
  const router = useRouter();
  const { mealId } = useLocalSearchParams<{ mealId: string }>();
  const { addFoodEntry } = useMacro();

  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const recognitionRef = useRef<any>(null);

  const handleStartListening = async () => {
    try {
      setIsListening(true);
      setTranscript('');
      
      // In production, integrate with react-native-voice or Google Cloud Speech API

      // Note: Expo doesn't have built-in speech recognition
      // This is a placeholder - in production, you'd use:
      // - react-native-speech-recognition (Android)
      // - react-native-voice (iOS/Android)
      // - Or a cloud API like Google Cloud Speech-to-Text
      
      Alert.alert(
        'Áudio não disponível',
        'Para usar registro por áudio, instale react-native-voice ou integre com Google Cloud Speech-to-Text API.\n\nPor enquanto, use o registro por texto.',
        [{ text: 'OK', onPress: () => router.back() }]
      );
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível iniciar o reconhecimento de voz');
    } finally {
      setIsListening(false);
    }
  };

  const handleProcessTranscript = async () => {
    if (!transcript.trim()) {
      Alert.alert('Vazio', 'Nenhum texto para processar');
      return;
    }

    setIsProcessing(true);
    try {
      const entries = parseTextFoodEntries(transcript);
      if (entries.length === 0) {
        Alert.alert('Nenhum alimento encontrado');
        return;
      }

      // Search for foods
      let addedCount = 0;
      for (const entry of entries) {
        const results = await searchFoods(entry.foodName);
        if (results.length > 0) {
          const quantityGrams = convertToGrams(entry.quantity, entry.unit as any);
          addFoodEntry(mealId, results[0], quantityGrams);
          addedCount++;
        }
      }

      Alert.alert('Sucesso', `${addedCount} alimento(s) adicionado(s)`);
      router.back();
    } catch (error) {
      Alert.alert('Erro', 'Falha ao processar alimentos');
    } finally {
      setIsProcessing(false);
    }
  };

  const styles = StyleSheet.create({
    container: { flex: 1, paddingHorizontal: 16, justifyContent: 'center' },
    header: { alignItems: 'center', marginBottom: 32 },
    title: { fontSize: 24, fontWeight: '700', color: colors.foreground, marginBottom: 8 },
    subtitle: { fontSize: 14, color: colors.muted, textAlign: 'center' },
    micButton: {
      width: 120,
      height: 120,
      borderRadius: 60,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 24,
      alignSelf: 'center',
    },
    micButtonActive: { backgroundColor: colors.error },
    transcript: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      minHeight: 80,
      color: colors.foreground,
      fontSize: 14,
      lineHeight: 20,
    },
    buttonRow: { flexDirection: 'row', gap: 8 },
    btn: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: 10,
      alignItems: 'center',
    },
    btnPrimary: { backgroundColor: colors.primary },
    btnSecondary: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
    btnText: { fontWeight: '600', fontSize: 14 },
    btnTextPrimary: { color: colors.background },
    btnTextSecondary: { color: colors.foreground },
  });

  return (
    <ScreenContainer className="bg-background">
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Registrar por Áudio</Text>
          <Text style={styles.subtitle}>
            Diga os alimentos: "50 gramas de aveia, 10 gramas de feijão"
          </Text>
        </View>

        <Pressable
          style={[styles.micButton, isListening && styles.micButtonActive]}
          onPress={handleStartListening}
          disabled={isListening || isProcessing}
        >
          {isListening ? (
            <ActivityIndicator color={colors.background} size={40} />
          ) : (
            <IconSymbol name="bolt.fill" size={48} color={colors.background} />
          )}
        </Pressable>

        {transcript && (
          <>
            <Text style={{ color: colors.muted, marginBottom: 8, fontSize: 12 }}>
              Texto reconhecido:
            </Text>
            <Text style={styles.transcript}>{transcript}</Text>

            <View style={styles.buttonRow}>
              <Pressable
                style={[styles.btn, styles.btnSecondary]}
                onPress={() => setTranscript('')}
              >
                <Text style={[styles.btnText, styles.btnTextSecondary]}>Limpar</Text>
              </Pressable>
              <Pressable
                style={[styles.btn, styles.btnPrimary]}
                onPress={handleProcessTranscript}
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <ActivityIndicator color={colors.background} />
                ) : (
                  <Text style={[styles.btnText, styles.btnTextPrimary]}>Adicionar</Text>
                )}
              </Pressable>
            </View>
          </>
        )}
      </View>
    </ScreenContainer>
  );
}
