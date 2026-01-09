import { useState } from 'react';
import { Text, View, Pressable, FlatList, StyleSheet, Modal, TextInput } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

import { ScreenContainer } from '@/components/screen-container';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColors } from '@/hooks/use-colors';
import { useAppStore } from '@/lib/app-store';
import { WalletTransaction, BUDGET_OPTIONS } from '@/shared/app-types';

function TransactionItem({ transaction }: { transaction: WalletTransaction }) {
  const colors = useColors();
  const isPositive = transaction.amount > 0;

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  const getIcon = () => {
    switch (transaction.type) {
      case 'purchase':
        return 'plus';
      case 'date_payment':
        return 'heart.fill';
      case 'refund':
        return 'checkmark';
      default:
        return 'creditcard.fill';
    }
  };

  return (
    <View style={[styles.transactionItem, { backgroundColor: colors.surface }]}>
      <View style={[styles.transactionIcon, { backgroundColor: isPositive ? colors.success + '20' : colors.primary + '20' }]}>
        <IconSymbol
          name={getIcon() as any}
          size={18}
          color={isPositive ? colors.success : colors.primary}
        />
      </View>
      <View style={styles.transactionContent}>
        <Text style={[styles.transactionTitle, { color: colors.foreground }]}>
          {transaction.description}
        </Text>
        {transaction.venueName && (
          <Text style={[styles.transactionVenue, { color: colors.muted }]}>
            {transaction.venueName}
          </Text>
        )}
        <Text style={[styles.transactionDate, { color: colors.muted }]}>
          {formatDate(transaction.date)}
        </Text>
      </View>
      <Text
        style={[
          styles.transactionAmount,
          { color: isPositive ? colors.success : colors.foreground },
        ]}
      >
        {isPositive ? '+' : ''}${Math.abs(transaction.amount)}
      </Text>
    </View>
  );
}

