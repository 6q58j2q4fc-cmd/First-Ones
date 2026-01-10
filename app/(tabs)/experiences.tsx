import { useState, useMemo } from 'react';
import {
  Text,
  View,
  Pressable,
  FlatList,
  StyleSheet,
  ScrollView,
  TextInput,
  Modal,
  Platform,
} from 'react-native';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';

import { ScreenContainer } from '@/components/screen-container';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColors } from '@/hooks/use-colors';
import { useAppStore } from '@/lib/app-store';
import { Experience, ExperienceCategory } from '@/shared/app-types';
import { MOCK_RESTAURANTS, OpenTableRestaurant } from '@/lib/opentable-service';

const CATEGORIES: { key: ExperienceCategory | 'all'; label: string; icon: string }[] = [
  { key: 'all', label: 'All', icon: 'sparkles' },
  { key: 'dinner', label: 'Dinner', icon: 'fork.knife' },
  { key: 'drinks', label: 'Drinks', icon: 'wineglass.fill' },
  { key: 'coffee', label: 'Coffee', icon: 'cup.and.saucer.fill' },
  { key: 'activity', label: 'Activities', icon: 'figure.walk' },
  { key: 'outdoor', label: 'Outdoor', icon: 'location.fill' },
];

const PRICE_FILTERS = [
  { id: 'all', label: 'All' },
  { id: '1', label: '$' },
  { id: '2', label: '$$' },
  { id: '3', label: '$$$' },
  { id: '4', label: '$$$$' },
];

type CombinedExperience = Experience | OpenTableRestaurant;

