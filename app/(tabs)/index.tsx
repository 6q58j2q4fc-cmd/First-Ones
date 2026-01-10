import { useState, useCallback, useRef } from 'react';
import {
  Text,
  View,
  Pressable,
  StyleSheet,
  Dimensions,
  Platform,
  Alert,
} from 'react-native';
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
  isTop,
  onSwipe,
  onUndo,
}: {
  profile: UserProfile;
  isTop: boolean;
  onSwipe: (direction: 'left' | 'right' | 'up') => void;
  onUndo: () => void;
}) {
  const colors = useColors();
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);

  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const rotation = useSharedValue(0);
  const scale = useSharedValue(1);

  const handleSwipeComplete = useCallback(
    (direction: 'left' | 'right' | 'up') => {
      onSwipe(direction);
    },
    [onSwipe]
  );

  const panGesture = Gesture.Pan()
    .enabled(isTop)
    .onUpdate((event) => {
      translateX.value = event.translationX;
      translateY.value = event.translationY;
      rotation.value = interpolate(
        event.translationX,
        [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2],
        [-15, 0, 15],
        Extrapolation.CLAMP
      );
    })
    .onEnd((event) => {
      const shouldSwipeRight = translateX.value > SWIPE_THRESHOLD;
      const shouldSwipeLeft = translateX.value < -SWIPE_THRESHOLD;
      const shouldSwipeUp = translateY.value < -SWIPE_THRESHOLD * 1.5;

      if (shouldSwipeRight) {
        translateX.value = withTiming(SCREEN_WIDTH * 1.5, { duration: 300 });
        rotation.value = withTiming(30, { duration: 300 });
        runOnJS(handleSwipeComplete)('right');
      } else if (shouldSwipeLeft) {
        translateX.value = withTiming(-SCREEN_WIDTH * 1.5, { duration: 300 });
        rotation.value = withTiming(-30, { duration: 300 });
        runOnJS(handleSwipeComplete)('left');
      } else if (shouldSwipeUp) {
        translateY.value = withTiming(-SCREEN_HEIGHT, { duration: 300 });
        runOnJS(handleSwipeComplete)('up');
      } else {
        translateX.value = withSpring(0, { damping: 15 });
        translateY.value = withSpring(0, { damping: 15 });
        rotation.value = withSpring(0, { damping: 15 });
      }
    })
    .runOnJS(true);

  const cardStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { rotate: `${rotation.value}deg` },
      { scale: scale.value },
    ],
  }));

  const likeOpacity = useAnimatedStyle(() => ({
    opacity: interpolate(
      translateX.value,
      [0, SWIPE_THRESHOLD],
      [0, 1],
      Extrapolation.CLAMP
    ),
  }));

  const nopeOpacity = useAnimatedStyle(() => ({
    opacity: interpolate(
      translateX.value,
      [-SWIPE_THRESHOLD, 0],
      [1, 0],
      Extrapolation.CLAMP
    ),
  }));

  const superLikeOpacity = useAnimatedStyle(() => ({
    opacity: interpolate(
      translateY.value,
      [-SWIPE_THRESHOLD * 1.5, 0],
      [1, 0],
      Extrapolation.CLAMP
    ),
  }));

  const nextPhoto = () => {
    if (currentPhotoIndex < profile.photos.length - 1) {
      setCurrentPhotoIndex(currentPhotoIndex + 1);
      if (Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    }
  };

  const prevPhoto = () => {
    if (currentPhotoIndex > 0) {
      setCurrentPhotoIndex(currentPhotoIndex - 1);
      if (Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    }
  };

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View style={[styles.card, cardStyle]}>
        <View style={styles.photoContainer}>
          <Image
            source={{ uri: profile.photos[currentPhotoIndex] }}
            style={styles.photo}
            contentFit="cover"
            transition={200}
          />

          {/* Photo navigation */}
          <View style={styles.photoNavigation}>
            <Pressable style={styles.photoNavLeft} onPress={prevPhoto} />
            <Pressable style={styles.photoNavRight} onPress={nextPhoto} />
          </View>

          {/* Photo indicators */}
          <View style={styles.photoIndicators}>
            {profile.photos.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.photoIndicator,
                  index === currentPhotoIndex && styles.photoIndicatorActive,
                ]}
              />
            ))}
          </View>

          {/* Swipe labels */}
          <Animated.View style={[styles.likeLabel, likeOpacity]}>
            <Text style={styles.likeLabelText}>LIKE</Text>
          </Animated.View>
          <Animated.View style={[styles.nopeLabel, nopeOpacity]}>
            <Text style={styles.nopeLabelText}>NOPE</Text>
          </Animated.View>
          <Animated.View style={[styles.superLikeLabel, superLikeOpacity]}>
            <Text style={styles.superLikeLabelText}>SUPER LIKE</Text>
          </Animated.View>

          {/* Badges */}
          <View style={styles.badgeContainer}>
            {profile.willingToTreat && (
              <View style={[styles.treatBadge, { backgroundColor: colors.success }]}>
                <IconSymbol name="gift.fill" size={14} color="#fff" />
                <Text style={styles.treatBadgeText}>Willing to Treat</Text>
              </View>
            )}
            {profile.verified && (
              <View style={[styles.verifiedBadge, { backgroundColor: colors.primary }]}>
                <IconSymbol name="checkmark.seal.fill" size={14} color="#fff" />
                <Text style={styles.verifiedBadgeText}>Verified</Text>
              </View>
            )}
          </View>

          {/* Profile info overlay */}
          <View style={styles.profileOverlay}>
            <View style={styles.profileHeader}>
              <Text style={styles.profileName}>
                {profile.name}, {profile.age}
              </Text>
              {profile.verified && (
                <IconSymbol name="checkmark.seal.fill" size={20} color={colors.primary} />
              )}
            </View>
            <View style={styles.locationRow}>
              <IconSymbol name="location.fill" size={14} color="rgba(255,255,255,0.8)" />
              <Text style={styles.locationText}>
                {profile.location.city}
                {profile.location.distance && ` • ${profile.location.distance} mi`}
              </Text>
            </View>
            <Text style={styles.profileBio} numberOfLines={2}>
              {profile.bio}
            </Text>
            <View style={styles.interestTags}>
              {profile.interests.slice(0, 4).map((interest, index) => (
                <View key={index} style={styles.interestTag}>
                  <Text style={styles.interestText}>{interest}</Text>
                </View>
              ))}
              {profile.interests.length > 4 && (
                <View style={styles.interestTag}>
                  <Text style={styles.interestText}>+{profile.interests.length - 4}</Text>
                </View>
              )}
            </View>
          </View>
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

