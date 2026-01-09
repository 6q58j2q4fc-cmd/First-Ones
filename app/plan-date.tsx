import { useState } from 'react';
import {
  Text,
  View,
  Pressable,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

import { ScreenContainer } from '@/components/screen-container';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColors } from '@/hooks/use-colors';
import { useAppStore } from '@/lib/app-store';
import { Experience, BUDGET_OPTIONS } from '@/shared/app-types';

function ExperienceOption({
  experience,
  isSelected,
  onSelect,
}: {
  experience: Experience;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const colors = useColors();

  return (
    <Pressable
      style={[
        styles.experienceOption,
        { 
          backgroundColor: colors.surface,
          borderColor: isSelected ? colors.primary : colors.border,
          borderWidth: isSelected ? 2 : 1,
        },
      ]}
      onPress={onSelect}
    >
      <Image
        source={{ uri: experience.photos[0] }}
        style={styles.experienceImage}
        contentFit="cover"
      />
      <View style={styles.experienceInfo}>
        <Text style={[styles.experienceName, { color: colors.foreground }]} numberOfLines={1}>
          {experience.name}
        </Text>
        <Text style={[styles.experienceCategory, { color: colors.muted }]}>
          {experience.category.charAt(0).toUpperCase() + experience.category.slice(1)}
          {experience.cuisine && ` • ${experience.cuisine}`}
        </Text>
        <View style={styles.experienceMeta}>
          <View style={styles.ratingRow}>
            <IconSymbol name="star.fill" size={12} color={colors.warning} />
            <Text style={[styles.rating, { color: colors.foreground }]}>
              {experience.rating.toFixed(1)}
            </Text>
          </View>
          <Text style={[styles.priceTier, { color: colors.muted }]}>
            {'$'.repeat(experience.priceTier)}
          </Text>
        </View>
      </View>
      {isSelected && (
        <View style={[styles.checkmark, { backgroundColor: colors.primary }]}>
          <IconSymbol name="checkmark" size={14} color="#fff" />
        </View>
      )}
    </Pressable>
  );
}

function BudgetOption({
  option,
  isSelected,
  onSelect,
}: {
  option: typeof BUDGET_OPTIONS[number];
  isSelected: boolean;
  onSelect: () => void;
}) {
  const colors = useColors();

  return (
    <Pressable
      style={[
        styles.budgetOption,
        {
          backgroundColor: isSelected ? colors.primary : colors.surface,
          borderColor: isSelected ? colors.primary : colors.border,
        },
      ]}
      onPress={onSelect}
    >
      <Text
        style={[
          styles.budgetValue,
          { color: isSelected ? '#fff' : colors.foreground },
        ]}
      >
        {option.label}
      </Text>
      <Text
        style={[
          styles.budgetDesc,
          { color: isSelected ? 'rgba(255,255,255,0.8)' : colors.muted },
        ]}
      >
        {option.description}
      </Text>
    </Pressable>
  );
}

export default function PlanDateScreen() {
  const colors = useColors();
  const { matchId } = useLocalSearchParams<{ matchId: string }>();
  const { state, createDateProposal, sendMessage, dispatch } = useAppStore();

  const [selectedExperience, setSelectedExperience] = useState<Experience | null>(null);
  const [selectedBudget, setSelectedBudget] = useState<number | null>(null);
  const [willPay, setWillPay] = useState(true);

  const match = state.matches.find((m) => m.id === matchId);

  const handleSelectExperience = (experience: Experience) => {
    setSelectedExperience(experience);
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleSelectBudget = (budget: number) => {
    setSelectedBudget(budget);
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleSendProposal = () => {
    if (!selectedExperience || !selectedBudget || !matchId || !match) {
      Alert.alert('Missing Information', 'Please select a venue and budget.');
      return;
    }

    // Check wallet balance if paying
    if (willPay && state.wallet.balance < selectedBudget) {
      Alert.alert(
        'Insufficient Balance',
        `You need $${selectedBudget - state.wallet.balance} more in your wallet to cover this date.`,
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Add Funds', 
            onPress: () => router.push('/(tabs)/wallet'),
          },
        ]
      );
      return;
    }

    // Create the proposal
    createDateProposal({
      matchId,
      experience: selectedExperience,
      proposedBy: state.currentUser?.id || 'current',
      proposedDate: new Date(),
      proposedTime: '7:00 PM',
      budgetLimit: selectedBudget,
      payerId: willPay ? (state.currentUser?.id || 'current') : match.matchedUser.id,
      status: 'pending',
    });

    // Send a message about the proposal
    const payerText = willPay ? "I'll cover it" : "Let's split it";
    sendMessage(
      matchId,
      `I'd love to take you to ${selectedExperience.name}! ${payerText} - up to $${selectedBudget}. What do you think? 💕`
    );

    // Update match status
    dispatch({
      type: 'UPDATE_MATCH',
      payload: { matchId, updates: { dateStatus: 'proposed' } },
    });

    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    Alert.alert(
      'Date Proposed! 🎉',
      `Your date proposal has been sent to ${match.matchedUser.name}. They'll be notified!`,
      [{ text: 'OK', onPress: () => router.back() }]
    );
  };

  if (!match) {
    return (
      <ScreenContainer edges={['top', 'left', 'right', 'bottom']}>
        <View style={styles.errorContainer}>
          <Text style={[styles.errorText, { color: colors.foreground }]}>
            Match not found
          </Text>
          <Pressable
            style={[styles.backButton, { backgroundColor: colors.primary }]}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>Go Back</Text>
          </Pressable>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer edges={['top', 'left', 'right']}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Pressable style={styles.closeButton} onPress={() => router.back()}>
          <IconSymbol name="xmark" size={24} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>
          Plan a Date
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Match Info */}
        <View style={styles.matchInfo}>
          <Image
            source={{ uri: match.matchedUser.photos[0] }}
            style={styles.matchAvatar}
            contentFit="cover"
          />
          <Text style={[styles.matchText, { color: colors.foreground }]}>
            Planning a date with {match.matchedUser.name}
          </Text>
        </View>

        {/* Select Experience */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Choose a Venue
          </Text>
          <Text style={[styles.sectionSubtitle, { color: colors.muted }]}>
            Select from our curated experiences
          </Text>
          <View style={styles.experienceList}>
            {state.experiences.slice(0, 6).map((experience) => (
              <ExperienceOption
                key={experience.id}
                experience={experience}
                isSelected={selectedExperience?.id === experience.id}
                onSelect={() => handleSelectExperience(experience)}
              />
            ))}
          </View>
        </View>

        {/* Select Budget */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Set Your Budget
          </Text>
          <Text style={[styles.sectionSubtitle, { color: colors.muted }]}>
            Maximum amount for this date
          </Text>
          <View style={styles.budgetGrid}>
            {BUDGET_OPTIONS.map((option) => (
              <BudgetOption
                key={option.value}
                option={option}
                isSelected={selectedBudget === option.value}
                onSelect={() => handleSelectBudget(option.value)}
              />
            ))}
          </View>
        </View>

        {/* Who Pays */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Who's Covering?
          </Text>
          <View style={styles.payerOptions}>
            <Pressable
              style={[
                styles.payerOption,
                {
                  backgroundColor: willPay ? colors.primary : colors.surface,
                  borderColor: willPay ? colors.primary : colors.border,
                },
              ]}
              onPress={() => {
                setWillPay(true);
                if (Platform.OS !== 'web') {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }
              }}
            >
              <IconSymbol
                name="gift.fill"
                size={20}
                color={willPay ? '#fff' : colors.foreground}
              />
              <Text
                style={[
                  styles.payerText,
                  { color: willPay ? '#fff' : colors.foreground },
                ]}
              >
                I'll treat
              </Text>
            </Pressable>
            <Pressable
              style={[
                styles.payerOption,
                {
                  backgroundColor: !willPay ? colors.primary : colors.surface,
                  borderColor: !willPay ? colors.primary : colors.border,
                },
              ]}
              onPress={() => {
                setWillPay(false);
                if (Platform.OS !== 'web') {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }
              }}
            >
              <IconSymbol
                name="hand.thumbsup.fill"
                size={20}
                color={!willPay ? '#fff' : colors.foreground}
              />
              <Text
                style={[
                  styles.payerText,
                  { color: !willPay ? '#fff' : colors.foreground },
                ]}
              >
                Split it
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Wallet Balance */}
        {willPay && (
          <View style={[styles.walletInfo, { backgroundColor: colors.surface }]}>
            <IconSymbol name="wallet.pass.fill" size={20} color={colors.primary} />
            <View style={styles.walletText}>
              <Text style={[styles.walletLabel, { color: colors.muted }]}>
                Your wallet balance
              </Text>
              <Text style={[styles.walletBalance, { color: colors.foreground }]}>
                ${state.wallet.balance}
              </Text>
            </View>
            {selectedBudget && state.wallet.balance < selectedBudget && (
              <Pressable
                style={[styles.addFundsLink, { backgroundColor: colors.primary }]}
                onPress={() => router.push('/(tabs)/wallet')}
              >
                <Text style={styles.addFundsText}>Add Funds</Text>
              </Pressable>
            )}
          </View>
        )}
      </ScrollView>

      {/* Send Proposal Button */}
      <View style={[styles.footer, { backgroundColor: colors.background, borderTopColor: colors.border }]}>
        <Pressable
          style={({ pressed }) => [
            styles.sendButton,
            { backgroundColor: colors.primary },
            pressed && { opacity: 0.9 },
            (!selectedExperience || !selectedBudget) && { opacity: 0.5 },
          ]}
          onPress={handleSendProposal}
          disabled={!selectedExperience || !selectedBudget}
        >
          <IconSymbol name="paperplane.fill" size={18} color="#fff" />
          <Text style={styles.sendButtonText}>Send Date Proposal</Text>
        </Pressable>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  closeButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  headerSpacer: {
    width: 32,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  matchInfo: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  matchAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
  },
  matchText: {
    fontSize: 16,
    fontWeight: '500',
    marginTop: 12,
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  sectionSubtitle: {
    fontSize: 14,
    marginTop: 4,
    marginBottom: 12,
  },
  experienceList: {
    gap: 12,
  },
  experienceOption: {
    flexDirection: 'row',
    borderRadius: 12,
    overflow: 'hidden',
  },
  experienceImage: {
    width: 80,
    height: 80,
  },
  experienceInfo: {
    flex: 1,
    padding: 12,
    justifyContent: 'center',
  },
  experienceName: {
    fontSize: 15,
    fontWeight: '600',
  },
  experienceCategory: {
    fontSize: 12,
    marginTop: 2,
  },
  experienceMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 6,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rating: {
    fontSize: 12,
    fontWeight: '500',
  },
  priceTier: {
    fontSize: 12,
  },
  checkmark: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  budgetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  budgetOption: {
    width: '47%',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  budgetValue: {
    fontSize: 20,
    fontWeight: '700',
  },
  budgetDesc: {
    fontSize: 11,
    marginTop: 4,
  },
  payerOptions: {
    flexDirection: 'row',
    gap: 12,
  },
  payerOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  payerText: {
    fontSize: 15,
    fontWeight: '600',
  },
  walletInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  walletText: {
    flex: 1,
  },
  walletLabel: {
    fontSize: 12,
  },
  walletBalance: {
    fontSize: 18,
    fontWeight: '700',
  },
  addFundsLink: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addFundsText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#fff',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    paddingBottom: 32,
    borderTopWidth: 1,
  },
  sendButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 12,
  },
  sendButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    fontSize: 16,
    marginBottom: 16,
  },
  backButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  backButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
});
