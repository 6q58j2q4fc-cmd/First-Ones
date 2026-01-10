import { useState, useEffect } from 'react';
import {
  Text,
  View,
  Pressable,
  Switch,
  StyleSheet,
  ScrollView,
  Platform,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColors } from '@/hooks/use-colors';
import { notificationService, NotificationPreferences } from '@/lib/notification-service';

interface SettingRowProps {
  icon: string;
  iconColor: string;
  title: string;
  description: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
}

function SettingRow({ icon, iconColor, title, description, value, onValueChange }: SettingRowProps) {
  const colors = useColors();

  const handleChange = (newValue: boolean) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onValueChange(newValue);
  };

  return (
    <View style={[styles.settingRow, { borderBottomColor: colors.border }]}>
      <View style={[styles.iconContainer, { backgroundColor: iconColor + '15' }]}>
        <IconSymbol name={icon as any} size={20} color={iconColor} />
      </View>
      <View style={styles.settingContent}>
        <Text style={[styles.settingTitle, { color: colors.foreground }]}>{title}</Text>
        <Text style={[styles.settingDescription, { color: colors.muted }]}>{description}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={handleChange}
        trackColor={{ false: colors.border, true: colors.primary + '80' }}
        thumbColor={value ? colors.primary : colors.surface}
        ios_backgroundColor={colors.border}
      />
    </View>
  );
}

export default function NotificationSettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [preferences, setPreferences] = useState<NotificationPreferences>({
    matches: true,
    messages: true,
    dateProposals: true,
    dateReminders: true,
    promotions: false,
  });
  const [permissionGranted, setPermissionGranted] = useState(true);

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    const prefs = await notificationService.loadPreferences();
    setPreferences(prefs);
  };

  const updatePreference = async (key: keyof NotificationPreferences, value: boolean) => {
    const newPreferences = { ...preferences, [key]: value };
    setPreferences(newPreferences);
    await notificationService.savePreferences({ [key]: value });
  };

  const requestPermissions = async () => {
    const token = await notificationService.registerForPushNotifications();
    if (token) {
      setPermissionGranted(true);
      Alert.alert('Success', 'Push notifications enabled!');
    } else {
      Alert.alert(
        'Permission Required',
        'Please enable notifications in your device settings to receive updates about matches and messages.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open Settings', onPress: () => {} },
        ]
      );
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 8, borderBottomColor: colors.border }]}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <IconSymbol name="chevron.left" size={24} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Notifications</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Permission Banner */}
        {!permissionGranted && (
          <Pressable
            style={[styles.permissionBanner, { backgroundColor: colors.warning + '15' }]}
            onPress={requestPermissions}
          >
            <IconSymbol name="bell.badge.fill" size={24} color={colors.warning} />
            <View style={styles.permissionText}>
              <Text style={[styles.permissionTitle, { color: colors.foreground }]}>
                Enable Notifications
              </Text>
              <Text style={[styles.permissionDescription, { color: colors.muted }]}>
                Tap to enable notifications for matches and messages
              </Text>
            </View>
            <IconSymbol name="chevron.right" size={20} color={colors.muted} />
          </Pressable>
        )}

        {/* Activity Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.muted }]}>ACTIVITY</Text>
          <View style={[styles.sectionContent, { backgroundColor: colors.surface }]}>
            <SettingRow
              icon="heart.fill"
              iconColor={colors.primary}
              title="New Matches"
              description="Get notified when you match with someone"
              value={preferences.matches}
              onValueChange={(value) => updatePreference('matches', value)}
            />
            <SettingRow
              icon="message.fill"
              iconColor="#007AFF"
              title="Messages"
              description="Get notified when you receive a new message"
              value={preferences.messages}
              onValueChange={(value) => updatePreference('messages', value)}
            />
          </View>
        </View>

        {/* Dates Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.muted }]}>DATES</Text>
          <View style={[styles.sectionContent, { backgroundColor: colors.surface }]}>
            <SettingRow
              icon="calendar"
              iconColor={colors.success}
              title="Date Proposals"
              description="Get notified when someone proposes a date"
              value={preferences.dateProposals}
              onValueChange={(value) => updatePreference('dateProposals', value)}
            />
            <SettingRow
              icon="clock.fill"
              iconColor={colors.warning}
              title="Date Reminders"
              description="Get reminded before your upcoming dates"
              value={preferences.dateReminders}
              onValueChange={(value) => updatePreference('dateReminders', value)}
            />
          </View>
        </View>

        {/* Other Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.muted }]}>OTHER</Text>
          <View style={[styles.sectionContent, { backgroundColor: colors.surface }]}>
            <SettingRow
              icon="gift.fill"
              iconColor="#FF9500"
              title="Promotions & Tips"
              description="Get tips and special offers from First Ones"
              value={preferences.promotions}
              onValueChange={(value) => updatePreference('promotions', value)}
            />
          </View>
        </View>

        {/* Info */}
        <View style={styles.infoSection}>
          <Text style={[styles.infoText, { color: colors.muted }]}>
            Push notifications help you stay connected with your matches and never miss an important update. 
            You can change these settings at any time.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
  content: {
    flex: 1,
  },
  permissionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  permissionText: {
    flex: 1,
  },
  permissionTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  permissionDescription: {
    fontSize: 13,
    marginTop: 2,
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginBottom: 8,
    marginLeft: 4,
  },
  sectionContent: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
    gap: 12,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 15,
    fontWeight: '500',
  },
  settingDescription: {
    fontSize: 12,
    marginTop: 2,
  },
  infoSection: {
    padding: 24,
    paddingTop: 32,
  },
  infoText: {
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },
});