export default function DiscoverScreen() {
  const colors = useColors();
  const { state, swipeProfile, undoSwipe } = useAppStore();
  const [showMatch, setShowMatch] = useState(false);
  const [matchedProfile, setMatchedProfile] = useState<UserProfile | null>(null);

  const currentProfile = state.discoverProfiles[0];
  const nextProfile = state.discoverProfiles[1];

  const handleSwipe = useCallback(
    (direction: 'left' | 'right' | 'up') => {
      if (!currentProfile) return;

      if (Platform.OS !== 'web') {
        if (direction === 'right') {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        } else if (direction === 'up') {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } else {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
      }

      const action = direction === 'left' ? 'pass' : direction === 'up' ? 'superlike' : 'like';
      swipeProfile(action);

      // Check for match (simplified demo)
      if (direction !== 'left' && Math.random() > 0.6) {
        setMatchedProfile(currentProfile);
        setShowMatch(true);
      }
    },
    [currentProfile, swipeProfile]
  );

  const handleActionButton = (action: 'pass' | 'like' | 'superlike') => {
    if (!currentProfile) return;

    if (Platform.OS !== 'web') {
      if (action === 'like') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      } else if (action === 'superlike') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    }

    swipeProfile(action);

    if (action !== 'pass' && Math.random() > 0.6) {
      setMatchedProfile(currentProfile);
      setShowMatch(true);
    }
  };

  const handleUndo = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    undoSwipe();
  };

  if (state.discoverProfiles.length === 0) {
    return (
      <ScreenContainer className="items-center justify-center">
        <View style={styles.emptyState}>
          <View style={[styles.emptyIcon, { backgroundColor: colors.primary + '15' }]}>
            <IconSymbol name="heart.fill" size={48} color={colors.primary} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
            No more profiles
          </Text>
          <Text style={[styles.emptySubtitle, { color: colors.muted }]}>
            Check back later for more matches!
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={[styles.headerTitle, { color: colors.primary }]}>First Ones</Text>
          <Text style={[styles.headerSubtitle, { color: colors.muted }]}>First one's on me</Text>
        </View>
        <View style={styles.headerRight}>
          <Pressable
            style={[styles.headerButton, { backgroundColor: colors.surface }]}
            onPress={() => Alert.alert('Filters', 'Filters coming soon!')}
          >
            <IconSymbol name="slider.horizontal.3" size={20} color={colors.foreground} />
          </Pressable>
        </View>
      </View>

      {/* Card Stack */}
      <View style={styles.cardStack}>
        {nextProfile && (
          <View style={[styles.card, styles.nextCard]}>
            <Image
              source={{ uri: nextProfile.photos[0] }}
              style={styles.photo}
              contentFit="cover"
            />
          </View>
        )}
        {currentProfile && (
          <ProfileCard
            key={currentProfile.id}
            profile={currentProfile}
            isTop={true}
            onSwipe={handleSwipe}
            onUndo={handleUndo}
          />
        )}
      </View>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <Pressable
          style={({ pressed }) => [
            styles.actionButton,
            styles.undoButton,
            { backgroundColor: colors.surface, borderColor: colors.warning },
            pressed && { transform: [{ scale: 0.95 }] },
          ]}
          onPress={handleUndo}
        >
          <IconSymbol name="arrow.uturn.left" size={22} color={colors.warning} />
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.actionButton,
            styles.passButton,
            { backgroundColor: colors.surface, borderColor: colors.error },
            pressed && { transform: [{ scale: 0.95 }] },
          ]}
          onPress={() => handleActionButton('pass')}
        >
          <IconSymbol name="xmark" size={28} color={colors.error} />
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.actionButton,
            styles.superLikeButton,
            { backgroundColor: colors.surface, borderColor: '#00BFFF' },
            pressed && { transform: [{ scale: 0.95 }] },
          ]}
          onPress={() => handleActionButton('superlike')}
        >
          <IconSymbol name="star.fill" size={26} color="#00BFFF" />
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.actionButton,
            styles.likeButton,
            { backgroundColor: colors.surface, borderColor: colors.success },
            pressed && { transform: [{ scale: 0.95 }] },
          ]}
          onPress={() => handleActionButton('like')}
        >
          <IconSymbol name="heart.fill" size={28} color={colors.success} />
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.actionButton,
            styles.boostButton,
            { backgroundColor: colors.surface, borderColor: colors.primary },
            pressed && { transform: [{ scale: 0.95 }] },
          ]}
          onPress={() => Alert.alert('Boost', 'Boost your profile to get more matches!')}
        >
          <IconSymbol name="bolt.fill" size={22} color={colors.primary} />
        </Pressable>
      </View>

      {/* Match Modal */}
      {showMatch && matchedProfile && (
        <Pressable
          style={styles.matchOverlay}
          onPress={() => setShowMatch(false)}
        >
          <View style={styles.matchContent}>
            <Text style={styles.matchTitle}>It's a Match!</Text>
            <Text style={styles.matchSubtitle}>
              You and {matchedProfile.name} liked each other
            </Text>
            <View style={styles.matchPhotos}>
              <Image
                source={{ uri: state.currentUser?.photos[0] || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200' }}
                style={styles.matchPhoto}
                contentFit="cover"
              />
              <View style={[styles.matchHeart, { backgroundColor: colors.primary }]}>
                <IconSymbol name="heart.fill" size={24} color="#fff" />
              </View>
              <Image
                source={{ uri: matchedProfile.photos[0] }}
                style={styles.matchPhoto}
                contentFit="cover"
              />
            </View>
            <Pressable
              style={[styles.matchButton, { backgroundColor: colors.primary }]}
              onPress={() => setShowMatch(false)}
            >
              <Text style={styles.matchButtonText}>Send a Message</Text>
            </Pressable>
            <Pressable
              style={styles.keepSwipingButton}
              onPress={() => setShowMatch(false)}
            >
              <Text style={[styles.keepSwipingText, { color: colors.muted }]}>
                Keep Swiping
              </Text>
            </Pressable>
          </View>
        </Pressable>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  headerLeft: {},
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
  },
  headerSubtitle: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  headerRight: {
    flexDirection: 'row',
    gap: 8,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardStack: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    position: 'absolute',
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  nextCard: {
    transform: [{ scale: 0.95 }],
    opacity: 0.8,
  },
  photoContainer: {
    flex: 1,
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  photoNavigation: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: '40%',
    flexDirection: 'row',
  },
  photoNavLeft: {
    flex: 1,
  },
  photoNavRight: {
    flex: 1,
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
    backgroundColor: 'rgba(255,255,255,0.4)',
    borderRadius: 2,
  },
  photoIndicatorActive: {
    backgroundColor: '#fff',
  },
  badgeContainer: {
    position: 'absolute',
    top: 20,
    left: 12,
    gap: 6,
  },
  treatBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  treatBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  verifiedBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  likeLabel: {
    position: 'absolute',
    top: 60,
    left: 20,
    borderWidth: 4,
    borderColor: '#4CD964',
    borderRadius: 8,
    padding: 8,
    transform: [{ rotate: '-20deg' }],
  },
  likeLabelText: {
    fontSize: 32,
    fontWeight: '800',
    color: '#4CD964',
  },
  nopeLabel: {
    position: 'absolute',
    top: 60,
    right: 20,
    borderWidth: 4,
    borderColor: '#FF3B30',
    borderRadius: 8,
    padding: 8,
    transform: [{ rotate: '20deg' }],
  },
  nopeLabelText: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FF3B30',
  },
  superLikeLabel: {
    position: 'absolute',
    bottom: '45%',
    alignSelf: 'center',
    borderWidth: 4,
    borderColor: '#00BFFF',
    borderRadius: 8,
    padding: 8,
  },
  superLikeLabelText: {
    fontSize: 28,
    fontWeight: '800',
    color: '#00BFFF',
  },
  profileOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    paddingBottom: 20,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  profileName: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  locationText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  profileBio: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 8,
    lineHeight: 20,
  },
  interestTags: {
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
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 16,
    paddingBottom: 24,
  },
  actionButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  undoButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  passButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  superLikeButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  likeButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  boostButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  emptyState: {
    alignItems: 'center',
    padding: 32,
  },
  emptyIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 15,
    textAlign: 'center',
  },
  matchOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  matchContent: {
    alignItems: 'center',
    padding: 24,
  },
  matchTitle: {
    fontSize: 36,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 8,
  },
  matchSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 32,
  },
  matchPhotos: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 32,
  },
  matchPhoto: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: '#fff',
  },
  matchHeart: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: -20,
    zIndex: 1,
  },
  matchButton: {
    paddingHorizontal: 48,
    paddingVertical: 16,
    borderRadius: 30,
    marginBottom: 16,
  },
  matchButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  keepSwipingButton: {
    padding: 12,
  },
  keepSwipingText: {
    fontSize: 14,
  },
});
