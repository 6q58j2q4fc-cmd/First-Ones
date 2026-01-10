import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserProfile, Match, Experience, Wallet, DateProposal, Message } from '@/shared/app-types';
import { MOCK_PROFILES, MOCK_MATCHES, MOCK_EXPERIENCES, MOCK_TRANSACTIONS, MOCK_GIFT_CARDS, CURRENT_USER } from './mock-data';

// State interface
interface AppState {
  currentUser: UserProfile | null;
  isOnboarded: boolean;
  discoverProfiles: UserProfile[];
  likedProfiles: string[];
  passedProfiles: string[];
  matches: Match[];
  experiences: Experience[];
  wallet: Wallet;
  messages: Record<string, Message[]>;
  dateProposals: DateProposal[];
}

// Action types
type AppAction =
  | { type: 'SET_CURRENT_USER'; payload: UserProfile }
  | { type: 'SET_ONBOARDED'; payload: boolean }
  | { type: 'LIKE_PROFILE'; payload: string }
  | { type: 'PASS_PROFILE'; payload: string }
  | { type: 'SUPER_LIKE_PROFILE'; payload: string }
  | { type: 'ADD_MATCH'; payload: Match }
  | { type: 'UPDATE_MATCH'; payload: { matchId: string; updates: Partial<Match> } }
  | { type: 'ADD_MESSAGE'; payload: { matchId: string; message: Message } }
  | { type: 'MARK_MESSAGES_READ'; payload: string }
  | { type: 'ADD_FUNDS'; payload: number }
  | { type: 'CREATE_DATE_PROPOSAL'; payload: DateProposal }
  | { type: 'UPDATE_DATE_PROPOSAL'; payload: { proposalId: string; status: DateProposal['status'] } }
  | { type: 'UPDATE_PROFILE'; payload: Partial<UserProfile> }
  | { type: 'LOAD_STATE'; payload: Partial<AppState> };

// Track last swiped profile for undo
let lastSwipedProfile: UserProfile | null = null;
let lastSwipeAction: 'like' | 'pass' | 'superlike' | null = null;

// Initial state
const initialState: AppState = {
  currentUser: null,
  isOnboarded: false,
  discoverProfiles: MOCK_PROFILES,
  likedProfiles: [],
  passedProfiles: [],
  matches: MOCK_MATCHES,
  experiences: MOCK_EXPERIENCES,
  wallet: {
    balance: 125,
    giftCards: MOCK_GIFT_CARDS,
    transactions: MOCK_TRANSACTIONS,
  },
  messages: {},
  dateProposals: [],
};

