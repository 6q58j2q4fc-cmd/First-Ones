/**
 * Push Notification Service
 * 
 * Handles push notification registration, permissions, and sending local notifications
 * for matches, messages, and date proposals.
 */

import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export interface NotificationPreferences {
  matches: boolean;
  messages: boolean;
  dateProposals: boolean;
  dateReminders: boolean;
  promotions: boolean;
}

const DEFAULT_PREFERENCES: NotificationPreferences = {
  matches: true,
  messages: true,
  dateProposals: true,
  dateReminders: true,
  promotions: false,
};

const PREFERENCES_KEY = '@notification_preferences';
const PUSH_TOKEN_KEY = '@push_token';

class NotificationService {
  private pushToken: string | null = null;
  private preferences: NotificationPreferences = DEFAULT_PREFERENCES;

  /**
   * Initialize the notification service
   */
  async initialize(): Promise<void> {
    await this.loadPreferences();
    await this.registerForPushNotifications();
  }

  /**
   * Register for push notifications and get the push token
   */
  async registerForPushNotifications(): Promise<string | null> {
    if (Platform.OS === 'web') {
      console.log('Push notifications not supported on web');
      return null;
    }

    if (!Device.isDevice) {
      console.log('Push notifications require a physical device');
      return null;
    }

    try {
      // Check existing permissions
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      // Request permissions if not granted
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.log('Push notification permission not granted');
        return null;
      }

      // Get the push token
      const tokenData = await Notifications.getExpoPushTokenAsync({
        projectId: 'first-ones', // Replace with your Expo project ID
      });
      
      this.pushToken = tokenData.data;
      await AsyncStorage.setItem(PUSH_TOKEN_KEY, this.pushToken);

      // Configure Android channel
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'Default',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#FF6B6B',
        });

        await Notifications.setNotificationChannelAsync('matches', {
          name: 'New Matches',
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#FF6B6B',
        });

        await Notifications.setNotificationChannelAsync('messages', {
          name: 'Messages',
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 100],
          lightColor: '#FF6B6B',
        });

        await Notifications.setNotificationChannelAsync('dates', {
          name: 'Date Proposals & Reminders',
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#FF6B6B',
        });
      }

      return this.pushToken;
    } catch (error) {
      console.error('Error registering for push notifications:', error);
      return null;
    }
  }

  /**
   * Load notification preferences from storage
   */
  async loadPreferences(): Promise<NotificationPreferences> {
    try {
      const stored = await AsyncStorage.getItem(PREFERENCES_KEY);
      if (stored) {
        this.preferences = JSON.parse(stored);
      }
    } catch (error) {
      console.error('Error loading notification preferences:', error);
    }
    return this.preferences;
  }

  /**
   * Save notification preferences
   */
  async savePreferences(preferences: Partial<NotificationPreferences>): Promise<void> {
    this.preferences = { ...this.preferences, ...preferences };
    try {
      await AsyncStorage.setItem(PREFERENCES_KEY, JSON.stringify(this.preferences));
    } catch (error) {
      console.error('Error saving notification preferences:', error);
    }
  }

  /**
   * Get current preferences
   */
  getPreferences(): NotificationPreferences {
    return this.preferences;
  }

  /**
   * Send a local notification for a new match
   */
  async notifyNewMatch(matchName: string, matchPhoto?: string): Promise<void> {
    if (!this.preferences.matches) return;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "It's a Match! 💕",
        body: `You and ${matchName} liked each other!`,
        data: { type: 'match', matchName },
        sound: true,
        badge: 1,
      },
      trigger: null, // Immediate
    });
  }

  /**
   * Send a local notification for a new message
   */
  async notifyNewMessage(senderName: string, messagePreview: string): Promise<void> {
    if (!this.preferences.messages) return;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: senderName,
        body: messagePreview.length > 50 
          ? messagePreview.substring(0, 50) + '...' 
          : messagePreview,
        data: { type: 'message', senderName },
        sound: true,
        badge: 1,
      },
      trigger: null,
    });
  }

  /**
   * Send a local notification for a date proposal
   */
  async notifyDateProposal(fromName: string, venueName: string): Promise<void> {
    if (!this.preferences.dateProposals) return;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'New Date Proposal! 🎉',
        body: `${fromName} wants to take you to ${venueName}`,
        data: { type: 'date_proposal', fromName, venueName },
        sound: true,
        badge: 1,
      },
      trigger: null,
    });
  }

  /**
   * Send a local notification for a date proposal response
   */
  async notifyDateResponse(fromName: string, accepted: boolean): Promise<void> {
    if (!this.preferences.dateProposals) return;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: accepted ? 'Date Accepted! 🎊' : 'Date Declined',
        body: accepted 
          ? `${fromName} accepted your date proposal!`
          : `${fromName} declined your date proposal`,
        data: { type: 'date_response', fromName, accepted },
        sound: true,
        badge: 1,
      },
      trigger: null,
    });
  }

  /**
   * Schedule a date reminder notification
   */
  async scheduleDateReminder(
    matchName: string,
    venueName: string,
    dateTime: Date,
    hoursBeforeReminder: number = 2
  ): Promise<string | null> {
    if (!this.preferences.dateReminders) return null;

    const reminderTime = new Date(dateTime.getTime() - hoursBeforeReminder * 60 * 60 * 1000);
    
    if (reminderTime <= new Date()) {
      return null; // Don't schedule if reminder time has passed
    }

    const identifier = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Date Reminder 📅',
        body: `Your date with ${matchName} at ${venueName} is in ${hoursBeforeReminder} hours!`,
        data: { type: 'date_reminder', matchName, venueName },
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: reminderTime,
      },
    });

    return identifier;
  }

  /**
   * Cancel a scheduled notification
   */
  async cancelNotification(identifier: string): Promise<void> {
    await Notifications.cancelScheduledNotificationAsync(identifier);
  }

  /**
   * Cancel all scheduled notifications
   */
  async cancelAllNotifications(): Promise<void> {
    await Notifications.cancelAllScheduledNotificationsAsync();
  }

  /**
   * Get the badge count
   */
  async getBadgeCount(): Promise<number> {
    return await Notifications.getBadgeCountAsync();
  }

  /**
   * Set the badge count
   */
  async setBadgeCount(count: number): Promise<void> {
    await Notifications.setBadgeCountAsync(count);
  }

  /**
   * Clear the badge
   */
  async clearBadge(): Promise<void> {
    await Notifications.setBadgeCountAsync(0);
  }

  /**
   * Add a notification received listener
   */
  addNotificationReceivedListener(
    callback: (notification: Notifications.Notification) => void
  ): Notifications.EventSubscription {
    return Notifications.addNotificationReceivedListener(callback);
  }

  /**
   * Add a notification response listener (when user taps notification)
   */
  addNotificationResponseListener(
    callback: (response: Notifications.NotificationResponse) => void
  ): Notifications.EventSubscription {
    return Notifications.addNotificationResponseReceivedListener(callback);
  }
}

export const notificationService = new NotificationService();
