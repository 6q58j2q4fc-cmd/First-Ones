import { useState } from 'react';
import {
  Text,
  View,
  Pressable,
  StyleSheet,
  ScrollView,
  TextInput,
  Alert,
  Platform,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColors } from '@/hooks/use-colors';

type ReportReason = 
  | 'fake_profile'
  | 'inappropriate_photos'
  | 'harassment'
  | 'scam'
  | 'underage'
  | 'other';

const REPORT_REASONS: { id: ReportReason; label: string; icon: string }[] = [
  { id: 'fake_profile', label: 'Fake profile or catfishing', icon: 'person.fill.questionmark' },
  { id: 'inappropriate_photos', label: 'Inappropriate photos', icon: 'photo.fill' },
  { id: 'harassment', label: 'Harassment or abuse', icon: 'exclamationmark.bubble.fill' },
  { id: 'scam', label: 'Scam or fraud attempt', icon: 'exclamationmark.triangle.fill' },
  { id: 'underage', label: 'Appears to be underage', icon: 'person.badge.minus' },
  { id: 'other', label: 'Other concern', icon: 'ellipsis.circle.fill' },
];

const SAFETY_TIPS = [
  {
    icon: 'video.fill',
    title: 'Video chat first',
    description: 'Before meeting in person, have a video call to verify who you\'re talking to.',
  },
  {
    icon: 'location.fill',
    title: 'Meet in public',
    description: 'Always meet in a public place for your first few dates. Tell a friend where you\'ll be.',
  },
  {
    icon: 'car.fill',
    title: 'Arrange your own transport',
    description: 'Don\'t rely on your date for transportation. Have your own way to get home.',
  },
  {
    icon: 'dollarsign.circle.fill',
    title: 'Never send money',
    description: 'Never send money or share financial information with someone you haven\'t met.',
  },
  {
    icon: 'lock.fill',
    title: 'Protect your info',
    description: 'Don\'t share personal details like your address or workplace too early.',
  },
  {
    icon: 'phone.fill',
    title: 'Trust your instincts',
    description: 'If something feels off, it probably is. Don\'t hesitate to leave or block someone.',
  },
];

