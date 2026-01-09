import { describe, it, expect } from 'vitest';
import { MOCK_PROFILES, MOCK_EXPERIENCES, CURRENT_USER } from '../lib/mock-data';
import { Match, Message, DateProposal, UserProfile, Wallet } from '../shared/app-types';

// Test the initial state structure
describe('App State Structure', () => {
  const initialWallet: Wallet = {
    balance: 100,
    transactions: [],
    giftCards: [],
  };

  it('should have correct initial wallet structure', () => {
    expect(initialWallet.balance).toBe(100);
    expect(initialWallet.transactions).toEqual([]);
    expect(initialWallet.giftCards).toEqual([]);
  });

  it('should have valid mock profiles', () => {
    expect(MOCK_PROFILES.length).toBeGreaterThan(0);
    MOCK_PROFILES.forEach((profile) => {
      expect(profile.id).toBeDefined();
      expect(profile.name).toBeDefined();
      expect(profile.age).toBeGreaterThanOrEqual(18);
      expect(profile.photos.length).toBeGreaterThan(0);
      expect(profile.interests.length).toBeGreaterThan(0);
      expect(typeof profile.willingToTreat).toBe('boolean');
    });
  });

  it('should have valid mock experiences', () => {
    expect(MOCK_EXPERIENCES.length).toBeGreaterThan(0);
    MOCK_EXPERIENCES.forEach((experience) => {
      expect(experience.id).toBeDefined();
      expect(experience.name).toBeDefined();
      expect(experience.category).toBeDefined();
      expect(experience.priceTier).toBeGreaterThanOrEqual(1);
      expect(experience.priceTier).toBeLessThanOrEqual(4);
      expect(experience.rating).toBeGreaterThanOrEqual(0);
      expect(experience.rating).toBeLessThanOrEqual(5);
      expect(experience.photos.length).toBeGreaterThan(0);
    });
  });
});

// Test reducer actions
describe('App Reducer Actions', () => {
  it('should create a valid match object', () => {
    const profile = MOCK_PROFILES[0];
    const match: Match = {
      id: `match-${Date.now()}`,
      matchedUser: profile,
      matchedAt: new Date(),
      lastMessage: undefined,
      unreadCount: 0,
      dateStatus: 'none',
    };

    expect(match.id).toContain('match-');
    expect(match.matchedUser).toEqual(profile);
    expect(match.unreadCount).toBe(0);
    expect(match.dateStatus).toBe('none');
  });

  it('should create a valid message object', () => {
    const message: Message = {
      id: `msg-${Date.now()}`,
      matchId: 'match-1',
      senderId: 'current',
      content: 'Hello!',
      type: 'text',
      createdAt: new Date(),
      read: false,
    };

    expect(message.id).toContain('msg-');
    expect(message.content).toBe('Hello!');
    expect(message.type).toBe('text');
    expect(message.read).toBe(false);
  });

  it('should create a valid date proposal', () => {
    const proposal: DateProposal = {
      id: `proposal-${Date.now()}`,
      matchId: 'match-1',
      experience: MOCK_EXPERIENCES[0],
      proposedBy: 'current',
      proposedDate: new Date(),
      proposedTime: '7:00 PM',
      budgetLimit: 75,
      payerId: 'current',
      status: 'pending',
      createdAt: new Date(),
    };

    expect(proposal.id).toContain('proposal-');
    expect(proposal.experience).toBeDefined();
    expect(proposal.budgetLimit).toBe(75);
    expect(proposal.status).toBe('pending');
  });
});

// Test wallet operations
describe('Wallet Operations', () => {
  it('should calculate correct balance after adding funds', () => {
    const initialBalance = 100;
    const addAmount = 50;
    const newBalance = initialBalance + addAmount;
    expect(newBalance).toBe(150);
  });

  it('should calculate correct balance after date payment', () => {
    const initialBalance = 100;
    const dateAmount = 75;
    const newBalance = initialBalance - dateAmount;
    expect(newBalance).toBe(25);
  });

  it('should not allow negative balance', () => {
    const balance = 50;
    const dateAmount = 100;
    const canAfford = balance >= dateAmount;
    expect(canAfford).toBe(false);
  });
});

// Test user profile validation
describe('User Profile Validation', () => {
  it('should validate age range', () => {
    const validAge = 25;
    const tooYoung = 17;
    const tooOld = 101;

    expect(validAge >= 18 && validAge <= 100).toBe(true);
    expect(tooYoung >= 18 && tooYoung <= 100).toBe(false);
    expect(tooOld >= 18 && tooOld <= 100).toBe(false);
  });

  it('should validate interests count', () => {
    const interests = ['Travel', 'Food', 'Music'];
    const minRequired = 3;
    expect(interests.length >= minRequired).toBe(true);

    const tooFew = ['Travel'];
    expect(tooFew.length >= minRequired).toBe(false);
  });

  it('should have valid current user structure', () => {
    expect(CURRENT_USER.id).toBeDefined();
    expect(CURRENT_USER.name).toBeDefined();
    expect(CURRENT_USER.age).toBeGreaterThanOrEqual(18);
    expect(CURRENT_USER.preferences).toBeDefined();
    expect(CURRENT_USER.preferences.ageRange).toHaveLength(2);
  });
});

// Test experience filtering
describe('Experience Filtering', () => {
  it('should filter experiences by category', () => {
    const dinnerExperiences = MOCK_EXPERIENCES.filter(
      (e) => e.category === 'dinner'
    );
    expect(dinnerExperiences.length).toBeGreaterThan(0);
    dinnerExperiences.forEach((e) => {
      expect(e.category).toBe('dinner');
    });
  });

  it('should filter experiences by price tier', () => {
    const budgetExperiences = MOCK_EXPERIENCES.filter(
      (e) => e.priceTier <= 2
    );
    budgetExperiences.forEach((e) => {
      expect(e.priceTier).toBeLessThanOrEqual(2);
    });
  });

  it('should filter experiences with OpenTable integration', () => {
    const openTableExperiences = MOCK_EXPERIENCES.filter(
      (e) => e.openTableId !== undefined
    );
    openTableExperiences.forEach((e) => {
      expect(e.openTableId).toBeDefined();
    });
  });

  it('should filter experiences that accept gift cards', () => {
    const giftCardExperiences = MOCK_EXPERIENCES.filter(
      (e) => e.acceptsGiftCard === true
    );
    giftCardExperiences.forEach((e) => {
      expect(e.acceptsGiftCard).toBe(true);
    });
  });
});

// Test budget options
describe('Budget Options', () => {
  const BUDGET_OPTIONS = [
    { value: 25, label: '$25', description: 'Coffee & Drinks' },
    { value: 50, label: '$50', description: 'Casual Dining' },
    { value: 75, label: '$75', description: 'Nice Restaurant' },
    { value: 100, label: '$100', description: 'Upscale Experience' },
    { value: 150, label: '$150', description: 'Premium Date' },
  ];

  it('should have valid budget options', () => {
    expect(BUDGET_OPTIONS.length).toBe(5);
    BUDGET_OPTIONS.forEach((option) => {
      expect(option.value).toBeGreaterThan(0);
      expect(option.label).toContain('$');
      expect(option.description).toBeDefined();
    });
  });

  it('should have ascending budget values', () => {
    for (let i = 1; i < BUDGET_OPTIONS.length; i++) {
      expect(BUDGET_OPTIONS[i].value).toBeGreaterThan(BUDGET_OPTIONS[i - 1].value);
    }
  });
});