// Reducer
function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_CURRENT_USER':
      return { ...state, currentUser: action.payload };
    
    case 'SET_ONBOARDED':
      return { ...state, isOnboarded: action.payload };
    
    case 'LIKE_PROFILE': {
      const profileId = action.payload;
      const likedProfile = state.discoverProfiles.find(p => p.id === profileId);
      
      // Check if it's a match (simplified: 50% chance for demo)
      const isMatch = likedProfile && Math.random() > 0.5;
      
      let newMatches = state.matches;
      if (isMatch && likedProfile) {
        const newMatch: Match = {
          id: `match-${Date.now()}`,
          matchedUser: likedProfile,
          matchedAt: new Date(),
          unreadCount: 0,
          dateStatus: 'none',
        };
        newMatches = [newMatch, ...state.matches];
      }
      
      return {
        ...state,
        likedProfiles: [...state.likedProfiles, profileId],
        discoverProfiles: state.discoverProfiles.filter(p => p.id !== profileId),
        matches: newMatches,
      };
    }
    
    case 'PASS_PROFILE':
      return {
        ...state,
        passedProfiles: [...state.passedProfiles, action.payload],
        discoverProfiles: state.discoverProfiles.filter(p => p.id !== action.payload),
      };
    
    case 'SUPER_LIKE_PROFILE': {
      const profileId = action.payload;
      const likedProfile = state.discoverProfiles.find(p => p.id === profileId);
      
      // Super like has higher match chance (80%)
      const isMatch = likedProfile && Math.random() > 0.2;
      
      let newMatches = state.matches;
      if (isMatch && likedProfile) {
        const newMatch: Match = {
          id: `match-${Date.now()}`,
          matchedUser: likedProfile,
          matchedAt: new Date(),
          unreadCount: 0,
          dateStatus: 'none',
        };
        newMatches = [newMatch, ...state.matches];
      }
      
      return {
        ...state,
        likedProfiles: [...state.likedProfiles, profileId],
        discoverProfiles: state.discoverProfiles.filter(p => p.id !== profileId),
        matches: newMatches,
      };
    }
    
    case 'ADD_MATCH':
      return { ...state, matches: [action.payload, ...state.matches] };
    
    case 'UPDATE_MATCH':
      return {
        ...state,
        matches: state.matches.map(m =>
          m.id === action.payload.matchId ? { ...m, ...action.payload.updates } : m
        ),
      };
    
    case 'ADD_MESSAGE': {
      const { matchId, message } = action.payload;
      const existingMessages = state.messages[matchId] || [];
      return {
        ...state,
        messages: {
          ...state.messages,
          [matchId]: [...existingMessages, message],
        },
        matches: state.matches.map(m =>
          m.id === matchId
            ? { ...m, lastMessage: message.content, lastMessageAt: message.createdAt }
            : m
        ),
      };
    }
    
    case 'MARK_MESSAGES_READ':
      return {
        ...state,
        matches: state.matches.map(m =>
          m.id === action.payload ? { ...m, unreadCount: 0 } : m
        ),
      };
    
    case 'ADD_FUNDS':
      return {
        ...state,
        wallet: {
          ...state.wallet,
          balance: state.wallet.balance + action.payload,
          transactions: [
            {
              id: `tx-${Date.now()}`,
              type: 'purchase',
              amount: action.payload,
              date: new Date(),
              description: 'Added funds to wallet',
            },
            ...state.wallet.transactions,
          ],
        },
      };
    
    case 'CREATE_DATE_PROPOSAL':
      return {
        ...state,
        dateProposals: [...state.dateProposals, action.payload],
      };
    
    case 'UPDATE_DATE_PROPOSAL':
      return {
        ...state,
        dateProposals: state.dateProposals.map(p =>
          p.id === action.payload.proposalId
            ? { ...p, status: action.payload.status }
            : p
        ),
      };
    
    case 'UPDATE_PROFILE':
      return {
        ...state,
        currentUser: state.currentUser
          ? { ...state.currentUser, ...action.payload }
          : null,
      };
    
    case 'LOAD_STATE':
      return { ...state, ...action.payload };
    
    default:
      return state;
  }
}

// Context
interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  likeProfile: (profileId: string) => boolean;
  passProfile: (profileId: string) => void;
  superLikeProfile: (profileId: string) => boolean;
  sendMessage: (matchId: string, content: string) => void;
  addFunds: (amount: number) => void;
  createDateProposal: (proposal: Omit<DateProposal, 'id' | 'createdAt'>) => void;
  completeOnboarding: (profile: UserProfile) => void;
  swipeProfile: (action: 'like' | 'pass' | 'superlike') => void;
  undoSwipe: () => void;
}

const AppContext = createContext<AppContextType | null>(null);

// Storage key
const STORAGE_KEY = 'first_ones_app_state';

