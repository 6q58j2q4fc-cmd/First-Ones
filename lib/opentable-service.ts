/**
 * OpenTable Integration Service
 * 
 * This service provides restaurant search, availability checking, and reservation booking
 * through OpenTable's API. For production, you would need to register for OpenTable's
 * Partner API and obtain credentials.
 * 
 * Current implementation uses mock data that simulates the OpenTable API response format.
 */

export interface OpenTableRestaurant {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  phone: string;
  latitude: number;
  longitude: number;
  priceRange: 1 | 2 | 3 | 4;
  cuisine: string;
  rating: number;
  reviewCount: number;
  photos: string[];
  openTableUrl: string;
  acceptsGiftCards: boolean;
  features: string[];
}

export interface TimeSlot {
  time: string; // "7:00 PM"
  available: boolean;
  partySize: number;
}

export interface ReservationRequest {
  restaurantId: string;
  date: string; // YYYY-MM-DD
  time: string; // "7:00 PM"
  partySize: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  specialRequests?: string;
}

export interface Reservation {
  id: string;
  confirmationNumber: string;
  restaurant: OpenTableRestaurant;
  date: string;
  time: string;
  partySize: number;
  status: 'confirmed' | 'cancelled' | 'completed';
  createdAt: Date;
}

// Mock restaurant data simulating OpenTable API responses
const MOCK_RESTAURANTS: OpenTableRestaurant[] = [
  {
    id: 'ot-1',
    name: 'The French Laundry',
    address: '6640 Washington St',
    city: 'Yountville',
    state: 'CA',
    zipCode: '94599',
    country: 'US',
    phone: '(707) 944-2380',
    latitude: 38.4045,
    longitude: -122.3619,
    priceRange: 4,
    cuisine: 'French',
    rating: 4.9,
    reviewCount: 2847,
    photos: [
      'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800',
      'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800',
    ],
    openTableUrl: 'https://www.opentable.com/the-french-laundry',
    acceptsGiftCards: true,
    features: ['Fine Dining', 'Tasting Menu', 'Wine Pairing', 'Private Dining'],
  },
  {
    id: 'ot-2',
    name: 'Nobu San Francisco',
    address: '105 Montgomery St',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94104',
    country: 'US',
    phone: '(415) 685-4600',
    latitude: 37.7897,
    longitude: -122.4024,
    priceRange: 4,
    cuisine: 'Japanese',
    rating: 4.7,
    reviewCount: 1523,
    photos: [
      'https://images.unsplash.com/photo-1579027989536-b7b1f875659b?w=800',
      'https://images.unsplash.com/photo-1553621042-f6e147245754?w=800',
    ],
    openTableUrl: 'https://www.opentable.com/nobu-san-francisco',
    acceptsGiftCards: true,
    features: ['Sushi Bar', 'Omakase', 'Sake Selection', 'Celebrity Chef'],
  },
  {
    id: 'ot-3',
    name: 'Lazy Bear',
    address: '3416 19th St',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94110',
    country: 'US',
    phone: '(415) 874-9921',
    latitude: 37.7602,
    longitude: -122.4209,
    priceRange: 4,
    cuisine: 'American',
    rating: 4.8,
    reviewCount: 892,
    photos: [
      'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800',
      'https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?w=800',
    ],
    openTableUrl: 'https://www.opentable.com/lazy-bear',
    acceptsGiftCards: true,
    features: ['Tasting Menu', 'Communal Dining', 'Michelin Star'],
  },
  {
    id: 'ot-4',
    name: 'Tartine Manufactory',
    address: '595 Alabama St',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94110',
    country: 'US',
    phone: '(415) 757-0007',
    latitude: 37.7618,
    longitude: -122.4115,
    priceRange: 2,
    cuisine: 'Bakery & Cafe',
    rating: 4.5,
    reviewCount: 3241,
    photos: [
      'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800',
      'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800',
    ],
    openTableUrl: 'https://www.opentable.com/tartine-manufactory',
    acceptsGiftCards: true,
    features: ['Brunch', 'Outdoor Seating', 'Artisan Coffee', 'Fresh Pastries'],
  },
  {
    id: 'ot-5',
    name: 'Nopa',
    address: '560 Divisadero St',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94117',
    country: 'US',
    phone: '(415) 864-8643',
    latitude: 37.7749,
    longitude: -122.4378,
    priceRange: 3,
    cuisine: 'California',
    rating: 4.6,
    reviewCount: 2156,
    photos: [
      'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?w=800',
      'https://images.unsplash.com/photo-1544148103-0773bf10d330?w=800',
    ],
    openTableUrl: 'https://www.opentable.com/nopa',
    acceptsGiftCards: true,
    features: ['Wood-Fired', 'Late Night', 'Craft Cocktails', 'Farm-to-Table'],
  },
  {
    id: 'ot-6',
    name: 'Foreign Cinema',
    address: '2534 Mission St',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94110',
    country: 'US',
    phone: '(415) 648-7600',
    latitude: 37.7566,
    longitude: -122.4189,
    priceRange: 3,
    cuisine: 'Mediterranean',
    rating: 4.4,
    reviewCount: 1876,
    photos: [
      'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800',
      'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=800',
    ],
    openTableUrl: 'https://www.opentable.com/foreign-cinema',
    acceptsGiftCards: true,
    features: ['Outdoor Movies', 'Brunch', 'Romantic', 'Patio Dining'],
  },
  {
    id: 'ot-7',
    name: 'Trick Dog',
    address: '3010 20th St',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94110',
    country: 'US',
    phone: '(415) 471-2999',
    latitude: 37.7589,
    longitude: -122.4194,
    priceRange: 2,
    cuisine: 'Bar & Lounge',
    rating: 4.7,
    reviewCount: 1432,
    photos: [
      'https://images.unsplash.com/photo-1470337458703-46ad1756a187?w=800',
      'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=800',
    ],
    openTableUrl: 'https://www.opentable.com/trick-dog',
    acceptsGiftCards: true,
    features: ['Craft Cocktails', 'Creative Menu', 'Award Winning', 'Speakeasy Vibe'],
  },
  {
    id: 'ot-8',
    name: 'Blue Bottle Coffee',
    address: '66 Mint St',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94103',
    country: 'US',
    phone: '(510) 653-3394',
    latitude: 37.7823,
    longitude: -122.4056,
    priceRange: 1,
    cuisine: 'Coffee Shop',
    rating: 4.3,
    reviewCount: 2891,
    photos: [
      'https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=800',
      'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800',
    ],
    openTableUrl: 'https://www.opentable.com/blue-bottle-coffee',
    acceptsGiftCards: true,
    features: ['Single Origin', 'Pour Over', 'Light Bites', 'Minimalist'],
  },
];

