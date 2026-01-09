# First Ones - Mobile App Design Document

## App Concept
"First Ones" (as in "first one's on me") is a dating app that revolutionizes first dates by allowing users to pre-pay for curated experiences. This removes financial barriers for men, allows successful women to stand out, and prevents dating fraud through budget-controlled gift card payments.

---

## Color Palette

| Token | Light Mode | Dark Mode | Usage |
|-------|------------|-----------|-------|
| **primary** | #E63946 | #FF6B6B | Brand red - buttons, accents, hearts |
| **background** | #FFFBF7 | #1A1A2E | Warm cream / deep navy |
| **surface** | #FFF5EE | #252542 | Cards, elevated surfaces |
| **foreground** | #2D3436 | #F8F9FA | Primary text |
| **muted** | #6C757D | #ADB5BD | Secondary text |
| **border** | #E9ECEF | #3D3D5C | Dividers, borders |
| **success** | #2ECC71 | #4ADE80 | Match confirmed, payment success |
| **warning** | #F39C12 | #FBBF24 | Pending states |
| **error** | #E74C3C | #F87171 | Errors, unmatch |
| **accent** | #9B59B6 | #A78BFA | Premium features, gift cards |

---

## Screen List

### 1. Onboarding Flow
- **Splash Screen** - App logo with tagline "First One's On Me"
- **Welcome Screen** - Value proposition carousel (3 slides)
- **Sign Up / Login Screen** - OAuth login options

### 2. Profile Setup (New Users)
- **Basic Info Screen** - Name, age, gender, location
- **Photo Upload Screen** - Add 3-6 photos
- **Bio & Interests Screen** - About me, interests tags
- **Dating Preferences Screen** - Age range, distance, gender preference
- **Budget Preference Screen** - Set comfortable spending range for dates

### 3. Main Tab Navigation
- **Discover Tab** - Browse potential matches with swipe cards
- **Matches Tab** - View mutual matches and conversations
- **Experiences Tab** - Browse curated date experiences
- **Wallet Tab** - Gift card balance, payment history
- **Profile Tab** - Edit profile, settings

### 4. Discovery & Matching
- **Profile Card View** - Swipeable cards showing user photos, name, age, bio
- **Profile Detail Screen** - Full profile with all photos, interests, "willing to treat" badge
- **Match Popup** - Celebration when mutual match occurs

### 5. Experiences & Booking
- **Experience List Screen** - Categories: Dinner, Drinks, Coffee, Activities
- **Experience Detail Screen** - Restaurant/venue info, price tier, photos, reviews
- **Budget Selection Screen** - Choose spending limit ($25, $50, $75, $100+)
- **Booking Confirmation Screen** - Date, time, experience, who's paying

### 6. Messaging & Date Planning
- **Chat List Screen** - All active conversations
- **Chat Detail Screen** - Messages with date planning features
- **Propose Date Sheet** - Select experience, date/time, offer to pay
- **Date Confirmation Screen** - Both parties confirm details

### 7. Wallet & Payments
- **Wallet Home Screen** - Balance, recent transactions
- **Add Funds Screen** - Purchase gift card credits
- **Transaction History Screen** - All payments and refunds
- **Gift Card Detail Screen** - View specific gift card status

### 8. Settings & Profile
- **Profile Edit Screen** - Update all profile info
- **Settings Screen** - Notifications, privacy, account
- **Preferences Screen** - Update dating preferences
- **Help & Support Screen** - FAQ, contact support

---

## Primary Content & Functionality

### Discover Tab
- **Swipe Cards**: Large photo card with name, age, distance, "Willing to Treat" badge
- **Action Buttons**: Pass (X), Super Like (Star), Like (Heart)
- **Quick Filters**: Age, distance, budget preference
- **Daily Picks**: AI-curated top matches

### Matches Tab
- **Match Grid**: Profile photos in 2-column grid
- **New Matches Section**: Highlighted at top
- **Active Conversations**: List with last message preview
- **Date Status Badges**: "Date Planned", "Pending Response"

### Experiences Tab
- **Category Pills**: Dinner, Drinks, Coffee, Activities, Outdoor
- **Experience Cards**: Venue photo, name, price tier ($ to $$$$), rating
- **Filter Options**: Price range, cuisine type, distance
- **OpenTable Integration**: "Book via OpenTable" badge
- **Gift Card Eligible**: Badge showing venues accepting our gift cards

### Wallet Tab
- **Balance Card**: Current gift card balance prominently displayed
- **Quick Actions**: Add Funds, View History, Redeem Code
- **Recent Transactions**: List with date, venue, amount
- **Pending Dates**: Gift cards reserved for upcoming dates

### Profile Tab
- **Profile Preview**: How others see your profile
- **Stats**: Matches, dates completed, "treats given/received"
- **Badges**: "Generous Dater", "First Timer", "Regular"
- **Edit Sections**: Photos, Bio, Preferences, Settings

---

## Key User Flows

### Flow 1: New User Onboarding
1. Open app → Splash screen (2s)
2. Welcome carousel → Tap "Get Started"
3. OAuth login (Manus) → Account created
4. Basic info form → Next
5. Upload photos (min 3) → Next
6. Write bio, select interests → Next
7. Set dating preferences → Next
8. Set budget comfort level → Complete
9. → Discover Tab (main app)

### Flow 2: Matching & Liking
1. Discover Tab → View profile card
2. Swipe right (or tap heart) → Like sent
3. If mutual → Match popup appears
4. Tap "Send Message" → Chat screen
5. OR tap "Later" → Continue swiping

