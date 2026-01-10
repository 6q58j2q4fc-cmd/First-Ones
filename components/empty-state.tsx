import { View, Text, StyleSheet, Pressable } from 'react-native';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColors } from '@/hooks/use-colors';

interface EmptyStateProps {
  icon: string;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon, title, description, actionLabel, onAction }: EmptyStateProps) {
  const colors = useColors();

  return (
    <View style={styles.container}>
      <View style={[styles.iconContainer, { backgroundColor: colors.primary + '15' }]}>
        <IconSymbol name={icon as any} size={48} color={colors.primary} />
      </View>
      <Text style={[styles.title, { color: colors.foreground }]}>{title}</Text>
      <Text style={[styles.description, { color: colors.muted }]}>{description}</Text>
      {actionLabel && onAction && (
        <Pressable
          style={({ pressed }) => [
            styles.actionButton,
            { backgroundColor: colors.primary },
            pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
          ]}
          onPress={onAction}
        >
          <Text style={styles.actionText}>{actionLabel}</Text>
        </Pressable>
      )}
    </View>
  );
}

export function NoMatchesEmpty() {
  return (
    <EmptyState
      icon="heart.fill"
      title="No matches yet"
      description="Keep swiping to find your perfect match! When you both like each other, you'll see them here."
    />
  );
}

export function NoMessagesEmpty() {
  return (
    <EmptyState
      icon="message.fill"
      title="No messages"
      description="Start a conversation with your matches to plan your first date!"
    />
  );
}

export function NoExperiencesEmpty({ onRefresh }: { onRefresh?: () => void }) {
  return (
    <EmptyState
      icon="fork.knife"
      title="No experiences found"
      description="We couldn't find any experiences in your area. Try adjusting your filters or check back later."
      actionLabel="Refresh"
      onAction={onRefresh}
    />
  );
}

export function NoProfilesEmpty() {
  return (
    <EmptyState
      icon="person.2.fill"
      title="No more profiles"
      description="You've seen everyone nearby! Check back later for new people in your area."
    />
  );
}

export function NoTransactionsEmpty() {
  return (
    <EmptyState
      icon="creditcard.fill"
      title="No transactions yet"
      description="Your transaction history will appear here once you add funds or pay for a date."
    />
  );
}

export function NoGiftCardsEmpty({ onPurchase }: { onPurchase?: () => void }) {
  return (
    <EmptyState
      icon="gift.fill"
      title="No gift cards"
      description="Purchase gift cards to use for your dates. Control your budget before you arrive!"
      actionLabel="Get Gift Cards"
      onAction={onPurchase}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  description: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 280,
  },
  actionButton: {
    marginTop: 24,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 25,
  },
  actionText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
});