class OpenTableService {
  private apiKey: string | null = null;
  private baseUrl = 'https://api.opentable.com/v2';

  /**
   * Initialize the service with API credentials
   */
  initialize(apiKey: string) {
    this.apiKey = apiKey;
  }

  /**
   * Search restaurants by location and filters
   */
  async searchRestaurants(params: {
    city?: string;
    latitude?: number;
    longitude?: number;
    cuisine?: string;
    priceRange?: number[];
    query?: string;
    page?: number;
    perPage?: number;
  }): Promise<{ restaurants: OpenTableRestaurant[]; total: number }> {
    // In production, this would call the OpenTable API
    // For now, we filter mock data
    let results = [...MOCK_RESTAURANTS];

    if (params.city) {
      results = results.filter(r => 
        r.city.toLowerCase().includes(params.city!.toLowerCase())
      );
    }

    if (params.cuisine) {
      results = results.filter(r => 
        r.cuisine.toLowerCase().includes(params.cuisine!.toLowerCase())
      );
    }

    if (params.priceRange && params.priceRange.length > 0) {
      results = results.filter(r => params.priceRange!.includes(r.priceRange));
    }

    if (params.query) {
      const query = params.query.toLowerCase();
      results = results.filter(r => 
        r.name.toLowerCase().includes(query) ||
        r.cuisine.toLowerCase().includes(query) ||
        r.features.some(f => f.toLowerCase().includes(query))
      );
    }

    const page = params.page || 1;
    const perPage = params.perPage || 10;
    const start = (page - 1) * perPage;
    const paginatedResults = results.slice(start, start + perPage);

    return {
      restaurants: paginatedResults,
      total: results.length,
    };
  }

  /**
   * Get restaurant details by ID
   */
  async getRestaurant(id: string): Promise<OpenTableRestaurant | null> {
    return MOCK_RESTAURANTS.find(r => r.id === id) || null;
  }

  /**
   * Get available time slots for a restaurant
   */
  async getAvailability(params: {
    restaurantId: string;
    date: string;
    partySize: number;
  }): Promise<TimeSlot[]> {
    // Mock availability - in production this would call OpenTable API
    const times = [
      '5:00 PM', '5:30 PM', '6:00 PM', '6:30 PM', '7:00 PM',
      '7:30 PM', '8:00 PM', '8:30 PM', '9:00 PM', '9:30 PM',
    ];

    return times.map(time => ({
      time,
      available: Math.random() > 0.3, // 70% availability
      partySize: params.partySize,
    }));
  }

  /**
   * Make a reservation
   */
  async makeReservation(request: ReservationRequest): Promise<Reservation> {
    const restaurant = await this.getRestaurant(request.restaurantId);
    if (!restaurant) {
      throw new Error('Restaurant not found');
    }

    // In production, this would call OpenTable's booking API
    const reservation: Reservation = {
      id: `res-${Date.now()}`,
      confirmationNumber: `FO${Math.random().toString(36).substr(2, 8).toUpperCase()}`,
      restaurant,
      date: request.date,
      time: request.time,
      partySize: request.partySize,
      status: 'confirmed',
      createdAt: new Date(),
    };

    return reservation;
  }

  /**
   * Cancel a reservation
   */
  async cancelReservation(reservationId: string): Promise<boolean> {
    // In production, this would call OpenTable's cancellation API
    return true;
  }

  /**
   * Get restaurants that accept gift cards
   */
  async getGiftCardRestaurants(): Promise<OpenTableRestaurant[]> {
    return MOCK_RESTAURANTS.filter(r => r.acceptsGiftCards);
  }
}

export const openTableService = new OpenTableService();
export { MOCK_RESTAURANTS };