// Provider component
export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Load state from storage on mount
  useEffect(() => {
    const loadState = async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          // Convert date strings back to Date objects
          if (parsed.currentUser) {
            parsed.currentUser.createdAt = new Date(parsed.currentUser.createdAt);
          }
          dispatch({ type: 'LOAD_STATE', payload: parsed });
        }
      } catch (error) {
        console.error('Failed to load state:', error);
      }
    };
    loadState();
  }, []);

  // Save state to storage on changes
  useEffect(() => {
    const saveState = async () => {
      try {
        const toSave = {
          currentUser: state.currentUser,
          isOnboarded: state.isOnboarded,
          likedProfiles: state.likedProfiles,
          passedProfiles: state.passedProfiles,
          wallet: state.wallet,
        };
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
      } catch (error) {
        console.error('Failed to save state:', error);
      }
    };
    saveState();
  }, [state.currentUser, state.isOnboarded, state.likedProfiles, state.passedProfiles, state.wallet]);

  // Helper functions
  const likeProfile = (profileId: string): boolean => {
    const profile = state.discoverProfiles.find(p => p.id === profileId);
    if (!profile) return false;
    
    dispatch({ type: 'LIKE_PROFILE', payload: profileId });
    // Return true if it resulted in a match (check after dispatch)
    return Math.random() > 0.5;
  };

  const passProfile = (profileId: string) => {
    dispatch({ type: 'PASS_PROFILE', payload: profileId });
  };

  const superLikeProfile = (profileId: string): boolean => {
    const profile = state.discoverProfiles.find(p => p.id === profileId);
    if (!profile) return false;
    
    dispatch({ type: 'SUPER_LIKE_PROFILE', payload: profileId });
    return Math.random() > 0.2;
  };

  const sendMessage = (matchId: string, content: string) => {
    const message: Message = {
      id: `msg-${Date.now()}`,
      matchId,
      senderId: state.currentUser?.id || 'current',
      content,
      type: 'text',
      createdAt: new Date(),
      read: true,
    };
    dispatch({ type: 'ADD_MESSAGE', payload: { matchId, message } });
  };

  const addFunds = (amount: number) => {
    dispatch({ type: 'ADD_FUNDS', payload: amount });
  };

  const createDateProposal = (proposal: Omit<DateProposal, 'id' | 'createdAt'>) => {
    const fullProposal: DateProposal = {
      ...proposal,
      id: `proposal-${Date.now()}`,
      createdAt: new Date(),
    };
    dispatch({ type: 'CREATE_DATE_PROPOSAL', payload: fullProposal });
  };

  const completeOnboarding = (profile: UserProfile) => {
    dispatch({ type: 'SET_CURRENT_USER', payload: profile });
    dispatch({ type: 'SET_ONBOARDED', payload: true });
  };

  const swipeProfile = (action: 'like' | 'pass' | 'superlike') => {
    const currentProfile = state.discoverProfiles[0];
    if (!currentProfile) return;
    
    lastSwipedProfile = currentProfile;
    lastSwipeAction = action;
    
    if (action === 'like') {
      dispatch({ type: 'LIKE_PROFILE', payload: currentProfile.id });
    } else if (action === 'pass') {
      dispatch({ type: 'PASS_PROFILE', payload: currentProfile.id });
    } else {
      dispatch({ type: 'SUPER_LIKE_PROFILE', payload: currentProfile.id });
    }
  };

  const undoSwipe = () => {
    if (!lastSwipedProfile || !lastSwipeAction) return;
    
    // Add the profile back to the beginning of discover profiles
    dispatch({ type: 'LOAD_STATE', payload: {
      discoverProfiles: [lastSwipedProfile, ...state.discoverProfiles],
      likedProfiles: state.likedProfiles.filter(id => id !== lastSwipedProfile?.id),
      passedProfiles: state.passedProfiles.filter(id => id !== lastSwipedProfile?.id),
    }});
    
    lastSwipedProfile = null;
    lastSwipeAction = null;
  };

  return (
    <AppContext.Provider
      value={{
        state,
        dispatch,
        likeProfile,
        passProfile,
        superLikeProfile,
        sendMessage,
        addFunds,
        createDateProposal,
        completeOnboarding,
        swipeProfile,
        undoSwipe,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

// Hook to use the app context
export function useAppStore() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppStore must be used within an AppProvider');
  }
  return context;
}
