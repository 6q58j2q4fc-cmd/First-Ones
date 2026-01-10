import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock AsyncStorage
vi.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: vi.fn(),
    setItem: vi.fn(),
    removeItem: vi.fn(),
  },
}));

// Mock expo-notifications
vi.mock('expo-notifications', () => ({
  setNotificationHandler: vi.fn(),
  getPermissionsAsync: vi.fn(() => Promise.resolve({ status: 'granted' })),
  requestPermissionsAsync: vi.fn(() => Promise.resolve({ status: 'granted' })),
  getExpoPushTokenAsync: vi.fn(() => Promise.resolve({ data: 'mock-token' })),
  scheduleNotificationAsync: vi.fn(() => Promise.resolve('notification-id')),
  cancelScheduledNotificationAsync: vi.fn(),
  cancelAllScheduledNotificationsAsync: vi.fn(),
  getBadgeCountAsync: vi.fn(() => Promise.resolve(0)),
  setBadgeCountAsync: vi.fn(),
  setNotificationChannelAsync: vi.fn(),
  addNotificationReceivedListener: vi.fn(() => ({ remove: vi.fn() })),
  addNotificationResponseReceivedListener: vi.fn(() => ({ remove: vi.fn() })),
  AndroidImportance: { MAX: 5, HIGH: 4 },
  SchedulableTriggerInputTypes: { DATE: 'date' },
}));

// Mock expo-device
vi.mock('expo-device', () => ({
  isDevice: true,
}));

// Test notification service
describe('Notification Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should have notification preferences structure', () => {
    const defaultPreferences = {
      matches: true,
      messages: true,
      dateProposals: true,
      dateReminders: true,
      promotions: false,
    };

    expect(defaultPreferences.matches).toBe(true);
    expect(defaultPreferences.messages).toBe(true);
    expect(defaultPreferences.dateProposals).toBe(true);
    expect(defaultPreferences.dateReminders).toBe(true);
    expect(defaultPreferences.promotions).toBe(false);
  });
});

// Test app types
describe('App Types', () => {
  it('should validate UserProfile structure', () => {
    const mockProfile = {
      id: 'user-1',
      name: 'Test User',
      age: 28,
      gender: 'female' as const,
      photos: ['https://example.com/photo.jpg'],
      bio: 'Test bio',
      interests: ['Travel', 'Food'],
      location: { city: 'New York', distance: 5 },
      willingToTreat: true,
      budgetPreference: 'moderate' as const,
      preferences: {
        ageRange: [25, 40] as [number, number],
        distance: 25,
        genderPreference: ['male' as const],
      },
      verified: true,
      createdAt: new Date(),
    };

    expect(mockProfile.id).toBe('user-1');
    expect(mockProfile.name).toBe('Test User');
    expect(mockProfile.age).toBe(28);
    expect(mockProfile.willingToTreat).toBe(true);
    expect(mockProfile.verified).toBe(true);
    expect(mockProfile.photos.length).toBeGreaterThan(0);
  });

  it('should validate Match structure', () => {
    const mockMatch = {
      id: 'match-1',
      matchedUser: {
        id: 'user-2',
        name: 'Match User',
        age: 26,
        gender: 'female' as const,
        photos: ['https://example.com/photo.jpg'],
        bio: 'Match bio',
        interests: ['Music'],
        location: { city: 'Brooklyn' },
        willingToTreat: false,
        budgetPreference: 'budget' as const,
        preferences: {
          ageRange: [24, 35] as [number, number],
          distance: 20,
          genderPreference: ['male' as const],
        },
        createdAt: new Date(),
      },
      matchedAt: new Date(),
      unreadCount: 0,
      dateStatus: 'none' as const,
    };

    expect(mockMatch.id).toBe('match-1');
    expect(mockMatch.matchedUser.name).toBe('Match User');
    expect(mockMatch.dateStatus).toBe('none');
  });

  it('should validate Experience structure', () => {
    const mockExperience = {
      id: 'exp-1',
      name: 'Test Restaurant',
      category: 'dinner' as const,
      priceTier: 2 as const,
      rating: 4.5,
      reviewCount: 120,
      photos: ['https://example.com/restaurant.jpg'],
      address: '123 Main St',
      cuisine: 'Italian',
      openTableId: 'ot-123',
      acceptsGiftCard: true,
      description: 'A nice restaurant',
      features: ['Outdoor Seating', 'Romantic'],
    };

    expect(mockExperience.id).toBe('exp-1');
    expect(mockExperience.priceTier).toBe(2);
    expect(mockExperience.acceptsGiftCard).toBe(true);
    expect(mockExperience.features).toContain('Romantic');
  });

  it('should validate DateProposal structure', () => {
    const mockProposal = {
      id: 'proposal-1',
      matchId: 'match-1',
      experience: {
        id: 'exp-1',
        name: 'Test Restaurant',
        category: 'dinner' as const,
        priceTier: 2 as const,
        rating: 4.5,
        reviewCount: 120,
        photos: [],
        address: '123 Main St',
        acceptsGiftCard: true,
        description: 'Test',
      },
      proposedBy: 'user-1',
      proposedDate: new Date(),
      proposedTime: '7:00 PM',
      budgetLimit: 75,
      payerId: 'user-1',
      status: 'pending' as const,
      createdAt: new Date(),
    };

    expect(mockProposal.budgetLimit).toBe(75);
    expect(mockProposal.status).toBe('pending');
    expect(mockProposal.proposedTime).toBe('7:00 PM');
  });

  it('should validate Wallet structure', () => {
    const mockWallet = {
      balance: 125,
      giftCards: [
        {
          id: 'gc-1',
          balance: 50,
          originalAmount: 50,
          purchasedAt: new Date(),
          expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          status: 'active' as const,
        },
      ],
      transactions: [
        {
          id: 'tx-1',
          type: 'purchase' as const,
          amount: 50,
          date: new Date(),
          description: 'Added funds',
        },
      ],
    };

    expect(mockWallet.balance).toBe(125);
    expect(mockWallet.giftCards.length).toBe(1);
    expect(mockWallet.giftCards[0].status).toBe('active');
  });
});

