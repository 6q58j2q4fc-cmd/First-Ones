// User Profile Types
export interface UserProfile {
  id: string;
  name: string;
  age: number;
  gender: 'male' | 'female' | 'non-binary';
  photos: string[];
  bio: string;
  interests: string[];
  location: {
    city: string;
    distance?: number;
  };
  willingToTreat: boolean;
  budgetPreference: 'budget' | 'moderate' | 'upscale';
  preferences: {
    ageRange: [number, number];
    distance: number;
    genderPreference: ('male' | 'female' | 'non-binary')[];
  };
  verified?: boolean;
  createdAt: Date;
}

// Match Types
export interface Match {
  id: string;
  matchedUser: UserProfile;
  matchedAt: Date;
  lastMessage?: string;
  lastMessageAt?: Date;
  unreadCount: number;
  dateStatus: 'none' | 'proposed' | 'confirmed' | 'completed';
}

// Experience/Venue Types
export type ExperienceCategory = 'dinner' | 'drinks' | 'coffee' | 'activity' | 'outdoor';

export interface Experience {
  id: string;
  name: string;
  category: ExperienceCategory;
  priceTier: 1 | 2 | 3 | 4;
  rating: number;
  reviewCount: number;
  photos: string[];
  address: string;
  cuisine?: string;
  openTableId?: string;
  acceptsGiftCard: boolean;
  description: string;
  features?: string[];
}

// Date Proposal Types
export type DateProposalStatus = 'pending' | 'accepted' | 'declined' | 'completed' | 'cancelled';

export interface DateProposal {
  id: string;
  matchId: string;
  experience: Experience;
  proposedBy: string;
  proposedDate: Date;
  proposedTime: string;
  budgetLimit: number;
  payerId: string;
  status: DateProposalStatus;
  giftCardId?: string;
  createdAt: Date;
}

// Message Types
export interface Message {
  id: string;
  matchId: string;
  senderId: string;
  content: string;
  type: 'text' | 'date_proposal' | 'date_response' | 'system';
  dateProposal?: DateProposal;
  createdAt: Date;
  read: boolean;
}

// Wallet Types
export type TransactionType = 'purchase' | 'date_payment' | 'refund' | 'expired';

export interface WalletTransaction {
  id: string;
  type: TransactionType;
  amount: number;
  date: Date;
  description: string;
  relatedDateId?: string;
  venueName?: string;
}

export interface GiftCard {
  id: string;
  balance: number;
  originalAmount: number;
  purchasedAt: Date;
  expiresAt: Date;
  status: 'active' | 'used' | 'expired' | 'reserved';
  reservedForDateId?: string;
}

export interface Wallet {
  balance: number;
  giftCards: GiftCard[];
  transactions: WalletTransaction[];
}

// Budget Options
export const BUDGET_OPTIONS = [
  { value: 25, label: '$25', description: 'Coffee & Light Bites' },
  { value: 50, label: '$50', description: 'Casual Dining' },
  { value: 75, label: '$75', description: 'Nice Restaurant' },
  { value: 100, label: '$100', description: 'Upscale Experience' },
  { value: 150, label: '$150+', description: 'Fine Dining' },
] as const;

// Interest Tags
export const INTEREST_TAGS = [
  'Travel', 'Foodie', 'Fitness', 'Music', 'Movies', 'Art', 'Reading',
  'Gaming', 'Hiking', 'Photography', 'Cooking', 'Dancing', 'Yoga',
  'Wine', 'Coffee', 'Dogs', 'Cats', 'Sports', 'Tech', 'Fashion',
] as const;

export type InterestTag = typeof INTEREST_TAGS[number];
export type BudgetOption = typeof BUDGET_OPTIONS[number];
