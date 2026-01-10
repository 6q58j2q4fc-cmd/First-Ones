import { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, ViewStyle } from 'react-native';
import { useColors } from '@/hooks/use-colors';

interface SkeletonProps {
  width?: number | `${number}%`;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export function Skeleton({ width = '100%' as `${number}%`, height = 20, borderRadius = 8, style }: SkeletonProps) {
  const colors = useColors();
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [animatedValue]);

  const opacity = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: colors.muted,
          opacity,
        },
        style,
      ]}
    />
  );
}

export function ProfileCardSkeleton() {
  const colors = useColors();

  return (
    <View style={[styles.cardSkeleton, { backgroundColor: colors.surface }]}>
      <Skeleton width="100%" height={400} borderRadius={0} />
      <View style={styles.cardSkeletonContent}>
        <View style={styles.cardSkeletonHeader}>
          <Skeleton width={150} height={28} />
          <Skeleton width={60} height={24} borderRadius={12} />
        </View>
        <Skeleton width={120} height={16} style={{ marginTop: 8 }} />
        <Skeleton width="90%" height={16} style={{ marginTop: 12 }} />
        <Skeleton width="70%" height={16} style={{ marginTop: 8 }} />
        <View style={styles.cardSkeletonTags}>
          <Skeleton width={60} height={24} borderRadius={12} />
          <Skeleton width={80} height={24} borderRadius={12} />
          <Skeleton width={70} height={24} borderRadius={12} />
        </View>
      </View>
    </View>
  );
}

export function MatchCardSkeleton() {
  const colors = useColors();

  return (
    <View style={[styles.matchSkeleton, { backgroundColor: colors.surface }]}>
      <Skeleton width={60} height={60} borderRadius={30} />
      <View style={styles.matchSkeletonContent}>
        <Skeleton width={100} height={18} />
        <Skeleton width={150} height={14} style={{ marginTop: 6 }} />
      </View>
    </View>
  );
}

export function ExperienceCardSkeleton() {
  const colors = useColors();

  return (
    <View style={[styles.experienceSkeleton, { backgroundColor: colors.surface }]}>
      <Skeleton width="100%" height={140} borderRadius={12} />
      <View style={styles.experienceSkeletonContent}>
        <Skeleton width={140} height={18} />
        <View style={styles.experienceSkeletonRow}>
          <Skeleton width={80} height={14} />
          <Skeleton width={60} height={14} />
        </View>
        <Skeleton width={180} height={14} style={{ marginTop: 6 }} />
      </View>
    </View>
  );
}

export function MessageSkeleton({ isOwn = false }: { isOwn?: boolean }) {
  const colors = useColors();

  return (
    <View style={[styles.messageSkeleton, isOwn && styles.messageSkeletonOwn]}>
      <Skeleton
        width={isOwn ? 180 : 200}
        height={44}
        borderRadius={18}
        style={{ backgroundColor: isOwn ? colors.primary + '30' : colors.surface }}
      />
    </View>
  );
}

export function WalletSkeleton() {
  const colors = useColors();

  return (
    <View style={styles.walletSkeleton}>
      <View style={[styles.walletBalanceSkeleton, { backgroundColor: colors.surface }]}>
        <Skeleton width={80} height={14} />
        <Skeleton width={120} height={36} style={{ marginTop: 8 }} />
        <Skeleton width={100} height={14} style={{ marginTop: 8 }} />
      </View>
      <View style={styles.walletActionsSkeleton}>
        <Skeleton width="48%" height={50} borderRadius={12} />
        <Skeleton width="48%" height={50} borderRadius={12} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cardSkeleton: {
    borderRadius: 20,
    overflow: 'hidden',
    marginHorizontal: 16,
  },
  cardSkeletonContent: {
    padding: 16,
  },
  cardSkeletonHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardSkeletonTags: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 16,
  },
  matchSkeleton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
  },
  matchSkeletonContent: {
    flex: 1,
    marginLeft: 12,
  },
  experienceSkeleton: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 16,
  },
  experienceSkeletonContent: {
    padding: 12,
  },
  experienceSkeletonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  messageSkeleton: {
    marginBottom: 12,
    alignItems: 'flex-start',
  },
  messageSkeletonOwn: {
    alignItems: 'flex-end',
  },
  walletSkeleton: {
    padding: 16,
  },
  walletBalanceSkeleton: {
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
  },
  walletActionsSkeleton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
});
