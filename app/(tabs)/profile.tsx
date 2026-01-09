import { useState } from 'react';
import { Text, View, Pressable, ScrollView, StyleSheet, Switch, Alert } from 'react-native';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

import { ScreenContainer } from '@/components/screen-container';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColors } from '@/hooks/use-colors';
import { useAppStore } from '@/lib/app-store';
import { CURRENT_USER } from '@/lib/mock-data';

function StatCard({ label, value, icon }: { label: string; value: string | number; icon: string }) {
  const colors = useColors();
  return (
    <View style={[styles.statCard, { backgroundColor: colors.surface }]}>
      <IconSymbol name={icon as any} size={20} color={colors.primary} />
      <Text style={[styles.statValue, { color: colors.foreground }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.muted }]}>{label}</Text>
    </View>
  );
}

function SettingsRow({
  icon,
  label,
  value,
  onPress,
  showArrow = true,
}: {
  icon: string;
  label: string;
  value?: string;
  onPress?: () => void;
  showArrow?: boolean;
}) {
  const colors = useColors();
  return (
    <Pressable
      style={({ pressed }) => [
        styles.settingsRow,
        { backgroundColor: colors.surface },
        pressed && onPress && { opacity: 0.8 },
      ]}
      onPress={onPress}
    >
      <View style={[styles.settingsIcon, { backgroundColor: colors.primary + '20' }]}>
        <IconSymbol name={icon as any} size={18} color={colors.primary} />
      </View>
      <Text style={[styles.settingsLabel, { color: colors.foreground }]}>{label}</Text>
      {value && <Text style={[styles.settingsValue, { color: colors.muted }]}>{value}</Text>}
      {showArrow && onPress && (
        <IconSymbol name="chevron.right" size={18} color={colors.muted} />
      )}
    </Pressable>
  );
}

export default function ProfileScreen() {
  const colors = useColors();
  const { state, dispatch } = useAppStore();
  const [willingToTreat, setWillingToTreat] = useState(
    state.currentUser?.willingToTreat ?? CURRENT_USER.willingToTreat
  );

  const user = state.currentUser || CURRENT_USER;

  const handleToggleTreat = (value: boolean) => {
    setWillingToTreat(value);
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    dispatch({ type: 'UPDATE_PROFILE', payload: { willingToTreat: value } });
  };

  const handleEditProfile = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    Alert.alert('Edit Profile', 'Profile editing coming soon!');
  };

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>Profile</Text>
        </View>

        {/* Profile Card */}
        <View style={[styles.profileCard, { backgroundColor: colors.surface }]}>
          <View style={styles.profileHeader}>
            <Image
              source={{ uri: user.photos[0] }}
              style={styles.profilePhoto}
              contentFit="cover"
            />
            <View style={styles.profileInfo}>
              <Text style={[styles.profileName, { color: colors.foreground }]}>
                {user.name}, {user.age}
              </Text>
              <Text style={[styles.profileLocation, { color: colors.muted }]}>
                <IconSymbol name="location.fill" size={12} color={colors.muted} /> {user.location.city}
              </Text>
            </View>
            <Pressable
              style={[styles.editButton, { borderColor: colors.primary }]}
              onPress={handleEditProfile}
            >
              <Text style={[styles.editButtonText, { color: colors.primary }]}>Edit</Text>
            </Pressable>
          </View>

          <Text style={[styles.profileBio, { color: colors.foreground }]}>{user.bio}</Text>

          <View style={styles.interestTags}>
            {user.interests.map((interest) => (
              <View
                key={interest}
                style={[styles.interestTag, { backgroundColor: colors.primary + '15' }]}
              >
                <Text style={[styles.interestText, { color: colors.primary }]}>{interest}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Willing to Treat Toggle */}
        <View style={[styles.treatToggle, { backgroundColor: colors.surface }]}>
          <View style={styles.treatContent}>
            <View style={[styles.treatIcon, { backgroundColor: colors.success + '20' }]}>
              <IconSymbol name="gift.fill" size={20} color={colors.success} />
            </View>
            <View style={styles.treatText}>
              <Text style={[styles.treatTitle, { color: colors.foreground }]}>
                Willing to Treat
              </Text>
              <Text style={[styles.treatSubtitle, { color: colors.muted }]}>
                Show others you're open to covering first dates
              </Text>
            </View>
          </View>
          <Switch
            value={willingToTreat}
            onValueChange={handleToggleTreat}
            trackColor={{ false: colors.border, true: colors.success }}
            thumbColor="#fff"
          />
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <StatCard label="Matches" value={state.matches.length} icon="heart.fill" />
          <StatCard label="Dates" value={2} icon="calendar" />
          <StatCard label="Treats Given" value={3} icon="gift.fill" />
        </View>

        {/* Settings */}
        <View style={styles.settingsSection}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Settings</Text>
          
          <View style={styles.settingsGroup}>
            <SettingsRow
              icon="person.fill"
              label="Dating Preferences"
              value={`${user.preferences.ageRange[0]}-${user.preferences.ageRange[1]}`}
              onPress={() => Alert.alert('Preferences', 'Preferences editing coming soon!')}
            />
            <SettingsRow
              icon="bell.fill"
              label="Notifications"
              onPress={() => Alert.alert('Notifications', 'Notification settings coming soon!')}
            />
            <SettingsRow
              icon="shield.fill"
              label="Privacy & Safety"
              onPress={() => Alert.alert('Privacy', 'Privacy settings coming soon!')}
            />
          </View>

          <View style={[styles.settingsGroup, { marginTop: 16 }]}>
            <SettingsRow
              icon="info.circle.fill"
              label="Help & Support"
              onPress={() => Alert.alert('Help', 'Help center coming soon!')}
            />
            <SettingsRow
              icon="gear"
              label="Account Settings"
              onPress={() => Alert.alert('Account', 'Account settings coming soon!')}
            />
          </View>
        </View>

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={[styles.appName, { color: colors.primary }]}>First Ones</Text>
          <Text style={[styles.appTagline, { color: colors.muted }]}>First one's on me</Text>
          <Text style={[styles.appVersion, { color: colors.muted }]}>Version 1.0.0</Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 32,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
  },
  profileCard: {
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 16,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profilePhoto: {
    width: 72,
    height: 72,
    borderRadius: 36,
  },
  profileInfo: {
    flex: 1,
    marginLeft: 12,
  },
  profileName: {
    fontSize: 20,
    fontWeight: '700',
  },
  profileLocation: {
    fontSize: 14,
    marginTop: 4,
  },
  editButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  editButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  profileBio: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: 16,
  },
  interestTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  interestTag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  interestText: {
    fontSize: 12,
    fontWeight: '500',
  },
  treatToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginTop: 16,
    padding: 16,
    borderRadius: 16,
  },
  treatContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  treatIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  treatText: {
    marginLeft: 12,
    flex: 1,
  },
  treatTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  treatSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginTop: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    marginTop: 4,
  },
  settingsSection: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  settingsGroup: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  settingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
  },
  settingsIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsLabel: {
    flex: 1,
    fontSize: 15,
  },
  settingsValue: {
    fontSize: 14,
  },
  appInfo: {
    alignItems: 'center',
    marginTop: 32,
    paddingBottom: 16,
  },
  appName: {
    fontSize: 20,
    fontWeight: '700',
  },
  appTagline: {
    fontSize: 14,
    fontStyle: 'italic',
    marginTop: 4,
  },
  appVersion: {
    fontSize: 12,
    marginTop: 8,
  },
});
