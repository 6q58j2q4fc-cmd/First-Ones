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
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolate,
} from 'react-native-reanimated';

import { ScreenContainer } from '@/components/screen-container';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { PhotoUploadGrid } from '@/components/photo-upload-grid';
import { useColors } from '@/hooks/use-colors';
import { useAppStore } from '@/lib/app-store';
import { PhotoAsset } from '@/hooks/use-photo-picker';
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
  const [photos, setPhotos] = useState<PhotoAsset[]>([]);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [willingToTreat, setWillingToTreat] = useState(false);
  const [budgetPreference, setBudgetPreference] = useState<'budget' | 'moderate' | 'upscale'>('moderate');
  const [ageRange, setAgeRange] = useState<[number, number]>([21, 40]);
  const [city, setCity] = useState('');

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
        if (photos.length === 0) {
          Alert.alert('Add a Photo', 'Please add at least one photo to continue.');
          return;
        }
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
    const photoUris = photos.length > 0 
      ? photos.map(p => p.uri)
      : ['https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400'];

    const profile: UserProfile = {
      id: `user-${Date.now()}`,
      name: name.trim(),
      age: parseInt(age),
      gender: gender!,
      photos: photoUris,
      bio: bio.trim() || `Hi, I'm ${name}! Looking forward to meeting someone special.`,
      interests: selectedInterests,
      location: { city: city || 'San Francisco' },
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
                returnKeyType="done"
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
                returnKeyType="done"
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

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.foreground }]}>City</Text>
              <TextInput
                style={[styles.textInput, { backgroundColor: colors.surface, color: colors.foreground, borderColor: colors.border }]}
                value={city}
                onChangeText={setCity}
                placeholder="Where are you located?"
                placeholderTextColor={colors.muted}
                returnKeyType="done"
              />
            </View>
          </ScrollView>
        );

      case 'photos':
        return (
          <ScrollView style={styles.stepContent} contentContainerStyle={styles.stepContentInner}>
            <Text style={[styles.stepTitle, { color: colors.foreground }]}>Add photos</Text>
            <Text style={[styles.stepSubtitle, { color: colors.muted }]}>
              Show your best self! Add at least one photo to get started.
            </Text>

            <PhotoUploadGrid
              photos={photos}
              onPhotosChange={setPhotos}
              maxPhotos={6}
            />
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
                textAlignVertical="top"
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
                    returnKeyType="done"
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
                    returnKeyType="done"
                  />
                </View>
              </View>
            </View>
          </ScrollView>
        );

      case 'budget':
        return (
          <ScrollView style={styles.stepContent} contentContainerStyle={styles.stepContentInner}>
            <Text style={[styles.stepTitle, { color: colors.foreground }]}>Dating style</Text>
            <Text style={[styles.stepSubtitle, { color: colors.muted }]}>
              Set your preferences for first dates
            </Text>

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.foreground }]}>
                Are you willing to treat on first dates?
              </Text>
              <Pressable
                style={[
                  styles.treatToggle,
                  {
                    backgroundColor: willingToTreat ? colors.success + '15' : colors.surface,
                    borderColor: willingToTreat ? colors.success : colors.border,
                  },
                ]}
                onPress={() => {
                  setWillingToTreat(!willingToTreat);
                  if (Platform.OS !== 'web') {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  }
                }}
              >
                <View style={styles.treatToggleContent}>
                  <IconSymbol
                    name="gift.fill"
                    size={28}
                    color={willingToTreat ? colors.success : colors.muted}
                  />
                  <View style={styles.treatToggleText}>
                    <Text
                      style={[
                        styles.treatToggleTitle,
                        { color: willingToTreat ? colors.success : colors.foreground },
                      ]}
                    >
                      {willingToTreat ? "Yes, I'm willing to treat!" : 'Not right now'}
                    </Text>
                    <Text style={[styles.treatToggleDesc, { color: colors.muted }]}>
                      {willingToTreat
                        ? "You'll get a special badge on your profile"
                        : 'You can change this anytime in settings'}
                    </Text>
                  </View>
                </View>
                <View
                  style={[
                    styles.toggleSwitch,
                    { backgroundColor: willingToTreat ? colors.success : colors.border },
                  ]}
                >
                  <View
                    style={[
                      styles.toggleKnob,
                      {
                        backgroundColor: '#fff',
                        transform: [{ translateX: willingToTreat ? 20 : 0 }],
                      },
                    ]}
                  />
                </View>
              </Pressable>
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.foreground }]}>Budget preference</Text>
              <View style={styles.budgetOptions}>
                {BUDGET_OPTIONS.slice(0, 3).map((option, index) => {
                  const budgetValue = index === 0 ? 'budget' : index === 1 ? 'moderate' : 'upscale';
                  return (
                    <Pressable
                      key={option.value}
                      style={[
                        styles.budgetOption,
                        {
                          backgroundColor: budgetPreference === budgetValue ? colors.primary + '15' : colors.surface,
                          borderColor: budgetPreference === budgetValue ? colors.primary : colors.border,
                        },
                      ]}
                      onPress={() => {
                        setBudgetPreference(budgetValue as any);
                        if (Platform.OS !== 'web') {
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        }
                      }}
                    >
                      <Text
                        style={[
                          styles.budgetLabel,
                          { color: budgetPreference === budgetValue ? colors.primary : colors.foreground },
                        ]}
                      >
                        {option.label}
                      </Text>
                      <Text style={[styles.budgetDesc, { color: colors.muted }]}>
                        {option.description}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={[styles.readyCard, { backgroundColor: colors.primary + '10', borderColor: colors.primary }]}>
              <IconSymbol name="checkmark.seal.fill" size={32} color={colors.primary} />
              <Text style={[styles.readyTitle, { color: colors.primary }]}>You're all set!</Text>
              <Text style={[styles.readyDesc, { color: colors.muted }]}>
                Tap "Get Started" to begin finding your match
              </Text>
            </View>
          </ScrollView>
        );
    }
  };

  return (
    <ScreenContainer edges={['top', 'left', 'right', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Progress bar */}
        {step !== 'welcome' && (
          <View style={styles.progressContainer}>
            <View style={[styles.progressTrack, { backgroundColor: colors.border }]}>
              <Animated.View style={[styles.progressFill, { backgroundColor: colors.primary }, progressStyle]} />
            </View>
          </View>
        )}

        {/* Content */}
        {renderContent()}

        {/* Navigation */}
        <View style={[styles.navigation, { borderTopColor: colors.border }]}>
          {step !== 'welcome' && (
            <Pressable style={[styles.backButton, { borderColor: colors.border }]} onPress={handleBack}>
              <IconSymbol name="chevron.left" size={20} color={colors.foreground} />
              <Text style={[styles.backButtonText, { color: colors.foreground }]}>Back</Text>
            </Pressable>
          )}

          <Pressable
            style={[
              styles.nextButton,
              { backgroundColor: colors.primary },
              step === 'welcome' && { flex: 1 },
            ]}
            onPress={handleNext}
          >
            <Text style={styles.nextButtonText}>
              {step === 'welcome'
                ? welcomeIndex < WELCOME_SLIDES.length - 1
                  ? 'Next'
                  : 'Get Started'
                : step === 'budget'
                ? 'Complete'
                : 'Continue'}
            </Text>
            {step === 'welcome' && welcomeIndex < WELCOME_SLIDES.length - 1 && (
              <IconSymbol name="chevron.right" size={20} color="#fff" />
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  progressContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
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
    paddingVertical: 40,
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
    marginBottom: 8,
  },
  welcomeSubtitle: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 16,
  },
  welcomeDescription: {
    fontSize: 16,
    textAlign: 'center',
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
    padding: 20,
    paddingBottom: 40,
  },
  stepTitle: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
  },
  stepSubtitle: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 10,
  },
  textInput: {
    height: 52,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    borderWidth: 1,
  },
  bioInput: {
    height: 120,
    paddingTop: 14,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 12,
    textAlign: 'right',
    marginTop: 6,
  },
  genderOptions: {
    flexDirection: 'row',
    gap: 10,
  },
  genderOption: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  genderText: {
    fontSize: 15,
    fontWeight: '600',
  },
  interestGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  interestTag: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1.5,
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
    gap: 6,
  },
  ageLabel: {
    fontSize: 13,
  },
  ageInput: {
    width: 70,
    height: 48,
    borderRadius: 10,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '600',
    borderWidth: 1,
  },
  ageDash: {
    fontSize: 16,
  },
  treatToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
  },
  treatToggleContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    flex: 1,
  },
  treatToggleText: {
    flex: 1,
  },
  treatToggleTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  treatToggleDesc: {
    fontSize: 13,
  },
  toggleSwitch: {
    width: 48,
    height: 28,
    borderRadius: 14,
    padding: 4,
  },
  toggleKnob: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  budgetOptions: {
    gap: 12,
  },
  budgetOption: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  budgetLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  budgetDesc: {
    fontSize: 13,
  },
  readyCard: {
    alignItems: 'center',
    padding: 24,
    borderRadius: 16,
    borderWidth: 2,
    marginTop: 8,
  },
  readyTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: 12,
    marginBottom: 4,
  },
  readyDesc: {
    fontSize: 14,
    textAlign: 'center',
  },
  navigation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  backButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  nextButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 12,
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
