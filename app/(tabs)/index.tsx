import { useRef, useState } from 'react';
import { Text, View, Pressable, Dimensions, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { Platform } from 'react-native';

import { ScreenContainer } from '@/components/screen-container';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColors } from '@/hooks/use-colors';
import { useAppStore } from '@/lib/app-store';
import { UserProfile } from '@/shared/app-types';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH - 32;
const CARD_HEIGHT = SCREEN_HEIGHT * 0.65;
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.25;

function ProfileCard({
  profile,
  isFirst,
  onSwipeLeft,
  onSwipeRight,
  onSuperLike,
}: {
  profile: UserProfile;
  isFirst: boolean;
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
  onSuperLike: () => void;
}) {
  const colors = useColors();
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);

  const triggerHaptic = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
  };

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      translateX.value = event.translationX;
      translateY.value = event.translationY * 0.5;
    })
    .onEnd((event) => {
      if (event.translationX > SWIPE_THRESHOLD) {
        translateX.value = withTiming(SCREEN_WIDTH * 1.5, { duration: 300 });
        runOnJS(triggerHaptic)();
        runOnJS(onSwipeRight)();
      } else if (event.translationX < -SWIPE_THRESHOLD) {
        translateX.value = withTiming(-SCREEN_WIDTH * 1.5, { duration: 300 });
        runOnJS(triggerHaptic)();
        runOnJS(onSwipeLeft)();
      } else {
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
      }
    });

  const cardStyle = useAnimatedStyle(() => {
    const rotate = interpolate(
      translateX.value,
      [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2],
      [-15, 0, 15],
      Extrapolation.CLAMP
    );
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate: `${rotate}deg` },
      ],
    };
  });

  const likeOpacity = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [0, SWIPE_THRESHOLD], [0, 1], Extrapolation.CLAMP),
  }));

  const nopeOpacity = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [-SWIPE_THRESHOLD, 0], [1, 0], Extrapolation.CLAMP),
  }));

  const nextPhoto = () => {
    if (currentPhotoIndex < profile.photos.length - 1) {
      setCurrentPhotoIndex(currentPhotoIndex + 1);
    }
  };

  const prevPhoto = () => {
    if (currentPhotoIndex > 0) {
      setCurrentPhotoIndex(currentPhotoIndex - 1);
    }
  };

  if (!isFirst) {
    return (
      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        <Image
          source={{ uri: profile.photos[0] }}
          style={styles.cardImage}
          contentFit="cover"
        />
      </View>
    );
  }

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View style={[styles.card, cardStyle]}>
        <Pressable
          style={styles.cardImageContainer}
          onPress={(e) => {
            const touchX = e.nativeEvent.locationX;
            if (touchX < CARD_WIDTH / 2) {
              prevPhoto();
            } else {
              nextPhoto();
            }
          }}
        >
          <Image
            source={{ uri: profile.photos[currentPhotoIndex] }}
            style={styles.cardImage}
            contentFit="cover"
          />
          
          {/* Photo indicators */}
          <View style={styles.photoIndicators}>
            {profile.photos.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.photoIndicator,
                  { backgroundColor: index === currentPhotoIndex ? '#fff' : 'rgba(255,255,255,0.5)' },
                ]}
              />
            ))}
          </View>

          {/* Like/Nope overlays */}
          <Animated.View style={[styles.likeOverlay, likeOpacity]}>
            <Text style={styles.overlayText}>LIKE</Text>
          </Animated.View>
          <Animated.View style={[styles.nopeOverlay, nopeOpacity]}>
            <Text style={styles.overlayText}>NOPE</Text>
          </Animated.View>

          {/* Gradient overlay */}
          <View style={styles.gradientOverlay} />

          {/* Profile info */}
          <View style={styles.profileInfo}>
            <View style={styles.nameRow}>
              <Text style={styles.name}>{profile.name}, {profile.age}</Text>
              {profile.willingToTreat && (
                <View style={[styles.treatBadge, { backgroundColor: colors.success }]}>
                  <IconSymbol name="gift.fill" size={12} color="#fff" />
                  <Text style={styles.treatBadgeText}>Willing to Treat</Text>
                </View>
              )}
            </View>
            <View style={styles.locationRow}>
              <IconSymbol name="location.fill" size={14} color="rgba(255,255,255,0.8)" />
              <Text style={styles.location}>{profile.location.city} • {profile.location.distance} mi</Text>
            </View>
            <Text style={styles.bio} numberOfLines={2}>{profile.bio}</Text>
            <View style={styles.interests}>
              {profile.interests.slice(0, 4).map((interest) => (
                <View key={interest} style={styles.interestTag}>
                  <Text style={styles.interestText}>{interest}</Text>
                </View>
              ))}
            </View>
          </View>
        </Pressable>
      </Animated.View>
    </GestureDetector>
  );
}

