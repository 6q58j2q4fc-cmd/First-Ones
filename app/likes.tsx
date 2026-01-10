import { useState } from 'react';
import {
  Text,
  View,
  Pressable,
  StyleSheet,
  FlatList,
  Platform,
  Alert,
} from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

import { ScreenContainer } from '@/components/screen-container';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColors } from '@/hooks/use-colors';
import { useAppStore } from '@/lib/app-store';
import { UserProfile } from '@/shared/app-types';

// Mock data for people who liked you
const MOCK_LIKES: UserProfile[] = [
  {
    id: 'like-1',
    name: 'Jessica',
    age: 27,
    gender: 'female',
    photos: ['https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400'],
    bio: 'Adventure seeker and coffee enthusiast',
    interests: ['Travel', 'Coffee', 'Hiking'],
    location: { city: 'New York', distance: 3 },
    willingToTreat: true,
    budgetPreference: 'moderate',
    preferences: { ageRange: [25, 40], distance: 25, genderPreference: ['male'] },
    verified: true,
    createdAt: new Date(),
  },
  {
    id: 'like-2',
    name: 'Amanda',
    age: 29,
    gender: 'female',
    photos: ['https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400'],
    bio: 'Foodie and wine lover',
    interests: ['Wine', 'Cooking', 'Art'],
    location: { city: 'Brooklyn', distance: 5 },
    willingToTreat: false,
    budgetPreference: 'upscale',
    preferences: { ageRange: [28, 45], distance: 20, genderPreference: ['male'] },
    verified: false,
    createdAt: new Date(),
  },
  {
    id: 'like-3',
    name: 'Rachel',
    age: 25,
    gender: 'female',
    photos: ['https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400'],
    bio: 'Yoga instructor and plant mom',
    interests: ['Yoga', 'Fitness', 'Reading'],
    location: { city: 'Manhattan', distance: 2 },
    willingToTreat: true,
    budgetPreference: 'budget',
    preferences: { ageRange: [24, 35], distance: 15, genderPreference: ['male'] },
    verified: true,
    createdAt: new Date(),
  },
];

function LikeCard({ profile, onLike, onPass, isBlurred }: {
  profile: UserProfile;
  onLike: () => void;
  onPass: () => void;
  isBlurred: boolean;
}) {
  const colors = useColors();

  return (
    <View style={[styles.likeCard, { backgroundColor: colors.surface }]}>
      <View style={styles.photoContainer}>
        <Image
          source={{ uri: profile.photos[0] }}
          style={[styles.photo, isBlurred && styles.blurredPhoto]}
          contentFit="cover"
          blurRadius={isBlurred ? 20 : 0}
        />
        {isBlurred && (
          <View style={styles.blurOverlay}>
            <IconSymbol name="lock.fill" size={24} color="#fff" />
          </View>
        )}
        {profile.willingToTreat && !isBlurred && (
          <View style={[styles.treatBadge, { backgroundColor: colors.success }]}>
            <IconSymbol name="gift.fill" size={12} color="#fff" />
          </View>
        )}
        {profile.verified && !isBlurred && (
          <View style={[styles.verifiedBadge, { backgroundColor: colors.primary }]}>
            <IconSymbol name="checkmark.seal.fill" size={12} color="#fff" />
          </View>
        )}
      </View>
      <View style={styles.cardContent}>
        <Text style={[styles.cardName, { color: colors.foreground }]} numberOfLines={1}>
          {isBlurred ? '???' : profile.name}, {isBlurred ? '??' : profile.age}
        </Text>
        <Text style={[styles.cardLocation, { color: colors.muted }]} numberOfLines={1}>
          {isBlurred ? '??? miles away' : `${profile.location.distance} mi away`}
        </Text>
      </View>
      {!isBlurred && (
        <View style={styles.cardActions}>
          <Pressable
            style={[styles.cardAction, { backgroundColor: colors.error + '15' }]}
            onPress={onPass}
          >
            <IconSymbol name="xmark" size={18} color={colors.error} />
          </Pressable>
          <Pressable
            style={[styles.cardAction, { backgroundColor: colors.success + '15' }]}
            onPress={onLike}
          >
            <IconSymbol name="heart.fill" size={18} color={colors.success} />
          </Pressable>
        </View>
      )}
    </View>
  );
}