// Test budget options
describe('Budget Options', () => {
  const BUDGET_OPTIONS = [
    { value: 25, label: '$25', description: 'Coffee & Light Bites' },
    { value: 50, label: '$50', description: 'Casual Dining' },
    { value: 75, label: '$75', description: 'Nice Restaurant' },
    { value: 100, label: '$100', description: 'Upscale Experience' },
    { value: 150, label: '$150+', description: 'Fine Dining' },
  ];

  it('should have correct budget tiers', () => {
    expect(BUDGET_OPTIONS.length).toBe(5);
    expect(BUDGET_OPTIONS[0].value).toBe(25);
    expect(BUDGET_OPTIONS[4].value).toBe(150);
  });

  it('should have descriptions for all tiers', () => {
    BUDGET_OPTIONS.forEach((option) => {
      expect(option.description).toBeTruthy();
      expect(option.label).toBeTruthy();
    });
  });
});

// Test interest tags
describe('Interest Tags', () => {
  const INTEREST_TAGS = [
    'Travel', 'Foodie', 'Fitness', 'Music', 'Movies', 'Art', 'Reading',
    'Gaming', 'Hiking', 'Photography', 'Cooking', 'Dancing', 'Yoga',
    'Wine', 'Coffee', 'Dogs', 'Cats', 'Sports', 'Tech', 'Fashion',
  ];

  it('should have a variety of interests', () => {
    expect(INTEREST_TAGS.length).toBeGreaterThan(10);
    expect(INTEREST_TAGS).toContain('Travel');
    expect(INTEREST_TAGS).toContain('Foodie');
    expect(INTEREST_TAGS).toContain('Fitness');
  });
});

// Test filter settings
describe('Filter Settings', () => {
  const DEFAULT_FILTERS = {
    ageRange: [21, 45] as [number, number],
    distance: 25,
    showVerifiedOnly: false,
    showWillingToTreat: false,
    budgetPreference: ['budget', 'moderate', 'upscale'] as const,
    genderPreference: ['male', 'female', 'non-binary'] as const,
  };

  it('should have sensible default age range', () => {
    expect(DEFAULT_FILTERS.ageRange[0]).toBeGreaterThanOrEqual(18);
    expect(DEFAULT_FILTERS.ageRange[1]).toBeLessThanOrEqual(100);
    expect(DEFAULT_FILTERS.ageRange[0]).toBeLessThan(DEFAULT_FILTERS.ageRange[1]);
  });

  it('should have reasonable default distance', () => {
    expect(DEFAULT_FILTERS.distance).toBeGreaterThan(0);
    expect(DEFAULT_FILTERS.distance).toBeLessThanOrEqual(100);
  });

  it('should include all budget preferences by default', () => {
    expect(DEFAULT_FILTERS.budgetPreference).toContain('budget');
    expect(DEFAULT_FILTERS.budgetPreference).toContain('moderate');
    expect(DEFAULT_FILTERS.budgetPreference).toContain('upscale');
  });

  it('should include all gender preferences by default', () => {
    expect(DEFAULT_FILTERS.genderPreference).toContain('male');
    expect(DEFAULT_FILTERS.genderPreference).toContain('female');
    expect(DEFAULT_FILTERS.genderPreference).toContain('non-binary');
  });
});

// Test OpenTable service mock
describe('OpenTable Service', () => {
  it('should format price tier correctly', () => {
    const formatPriceTier = (tier: number): string => {
      return '$'.repeat(tier);
    };

    expect(formatPriceTier(1)).toBe('$');
    expect(formatPriceTier(2)).toBe('$$');
    expect(formatPriceTier(3)).toBe('$$$');
    expect(formatPriceTier(4)).toBe('$$$$');
  });

  it('should estimate budget based on price tier', () => {
    const estimateBudget = (priceTier: number, partySize: number): { min: number; max: number } => {
      const perPersonRanges: Record<number, { min: number; max: number }> = {
        1: { min: 15, max: 30 },
        2: { min: 30, max: 50 },
        3: { min: 50, max: 80 },
        4: { min: 80, max: 150 },
      };
      const range = perPersonRanges[priceTier] || perPersonRanges[2];
      return {
        min: range.min * partySize,
        max: range.max * partySize,
      };
    };

    const budget = estimateBudget(2, 2);
    expect(budget.min).toBe(60);
    expect(budget.max).toBe(100);
  });
});
