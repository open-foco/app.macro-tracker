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

export interface SpeechToTextEventHandlers {
  onStart: () => void;
  onEnd: () => void;
  onResult: (transcript: string, isFinal: boolean) => void;
  onError: (message: string) => void;
}

export interface SpeechToTextClient {
  requestPermissions(): Promise<boolean>;
  start(): void;
  stop(): void;
  /** React hook: must be called unconditionally, same as any other hook. */
  useEvents(handlers: SpeechToTextEventHandlers): void;
}

const expoSpeechToTextClient: SpeechToTextClient = {
  async requestPermissions() {
    const permission = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    return permission.granted;
  },

  start() {
    ExpoSpeechRecognitionModule.start({
      lang: 'pt-BR',
      interimResults: true,
      continuous: false,
    });
  },

  stop() {
    ExpoSpeechRecognitionModule.stop();
  },

  useEvents({ onStart, onEnd, onResult, onError }) {
    useSpeechRecognitionEvent('start', onStart);
    useSpeechRecognitionEvent('end', onEnd);
    useSpeechRecognitionEvent('result', (event) => {
      onResult(event.results[0]?.transcript ?? '', event.isFinal);
    });
    useSpeechRecognitionEvent('error', (event) => {
      onError(SPEECH_ERROR_MESSAGES[event.error] ?? `Falha no reconhecimento de voz (${event.error}).`);
    });
  },
};

export function useSpeechToText(
  onResult: (transcript: string, isFinal: boolean) => void,
  client: SpeechToTextClient = expoSpeechToTextClient
) {
  const [isListening, setIsListening] = useState(false);

  client.useEvents({
    onStart: () => setIsListening(true),
    onEnd: () => setIsListening(false),
    onResult,
    onError: (message) => {
      setIsListening(false);
      Alert.alert('Erro', message);
    },
  });

  const startListening = async () => {
    const granted = await client.requestPermissions();
    if (!granted) {
      Alert.alert(
        'Permissão necessária',
        'Ative a permissão de microfone/reconhecimento de voz nas configurações do sistema.'
      );
      return;
    }
    client.start();
  };

  const stopListening = () => {
    client.stop();
  };

  return { isListening, startListening, stopListening };
}