export default function SafetyScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { userId, userName } = useLocalSearchParams<{ userId?: string; userName?: string }>();
  const [mode, setMode] = useState<'tips' | 'report' | 'block'>(userId ? 'report' : 'tips');
  const [selectedReason, setSelectedReason] = useState<ReportReason | null>(null);
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleReport = async () => {
    if (!selectedReason) {
      Alert.alert('Select a reason', 'Please select a reason for your report.');
      return;
    }

    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    setIsSubmitting(false);
    Alert.alert(
      'Report Submitted',
      'Thank you for helping keep First Ones safe. Our team will review this report.',
      [{ text: 'OK', onPress: () => router.back() }]
    );
  };

  const handleBlock = () => {
    Alert.alert(
      `Block ${userName || 'this user'}?`,
      'They won\'t be able to see your profile or contact you. You can unblock them later from settings.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Block',
          style: 'destructive',
          onPress: () => {
            if (Platform.OS !== 'web') {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            }
            Alert.alert('Blocked', `${userName || 'User'} has been blocked.`, [
              { text: 'OK', onPress: () => router.back() },
            ]);
          },
        },
      ]
    );
  };

  const renderTips = () => (
    <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
      <View style={styles.tipsHeader}>
        <View style={[styles.tipsIcon, { backgroundColor: colors.primary + '15' }]}>
          <IconSymbol name="shield.fill" size={32} color={colors.primary} />
        </View>
        <Text style={[styles.tipsTitle, { color: colors.foreground }]}>
          Dating Safety Tips
        </Text>
        <Text style={[styles.tipsSubtitle, { color: colors.muted }]}>
          Your safety is our priority. Follow these tips for a safer dating experience.
        </Text>
      </View>

      <View style={styles.tipsList}>
        {SAFETY_TIPS.map((tip, index) => (
          <View key={index} style={[styles.tipCard, { backgroundColor: colors.surface }]}>
            <View style={[styles.tipIconContainer, { backgroundColor: colors.primary + '15' }]}>
              <IconSymbol name={tip.icon as any} size={24} color={colors.primary} />
            </View>
            <View style={styles.tipContent}>
              <Text style={[styles.tipTitle, { color: colors.foreground }]}>{tip.title}</Text>
              <Text style={[styles.tipDescription, { color: colors.muted }]}>{tip.description}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={[styles.emergencyCard, { backgroundColor: colors.error + '10' }]}>
        <IconSymbol name="exclamationmark.triangle.fill" size={24} color={colors.error} />
        <View style={styles.emergencyContent}>
          <Text style={[styles.emergencyTitle, { color: colors.error }]}>
            In an emergency
          </Text>
          <Text style={[styles.emergencyText, { color: colors.foreground }]}>
            If you're in immediate danger, contact local emergency services (911 in the US).
          </Text>
        </View>
      </View>
    </ScrollView>
  );

  const renderReport = () => (
    <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
      <Text style={[styles.reportTitle, { color: colors.foreground }]}>
        Report {userName || 'User'}
      </Text>
      <Text style={[styles.reportSubtitle, { color: colors.muted }]}>
        Help us understand what happened. Your report is confidential.
      </Text>

      <View style={styles.reasonsList}>
        {REPORT_REASONS.map((reason) => (
          <Pressable
            key={reason.id}
            style={[
              styles.reasonCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
              selectedReason === reason.id && { borderColor: colors.primary, backgroundColor: colors.primary + '10' },
            ]}
            onPress={() => {
              if (Platform.OS !== 'web') {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }
              setSelectedReason(reason.id);
            }}
          >
            <View style={[styles.reasonIcon, { backgroundColor: colors.primary + '15' }]}>
              <IconSymbol name={reason.icon as any} size={20} color={colors.primary} />
            </View>
            <Text style={[styles.reasonLabel, { color: colors.foreground }]}>{reason.label}</Text>
            <View style={[
              styles.radioOuter,
              { borderColor: selectedReason === reason.id ? colors.primary : colors.border },
            ]}>
              {selectedReason === reason.id && (
                <View style={[styles.radioInner, { backgroundColor: colors.primary }]} />
              )}
            </View>
          </Pressable>
        ))}
      </View>

      <Text style={[styles.additionalLabel, { color: colors.foreground }]}>
        Additional details (optional)
      </Text>
      <TextInput
        style={[styles.additionalInput, { backgroundColor: colors.surface, color: colors.foreground, borderColor: colors.border }]}
        value={additionalInfo}
        onChangeText={setAdditionalInfo}
        placeholder="Provide any additional context..."
        placeholderTextColor={colors.muted}
        multiline
        numberOfLines={4}
        textAlignVertical="top"
      />

      <View style={styles.reportActions}>
        <Pressable
          style={[styles.blockButton, { borderColor: colors.error }]}
          onPress={handleBlock}
        >
          <IconSymbol name="nosign" size={18} color={colors.error} />
          <Text style={[styles.blockButtonText, { color: colors.error }]}>Block User</Text>
        </Pressable>
        <Pressable
          style={[
            styles.submitButton,
            { backgroundColor: selectedReason ? colors.primary : colors.muted },
          ]}
          onPress={handleReport}
          disabled={!selectedReason || isSubmitting}
        >
          <Text style={styles.submitButtonText}>
            {isSubmitting ? 'Submitting...' : 'Submit Report'}
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 8, borderBottomColor: colors.border }]}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <IconSymbol name="chevron.left" size={24} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>
          {mode === 'tips' ? 'Safety' : 'Report'}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Tab Switcher (only if userId is provided) */}
      {userId && (
        <View style={[styles.tabSwitcher, { backgroundColor: colors.surface }]}>
          <Pressable
            style={[styles.tab, mode === 'report' && { backgroundColor: colors.background }]}
            onPress={() => setMode('report')}
          >
            <Text style={[styles.tabText, { color: mode === 'report' ? colors.primary : colors.muted }]}>
              Report
            </Text>
          </Pressable>
          <Pressable
            style={[styles.tab, mode === 'tips' && { backgroundColor: colors.background }]}
            onPress={() => setMode('tips')}
          >
            <Text style={[styles.tabText, { color: mode === 'tips' ? colors.primary : colors.muted }]}>
              Safety Tips
            </Text>
          </Pressable>
        </View>
      )}

      {mode === 'tips' ? renderTips() : renderReport()}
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
  tabSwitcher: {
    flexDirection: 'row',
    margin: 16,
    borderRadius: 10,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
  },
  scrollContent: {
    flex: 1,
    padding: 16,
  },
  tipsHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  tipsIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  tipsTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 8,
  },
  tipsSubtitle: {
    fontSize: 14,
    textAlign: 'center',
    maxWidth: 280,
  },
  tipsList: {
    gap: 12,
  },
  tipCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  tipIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipContent: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  tipDescription: {
    fontSize: 13,
    lineHeight: 18,
  },
  emergencyCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 12,
    marginTop: 24,
    marginBottom: 32,
    gap: 12,
  },
  emergencyContent: {
    flex: 1,
  },
  emergencyTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  emergencyText: {
    fontSize: 13,
    lineHeight: 18,
  },
  reportTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 8,
  },
  reportSubtitle: {
    fontSize: 14,
    marginBottom: 24,
  },
  reasonsList: {
    gap: 10,
  },
  reasonCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    gap: 12,
  },
  reasonIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reasonLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  additionalLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 24,
    marginBottom: 8,
  },
  additionalInput: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    fontSize: 14,
    minHeight: 100,
  },
  reportActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
    marginBottom: 32,
  },
  blockButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  blockButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  submitButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
});