### Flow 3: Planning a Date (Payer)
1. Chat screen → Tap "Plan a Date" button
2. Experience list → Browse/filter venues
3. Select experience → View details
4. Tap "Propose This Date"
5. Select date/time → Calendar picker
6. Toggle "I'll cover this" → ON
7. Select budget limit ($25-$100+)
8. Tap "Send Proposal" → Message sent to match
9. Wait for acceptance

### Flow 4: Accepting a Date (Recipient)
1. Receive notification → "Date proposal received"
2. Open chat → View proposal card
3. Tap "View Details" → See experience, date, budget
4. Tap "Accept" → Date confirmed
5. Gift card reserved from payer's wallet
6. Both receive confirmation with details

### Flow 5: Adding Funds to Wallet
1. Wallet Tab → Tap "Add Funds"
2. Select amount ($25, $50, $100, custom)
3. Payment method → Apple Pay / Card
4. Confirm purchase → Processing
5. Success → Balance updated
6. Gift card credits ready to use

### Flow 6: Using Gift Card at Venue
1. Date day → Open app
2. Wallet Tab → View active gift card
3. At venue → Show QR code to server
4. OR → OpenTable integration auto-applies
5. Bill paid up to budget limit
6. Any overage → Split or recipient covers
7. Transaction complete → Receipt in app

### Flow 7: Browsing Experiences
1. Experiences Tab → View categories
2. Select "Dinner" → Restaurant list
3. Apply filters (price, cuisine, distance)
4. Tap restaurant card → Detail view
5. View photos, menu highlights, reviews
6. Tap "Save" → Added to favorites
7. OR → "Propose for Date" → Select match

---

## Component Specifications

### Profile Card (Discover)
- Full-width, 70% screen height
- Photo carousel with dots indicator
- Gradient overlay at bottom for text
- Name (24pt bold), Age (24pt regular)
- Distance badge (top right)
- "Willing to Treat" badge (if applicable)
- Bio preview (2 lines max)

### Experience Card
- Horizontal card, 120px height
- Square image (100px) on left
- Venue name (16pt bold)
- Category + Price tier (14pt muted)
- Rating stars + count
- "OpenTable" badge if applicable

### Match Card (Grid)
- Square aspect ratio
- Profile photo fills card
- Name overlay at bottom
- "New" badge for recent matches
- Unread message indicator dot

### Date Proposal Card (Chat)
- Full-width card in message thread
- Experience photo header
- Venue name, date, time
- Budget indicator (e.g., "Up to $50")
- "Who's Paying" indicator
- Accept / Decline buttons

### Wallet Balance Card
- Full-width, 160px height
- Gradient background (primary colors)
- Large balance amount (32pt bold)
- "Available Balance" label
- "Add Funds" button

---

## Navigation Structure

```
Tab Bar (5 tabs)
├── Discover
│   ├── Profile Card Stack
│   └── Profile Detail (modal)
├── Matches
│   ├── Match Grid
│   ├── Chat Detail
│   │   └── Propose Date Sheet
│   └── Date Confirmation
├── Experiences
│   ├── Category List
│   ├── Experience List
│   └── Experience Detail
├── Wallet
│   ├── Balance Overview
│   ├── Add Funds
│   ├── Transaction History
│   └── Gift Card Detail
└── Profile
    ├── Profile Preview
    ├── Edit Profile
    ├── Settings
    └── Preferences
```

---

## Unique Features

### 1. "Willing to Treat" Badge
- Users can toggle this on their profile
- Shows they're open to covering first dates
- Highlighted in discovery with special badge
- Helps successful women stand out

### 2. Budget-Controlled Gift Cards
- Pre-purchase credits in wallet
- Set max spend per date ($25-$100+)
- Prevents overspending anxiety
- Protects against "dinner and dash" fraud

### 3. OpenTable Integration
- Browse real restaurants with availability
- Book directly through the app
- Gift card auto-applied to reservation
- Seamless payment at venue

### 4. Date Proposal System
- Structured way to ask someone out
- Clear who's paying upfront
- Budget transparency before accepting
- Reduces awkward money conversations

### 5. Anti-Fraud Measures
- Gift cards only valid at selected venues
- Cannot be cashed out
- Tied to specific date/match
- Refunded if date cancelled (with notice)

---

## Data Models (Local Storage)

### User Profile
```typescript
interface UserProfile {
  id: string;
  name: string;
  age: number;
  gender: 'male' | 'female' | 'non-binary';
  photos: string[];
  bio: string;
  interests: string[];
  location: { lat: number; lng: number };
  willingToTreat: boolean;
  budgetPreference: 'budget' | 'moderate' | 'upscale';
  preferences: {
    ageRange: [number, number];
    distance: number;
    genderPreference: string[];
  };
}
```

### Match
```typescript
interface Match {
  id: string;
  matchedUserId: string;
  matchedAt: Date;
  lastMessage?: string;
  lastMessageAt?: Date;
  unreadCount: number;
  dateStatus?: 'none' | 'proposed' | 'confirmed' | 'completed';
}
```

### Experience
```typescript
interface Experience {
  id: string;
  name: string;
  category: 'dinner' | 'drinks' | 'coffee' | 'activity';
  priceTier: 1 | 2 | 3 | 4;
  rating: number;
  reviewCount: number;
  photos: string[];
  address: string;
  openTableId?: string;
  acceptsGiftCard: boolean;
}
```

### DateProposal
```typescript
interface DateProposal {
  id: string;
  matchId: string;
  experienceId: string;
  proposedBy: string;
  proposedDate: Date;
  budgetLimit: number;
  payerId: string;
  status: 'pending' | 'accepted' | 'declined' | 'completed';
  giftCardId?: string;
}
```

### WalletTransaction
```typescript
interface WalletTransaction {
  id: string;
  type: 'purchase' | 'date_payment' | 'refund';
  amount: number;
  date: Date;
  description: string;
  relatedDateId?: string;
}
```
