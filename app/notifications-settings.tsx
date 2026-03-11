import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  Switch,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import { useMacro } from '@/lib/macro-context';
import { IconSymbol } from '@/components/ui/icon-symbol';

interface NotificationSettings {
  enabled: boolean;
  morningReminder: boolean;
  morningTime: string; // HH:mm
  afternoonReminder: boolean;
  afternoonTime: string;
  eveningReminder: boolean;
  eveningTime: string;
}

const DEFAULT_SETTINGS: NotificationSettings = {
  enabled: false,
  morningReminder: false,
  morningTime: '08:00',
  afternoonReminder: false,
  afternoonTime: '12:00',
  eveningReminder: false,
  eveningTime: '19:00',
};

export default function NotificationsSettingsScreen() {
  const colors = useColors();
  const router = useRouter();
  const { state, setSettings } = useMacro();

  const [settings, setLocalSettings] = useState<NotificationSettings>(
    (state.settings as any).notifications || DEFAULT_SETTINGS
  );

  const handleToggle = (key: keyof NotificationSettings, value: boolean) => {
    const updated = { ...settings, [key]: value };
    setLocalSettings(updated);
  };

  const handleSave = () => {
    // Save to context
    setSettings({
      ...state.settings,
      notifications: settings,
    });

    Alert.alert('Salvo', 'Configurações de notificações atualizadas');
    router.back();
  };

  const styles = StyleSheet.create({
    container: { flex: 1, paddingHorizontal: 16 },
    header: { paddingTop: 12, paddingBottom: 16 },
    title: { fontSize: 24, fontWeight: '700', color: colors.foreground },
    subtitle: { fontSize: 12, color: colors.muted, marginTop: 4 },
    card: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 14,
      marginBottom: 12,
      borderColor: colors.border,
      borderWidth: 1,
    },
    cardTitle: { fontSize: 14, fontWeight: '700', color: colors.foreground, marginBottom: 12 },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    rowLast: { borderBottomWidth: 0 },
    rowLabel: { flex: 1 },
    rowTitle: { fontSize: 14, fontWeight: '600', color: colors.foreground },
    rowSubtitle: { fontSize: 12, color: colors.muted, marginTop: 2 },
    timeInput: {
      backgroundColor: colors.background,
      borderRadius: 8,
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderColor: colors.border,
      borderWidth: 1,
      color: colors.foreground,
      fontSize: 14,
      minWidth: 80,
    },
    button: {
      backgroundColor: colors.primary,
      borderRadius: 10,
      paddingVertical: 14,
      alignItems: 'center',
      marginTop: 16,
    },
    buttonText: { color: colors.background, fontWeight: '600', fontSize: 16 },
    infoBox: {
      backgroundColor: colors.surface,
      borderRadius: 10,
      padding: 12,
      marginBottom: 16,
      borderLeftWidth: 4,
      borderLeftColor: colors.primary,
    },
    infoText: { fontSize: 12, color: colors.muted, lineHeight: 18 },
  });

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Notificações</Text>
            <Text style={styles.subtitle}>Configure lembretes diários</Text>
          </View>

          <View style={styles.infoBox}>
            <Text style={styles.infoText}>
              Receba lembretes para registrar suas refeições e manter o controle de macros.
              Nota: Requer permissão de notificações do sistema.
            </Text>
          </View>

          {/* Master Toggle */}
          <View style={styles.card}>
            <View style={[styles.row, styles.rowLast]}>
              <View style={styles.rowLabel}>
                <Text style={styles.rowTitle}>Ativar notificações</Text>
              </View>
              <Switch
                value={settings.enabled}
                onValueChange={(val) => handleToggle('enabled', val)}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={settings.enabled ? colors.primary : colors.muted}
              />
            </View>
          </View>

          {settings.enabled && (
            <>
              {/* Morning Reminder */}
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Café da Manhã</Text>
                <View style={[styles.row, styles.rowLast]}>
                  <View style={styles.rowLabel}>
                    <Text style={styles.rowTitle}>Lembrete matinal</Text>
                    <Text style={styles.rowSubtitle}>
                      {settings.morningTime}
                    </Text>
                  </View>
                  <Switch
                    value={settings.morningReminder}
                    onValueChange={(val) => handleToggle('morningReminder', val)}
                    trackColor={{ false: colors.border, true: colors.primary }}
                    thumbColor={settings.morningReminder ? colors.primary : colors.muted}
                  />
                </View>
              </View>

              {/* Afternoon Reminder */}
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Almoço</Text>
                <View style={[styles.row, styles.rowLast]}>
                  <View style={styles.rowLabel}>
                    <Text style={styles.rowTitle}>Lembrete à tarde</Text>
                    <Text style={styles.rowSubtitle}>
                      {settings.afternoonTime}
                    </Text>
                  </View>
                  <Switch
                    value={settings.afternoonReminder}
                    onValueChange={(val) => handleToggle('afternoonReminder', val)}
                    trackColor={{ false: colors.border, true: colors.primary }}
                    thumbColor={settings.afternoonReminder ? colors.primary : colors.muted}
                  />
                </View>
              </View>

              {/* Evening Reminder */}
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Jantar</Text>
                <View style={[styles.row, styles.rowLast]}>
                  <View style={styles.rowLabel}>
                    <Text style={styles.rowTitle}>Lembrete noturno</Text>
                    <Text style={styles.rowSubtitle}>
                      {settings.eveningTime}
                    </Text>
                  </View>
                  <Switch
                    value={settings.eveningReminder}
                    onValueChange={(val) => handleToggle('eveningReminder', val)}
                    trackColor={{ false: colors.border, true: colors.primary }}
                    thumbColor={settings.eveningReminder ? colors.primary : colors.muted}
                  />
                </View>
              </View>
            </>
          )}

          <Pressable style={styles.button} onPress={handleSave}>
            <Text style={styles.buttonText}>Salvar</Text>
          </Pressable>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
