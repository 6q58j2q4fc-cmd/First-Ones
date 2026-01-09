import { useState } from 'react';
import { Text, View, Pressable, FlatList, StyleSheet, Dimensions } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

import { ScreenContainer } from '@/components/screen-container';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColors } from '@/hooks/use-colors';
import { useAppStore } from '@/lib/app-store';
import { Match } from '@/shared/app-types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GRID_ITEM_SIZE = (SCREEN_WIDTH - 48) / 2;

function MatchGridItem({ match }: { match: Match }) {
  const colors = useColors();
  const isNew = Date.now() - match.matchedAt.getTime() < 24 * 60 * 60 * 1000;

  const handlePress = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.push(`/chat?matchId=${match.id}` as any);
  };

  return (
    <Pressable
      style={({ pressed }) => [
        styles.gridItem,
        pressed && { opacity: 0.8 },
      ]}
      onPress={handlePress}
    >
      <Image
        source={{ uri: match.matchedUser.photos[0] }}
        style={styles.gridImage}
        contentFit="cover"
      />
      {isNew && (
        <View style={[styles.newBadge, { backgroundColor: colors.primary }]}>
          <Text style={styles.newBadgeText}>NEW</Text>
        </View>
      )}
      {match.unreadCount > 0 && (
        <View style={[styles.unreadBadge, { backgroundColor: colors.primary }]}>
          <Text style={styles.unreadText}>{match.unreadCount}</Text>
        </View>
      )}
      <View style={styles.gridOverlay}>
        <Text style={styles.gridName}>{match.matchedUser.name}</Text>
        {match.matchedUser.willingToTreat && (
          <IconSymbol name="gift.fill" size={14} color={colors.success} />
        )}
      </View>
      {match.dateStatus !== 'none' && (
        <View style={[styles.dateStatusBadge, { 
          backgroundColor: match.dateStatus === 'confirmed' ? colors.success : colors.warning 
        }]}>
          <Text style={styles.dateStatusText}>
            {match.dateStatus === 'confirmed' ? 'Date Planned' : 'Pending'}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

function ConversationItem({ match }: { match: Match }) {
  const colors = useColors();

  const handlePress = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.push(`/chat?matchId=${match.id}` as any);
  };

  const formatTime = (date?: Date) => {
    if (!date) return '';
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (24 * 60 * 60 * 1000));
    if (days > 0) return `${days}d`;
    const hours = Math.floor(diff / (60 * 60 * 1000));
    if (hours > 0) return `${hours}h`;
    const minutes = Math.floor(diff / (60 * 1000));
    return `${minutes}m`;
  };

  return (
    <Pressable
      style={({ pressed }) => [
        styles.conversationItem,
        { backgroundColor: colors.surface },
        pressed && { opacity: 0.8 },
      ]}
      onPress={handlePress}
    >
      <View style={styles.conversationAvatar}>
        <Image
          source={{ uri: match.matchedUser.photos[0] }}
          style={styles.avatarImage}
          contentFit="cover"
        />
        {match.unreadCount > 0 && (
          <View style={[styles.avatarUnread, { backgroundColor: colors.primary }]} />
        )}
      </View>
      <View style={styles.conversationContent}>
        <View style={styles.conversationHeader}>
          <Text style={[styles.conversationName, { color: colors.foreground }]}>
            {match.matchedUser.name}
          </Text>
          <Text style={[styles.conversationTime, { color: colors.muted }]}>
            {formatTime(match.lastMessageAt)}
          </Text>
        </View>
        <Text 
          style={[
            styles.conversationMessage, 
            { color: match.unreadCount > 0 ? colors.foreground : colors.muted }
          ]}
          numberOfLines={1}
        >
          {match.lastMessage || 'Say hello! 👋'}
        </Text>
      </View>
      {match.dateStatus === 'confirmed' && (
        <View style={[styles.dateIcon, { backgroundColor: colors.success }]}>
          <IconSymbol name="calendar" size={14} color="#fff" />
        </View>
      )}
    </Pressable>
  );
}

export default function MatchesScreen() {
  const colors = useColors();
  const { state } = useAppStore();
  const [activeTab, setActiveTab] = useState<'matches' | 'messages'>('matches');

  const newMatches = state.matches.filter(m => !m.lastMessage);
  const conversations = state.matches.filter(m => m.lastMessage);

  return (
    <ScreenContainer>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Matches</Text>
      </View>

      {/* Tabs */}
      <View style={[styles.tabs, { borderBottomColor: colors.border }]}>
        <Pressable
          style={[
            styles.tab,
            activeTab === 'matches' && { borderBottomColor: colors.primary, borderBottomWidth: 2 },
          ]}
          onPress={() => setActiveTab('matches')}
        >
          <Text style={[
            styles.tabText,
            { color: activeTab === 'matches' ? colors.primary : colors.muted }
          ]}>
            Matches ({state.matches.length})
          </Text>
        </Pressable>
        <Pressable
          style={[
            styles.tab,
            activeTab === 'messages' && { borderBottomColor: colors.primary, borderBottomWidth: 2 },
          ]}
          onPress={() => setActiveTab('messages')}
        >
          <Text style={[
            styles.tabText,
            { color: activeTab === 'messages' ? colors.primary : colors.muted }
          ]}>
            Messages ({conversations.length})
          </Text>
        </Pressable>
      </View>

      {activeTab === 'matches' ? (
        state.matches.length > 0 ? (
          <FlatList
            data={state.matches}
            keyExtractor={(item) => item.id}
            numColumns={2}
            contentContainerStyle={styles.gridContainer}
            columnWrapperStyle={styles.gridRow}
            renderItem={({ item }) => <MatchGridItem match={item} />}
          />
        ) : (
          <View style={styles.emptyState}>
            <IconSymbol name="heart.fill" size={64} color={colors.muted} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No matches yet</Text>
            <Text style={[styles.emptySubtitle, { color: colors.muted }]}>
              Keep swiping to find your match!
            </Text>
          </View>
        )
      ) : (
        conversations.length > 0 ? (
          <FlatList
            data={conversations}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.conversationList}
            renderItem={({ item }) => <ConversationItem match={item} />}
            ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
          />
        ) : (
          <View style={styles.emptyState}>
            <IconSymbol name="message.fill" size={64} color={colors.muted} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No messages yet</Text>
            <Text style={[styles.emptySubtitle, { color: colors.muted }]}>
              Start a conversation with your matches!
            </Text>
          </View>
        )
      )}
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
  tabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    marginHorizontal: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
  },
  gridContainer: {
    padding: 16,
  },
  gridRow: {
    gap: 16,
  },
  gridItem: {
    width: GRID_ITEM_SIZE,
    height: GRID_ITEM_SIZE * 1.3,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
  },
  gridImage: {
    width: '100%',
    height: '100%',
  },
  gridOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  gridName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  newBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  newBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#fff',
  },
  unreadBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#fff',
  },
  dateStatusBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  dateStatusText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#fff',
  },
  conversationList: {
    padding: 16,
  },
  conversationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
  },
  conversationAvatar: {
    position: 'relative',
  },
  avatarImage: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  avatarUnread: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: '#fff',
  },
  conversationContent: {
    flex: 1,
    marginLeft: 12,
  },
  conversationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  conversationName: {
    fontSize: 16,
    fontWeight: '600',
  },
  conversationTime: {
    fontSize: 12,
  },
  conversationMessage: {
    fontSize: 14,
    marginTop: 4,
  },
  dateIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
  },
});
