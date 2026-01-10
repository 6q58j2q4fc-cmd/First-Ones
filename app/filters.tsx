import { useState, useEffect } from 'react';
import {
  Text,
  View,
  Pressable,
  StyleSheet,
  ScrollView,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Slider from '@react-native-community/slider';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColors } from '@/hooks/use-colors';

interface FilterSettings {
  ageRange: [number, number];
  distance: number;
  showVerifiedOnly: boolean;
  showWillingToTreat: boolean;
  budgetPreference: ('budget' | 'moderate' | 'upscale')[];
  genderPreference: ('male' | 'female' | 'non-binary')[];
}

const DEFAULT_FILTERS: FilterSettings = {
  ageRange: [21, 45],
  distance: 25,
  showVerifiedOnly: false,
  showWillingToTreat: false,
  budgetPreference: ['budget', 'moderate', 'upscale'],
  genderPreference: ['male', 'female', 'non-binary'],
};

const FILTERS_KEY = '@discovery_filters';

export default function FiltersScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [filters, setFilters] = useState<FilterSettings>(DEFAULT_FILTERS);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    loadFilters();
  }, []);

  const loadFilters = async () => {
    try {
      const stored = await AsyncStorage.getItem(FILTERS_KEY);
      if (stored) {
        setFilters(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Error loading filters:', error);
    }
  };

  const saveFilters = async () => {
    try {
      await AsyncStorage.setItem(FILTERS_KEY, JSON.stringify(filters));
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      router.back();
    } catch (error) {
      console.error('Error saving filters:', error);
    }
  };

  const resetFilters = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    setFilters(DEFAULT_FILTERS);
    setHasChanges(true);
  };

  const updateFilter = <K extends keyof FilterSettings>(key: K, value: FilterSettings[K]) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setHasChanges(true);
  };

  const toggleArrayItem = <T extends string>(array: T[], item: T): T[] => {
    if (array.includes(item)) {
      return array.filter(i => i !== item);
    }
    return [...array, item];
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 8, borderBottomColor: colors.border }]}>
        <Pressable style={styles.headerButton} onPress={() => router.back()}>
          <Text style={[styles.headerButtonText, { color: colors.muted }]}>Cancel</Text>
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Filters</Text>
        <Pressable style={styles.headerButton} onPress={resetFilters}>
          <Text style={[styles.headerButtonText, { color: colors.primary }]}>Reset</Text>
        </Pressable>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Age Range */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Age Range</Text>
            <Text style={[styles.sectionValue, { color: colors.primary }]}>
              {filters.ageRange[0]} - {filters.ageRange[1]}
            </Text>
          </View>
          <View style={styles.sliderContainer}>
            <Text style={[styles.sliderLabel, { color: colors.muted }]}>Min: {filters.ageRange[0]}</Text>
            <Slider
              style={styles.slider}
              minimumValue={18}
              maximumValue={filters.ageRange[1] - 1}
              step={1}
              value={filters.ageRange[0]}
              onValueChange={(value: number) => updateFilter('ageRange', [Math.round(value), filters.ageRange[1]])}
              minimumTrackTintColor={colors.primary}
              maximumTrackTintColor={colors.border}
              thumbTintColor={colors.primary}
            />
          </View>
          <View style={styles.sliderContainer}>
            <Text style={[styles.sliderLabel, { color: colors.muted }]}>Max: {filters.ageRange[1]}</Text>
            <Slider
              style={styles.slider}
              minimumValue={filters.ageRange[0] + 1}
              maximumValue={65}
              step={1}
              value={filters.ageRange[1]}
              onValueChange={(value: number) => updateFilter('ageRange', [filters.ageRange[0], Math.round(value)])}
              minimumTrackTintColor={colors.primary}
              maximumTrackTintColor={colors.border}
              thumbTintColor={colors.primary}
            />
          </View>
        </View>

        {/* Distance */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Maximum Distance</Text>
            <Text style={[styles.sectionValue, { color: colors.primary }]}>
              {filters.distance} mi
            </Text>
          </View>
          <Slider
            style={styles.slider}
            minimumValue={1}
            maximumValue={100}
            step={1}
            value={filters.distance}
            onValueChange={(value: number) => updateFilter('distance', Math.round(value))}
            minimumTrackTintColor={colors.primary}
            maximumTrackTintColor={colors.border}
            thumbTintColor={colors.primary}
          />
          <View style={styles.sliderLabels}>
            <Text style={[styles.sliderEndLabel, { color: colors.muted }]}>1 mi</Text>
            <Text style={[styles.sliderEndLabel, { color: colors.muted }]}>100 mi</Text>
          </View>
        </View>

        {/* Gender Preference */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Show Me</Text>
          <View style={styles.chipContainer}>
            {(['male', 'female', 'non-binary'] as const).map((gender) => (
              <Pressable
                key={gender}
                style={[
                  styles.chip,
                  { borderColor: colors.border },
                  filters.genderPreference.includes(gender) && { backgroundColor: colors.primary, borderColor: colors.primary },
                ]}
                onPress={() => {
                  if (Platform.OS !== 'web') {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }
                  updateFilter('genderPreference', toggleArrayItem(filters.genderPreference, gender));
                }}
              >
                <Text style={[
                  styles.chipText,
                  { color: filters.genderPreference.includes(gender) ? '#fff' : colors.foreground },
                ]}>
                  {gender === 'non-binary' ? 'Non-binary' : gender.charAt(0).toUpperCase() + gender.slice(1)}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Budget Preference */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Budget Preference</Text>
          <View style={styles.chipContainer}>
            {(['budget', 'moderate', 'upscale'] as const).map((budget) => (
              <Pressable
                key={budget}
                style={[
                  styles.chip,
                  { borderColor: colors.border },
                  filters.budgetPreference.includes(budget) && { backgroundColor: colors.primary, borderColor: colors.primary },
                ]}
                onPress={() => {
                  if (Platform.OS !== 'web') {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }
                  updateFilter('budgetPreference', toggleArrayItem(filters.budgetPreference, budget));
                }}
              >
                <Text style={[
                  styles.chipText,
                  { color: filters.budgetPreference.includes(budget) ? '#fff' : colors.foreground },
                ]}>
                  {budget === 'budget' ? '$ Budget' : budget === 'moderate' ? '$$ Moderate' : '$$$ Upscale'}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Special Filters */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Special Filters</Text>
          
          <Pressable
            style={[styles.toggleRow, { borderBottomColor: colors.border }]}
            onPress={() => {
              if (Platform.OS !== 'web') {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }
              updateFilter('showVerifiedOnly', !filters.showVerifiedOnly);
            }}
          >
            <View style={styles.toggleContent}>
              <View style={[styles.toggleIcon, { backgroundColor: colors.primary + '15' }]}>
                <IconSymbol name="checkmark.seal.fill" size={20} color={colors.primary} />
              </View>
              <View>
                <Text style={[styles.toggleTitle, { color: colors.foreground }]}>Verified Only</Text>
                <Text style={[styles.toggleDescription, { color: colors.muted }]}>
                  Only show verified profiles
                </Text>
              </View>
            </View>
            <View style={[
              styles.toggle,
              { backgroundColor: filters.showVerifiedOnly ? colors.primary : colors.border },
            ]}>
              <View style={[
                styles.toggleKnob,
                { backgroundColor: '#fff' },
                filters.showVerifiedOnly && styles.toggleKnobActive,
              ]} />
            </View>
          </Pressable>

          <Pressable
            style={[styles.toggleRow, { borderBottomColor: colors.border }]}
            onPress={() => {
              if (Platform.OS !== 'web') {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }
              updateFilter('showWillingToTreat', !filters.showWillingToTreat);
            }}
          >
            <View style={styles.toggleContent}>
              <View style={[styles.toggleIcon, { backgroundColor: colors.success + '15' }]}>
                <IconSymbol name="gift.fill" size={20} color={colors.success} />
              </View>
              <View>
                <Text style={[styles.toggleTitle, { color: colors.foreground }]}>Willing to Treat</Text>
                <Text style={[styles.toggleDescription, { color: colors.muted }]}>
                  Only show people willing to pay
                </Text>
              </View>
            </View>
            <View style={[
              styles.toggle,
              { backgroundColor: filters.showWillingToTreat ? colors.primary : colors.border },
            ]}>
              <View style={[
                styles.toggleKnob,
                { backgroundColor: '#fff' },
                filters.showWillingToTreat && styles.toggleKnobActive,
              ]} />
            </View>
          </Pressable>
        </View>
      </ScrollView>

      {/* Apply Button */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + 16, borderTopColor: colors.border }]}>
        <Pressable
          style={({ pressed }) => [
            styles.applyButton,
            { backgroundColor: colors.primary },
            pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
          ]}
          onPress={saveFilters}
        >
          <Text style={styles.applyButtonText}>Apply Filters</Text>
        </Pressable>
      </View>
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
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  headerButton: {
    padding: 4,
  },
  headerButtonText: {
    fontSize: 15,
    fontWeight: '500',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  section: {
    padding: 20,
    borderBottomWidth: 8,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  sectionValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  sliderContainer: {
    marginBottom: 8,
  },
  sliderLabel: {
    fontSize: 13,
    marginBottom: 4,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: -8,
  },
  sliderEndLabel: {
    fontSize: 12,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 12,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '500',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  toggleContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  toggleIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleTitle: {
    fontSize: 15,
    fontWeight: '500',
  },
  toggleDescription: {
    fontSize: 12,
    marginTop: 2,
  },
  toggle: {
    width: 50,
    height: 30,
    borderRadius: 15,
    padding: 2,
    justifyContent: 'center',
  },
  toggleKnob: {
    width: 26,
    height: 26,
    borderRadius: 13,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  toggleKnobActive: {
    alignSelf: 'flex-end',
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
  },
  applyButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
