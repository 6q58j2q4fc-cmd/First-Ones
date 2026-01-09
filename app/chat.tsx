import { useState, useRef, useEffect } from 'react';
import {
  Text,
  View,
  Pressable,
  FlatList,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenContainer } from '@/components/screen-container';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColors } from '@/hooks/use-colors';
import { useAppStore } from '@/lib/app-store';
import { Message } from '@/shared/app-types';

function MessageBubble({ message, isOwn }: { message: Message; isOwn: boolean }) {
  const colors = useColors();

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  return (
    <View style={[styles.messageBubbleContainer, isOwn && styles.ownMessageContainer]}>
      <View
        style={[
          styles.messageBubble,
          isOwn
            ? { backgroundColor: colors.primary }
            : { backgroundColor: colors.surface },
        ]}
      >
        <Text
          style={[
            styles.messageText,
            { color: isOwn ? '#fff' : colors.foreground },
          ]}
        >
          {message.content}
        </Text>
      </View>
      <Text style={[styles.messageTime, { color: colors.muted }]}>
        {formatTime(message.createdAt)}
      </Text>
    </View>
  );
}

function DateProposalCard({ proposal, onAccept, onDecline }: { 
  proposal: any; 
  onAccept: () => void; 
  onDecline: () => void;
}) {
  const colors = useColors();

  return (
    <View style={[styles.proposalCard, { backgroundColor: colors.surface }]}>
      <View style={styles.proposalHeader}>
        <IconSymbol name="calendar" size={20} color={colors.primary} />
        <Text style={[styles.proposalTitle, { color: colors.foreground }]}>
          Date Proposal
        </Text>
      </View>
      <View style={styles.proposalContent}>
        <Text style={[styles.proposalVenue, { color: colors.foreground }]}>
          {proposal.experience?.name || 'Suggested Venue'}
        </Text>
        <Text style={[styles.proposalDetails, { color: colors.muted }]}>
          Budget: Up to ${proposal.budgetLimit}
        </Text>
      </View>
      <View style={styles.proposalActions}>
        <Pressable
          style={[styles.proposalButton, { backgroundColor: colors.error + '20' }]}
          onPress={onDecline}
        >
          <Text style={[styles.proposalButtonText, { color: colors.error }]}>Decline</Text>
        </Pressable>
        <Pressable
          style={[styles.proposalButton, { backgroundColor: colors.success }]}
          onPress={onAccept}
        >
          <Text style={[styles.proposalButtonText, { color: '#fff' }]}>Accept</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function ChatScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { matchId } = useLocalSearchParams<{ matchId: string }>();
  const { state, sendMessage, dispatch } = useAppStore();
  const [inputText, setInputText] = useState('');
  const flatListRef = useRef<FlatList>(null);

  const match = state.matches.find((m) => m.id === matchId);
  const messages = state.messages[matchId || ''] || [];

  useEffect(() => {
    if (matchId) {
      dispatch({ type: 'MARK_MESSAGES_READ', payload: matchId });
    }
  }, [matchId, dispatch]);

  const handleSend = () => {
    if (!inputText.trim() || !matchId) return;

    sendMessage(matchId, inputText.trim());
    setInputText('');

    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const handlePlanDate = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.push(`/plan-date?matchId=${matchId}` as any);
  };

  if (!match) {
    return (
      <ScreenContainer edges={['top', 'left', 'right', 'bottom']}>
        <View style={styles.errorContainer}>
          <Text style={[styles.errorText, { color: colors.foreground }]}>
            Match not found
          </Text>
          <Pressable
            style={[styles.backButton, { backgroundColor: colors.primary }]}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>Go Back</Text>
          </Pressable>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <Pressable
            style={styles.backArrow}
            onPress={() => router.back()}
          >
            <IconSymbol name="chevron.left" size={24} color={colors.foreground} />
          </Pressable>
          <Image
            source={{ uri: match.matchedUser.photos[0] }}
            style={styles.headerAvatar}
            contentFit="cover"
          />
          <View style={styles.headerInfo}>
            <Text style={[styles.headerName, { color: colors.foreground }]}>
              {match.matchedUser.name}
            </Text>
            {match.dateStatus === 'confirmed' && (
              <View style={styles.dateStatusRow}>
                <IconSymbol name="calendar" size={12} color={colors.success} />
                <Text style={[styles.dateStatusText, { color: colors.success }]}>
                  Date Planned
                </Text>
              </View>
            )}
          </View>
          <Pressable
            style={[styles.planDateButton, { backgroundColor: colors.primary }]}
            onPress={handlePlanDate}
          >
            <IconSymbol name="calendar" size={16} color="#fff" />
            <Text style={styles.planDateText}>Plan Date</Text>
          </Pressable>
        </View>

        {/* Messages */}
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messageList}
          renderItem={({ item }) => (
            <MessageBubble
              message={item}
              isOwn={item.senderId === (state.currentUser?.id || 'current')}
            />
          )}
          ListEmptyComponent={
            <View style={styles.emptyChat}>
              <Image
                source={{ uri: match.matchedUser.photos[0] }}
                style={styles.emptyChatAvatar}
                contentFit="cover"
              />
              <Text style={[styles.emptyChatTitle, { color: colors.foreground }]}>
                You matched with {match.matchedUser.name}!
              </Text>
              <Text style={[styles.emptyChatSubtitle, { color: colors.muted }]}>
                Say hello and start planning your first date
              </Text>
              {match.matchedUser.willingToTreat && (
                <View style={[styles.treatBadge, { backgroundColor: colors.success + '20' }]}>
                  <IconSymbol name="gift.fill" size={14} color={colors.success} />
                  <Text style={[styles.treatBadgeText, { color: colors.success }]}>
                    {match.matchedUser.name} is willing to treat!
                  </Text>
                </View>
              )}
            </View>
          }
          onContentSizeChange={() => {
            if (messages.length > 0) {
              flatListRef.current?.scrollToEnd({ animated: false });
            }
          }}
        />

        {/* Input */}
        <View style={[styles.inputContainer, { 
          backgroundColor: colors.background,
          borderTopColor: colors.border,
          paddingBottom: Math.max(insets.bottom, 16),
        }]}>
          <TextInput
            style={[styles.textInput, { 
              backgroundColor: colors.surface,
              color: colors.foreground,
            }]}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Type a message..."
            placeholderTextColor={colors.muted}
            multiline
            maxLength={500}
            returnKeyType="send"
            onSubmitEditing={handleSend}
          />
          <Pressable
            style={({ pressed }) => [
              styles.sendButton,
              { backgroundColor: inputText.trim() ? colors.primary : colors.muted },
              pressed && { opacity: 0.8 },
            ]}
            onPress={handleSend}
            disabled={!inputText.trim()}
          >
            <IconSymbol name="paperplane.fill" size={18} color="#fff" />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backArrow: {
    padding: 4,
    marginRight: 8,
  },
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  headerInfo: {
    flex: 1,
    marginLeft: 12,
  },
  headerName: {
    fontSize: 16,
    fontWeight: '600',
  },
  dateStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  dateStatusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  planDateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  planDateText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#fff',
  },
  messageList: {
    padding: 16,
    flexGrow: 1,
  },
  messageBubbleContainer: {
    marginBottom: 12,
    alignItems: 'flex-start',
  },
  ownMessageContainer: {
    alignItems: 'flex-end',
  },
  messageBubble: {
    maxWidth: '80%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
  },
  messageTime: {
    fontSize: 11,
    marginTop: 4,
    marginHorizontal: 4,
  },
  proposalCard: {
    borderRadius: 16,
    padding: 16,
    marginVertical: 8,
    maxWidth: '90%',
  },
  proposalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  proposalTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  proposalContent: {
    marginTop: 12,
  },
  proposalVenue: {
    fontSize: 15,
    fontWeight: '500',
  },
  proposalDetails: {
    fontSize: 13,
    marginTop: 4,
  },
  proposalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  proposalButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  proposalButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  emptyChat: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
  },
  emptyChatAvatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  emptyChatTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    textAlign: 'center',
  },
  emptyChatSubtitle: {
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  treatBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  treatBadgeText: {
    fontSize: 13,
    fontWeight: '500',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    gap: 8,
  },
  textInput: {
    flex: 1,
    minHeight: 40,
    maxHeight: 100,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    fontSize: 15,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    fontSize: 16,
    marginBottom: 16,
  },
  backButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  backButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
});