export default function DiscoverScreen() {
  const colors = useColors();
  const { state, likeProfile, passProfile, superLikeProfile } = useAppStore();
  const [matchPopup, setMatchPopup] = useState<UserProfile | null>(null);

  const handleSwipeRight = () => {
    if (state.discoverProfiles.length > 0) {
      const profile = state.discoverProfiles[0];
      const isMatch = likeProfile(profile.id);
      if (isMatch) {
        setMatchPopup(profile);
      }
    }
  };

  const handleSwipeLeft = () => {
    if (state.discoverProfiles.length > 0) {
      passProfile(state.discoverProfiles[0].id);
    }
  };

  const handleSuperLike = () => {
    if (state.discoverProfiles.length > 0) {
      const profile = state.discoverProfiles[0];
      const isMatch = superLikeProfile(profile.id);
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      if (isMatch) {
        setMatchPopup(profile);
      }
    }
  };

  const handleLikeButton = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    handleSwipeRight();
  };

  const handlePassButton = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    handleSwipeLeft();
  };

  return (
    <ScreenContainer>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.primary }]}>First Ones</Text>
        <Text style={[styles.headerSubtitle, { color: colors.muted }]}>First one's on me</Text>
      </View>

      {/* Card Stack */}
      <View style={styles.cardContainer}>
        {state.discoverProfiles.length > 0 ? (
          state.discoverProfiles.slice(0, 3).map((profile, index) => (
            <View
              key={profile.id}
              style={[
                styles.cardWrapper,
                { zIndex: state.discoverProfiles.length - index },
              ]}
            >
              <ProfileCard
                profile={profile}
                isFirst={index === 0}
                onSwipeLeft={handleSwipeLeft}
                onSwipeRight={handleSwipeRight}
                onSuperLike={handleSuperLike}
              />
            </View>
          ))
        ) : (
          <View style={[styles.emptyState, { backgroundColor: colors.surface }]}>
            <IconSymbol name="heart.fill" size={64} color={colors.muted} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No more profiles</Text>
            <Text style={[styles.emptySubtitle, { color: colors.muted }]}>
              Check back later for new matches!
            </Text>
          </View>
        )}
      </View>

      {/* Action Buttons */}
      {state.discoverProfiles.length > 0 && (
        <View style={styles.actions}>
          <Pressable
            style={({ pressed }) => [
              styles.actionButton,
              styles.passButton,
              { borderColor: colors.error },
              pressed && { transform: [{ scale: 0.95 }] },
            ]}
            onPress={handlePassButton}
          >
            <IconSymbol name="xmark" size={28} color={colors.error} />
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.actionButton,
              styles.superLikeButton,
              { borderColor: colors.accent },
              pressed && { transform: [{ scale: 0.95 }] },
            ]}
            onPress={handleSuperLike}
          >
            <IconSymbol name="star.fill" size={24} color={colors.accent} />
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.actionButton,
              styles.likeButton,
              { borderColor: colors.success },
              pressed && { transform: [{ scale: 0.95 }] },
            ]}
            onPress={handleLikeButton}
          >
            <IconSymbol name="heart.fill" size={28} color={colors.success} />
          </Pressable>
        </View>
      )}

      {/* Match Popup */}
      {matchPopup && (
        <Pressable
          style={styles.matchOverlay}
          onPress={() => setMatchPopup(null)}
        >
          <View style={[styles.matchPopup, { backgroundColor: colors.surface }]}>
            <Text style={[styles.matchTitle, { color: colors.primary }]}>It's a Match!</Text>
            <Text style={[styles.matchSubtitle, { color: colors.foreground }]}>
              You and {matchPopup.name} liked each other
            </Text>
            <Image
              source={{ uri: matchPopup.photos[0] }}
              style={styles.matchPhoto}
              contentFit="cover"
            />
            <Pressable
              style={[styles.matchButton, { backgroundColor: colors.primary }]}
              onPress={() => {
                setMatchPopup(null);
                router.push('/(tabs)/matches');
              }}
            >
              <Text style={styles.matchButtonText}>Send a Message</Text>
            </Pressable>
            <Pressable
              style={styles.keepSwipingButton}
              onPress={() => setMatchPopup(null)}
            >
              <Text style={[styles.keepSwipingText, { color: colors.muted }]}>Keep Swiping</Text>
            </Pressable>
          </View>
        </Pressable>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
  },
  headerSubtitle: {
    fontSize: 14,
    fontStyle: 'italic',
  },
  cardContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardWrapper: {
    position: 'absolute',
  },
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  cardImageContainer: {
    flex: 1,
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  photoIndicators: {
    position: 'absolute',
    top: 8,
    left: 8,
    right: 8,
    flexDirection: 'row',
    gap: 4,
  },
  photoIndicator: {
    flex: 1,
    height: 3,
    borderRadius: 2,
  },
  likeOverlay: {
    position: 'absolute',
    top: 50,
    left: 20,
    borderWidth: 4,
    borderColor: '#4ADE80',
    borderRadius: 8,
    padding: 8,
    transform: [{ rotate: '-20deg' }],
  },
  nopeOverlay: {
    position: 'absolute',
    top: 50,
    right: 20,
    borderWidth: 4,
    borderColor: '#F87171',
    borderRadius: 8,
    padding: 8,
    transform: [{ rotate: '20deg' }],
  },
  overlayText: {
    fontSize: 32,
    fontWeight: '800',
    color: '#fff',
  },
  gradientOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
    backgroundColor: 'transparent',
    backgroundImage: 'linear-gradient(transparent, rgba(0,0,0,0.8))',
  },
  profileInfo: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  name: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
  },
  treatBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  treatBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#fff',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  location: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  bio: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 8,
    lineHeight: 20,
  },
  interests: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 10,
  },
  interestTag: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  interestText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 20,
    paddingVertical: 20,
  },
  actionButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  passButton: {},
  superLikeButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  likeButton: {},
  emptyState: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '600',
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 8,
  },
  matchOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.8)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  matchPopup: {
    width: SCREEN_WIDTH - 64,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
  },
  matchTitle: {
    fontSize: 32,
    fontWeight: '700',
  },
  matchSubtitle: {
    fontSize: 16,
    marginTop: 8,
    textAlign: 'center',
  },
  matchPhoto: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginTop: 24,
  },
  matchButton: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 24,
  },
  matchButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  keepSwipingButton: {
    marginTop: 16,
    padding: 8,
  },
  keepSwipingText: {
    fontSize: 14,
  },
});
