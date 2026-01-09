import { useState } from 'react';
import { Text, View, Pressable, FlatList, StyleSheet, ScrollView } from 'react-native';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

import { ScreenContainer } from '@/components/screen-container';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColors } from '@/hooks/use-colors';
import { useAppStore } from '@/lib/app-store';
import { Experience, ExperienceCategory } from '@/shared/app-types';

const CATEGORIES: { key: ExperienceCategory | 'all'; label: string; icon: string }[] = [
  { key: 'all', label: 'All', icon: 'sparkles' },
  { key: 'dinner', label: 'Dinner', icon: 'fork.knife' },
  { key: 'drinks', label: 'Drinks', icon: 'wineglass.fill' },
  { key: 'coffee', label: 'Coffee', icon: 'cup.and.saucer.fill' },
  { key: 'activity', label: 'Activities', icon: 'figure.walk' },
  { key: 'outdoor', label: 'Outdoor', icon: 'location.fill' },
];

function PriceTier({ tier }: { tier: number }) {
  const colors = useColors();
  return (
    <View style={styles.priceTier}>
      {[1, 2, 3, 4].map((i) => (
        <Text
          key={i}
          style={[
            styles.priceSymbol,
            { color: i <= tier ? colors.foreground : colors.border },
          ]}
        >
          $
        </Text>
      ))}
    </View>
  );
}

function ExperienceCard({ experience }: { experience: Experience }) {
  const colors = useColors();

  const handlePress = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    // TODO: Navigate to experience detail
  };

  return (
    <Pressable
      style={({ pressed }) => [
        styles.experienceCard,
        { backgroundColor: colors.surface },
        pressed && { opacity: 0.8 },
      ]}
      onPress={handlePress}
    >
      <Image
        source={{ uri: experience.photos[0] }}
        style={styles.experienceImage}
        contentFit="cover"
      />
      <View style={styles.experienceContent}>
        <View style={styles.experienceHeader}>
          <Text style={[styles.experienceName, { color: colors.foreground }]} numberOfLines={1}>
            {experience.name}
          </Text>
          {experience.openTableId && (
            <View style={[styles.openTableBadge, { backgroundColor: colors.primary }]}>
              <Text style={styles.openTableText}>OpenTable</Text>
            </View>
          )}
        </View>
        <View style={styles.experienceMeta}>
          <Text style={[styles.experienceCategory, { color: colors.muted }]}>
            {experience.category.charAt(0).toUpperCase() + experience.category.slice(1)}
            {experience.cuisine && ` • ${experience.cuisine}`}
          </Text>
          <PriceTier tier={experience.priceTier} />
        </View>
        <View style={styles.experienceFooter}>
          <View style={styles.ratingContainer}>
            <IconSymbol name="star.fill" size={14} color={colors.warning} />
            <Text style={[styles.rating, { color: colors.foreground }]}>
              {experience.rating.toFixed(1)}
            </Text>
            <Text style={[styles.reviewCount, { color: colors.muted }]}>
              ({experience.reviewCount})
            </Text>
          </View>
          {experience.acceptsGiftCard && (
            <View style={styles.giftCardBadge}>
              <IconSymbol name="gift.fill" size={12} color={colors.success} />
              <Text style={[styles.giftCardText, { color: colors.success }]}>Gift Card</Text>
            </View>
          )}
        </View>
        <Text style={[styles.experienceAddress, { color: colors.muted }]} numberOfLines={1}>
          <IconSymbol name="location.fill" size={12} color={colors.muted} /> {experience.address}
        </Text>
      </View>
    </Pressable>
  );
}

export default function ExperiencesScreen() {
  const colors = useColors();
  const { state } = useAppStore();
  const [selectedCategory, setSelectedCategory] = useState<ExperienceCategory | 'all'>('all');

  const filteredExperiences = selectedCategory === 'all'
    ? state.experiences
    : state.experiences.filter((e) => e.category === selectedCategory);

  return (
    <ScreenContainer>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Experiences</Text>
        <Text style={[styles.headerSubtitle, { color: colors.muted }]}>
          Curated date ideas for your first meeting
        </Text>
      </View>

      {/* Category Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoriesContainer}
      >
        {CATEGORIES.map((category) => (
          <Pressable
            key={category.key}
            style={[
              styles.categoryPill,
              {
                backgroundColor: selectedCategory === category.key ? colors.primary : colors.surface,
                borderColor: selectedCategory === category.key ? colors.primary : colors.border,
              },
            ]}
            onPress={() => {
              if (Platform.OS !== 'web') {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }
              setSelectedCategory(category.key);
            }}
          >
            <IconSymbol
              name={category.icon as any}
              size={16}
              color={selectedCategory === category.key ? '#fff' : colors.foreground}
            />
            <Text
              style={[
                styles.categoryText,
                { color: selectedCategory === category.key ? '#fff' : colors.foreground },
              ]}
            >
              {category.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Experience List */}
      <FlatList
        data={filteredExperiences}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        renderItem={({ item }) => <ExperienceCard experience={item} />}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <IconSymbol name="sparkles" size={64} color={colors.muted} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              No experiences found
            </Text>
            <Text style={[styles.emptySubtitle, { color: colors.muted }]}>
              Try selecting a different category
            </Text>
          </View>
        }
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
  },
  headerSubtitle: {
    fontSize: 14,
    marginTop: 4,
  },
  categoriesContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '500',
  },
  listContainer: {
    padding: 16,
  },
  experienceCard: {
    flexDirection: 'row',
    borderRadius: 12,
    overflow: 'hidden',
  },
  experienceImage: {
    width: 100,
    height: 120,
  },
  experienceContent: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
  },
  experienceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  experienceName: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  openTableBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  openTableText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#fff',
  },
  experienceMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  experienceCategory: {
    fontSize: 12,
  },
  priceTier: {
    flexDirection: 'row',
  },
  priceSymbol: {
    fontSize: 12,
    fontWeight: '600',
  },
  experienceFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rating: {
    fontSize: 13,
    fontWeight: '600',
  },
  reviewCount: {
    fontSize: 12,
  },
  giftCardBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  giftCardText: {
    fontSize: 11,
    fontWeight: '500',
  },
  experienceAddress: {
    fontSize: 11,
    marginTop: 4,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    marginTop: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
  },
});