export default function LikesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { likeProfile, passProfile } = useAppStore();
  const [likes, setLikes] = useState(MOCK_LIKES);
  const isPremium = false; // Would come from subscription state

  const handleLike = (profileId: string) => {
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    likeProfile(profileId);
    setLikes(likes.filter(l => l.id !== profileId));
    Alert.alert('Match!', "You've matched! Start a conversation now.");
  };

  const handlePass = (profileId: string) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    passProfile(profileId);
    setLikes(likes.filter(l => l.id !== profileId));
  };

  const handleUpgrade = () => {
    Alert.alert(
      'Upgrade to Premium',
      'See everyone who likes you and match instantly!',
      [
        { text: 'Not Now', style: 'cancel' },
        { text: 'Upgrade', onPress: () => {} },
      ]
    );
  };

  return (
    <ScreenContainer>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <IconSymbol name="chevron.left" size={24} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Likes You</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Premium Banner */}
      {!isPremium && (
        <Pressable
          style={[styles.premiumBanner, { backgroundColor: colors.primary }]}
          onPress={handleUpgrade}
        >
          <View style={styles.premiumContent}>
            <IconSymbol name="star.fill" size={24} color="#fff" />
            <View style={styles.premiumText}>
              <Text style={styles.premiumTitle}>Upgrade to Premium</Text>
              <Text style={styles.premiumSubtitle}>
                See who likes you and match instantly
              </Text>
            </View>
          </View>
          <IconSymbol name="chevron.right" size={20} color="#fff" />
        </Pressable>
      )}

      {/* Likes Count */}
      <View style={styles.countContainer}>
        <Text style={[styles.countText, { color: colors.foreground }]}>
          {likes.length} {likes.length === 1 ? 'person likes' : 'people like'} you
        </Text>
      </View>

      {/* Likes Grid */}
      <FlatList
        data={likes}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.grid}
        columnWrapperStyle={styles.gridRow}
        renderItem={({ item, index }) => (
          <LikeCard
            profile={item}
            onLike={() => handleLike(item.id)}
            onPass={() => handlePass(item.id)}
            isBlurred={!isPremium && index > 0}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <View style={[styles.emptyIcon, { backgroundColor: colors.primary + '15' }]}>
              <IconSymbol name="heart.fill" size={48} color={colors.primary} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              No likes yet
            </Text>
            <Text style={[styles.emptySubtitle, { color: colors.muted }]}>
              Keep swiping to get more likes!
            </Text>
          </View>
        }
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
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
  premiumBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    margin: 16,
    padding: 16,
    borderRadius: 12,
  },
  premiumContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  premiumText: {},
  premiumTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  premiumSubtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  countContainer: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  countText: {
    fontSize: 15,
    fontWeight: '500',
  },
  grid: {
    padding: 12,
  },
  gridRow: {
    gap: 12,
  },
  likeCard: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 12,
  },
  photoContainer: {
    aspectRatio: 0.8,
    position: 'relative',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  blurredPhoto: {
    opacity: 0.8,
  },
  blurOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  treatBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifiedBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardContent: {
    padding: 10,
  },
  cardName: {
    fontSize: 15,
    fontWeight: '600',
  },
  cardLocation: {
    fontSize: 12,
    marginTop: 2,
  },
  cardActions: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 10,
    paddingBottom: 10,
  },
  cardAction: {
    flex: 1,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyState: {
    alignItems: 'center',
    padding: 48,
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
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
  },
});
