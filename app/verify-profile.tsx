import { useState } from 'react';
import {
  Text,
  View,
  Pressable,
  StyleSheet,
  ScrollView,
  Platform,
  Alert,
} from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColors } from '@/hooks/use-colors';
import { useAppStore } from '@/lib/app-store';

type VerificationStep = 'intro' | 'selfie' | 'pose' | 'processing' | 'complete';

const VERIFICATION_POSES = [
  { id: 'smile', instruction: 'Smile and look at the camera', icon: '😊' },
  { id: 'left', instruction: 'Turn your head slightly left', icon: '👈' },
  { id: 'right', instruction: 'Turn your head slightly right', icon: '👉' },
];

export default function VerifyProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { state, dispatch } = useAppStore();
  const [step, setStep] = useState<VerificationStep>('intro');
  const [selfieUri, setSelfieUri] = useState<string | null>(null);
  const [currentPoseIndex, setCurrentPoseIndex] = useState(0);

  const takeSelfie = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Camera access is needed for verification');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
      cameraType: ImagePicker.CameraType.front,
    });

    if (!result.canceled && result.assets[0]) {
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      setSelfieUri(result.assets[0].uri);
      
      if (step === 'selfie') {
        setStep('pose');
      } else if (step === 'pose') {
        if (currentPoseIndex < VERIFICATION_POSES.length - 1) {
          setCurrentPoseIndex(currentPoseIndex + 1);
        } else {
          setStep('processing');
          // Simulate verification processing
          setTimeout(() => {
            setStep('complete');
            dispatch({ type: 'UPDATE_PROFILE', payload: { verified: true } });
          }, 2500);
        }
      }
    }
  };

  const renderIntro = () => (
    <View style={styles.stepContent}>
      <View style={[styles.iconCircle, { backgroundColor: colors.primary + '15' }]}>
        <IconSymbol name="checkmark.seal.fill" size={64} color={colors.primary} />
      </View>
      <Text style={[styles.stepTitle, { color: colors.foreground }]}>
        Verify Your Profile
      </Text>
      <Text style={[styles.stepDescription, { color: colors.muted }]}>
        Get a verified badge on your profile to build trust with potential matches. 
        Verified profiles get 30% more matches!
      </Text>

      <View style={styles.benefitsList}>
        <View style={styles.benefitItem}>
          <View style={[styles.benefitIcon, { backgroundColor: colors.success + '15' }]}>
            <IconSymbol name="checkmark" size={16} color={colors.success} />
          </View>
          <Text style={[styles.benefitText, { color: colors.foreground }]}>
            Blue verified badge on your profile
          </Text>
        </View>
        <View style={styles.benefitItem}>
          <View style={[styles.benefitIcon, { backgroundColor: colors.success + '15' }]}>
            <IconSymbol name="checkmark" size={16} color={colors.success} />
          </View>
          <Text style={[styles.benefitText, { color: colors.foreground }]}>
            Higher visibility in discovery
          </Text>
        </View>
        <View style={styles.benefitItem}>
          <View style={[styles.benefitIcon, { backgroundColor: colors.success + '15' }]}>
            <IconSymbol name="checkmark" size={16} color={colors.success} />
          </View>
          <Text style={[styles.benefitText, { color: colors.foreground }]}>
            Build trust with your matches
          </Text>
        </View>
      </View>

      <Pressable
        style={({ pressed }) => [
          styles.primaryButton,
          { backgroundColor: colors.primary },
          pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
        ]}
        onPress={() => setStep('selfie')}
      >
        <Text style={styles.primaryButtonText}>Start Verification</Text>
      </Pressable>

      <Text style={[styles.privacyNote, { color: colors.muted }]}>
        Your selfies are only used for verification and are not shared publicly.
      </Text>
    </View>
  );

  const renderSelfie = () => (
    <View style={styles.stepContent}>
      <View style={[styles.cameraFrame, { borderColor: colors.primary }]}>
        {selfieUri ? (
          <Image source={{ uri: selfieUri }} style={styles.selfiePreview} contentFit="cover" />
        ) : (
          <View style={[styles.cameraPlaceholder, { backgroundColor: colors.surface }]}>
            <IconSymbol name="camera.fill" size={48} color={colors.muted} />
          </View>
        )}
      </View>

      <Text style={[styles.stepTitle, { color: colors.foreground }]}>
        Take a Selfie
      </Text>
      <Text style={[styles.stepDescription, { color: colors.muted }]}>
        Make sure your face is clearly visible and well-lit. 
        Remove sunglasses and hats.
      </Text>

      <Pressable
        style={({ pressed }) => [
          styles.primaryButton,
          { backgroundColor: colors.primary },
          pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
        ]}
        onPress={takeSelfie}
      >
        <IconSymbol name="camera.fill" size={20} color="#fff" />
        <Text style={styles.primaryButtonText}>
          {selfieUri ? 'Retake Photo' : 'Take Photo'}
        </Text>
      </Pressable>
    </View>
  );

  const renderPose = () => {
    const currentPose = VERIFICATION_POSES[currentPoseIndex];
    
    return (
      <View style={styles.stepContent}>
        <View style={styles.progressDots}>
          {VERIFICATION_POSES.map((_, index) => (
            <View
              key={index}
              style={[
                styles.progressDot,
                { backgroundColor: index <= currentPoseIndex ? colors.primary : colors.border },
              ]}
            />
          ))}
        </View>

        <View style={[styles.poseCard, { backgroundColor: colors.surface }]}>
          <Text style={styles.poseEmoji}>{currentPose.icon}</Text>
          <Text style={[styles.poseInstruction, { color: colors.foreground }]}>
            {currentPose.instruction}
          </Text>
        </View>

        <View style={[styles.cameraFrame, styles.smallFrame, { borderColor: colors.primary }]}>
          {selfieUri ? (
            <Image source={{ uri: selfieUri }} style={styles.selfiePreview} contentFit="cover" />
          ) : (
            <View style={[styles.cameraPlaceholder, { backgroundColor: colors.surface }]}>
              <IconSymbol name="camera.fill" size={32} color={colors.muted} />
            </View>
          )}
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.primaryButton,
            { backgroundColor: colors.primary },
            pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
        ]}
          onPress={takeSelfie}
        >
          <IconSymbol name="camera.fill" size={20} color="#fff" />
          <Text style={styles.primaryButtonText}>Take Photo</Text>
        </Pressable>
      </View>
    );
  };

  const renderProcessing = () => (
    <View style={styles.stepContent}>
      <View style={[styles.processingCircle, { borderColor: colors.primary }]}>
        <IconSymbol name="person.fill.viewfinder" size={48} color={colors.primary} />
      </View>
      <Text style={[styles.stepTitle, { color: colors.foreground }]}>
        Verifying...
      </Text>
      <Text style={[styles.stepDescription, { color: colors.muted }]}>
        We're comparing your selfies to your profile photos. This usually takes a few seconds.
      </Text>
    </View>
  );

  const renderComplete = () => (
    <View style={styles.stepContent}>
      <View style={[styles.successCircle, { backgroundColor: colors.success + '15' }]}>
        <IconSymbol name="checkmark.seal.fill" size={64} color={colors.success} />
      </View>
      <Text style={[styles.stepTitle, { color: colors.foreground }]}>
        You're Verified!
      </Text>
      <Text style={[styles.stepDescription, { color: colors.muted }]}>
        Your profile now has a verified badge. Enjoy increased visibility and trust from your matches!
      </Text>

      <Pressable
        style={({ pressed }) => [
          styles.primaryButton,
          { backgroundColor: colors.primary },
          pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
        ]}
        onPress={() => router.back()}
      >
        <Text style={styles.primaryButtonText}>Done</Text>
      </Pressable>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable style={styles.closeButton} onPress={() => router.back()}>
          <IconSymbol name="xmark" size={24} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>
          Profile Verification
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {step === 'intro' && renderIntro()}
        {step === 'selfie' && renderSelfie()}
        {step === 'pose' && renderPose()}
        {step === 'processing' && renderProcessing()}
        {step === 'complete' && renderComplete()}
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
  },
  closeButton: {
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
  contentContainer: {
    flexGrow: 1,
    padding: 24,
  },
  stepContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
  },
  stepDescription: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    maxWidth: 300,
    marginBottom: 24,
  },
  benefitsList: {
    width: '100%',
    marginBottom: 32,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  benefitIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  benefitText: {
    fontSize: 15,
    flex: 1,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 30,
    width: '100%',
    maxWidth: 280,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  privacyNote: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 16,
    maxWidth: 260,
  },
  cameraFrame: {
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 4,
    overflow: 'hidden',
    marginBottom: 24,
  },
  smallFrame: {
    width: 150,
    height: 150,
    borderRadius: 75,
  },
  cameraPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selfiePreview: {
    width: '100%',
    height: '100%',
  },
  progressDots: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 24,
  },
  progressDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  poseCard: {
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 24,
    width: '100%',
    maxWidth: 280,
  },
  poseEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  poseInstruction: {
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
  },
  processingCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  successCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
});
