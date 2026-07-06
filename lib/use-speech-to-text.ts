import { useState } from 'react';
import { Alert } from 'react-native';
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from 'expo-speech-recognition';

const SPEECH_ERROR_MESSAGES: Record<string, string> = {
  'not-allowed': 'Permissão de microfone/reconhecimento de voz negada.',
  'no-speech': 'Nenhuma fala detectada. Tente novamente.',
  network: 'Falha de rede durante o reconhecimento de voz.',
};

export function useSpeechToText(onResult: (transcript: string, isFinal: boolean) => void) {
  const [isListening, setIsListening] = useState(false);

  useSpeechRecognitionEvent('start', () => setIsListening(true));
  useSpeechRecognitionEvent('end', () => setIsListening(false));
  useSpeechRecognitionEvent('result', (event) => {
    onResult(event.results[0]?.transcript ?? '', event.isFinal);
  });
  useSpeechRecognitionEvent('error', (event) => {
    setIsListening(false);
    Alert.alert('Erro', SPEECH_ERROR_MESSAGES[event.error] ?? `Falha no reconhecimento de voz (${event.error}).`);
  });

  const startListening = async () => {
    const permission = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        'Permissão necessária',
        'Ative a permissão de microfone/reconhecimento de voz nas configurações do sistema.'
      );
      return;
    }

    ExpoSpeechRecognitionModule.start({
      lang: 'pt-BR',
      interimResults: true,
      continuous: false,
    });
  };

  const stopListening = () => {
    ExpoSpeechRecognitionModule.stop();
  };

  return { isListening, startListening, stopListening };
}
