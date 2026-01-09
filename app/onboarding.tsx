import { useState, useRef } from 'react';
import {
  Text,
  View,
  Pressable,
  ScrollView,
  TextInput,
  Dimensions,
  StyleSheet,
  FlatList,
  Alert,
} from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolate,
} from 'react-native-reanimated';

import { ScreenContainer } from '@/components/screen-container';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColors } from '@/hooks/use-colors';
import { useAppStore } from '@/lib/app-store';
import { INTEREST_TAGS, BUDGET_OPTIONS, UserProfile } from '@/shared/app-types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const WELCOME_SLIDES = [
  {
    title: "First One's On Me",
    subtitle: 'A new way to date',
    description: 'Take the pressure off first dates by pre-paying for curated experiences. No more awkward bill moments.',
    icon: 'gift.fill',
  },
  {
    title: 'Budget Control',
    subtitle: 'You set the limits',
    description: 'Choose how much you want to spend before the date. Gift cards ensure you stay within budget.',
    icon: 'wallet.pass.fill',
  },
  {
    title: 'Stand Out',
    subtitle: 'Show your intentions',
    description: 'Whether you want to treat or be treated, let your matches know upfront. No games, just genuine connections.',
    icon: 'heart.fill',
  },
];

type OnboardingStep = 'welcome' | 'basics' | 'photos' | 'bio' | 'preferences' | 'budget';