function ExperienceCard({ 
  experience, 
  onPress,
  isOpenTable 
}: { 
  experience: CombinedExperience; 
  onPress: () => void;
  isOpenTable?: boolean;
}) {
  const colors = useColors();

  const name = experience.name;
  const rating = experience.rating;
  const reviewCount = experience.reviewCount;
  const photos = experience.photos;
  const priceTier = 'priceTier' in experience ? experience.priceTier : experience.priceRange;
  const cuisine = 'cuisine' in experience ? experience.cuisine : undefined;
  const category = 'category' in experience ? experience.category : undefined;
  const address = 'address' in experience ? experience.address : '';
  const acceptsGiftCard = 'acceptsGiftCard' in experience ? experience.acceptsGiftCard : experience.acceptsGiftCards;

  return (
    <Pressable
      style={({ pressed }) => [
        styles.experienceCard,
        { backgroundColor: colors.surface },
        pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
      ]}
      onPress={onPress}
    >
      <Image
        source={{ uri: photos[0] }}
        style={styles.experienceImage}
        contentFit="cover"
        transition={200}
      />
      
      {/* Badges */}
      <View style={styles.badgeContainer}>
        {isOpenTable && (
          <View style={[styles.badge, { backgroundColor: '#DA3743' }]}>
            <Text style={styles.badgeText}>OpenTable</Text>
          </View>
        )}
        {acceptsGiftCard && (
          <View style={[styles.badge, { backgroundColor: colors.success }]}>
            <IconSymbol name="gift.fill" size={10} color="#fff" />
            <Text style={styles.badgeText}>Gift Card</Text>
          </View>
        )}
      </View>

      <View style={styles.experienceInfo}>
        <Text style={[styles.experienceName, { color: colors.foreground }]} numberOfLines={1}>
          {name}
        </Text>
        
        <View style={styles.experienceMeta}>
          <View style={styles.ratingContainer}>
            <IconSymbol name="star.fill" size={14} color={colors.warning} />
            <Text style={[styles.ratingText, { color: colors.foreground }]}>
              {rating.toFixed(1)}
            </Text>
            <Text style={[styles.reviewCount, { color: colors.muted }]}>
              ({reviewCount})
            </Text>
          </View>
          <Text style={[styles.priceText, { color: colors.primary }]}>
            {'$'.repeat(priceTier)}
          </Text>
        </View>

        <View style={styles.experienceDetails}>
          {cuisine && (
            <Text style={[styles.cuisineText, { color: colors.muted }]} numberOfLines={1}>
              {cuisine}
            </Text>
          )}
          {category && !cuisine && (
            <Text style={[styles.cuisineText, { color: colors.muted }]}>
              {category.charAt(0).toUpperCase() + category.slice(1)}
            </Text>
          )}
        </View>

        <View style={styles.addressRow}>
          <IconSymbol name="location.fill" size={12} color={colors.muted} />
          <Text style={[styles.addressText, { color: colors.muted }]} numberOfLines={1}>
            {address}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

function ExperienceDetailModal({
  experience,
  visible,
  onClose,
  onBook,
}: {
  experience: CombinedExperience | null;
  visible: boolean;
  onClose: () => void;
  onBook: () => void;
}) {
  const colors = useColors();
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [partySize, setPartySize] = useState(2);

  if (!experience) return null;

  const name = experience.name;
  const rating = experience.rating;
  const reviewCount = experience.reviewCount;
  const photos = experience.photos;
  const priceTier = 'priceTier' in experience ? experience.priceTier : experience.priceRange;
  const description = 'description' in experience ? experience.description : '';
  const address = 'address' in experience ? experience.address : '';
  const features = 'features' in experience ? experience.features : [];
  const acceptsGiftCard = 'acceptsGiftCard' in experience ? experience.acceptsGiftCard : experience.acceptsGiftCards;
  const isOpenTable = 'openTableUrl' in experience;

  const availableTimes = ['5:00 PM', '5:30 PM', '6:00 PM', '6:30 PM', '7:00 PM', '7:30 PM', '8:00 PM', '8:30 PM'];

  const availableDates = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() + i);
    return {
      date: date.toISOString().split('T')[0],
      label: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
    };
  });

  const estimatedCost = priceTier === 1 ? '$25-40' : priceTier === 2 ? '$40-75' : priceTier === 3 ? '$75-150' : '$150+';

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
        <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
          {/* Photo */}
          <View style={styles.modalPhotoContainer}>
            <Image
              source={{ uri: photos[0] }}
              style={styles.modalPhoto}
              contentFit="cover"
            />
            <Pressable
              style={[styles.closeButton, { backgroundColor: 'rgba(0,0,0,0.5)' }]}
              onPress={onClose}
            >
              <IconSymbol name="xmark" size={20} color="#fff" />
            </Pressable>
            
            {/* Photo count indicator */}
            {photos.length > 1 && (
              <View style={styles.photoCount}>
                <IconSymbol name="camera.fill" size={12} color="#fff" />
                <Text style={styles.photoCountText}>{photos.length}</Text>
              </View>
            )}
          </View>

          <View style={styles.modalContent}>
            {/* Header */}
            <View style={styles.modalHeader}>
              <Text style={[styles.modalName, { color: colors.foreground }]}>{name}</Text>
              <View style={styles.modalMeta}>
                <View style={styles.ratingContainer}>
                  <IconSymbol name="star.fill" size={16} color={colors.warning} />
                  <Text style={[styles.modalRating, { color: colors.foreground }]}>
                    {rating.toFixed(1)}
                  </Text>
                  <Text style={[styles.modalReviews, { color: colors.muted }]}>
                    ({reviewCount} reviews)
                  </Text>
                </View>
                <Text style={[styles.modalPrice, { color: colors.primary }]}>
                  {'$'.repeat(priceTier)}
                </Text>
              </View>
            </View>

            {/* Badges */}
            <View style={styles.modalBadges}>
              {acceptsGiftCard && (
                <View style={[styles.modalBadge, { backgroundColor: colors.success + '15' }]}>
                  <IconSymbol name="gift.fill" size={14} color={colors.success} />
                  <Text style={[styles.modalBadgeText, { color: colors.success }]}>
                    Accepts Gift Cards
                  </Text>
                </View>
              )}
              {isOpenTable && (
                <View style={[styles.modalBadge, { backgroundColor: '#DA3743' + '15' }]}>
                  <Text style={[styles.modalBadgeText, { color: '#DA3743' }]}>
                    OpenTable Partner
                  </Text>
                </View>
              )}
            </View>

            {/* Address */}
            <View style={[styles.modalSection, { borderTopColor: colors.border }]}>
              <View style={styles.addressContainer}>
                <IconSymbol name="location.fill" size={18} color={colors.primary} />
                <Text style={[styles.modalAddress, { color: colors.foreground }]}>{address}</Text>
              </View>
            </View>

            {/* Description */}
            {description && (
              <View style={[styles.modalSection, { borderTopColor: colors.border }]}>
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>About</Text>
                <Text style={[styles.modalDescription, { color: colors.muted }]}>{description}</Text>
              </View>
            )}

            {/* Features */}
            {features && features.length > 0 && (
              <View style={[styles.modalSection, { borderTopColor: colors.border }]}>
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Features</Text>
                <View style={styles.featureGrid}>
                  {features?.map((feature, i) => (
                    <View key={i} style={[styles.featureTag, { backgroundColor: colors.surface }]}>
                      <Text style={[styles.featureText, { color: colors.foreground }]}>{feature}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Party Size */}
            <View style={[styles.modalSection, { borderTopColor: colors.border }]}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Party Size</Text>
              <View style={styles.partySizeContainer}>
                {[2, 3, 4, 5, 6].map((size) => (
                  <Pressable
                    key={size}
                    style={[
                      styles.partySizeOption,
                      { backgroundColor: colors.surface, borderColor: colors.border },
                      partySize === size && { backgroundColor: colors.primary + '15', borderColor: colors.primary },
                    ]}
                    onPress={() => {
                      setPartySize(size);
                      if (Platform.OS !== 'web') {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      }
                    }}
                  >
                    <Text style={[
                      styles.partySizeText,
                      { color: colors.foreground },
                      partySize === size && { color: colors.primary },
                    ]}>
                      {size}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {/* Date Selection */}
            <View style={[styles.modalSection, { borderTopColor: colors.border }]}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Select Date</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.dateGrid}>
                  {availableDates.map((d) => (
                    <Pressable
                      key={d.date}
                      style={[
                        styles.dateOption,
                        { backgroundColor: colors.surface, borderColor: colors.border },
                        selectedDate === d.date && { backgroundColor: colors.primary + '15', borderColor: colors.primary },
                      ]}
                      onPress={() => {
                        setSelectedDate(d.date);
                        if (Platform.OS !== 'web') {
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        }
                      }}
                    >
                      <Text style={[
                        styles.dateText,
                        { color: colors.foreground },
                        selectedDate === d.date && { color: colors.primary },
                      ]}>
                        {d.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </ScrollView>
            </View>

            {/* Time Selection */}
            {selectedDate && (
              <View style={[styles.modalSection, { borderTopColor: colors.border }]}>
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Select Time</Text>
                <View style={styles.timeGrid}>
                  {availableTimes.map((time) => (
                    <Pressable
                      key={time}
                      style={[
                        styles.timeOption,
                        { backgroundColor: colors.surface, borderColor: colors.border },
                        selectedTime === time && { backgroundColor: colors.primary + '15', borderColor: colors.primary },
                      ]}
                      onPress={() => {
                        setSelectedTime(time);
                        if (Platform.OS !== 'web') {
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        }
                      }}
                    >
                      <Text style={[
                        styles.timeText,
                        { color: colors.foreground },
                        selectedTime === time && { color: colors.primary },
                      ]}>
                        {time}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            )}

            {/* Budget Info */}
            <View style={[styles.budgetInfo, { backgroundColor: colors.primary + '10', borderColor: colors.primary }]}>
              <IconSymbol name="shield.fill" size={20} color={colors.primary} />
              <View style={styles.budgetInfoText}>
                <Text style={[styles.budgetInfoTitle, { color: colors.primary }]}>Budget Protected</Text>
                <Text style={[styles.budgetInfoDesc, { color: colors.muted }]}>
                  Pre-pay with a gift card to control your date budget. Estimated cost: {estimatedCost} per person.
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>

        {/* Book Button */}
        <View style={[styles.modalFooter, { backgroundColor: colors.background, borderTopColor: colors.border }]}>
          <View style={styles.footerInfo}>
            <Text style={[styles.footerLabel, { color: colors.muted }]}>Est. total for {partySize}</Text>
            <Text style={[styles.footerPrice, { color: colors.foreground }]}>
              {estimatedCost}
            </Text>
          </View>
          <Pressable
            style={[
              styles.bookButton,
              { backgroundColor: selectedDate && selectedTime ? colors.primary : colors.muted },
            ]}
            onPress={onBook}
            disabled={!selectedDate || !selectedTime}
          >
            <Text style={styles.bookButtonText}>
              {selectedDate && selectedTime ? 'Select for Date' : 'Select Date & Time'}
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

export default function ExperiencesScreen() {
  const colors = useColors();
  const { state } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ExperienceCategory | 'all'>('all');
  const [selectedPrice, setSelectedPrice] = useState<string>('all');
  const [selectedExperience, setSelectedExperience] = useState<CombinedExperience | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  // Combine app experiences with OpenTable restaurants
  const allExperiences = useMemo(() => {
    const appExperiences = state.experiences;
    return [...appExperiences, ...MOCK_RESTAURANTS];
  }, [state.experiences]);

  const filteredExperiences = useMemo(() => {
    return allExperiences.filter((exp) => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const name = exp.name.toLowerCase();
        const cuisine = 'cuisine' in exp ? exp.cuisine?.toLowerCase() || '' : '';
        const category = 'category' in exp ? exp.category?.toLowerCase() || '' : '';
        if (!name.includes(query) && !cuisine.includes(query) && !category.includes(query)) {
          return false;
        }
      }

      // Category filter
      if (selectedCategory !== 'all') {
        if ('category' in exp && exp.category !== selectedCategory) {
          return false;
        }
        if ('priceRange' in exp) {
          // OpenTable restaurants default to dinner
          if (selectedCategory !== 'dinner') {
            return false;
          }
        }
      }

      // Price filter
      if (selectedPrice !== 'all') {
        const priceTier = 'priceTier' in exp ? exp.priceTier : exp.priceRange;
        if (priceTier !== parseInt(selectedPrice)) {
          return false;
        }
      }

      return true;
    });
  }, [allExperiences, searchQuery, selectedCategory, selectedPrice]);

  const handleExperiencePress = (experience: CombinedExperience) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setSelectedExperience(experience);
  };

  const renderExperience = ({ item }: { item: CombinedExperience }) => (
    <ExperienceCard
      experience={item}
      onPress={() => handleExperiencePress(item)}
      isOpenTable={'openTableUrl' in item}
    />
  );

  return (
    <ScreenContainer>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Experiences</Text>
        <Text style={[styles.headerSubtitle, { color: colors.muted }]}>
          Curated date spots powered by OpenTable
        </Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={[styles.searchBar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <IconSymbol name="sparkles" size={18} color={colors.muted} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            placeholder="Search restaurants, bars, cafes..."
            placeholderTextColor={colors.muted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery('')}>
              <IconSymbol name="xmark" size={16} color={colors.muted} />
            </Pressable>
          )}
        </View>
        <Pressable
          style={[
            styles.filterButton, 
            { backgroundColor: colors.surface, borderColor: colors.border },
            showFilters && { backgroundColor: colors.primary + '15', borderColor: colors.primary },
          ]}
          onPress={() => setShowFilters(!showFilters)}
        >
          <IconSymbol name="slider.horizontal.3" size={20} color={showFilters ? colors.primary : colors.foreground} />
        </Pressable>
      </View>

      {/* Category Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryScroll}
        contentContainerStyle={styles.categoryContainer}
      >
        {CATEGORIES.map((cat) => (
          <Pressable
            key={cat.key}
            style={[
              styles.categoryTab,
              { backgroundColor: colors.surface, borderColor: colors.border },
              selectedCategory === cat.key && { backgroundColor: colors.primary + '15', borderColor: colors.primary },
            ]}
            onPress={() => {
              setSelectedCategory(cat.key);
              if (Platform.OS !== 'web') {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }
            }}
          >
            <IconSymbol
              name={cat.icon as any}
              size={16}
              color={selectedCategory === cat.key ? colors.primary : colors.muted}
            />
            <Text style={[
              styles.categoryText,
              { color: colors.foreground },
              selectedCategory === cat.key && { color: colors.primary },
            ]}>
              {cat.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Price Filters */}
      {showFilters && (
        <View style={[styles.priceFilters, { backgroundColor: colors.surface }]}>
          <Text style={[styles.filterLabel, { color: colors.foreground }]}>Price Range</Text>
          <View style={styles.priceOptions}>
            {PRICE_FILTERS.map((price) => (
              <Pressable
                key={price.id}
                style={[
                  styles.priceOption,
                  { borderColor: colors.border },
                  selectedPrice === price.id && { backgroundColor: colors.primary + '15', borderColor: colors.primary },
                ]}
                onPress={() => {
                  setSelectedPrice(price.id);
                  if (Platform.OS !== 'web') {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }
                }}
              >
                <Text style={[
                  styles.priceOptionText,
                  { color: colors.foreground },
                  selectedPrice === price.id && { color: colors.primary },
                ]}>
                  {price.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}

      {/* Results Count */}
      <View style={styles.resultsHeader}>
        <Text style={[styles.resultsCount, { color: colors.muted }]}>
          {filteredExperiences.length} experiences found
        </Text>
      </View>

      {/* Experience List */}
      <FlatList
        data={filteredExperiences}
        renderItem={renderExperience}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.experienceRow}
        contentContainerStyle={styles.experienceList}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <IconSymbol name="sparkles" size={48} color={colors.muted} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No experiences found</Text>
            <Text style={[styles.emptySubtitle, { color: colors.muted }]}>
              Try adjusting your filters or search
            </Text>
          </View>
        }
      />

      {/* Experience Detail Modal */}
      <ExperienceDetailModal
        experience={selectedExperience}
        visible={selectedExperience !== null}
        onClose={() => setSelectedExperience(null)}
        onBook={() => {
          if (Platform.OS !== 'web') {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          }
          setSelectedExperience(null);
        }}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
  },
  headerSubtitle: {
    fontSize: 14,
    marginTop: 4,
  },
  searchContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 10,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: 44,
    borderRadius: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
  },
  filterButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  categoryScroll: {
    marginTop: 16,
  },
  categoryContainer: {
    paddingHorizontal: 16,
    gap: 8,
  },
  categoryTab: {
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
    fontSize: 13,
    fontWeight: '500',
  },
  priceFilters: {
    marginHorizontal: 16,
    marginTop: 12,
    padding: 14,
    borderRadius: 12,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 10,
  },
  priceOptions: {
    flexDirection: 'row',
    gap: 8,
  },
  priceOption: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  priceOptionText: {
    fontSize: 13,
    fontWeight: '500',
  },
  resultsHeader: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  resultsCount: {
    fontSize: 13,
  },
  experienceList: {
    paddingHorizontal: 12,
    paddingBottom: 100,
  },
  experienceRow: {
    justifyContent: 'space-between',
  },
  experienceCard: {
    width: '48%',
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 12,
  },
  experienceImage: {
    width: '100%',
    aspectRatio: 1,
  },
  badgeContainer: {
    position: 'absolute',
    top: 8,
    left: 8,
    flexDirection: 'row',
    gap: 4,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '600',
    color: '#fff',
  },
  experienceInfo: {
    padding: 12,
  },
  experienceName: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  experienceMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 13,
    fontWeight: '600',
  },
  reviewCount: {
    fontSize: 12,
  },
  priceText: {
    fontSize: 13,
    fontWeight: '600',
  },
  experienceDetails: {
    marginBottom: 4,
  },
  cuisineText: {
    fontSize: 12,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  addressText: {
    fontSize: 11,
    flex: 1,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  emptySubtitle: {
    fontSize: 14,
  },
  // Modal styles
  modalContainer: {
    flex: 1,
  },
  modalPhotoContainer: {
    height: 280,
  },
  modalPhoto: {
    width: '100%',
    height: '100%',
  },
  closeButton: {
    position: 'absolute',
    top: 50,
    left: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoCount: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  photoCountText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  modalContent: {
    padding: 20,
  },
  modalHeader: {
    marginBottom: 12,
  },
  modalName: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
  },
  modalMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalRating: {
    fontSize: 15,
    fontWeight: '600',
  },
  modalReviews: {
    fontSize: 14,
  },
  modalPrice: {
    fontSize: 16,
    fontWeight: '600',
  },
  modalBadges: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  modalBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  modalBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  modalSection: {
    paddingTop: 16,
    marginTop: 16,
    borderTopWidth: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
  },
  addressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalAddress: {
    fontSize: 15,
    flex: 1,
  },
  modalDescription: {
    fontSize: 14,
    lineHeight: 22,
  },
  featureGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  featureTag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  featureText: {
    fontSize: 13,
  },
  partySizeContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  partySizeOption: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  partySizeText: {
    fontSize: 16,
    fontWeight: '600',
  },
  dateGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  dateOption: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  dateText: {
    fontSize: 13,
    fontWeight: '500',
  },
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  timeOption: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  timeText: {
    fontSize: 13,
    fontWeight: '500',
  },
  budgetInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 20,
  },
  budgetInfoText: {
    flex: 1,
  },
  budgetInfoTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  budgetInfoDesc: {
    fontSize: 13,
    lineHeight: 20,
  },
  modalFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    paddingBottom: 32,
    borderTopWidth: 1,
  },
  footerInfo: {
    gap: 2,
  },
  footerLabel: {
    fontSize: 12,
  },
  footerPrice: {
    fontSize: 18,
    fontWeight: '700',
  },
  bookButton: {
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 12,
  },
  bookButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
});