export default function WalletScreen() {
  const colors = useColors();
  const { state, addFunds } = useAppStore();
  const [showAddFunds, setShowAddFunds] = useState(false);
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [customAmount, setCustomAmount] = useState('');

  const handleAddFunds = () => {
    const amount = selectedAmount || parseInt(customAmount) || 0;
    if (amount > 0) {
      addFunds(amount);
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      setShowAddFunds(false);
      setSelectedAmount(null);
      setCustomAmount('');
    }
  };

  const pendingDates = state.wallet.giftCards.filter((gc) => gc.status === 'reserved');

  return (
    <ScreenContainer>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Wallet</Text>
      </View>

      {/* Balance Card */}
      <View style={[styles.balanceCard, { backgroundColor: colors.primary }]}>
        <View style={styles.balanceHeader}>
          <Text style={styles.balanceLabel}>Available Balance</Text>
          <IconSymbol name="wallet.pass.fill" size={24} color="rgba(255,255,255,0.8)" />
        </View>
        <Text style={styles.balanceAmount}>${state.wallet.balance}</Text>
        <Pressable
          style={({ pressed }) => [
            styles.addFundsButton,
            pressed && { opacity: 0.9 },
          ]}
          onPress={() => setShowAddFunds(true)}
        >
          <IconSymbol name="plus" size={18} color={colors.primary} />
          <Text style={[styles.addFundsText, { color: colors.primary }]}>Add Funds</Text>
        </Pressable>
      </View>

      {/* Pending Dates */}
      {pendingDates.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Reserved for Dates
          </Text>
          {pendingDates.map((gc) => (
            <View
              key={gc.id}
              style={[styles.pendingDateCard, { backgroundColor: colors.surface }]}
            >
              <View style={[styles.pendingIcon, { backgroundColor: colors.warning + '20' }]}>
                <IconSymbol name="calendar" size={18} color={colors.warning} />
              </View>
              <View style={styles.pendingContent}>
                <Text style={[styles.pendingTitle, { color: colors.foreground }]}>
                  Upcoming Date
                </Text>
                <Text style={[styles.pendingSubtitle, { color: colors.muted }]}>
                  Reserved until date is completed
                </Text>
              </View>
              <Text style={[styles.pendingAmount, { color: colors.warning }]}>
                ${gc.balance}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Transaction History */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
          Transaction History
        </Text>
        <FlatList
          data={state.wallet.transactions}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <TransactionItem transaction={item} />}
          ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <IconSymbol name="creditcard.fill" size={48} color={colors.muted} />
              <Text style={[styles.emptyText, { color: colors.muted }]}>
                No transactions yet
              </Text>
            </View>
          }
          scrollEnabled={false}
        />
      </View>

      {/* How It Works */}
      <View style={[styles.infoCard, { backgroundColor: colors.surface }]}>
        <IconSymbol name="info.circle.fill" size={20} color={colors.primary} />
        <View style={styles.infoContent}>
          <Text style={[styles.infoTitle, { color: colors.foreground }]}>
            How Gift Cards Work
          </Text>
          <Text style={[styles.infoText, { color: colors.muted }]}>
            Add funds to your wallet, then use them to cover first dates at participating venues. 
            Set your budget upfront so there are no surprises!
          </Text>
        </View>
      </View>

      {/* Add Funds Modal */}
      <Modal
        visible={showAddFunds}
        animationType="slide"
        transparent
        onRequestClose={() => setShowAddFunds(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowAddFunds(false)}
        >
          <Pressable
            style={[styles.modalContent, { backgroundColor: colors.background }]}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.foreground }]}>
                Add Funds
              </Text>
              <Pressable onPress={() => setShowAddFunds(false)}>
                <IconSymbol name="xmark" size={24} color={colors.muted} />
              </Pressable>
            </View>

            <Text style={[styles.modalSubtitle, { color: colors.muted }]}>
              Select an amount to add to your wallet
            </Text>

            <View style={styles.amountGrid}>
              {BUDGET_OPTIONS.map((option) => (
                <Pressable
                  key={option.value}
                  style={[
                    styles.amountOption,
                    {
                      backgroundColor: selectedAmount === option.value ? colors.primary : colors.surface,
                      borderColor: selectedAmount === option.value ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => {
                    setSelectedAmount(option.value);
                    setCustomAmount('');
                    if (Platform.OS !== 'web') {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }
                  }}
                >
                  <Text
                    style={[
                      styles.amountValue,
                      { color: selectedAmount === option.value ? '#fff' : colors.foreground },
                    ]}
                  >
                    {option.label}
                  </Text>
                  <Text
                    style={[
                      styles.amountDesc,
                      { color: selectedAmount === option.value ? 'rgba(255,255,255,0.8)' : colors.muted },
                    ]}
                  >
                    {option.description}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.customAmountContainer}>
              <Text style={[styles.customLabel, { color: colors.foreground }]}>
                Or enter custom amount
              </Text>
              <View style={[styles.customInput, { borderColor: colors.border }]}>
                <Text style={[styles.currencySymbol, { color: colors.muted }]}>$</Text>
                <TextInput
                  style={[styles.customTextInput, { color: colors.foreground }]}
                  value={customAmount}
                  onChangeText={(text) => {
                    setCustomAmount(text.replace(/[^0-9]/g, ''));
                    setSelectedAmount(null);
                  }}
                  keyboardType="number-pad"
                  placeholder="0"
                  placeholderTextColor={colors.muted}
                />
              </View>
            </View>

            <Pressable
              style={({ pressed }) => [
                styles.confirmButton,
                { backgroundColor: colors.primary },
                pressed && { opacity: 0.9 },
                (!selectedAmount && !customAmount) && { opacity: 0.5 },
              ]}
              onPress={handleAddFunds}
              disabled={!selectedAmount && !customAmount}
            >
              <Text style={styles.confirmButtonText}>
                Add ${selectedAmount || customAmount || 0} to Wallet
              </Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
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
  balanceCard: {
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 20,
  },
  balanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  balanceLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  balanceAmount: {
    fontSize: 48,
    fontWeight: '700',
    color: '#fff',
    marginTop: 8,
  },
  addFundsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#fff',
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 16,
  },
  addFundsText: {
    fontSize: 16,
    fontWeight: '600',
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  pendingDateCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
  },
  pendingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pendingContent: {
    flex: 1,
    marginLeft: 12,
  },
  pendingTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  pendingSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  pendingAmount: {
    fontSize: 16,
    fontWeight: '700',
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  transactionContent: {
    flex: 1,
    marginLeft: 12,
  },
  transactionTitle: {
    fontSize: 14,
    fontWeight: '500',
  },
  transactionVenue: {
    fontSize: 12,
    marginTop: 2,
  },
  transactionDate: {
    fontSize: 11,
    marginTop: 2,
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 14,
    marginTop: 12,
  },
  infoCard: {
    flexDirection: 'row',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  infoText: {
    fontSize: 12,
    marginTop: 4,
    lineHeight: 18,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
  },
  modalSubtitle: {
    fontSize: 14,
    marginTop: 8,
    marginBottom: 20,
  },
  amountGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  amountOption: {
    width: '47%',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  amountValue: {
    fontSize: 20,
    fontWeight: '700',
  },
  amountDesc: {
    fontSize: 11,
    marginTop: 4,
  },
  customAmountContainer: {
    marginTop: 20,
  },
  customLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  customInput: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 50,
  },
  currencySymbol: {
    fontSize: 20,
    fontWeight: '600',
    marginRight: 8,
  },
  customTextInput: {
    flex: 1,
    fontSize: 20,
    fontWeight: '600',
  },
  confirmButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 24,
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