export default function OnboardingScreen() {
  const colors = useColors();
  const { completeOnboarding } = useAppStore();
  const flatListRef = useRef<FlatList>(null);

  const [step, setStep] = useState<OnboardingStep>('welcome');
  const [welcomeIndex, setWelcomeIndex] = useState(0);

  // Profile data
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<'male' | 'female' | 'non-binary' | null>(null);
  const [bio, setBio] = useState('');
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [willingToTreat, setWillingToTreat] = useState(false);
  const [budgetPreference, setBudgetPreference] = useState<'budget' | 'moderate' | 'upscale'>('moderate');
  const [ageRange, setAgeRange] = useState<[number, number]>([21, 40]);

  const progress = useSharedValue(0);

  const getStepIndex = () => {
    const steps: OnboardingStep[] = ['welcome', 'basics', 'photos', 'bio', 'preferences', 'budget'];
    return steps.indexOf(step);
  };

  const progressStyle = useAnimatedStyle(() => ({
    width: `${(getStepIndex() / 5) * 100}%`,
  }));

  const handleNext = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    switch (step) {
      case 'welcome':
        if (welcomeIndex < WELCOME_SLIDES.length - 1) {
          setWelcomeIndex(welcomeIndex + 1);
          flatListRef.current?.scrollToIndex({ index: welcomeIndex + 1, animated: true });
        } else {
          setStep('basics');
        }
        break;
      case 'basics':
        if (!name.trim() || !age || !gender) {
          Alert.alert('Missing Information', 'Please fill in all fields to continue.');
          return;
        }
        if (parseInt(age) < 18 || parseInt(age) > 100) {
          Alert.alert('Invalid Age', 'Please enter a valid age (18-100).');
          return;
        }
        setStep('photos');
        break;
      case 'photos':
        setStep('bio');
        break;
      case 'bio':
        if (selectedInterests.length < 3) {
          Alert.alert('Select Interests', 'Please select at least 3 interests.');
          return;
        }
        setStep('preferences');
        break;
      case 'preferences':
        setStep('budget');
        break;
      case 'budget':
        handleComplete();
        break;
    }
  };

  const handleBack = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    switch (step) {
      case 'basics':
        setStep('welcome');
        setWelcomeIndex(WELCOME_SLIDES.length - 1);
        break;
      case 'photos':
        setStep('basics');
        break;
      case 'bio':
        setStep('photos');
        break;
      case 'preferences':
        setStep('bio');
        break;
      case 'budget':
        setStep('preferences');
        break;
    }
  };

  const handleComplete = () => {
    const profile: UserProfile = {
      id: `user-${Date.now()}`,
      name: name.trim(),
      age: parseInt(age),
      gender: gender!,
      photos: [
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400',
      ],
      bio: bio.trim() || `Hi, I'm ${name}! Looking forward to meeting someone special.`,
      interests: selectedInterests,
      location: { city: 'San Francisco' },
      willingToTreat,
      budgetPreference,
      preferences: {
        ageRange,
        distance: 25,
        genderPreference: gender === 'male' ? ['female'] : gender === 'female' ? ['male'] : ['male', 'female'],
      },
      createdAt: new Date(),
    };

    completeOnboarding(profile);

    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    router.replace('/(tabs)');
  };

  const toggleInterest = (interest: string) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    if (selectedInterests.includes(interest)) {
      setSelectedInterests(selectedInterests.filter((i) => i !== interest));
    } else if (selectedInterests.length < 8) {
      setSelectedInterests([...selectedInterests, interest]);
    }
  };

  const renderWelcomeSlide = ({ item, index }: { item: typeof WELCOME_SLIDES[0]; index: number }) => (
    <View style={styles.welcomeSlide}>
      <View style={[styles.welcomeIconContainer, { backgroundColor: colors.primary + '20' }]}>
        <IconSymbol name={item.icon as any} size={64} color={colors.primary} />
      </View>
      <Text style={[styles.welcomeTitle, { color: colors.foreground }]}>{item.title}</Text>
      <Text style={[styles.welcomeSubtitle, { color: colors.primary }]}>{item.subtitle}</Text>
      <Text style={[styles.welcomeDescription, { color: colors.muted }]}>{item.description}</Text>
    </View>
  );

  const renderContent = () => {
    switch (step) {
      case 'welcome':
        return (
          <View style={styles.welcomeContainer}>
            <FlatList
              ref={flatListRef}
              data={WELCOME_SLIDES}
              renderItem={renderWelcomeSlide}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={(e) => {
                const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
                setWelcomeIndex(index);
              }}
              keyExtractor={(_, index) => index.toString()}
            />
            <View style={styles.welcomeDots}>
              {WELCOME_SLIDES.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.welcomeDot,
                    {
                      backgroundColor: index === welcomeIndex ? colors.primary : colors.border,
                      width: index === welcomeIndex ? 24 : 8,
                    },
                  ]}
                />
              ))}
            </View>
          </View>
        );

      case 'basics':
        return (
          <ScrollView style={styles.stepContent} contentContainerStyle={styles.stepContentInner}>
            <Text style={[styles.stepTitle, { color: colors.foreground }]}>Let's get started</Text>
            <Text style={[styles.stepSubtitle, { color: colors.muted }]}>Tell us about yourself</Text>

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.foreground }]}>Your name</Text>
              <TextInput
                style={[styles.textInput, { backgroundColor: colors.surface, color: colors.foreground, borderColor: colors.border }]}
                value={name}
                onChangeText={setName}
                placeholder="Enter your first name"
                placeholderTextColor={colors.muted}
                autoCapitalize="words"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.foreground }]}>Your age</Text>
              <TextInput
                style={[styles.textInput, { backgroundColor: colors.surface, color: colors.foreground, borderColor: colors.border }]}
                value={age}
                onChangeText={(text) => setAge(text.replace(/[^0-9]/g, ''))}
                placeholder="Enter your age"
                placeholderTextColor={colors.muted}
                keyboardType="number-pad"
                maxLength={2}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.foreground }]}>I am</Text>
              <View style={styles.genderOptions}>
                {(['male', 'female', 'non-binary'] as const).map((g) => (
                  <Pressable
                    key={g}
                    style={[
                      styles.genderOption,
                      {
                        backgroundColor: gender === g ? colors.primary : colors.surface,
                        borderColor: gender === g ? colors.primary : colors.border,
                      },
                    ]}
                    onPress={() => {
                      setGender(g);
                      if (Platform.OS !== 'web') {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      }
                    }}
                  >
                    <Text
                      style={[
                        styles.genderText,
                        { color: gender === g ? '#fff' : colors.foreground },
                      ]}
                    >
                      {g === 'non-binary' ? 'Non-binary' : g.charAt(0).toUpperCase() + g.slice(1)}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </ScrollView>
        );

      case 'photos':
        return (
          <ScrollView style={styles.stepContent} contentContainerStyle={styles.stepContentInner}>
            <Text style={[styles.stepTitle, { color: colors.foreground }]}>Add photos</Text>
            <Text style={[styles.stepSubtitle, { color: colors.muted }]}>
              Show your best self! Add at least one photo.
            </Text>

            <View style={styles.photoGrid}>
              <Pressable style={[styles.photoSlot, styles.mainPhotoSlot, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <IconSymbol name="camera.fill" size={32} color={colors.muted} />
                <Text style={[styles.photoSlotText, { color: colors.muted }]}>Main Photo</Text>
              </Pressable>
              {[1, 2, 3, 4, 5].map((i) => (
                <Pressable
                  key={i}
                  style={[styles.photoSlot, { backgroundColor: colors.surface, borderColor: colors.border }]}
                >
                  <IconSymbol name="plus" size={24} color={colors.muted} />
                </Pressable>
              ))}
            </View>

            <View style={[styles.photoTip, { backgroundColor: colors.surface }]}>
              <IconSymbol name="info.circle.fill" size={18} color={colors.primary} />
              <Text style={[styles.photoTipText, { color: colors.muted }]}>
                Photos with clear face shots get 3x more matches!
              </Text>
            </View>
          </ScrollView>
        );

      case 'bio':
        return (
          <ScrollView style={styles.stepContent} contentContainerStyle={styles.stepContentInner}>
            <Text style={[styles.stepTitle, { color: colors.foreground }]}>About you</Text>
            <Text style={[styles.stepSubtitle, { color: colors.muted }]}>
              Write a short bio and pick your interests
            </Text>

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.foreground }]}>Bio</Text>
              <TextInput
                style={[
                  styles.textInput,
                  styles.bioInput,
                  { backgroundColor: colors.surface, color: colors.foreground, borderColor: colors.border },
                ]}
                value={bio}
                onChangeText={setBio}
                placeholder="Tell potential matches about yourself..."
                placeholderTextColor={colors.muted}
                multiline
                maxLength={300}
              />
              <Text style={[styles.charCount, { color: colors.muted }]}>{bio.length}/300</Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.foreground }]}>
                Interests ({selectedInterests.length}/8)
              </Text>
              <View style={styles.interestGrid}>
                {INTEREST_TAGS.map((interest) => (
                  <Pressable
                    key={interest}
                    style={[
                      styles.interestTag,
                      {
                        backgroundColor: selectedInterests.includes(interest)
                          ? colors.primary
                          : colors.surface,
                        borderColor: selectedInterests.includes(interest)
                          ? colors.primary
                          : colors.border,
                      },
                    ]}
                    onPress={() => toggleInterest(interest)}
                  >
                    <Text
                      style={[
                        styles.interestText,
                        {
                          color: selectedInterests.includes(interest) ? '#fff' : colors.foreground,
                        },
                      ]}
                    >
                      {interest}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </ScrollView>
        );

      case 'preferences':
        return (
          <ScrollView style={styles.stepContent} contentContainerStyle={styles.stepContentInner}>
            <Text style={[styles.stepTitle, { color: colors.foreground }]}>Dating preferences</Text>
            <Text style={[styles.stepSubtitle, { color: colors.muted }]}>
              Who are you looking to meet?
            </Text>

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.foreground }]}>Age range</Text>
              <View style={styles.ageRangeContainer}>
                <View style={styles.ageInputWrapper}>
                  <Text style={[styles.ageLabel, { color: colors.muted }]}>Min</Text>
                  <TextInput
                    style={[styles.ageInput, { backgroundColor: colors.surface, color: colors.foreground, borderColor: colors.border }]}
                    value={ageRange[0].toString()}
                    onChangeText={(text) => {
                      const val = parseInt(text) || 18;
                      setAgeRange([Math.max(18, Math.min(val, ageRange[1])), ageRange[1]]);
                    }}
                    keyboardType="number-pad"
                    maxLength={2}
                  />
                </View>
                <Text style={[styles.ageDash, { color: colors.muted }]}>to</Text>
                <View style={styles.ageInputWrapper}>
                  <Text style={[styles.ageLabel, { color: colors.muted }]}>Max</Text>
                  <TextInput
                    style={[styles.ageInput, { backgroundColor: colors.surface, color: colors.foreground, borderColor: colors.border }]}
                    value={ageRange[1].toString()}
                    onChangeText={(text) => {
                      const val = parseInt(text) || 99;
                      setAgeRange([ageRange[0], Math.max(ageRange[0], Math.min(val, 99))]);
                    }}
                    keyboardType="number-pad"
                    maxLength={2}
                  />
                </View>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.foreground }]}>Distance</Text>
              <Text style={[styles.distanceValue, { color: colors.primary }]}>Within 25 miles</Text>
            </View>
          </ScrollView>
        );

      case 'budget':
        return (
          <ScrollView style={styles.stepContent} contentContainerStyle={styles.stepContentInner}>
            <Text style={[styles.stepTitle, { color: colors.foreground }]}>Almost done!</Text>
            <Text style={[styles.stepSubtitle, { color: colors.muted }]}>
              Set your date preferences
            </Text>

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.foreground }]}>
                Willing to treat on first dates?
              </Text>
              <Text style={[styles.inputHint, { color: colors.muted }]}>
                This badge shows others you're open to covering the first date
              </Text>
              <View style={styles.treatOptions}>
                <Pressable
                  style={[
                    styles.treatOption,
                    {
                      backgroundColor: willingToTreat ? colors.success : colors.surface,
                      borderColor: willingToTreat ? colors.success : colors.border,
                    },
                  ]}
                  onPress={() => {
                    setWillingToTreat(true);
                    if (Platform.OS !== 'web') {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }
                  }}
                >
                  <IconSymbol name="gift.fill" size={24} color={willingToTreat ? '#fff' : colors.foreground} />
                  <Text style={[styles.treatOptionText, { color: willingToTreat ? '#fff' : colors.foreground }]}>
                    Yes, I'm willing to treat
                  </Text>
                </Pressable>
                <Pressable
                  style={[
                    styles.treatOption,
                    {
                      backgroundColor: !willingToTreat ? colors.surface : colors.surface,
                      borderColor: !willingToTreat ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => {
                    setWillingToTreat(false);
                    if (Platform.OS !== 'web') {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }
                  }}
                >
                  <Text style={[styles.treatOptionText, { color: colors.foreground }]}>
                    Prefer to split
                  </Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.foreground }]}>Budget preference</Text>
              <View style={styles.budgetOptions}>
                {(['budget', 'moderate', 'upscale'] as const).map((b) => (
                  <Pressable
                    key={b}
                    style={[
                      styles.budgetOption,
                      {
                        backgroundColor: budgetPreference === b ? colors.primary : colors.surface,
                        borderColor: budgetPreference === b ? colors.primary : colors.border,
                      },
                    ]}
                    onPress={() => {
                      setBudgetPreference(b);
                      if (Platform.OS !== 'web') {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      }
                    }}
                  >
                    <Text
                      style={[
                        styles.budgetLabel,
                        { color: budgetPreference === b ? '#fff' : colors.foreground },
                      ]}
                    >
                      {b === 'budget' ? '$' : b === 'moderate' ? '$$' : '$$$'}
                    </Text>
                    <Text
                      style={[
                        styles.budgetDesc,
                        { color: budgetPreference === b ? 'rgba(255,255,255,0.8)' : colors.muted },
                      ]}
                    >
                      {b === 'budget' ? 'Casual' : b === 'moderate' ? 'Nice' : 'Upscale'}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </ScrollView>
        );
    }
  };

  return (
    <ScreenContainer edges={['top', 'left', 'right', 'bottom']}>
      {/* Progress Bar */}
      {step !== 'welcome' && (
        <View style={[styles.progressContainer, { backgroundColor: colors.border }]}>
          <Animated.View style={[styles.progressBar, { backgroundColor: colors.primary }, progressStyle]} />
        </View>
      )}

      {/* Content */}
      {renderContent()}

      {/* Footer */}
      <View style={[styles.footer, { backgroundColor: colors.background }]}>
        {step !== 'welcome' && (
          <Pressable
            style={[styles.backBtn, { borderColor: colors.border }]}
            onPress={handleBack}
          >
            <IconSymbol name="chevron.left" size={20} color={colors.foreground} />
          </Pressable>
        )}
        <Pressable
          style={[styles.nextBtn, { backgroundColor: colors.primary }]}
          onPress={handleNext}
        >
          <Text style={styles.nextBtnText}>
            {step === 'welcome'
              ? welcomeIndex < WELCOME_SLIDES.length - 1
                ? 'Next'
                : 'Get Started'
              : step === 'budget'
              ? 'Complete'
              : 'Continue'}
          </Text>
          <IconSymbol name="chevron.right" size={18} color="#fff" />
        </Pressable>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  progressContainer: {
    height: 4,
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 2,
  },
  welcomeContainer: {
    flex: 1,
  },
  welcomeSlide: {
    width: SCREEN_WIDTH,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  welcomeIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  welcomeTitle: {
    fontSize: 32,
    fontWeight: '700',
    textAlign: 'center',
  },
  welcomeSubtitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 8,
  },
  welcomeDescription: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 16,
    lineHeight: 24,
  },
  welcomeDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    paddingBottom: 20,
  },
  welcomeDot: {
    height: 8,
    borderRadius: 4,
  },
  stepContent: {
    flex: 1,
  },
  stepContentInner: {
    padding: 24,
  },
  stepTitle: {
    fontSize: 28,
    fontWeight: '700',
  },
  stepSubtitle: {
    fontSize: 16,
    marginTop: 8,
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  inputHint: {
    fontSize: 13,
    marginBottom: 12,
  },
  textInput: {
    height: 50,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    borderWidth: 1,
  },
  bioInput: {
    height: 120,
    paddingTop: 12,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 12,
    textAlign: 'right',
    marginTop: 4,
  },
  genderOptions: {
    flexDirection: 'row',
    gap: 12,
  },
  genderOption: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
  },
  genderText: {
    fontSize: 15,
    fontWeight: '500',
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  photoSlot: {
    width: '30%',
    aspectRatio: 1,
    borderRadius: 12,
    borderWidth: 2,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainPhotoSlot: {
    width: '63%',
    aspectRatio: 1,
  },
  photoSlotText: {
    fontSize: 12,
    marginTop: 8,
  },
  photoTip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: 12,
    marginTop: 16,
  },
  photoTipText: {
    flex: 1,
    fontSize: 13,
  },
  interestGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  interestTag: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  interestText: {
    fontSize: 14,
    fontWeight: '500',
  },
  ageRangeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  ageInputWrapper: {
    alignItems: 'center',
  },
  ageLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  ageInput: {
    width: 70,
    height: 50,
    borderRadius: 12,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '600',
    borderWidth: 1,
  },
  ageDash: {
    fontSize: 16,
  },
  distanceValue: {
    fontSize: 18,
    fontWeight: '600',
  },
  treatOptions: {
    gap: 12,
  },
  treatOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  treatOptionText: {
    fontSize: 15,
    fontWeight: '500',
  },
  budgetOptions: {
    flexDirection: 'row',
    gap: 12,
  },
  budgetOption: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  budgetLabel: {
    fontSize: 20,
    fontWeight: '700',
  },
  budgetDesc: {
    fontSize: 12,
    marginTop: 4,
  },
  footer: {
    flexDirection: 'row',
    padding: 16,
    paddingBottom: 32,
    gap: 12,
  },
  backBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextBtn: {
    flex: 1,
    height: 50,
    borderRadius: 25,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  nextBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
