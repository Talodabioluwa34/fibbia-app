import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { ImageSquare, LockSimple, Plus } from 'phosphor-react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeContext';
import { radius, spacing, typography } from '@/theme/tokens';

export type EmptyVisualVariant = 'folders' | 'ids' | 'circles' | 'photos' | 'search';

interface VaultEmptyStateProps {
  variant: EmptyVisualVariant;
  title: string;
  subtitle: string;
  actionLabel?: string;
  onAction?: () => void;
}

function FolderClusterGraphic({ withIdLines = false }: { withIdLines?: boolean }) {
  const { colors, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const backFill = isLight ? '#E8E4DE' : '#18181C';
  const midFill = isLight ? '#EFECE7' : '#1F1F24';
  const frontFill = isLight ? '#FFFFFF' : '#26262C';
  const strokeColor = isLight ? colors.border.default : 'rgba(255,255,255,0.06)';
  const accentMuted = isLight ? '#C7C1B8' : '#3E3E48';

  return (
    <View style={styles.visualBox}>
      <Svg width={156} height={106} viewBox="0 0 156 106" fill="none">
        {/* Back left angled folder */}
        <Path
          d="M 18 22 H 44 C 48 22 50 25 53 28 H 84 C 89 28 92 31 92 36 V 80 C 92 85 89 88 84 88 H 18 C 13 88 10 85 10 80 V 30 C 10 25 13 22 18 22 Z"
          fill={backFill}
          stroke={strokeColor}
          strokeWidth={1}
          transform="rotate(-9 51 55)"
        />
        {/* Back right angled folder */}
        <Path
          d="M 70 22 H 96 C 100 22 102 25 105 28 H 136 C 141 28 144 31 144 36 V 80 C 144 85 141 88 136 88 H 70 C 65 88 62 85 62 80 V 30 C 62 25 65 22 70 22 Z"
          fill={midFill}
          stroke={strokeColor}
          strokeWidth={1}
          transform="rotate(9 103 55)"
        />
        {/* Front center folder */}
        <Path
          d="M 42 18 H 69 C 73 18 76 21 79 25 H 114 C 120 25 124 29 124 35 V 82 C 124 88 120 92 114 92 H 42 C 36 92 32 88 32 82 V 28 C 32 22 36 18 42 18 Z"
          fill={frontFill}
          stroke={strokeColor}
          strokeWidth={1}
        />
        {withIdLines ? (
          <>
            <Rect x={44} y={44} width={18} height={18} rx={5} fill={accentMuted} />
            <Rect x={68} y={46} width={38} height={5} rx={2.5} fill={accentMuted} />
            <Rect x={68} y={55} width={26} height={4} rx={2} fill={accentMuted} opacity={0.65} />
          </>
        ) : (
          <>
            <Rect
              x={44}
              y={68}
              width={14}
              height={9}
              rx={2}
              stroke={accentMuted}
              strokeWidth={1.6}
            />
            <Rect x={52} y={71.5} width={6} height={2} rx={1} fill={accentMuted} />
          </>
        )}
      </Svg>
    </View>
  );
}

function PulseCirclesGraphic({ onPress }: { onPress?: () => void }) {
  const { colors, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const layers = isLight
    ? ['#ECE9E3', '#E3DFD8', '#D8D3CA']
    : ['#18181C', '#202026', '#27272E'];

  return (
    <Pressable
      disabled={!onPress}
      onPress={onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      style={styles.circlesWrap}
    >
      {layers.map((bg, idx) => (
        <View
          key={idx}
          style={[
            styles.pulseCircle,
            {
              backgroundColor: bg,
              marginLeft: idx === 0 ? 0 : -18,
              borderColor: colors.bg.canvas,
              borderWidth: 2,
            },
          ]}
        />
      ))}
      <View
        style={[
          styles.pulseCircle,
          {
            backgroundColor: isLight ? '#FFFFFF' : '#32323B',
            marginLeft: -18,
            borderColor: colors.bg.canvas,
            borderWidth: 2,
          },
        ]}
      >
        <Plus size={18} weight="bold" color={colors.text.primary} />
      </View>
    </Pressable>
  );
}

function FannedPhotosGraphic() {
  const { colors, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const leftCard = isLight ? '#EAE6E0' : '#1A1A1F';
  const rightCard = isLight ? '#F0EDE8' : '#212128';
  const frontCard = isLight ? '#FFFFFF' : '#292931';
  const borderCol = isLight ? colors.border.default : 'rgba(255,255,255,0.07)';

  return (
    <View style={styles.photosStage}>
      <View
        style={[
          styles.photoFrame,
          {
            backgroundColor: leftCard,
            borderColor: borderCol,
            transform: [{ translateX: -26 }, { translateY: 6 }, { rotate: '-9deg' }],
          },
        ]}
      />
      <View
        style={[
          styles.photoFrame,
          {
            backgroundColor: rightCard,
            borderColor: borderCol,
            transform: [{ translateX: 26 }, { translateY: 6 }, { rotate: '9deg' }],
          },
        ]}
      />
      <View
        style={[
          styles.photoFrame,
          styles.frontPhotoFrame,
          {
            backgroundColor: frontCard,
            borderColor: borderCol,
          },
        ]}
      >
        <ImageSquare size={24} weight="regular" color={colors.text.tertiary} />
        <View style={[styles.miniLockBadge, { backgroundColor: colors.bg.subtle }]}>
          <LockSimple size={11} weight="fill" color={colors.icon.active} />
        </View>
      </View>
    </View>
  );
}

function QuietSearchSkeleton() {
  const { colors, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const barBg = isLight ? '#ECE8E2' : '#1B1B20';

  return (
    <View style={styles.skeletonStack}>
      {[0.9, 0.65, 0.4].map((opacity, idx) => (
        <View key={idx} style={[styles.skeletonRow, { opacity }]}>
          <View style={[styles.skeletonSquare, { backgroundColor: barBg }]} />
          <View
            style={[
              styles.skeletonLine,
              {
                backgroundColor: barBg,
                width: idx === 0 ? 132 : idx === 1 ? 104 : 84,
              },
            ]}
          />
        </View>
      ))}
      <View style={{ height: 1, backgroundColor: colors.border.default, opacity: 0.25 }} />
    </View>
  );
}

export function VaultEmptyState({
  variant,
  title,
  subtitle,
  actionLabel,
  onAction,
}: VaultEmptyStateProps) {
  const { colors, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';

  const handlePress = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onAction?.();
  };

  return (
    <View style={styles.container}>
      {variant === 'folders' ? <FolderClusterGraphic /> : null}
      {variant === 'ids' ? <FolderClusterGraphic withIdLines /> : null}
      {variant === 'circles' ? <PulseCirclesGraphic onPress={onAction ? handlePress : undefined} /> : null}
      {variant === 'photos' ? <FannedPhotosGraphic /> : null}
      {variant === 'search' ? <QuietSearchSkeleton /> : null}

      <View style={styles.copyWrap}>
        <Text style={[typography.title, { color: colors.text.primary, textAlign: 'center' }]}>
          {title}
        </Text>
        <Text
          style={[
            typography.body,
            { color: colors.text.secondary, textAlign: 'center', maxWidth: 272 },
          ]}
        >
          {subtitle}
        </Text>
      </View>

      {actionLabel && onAction ? (
        <Pressable
          accessibilityRole="button"
          onPress={handlePress}
          style={({ pressed }) => [
            styles.ctaPill,
            {
              backgroundColor:
                variant === 'search'
                  ? colors.bg.subtle
                  : pressed
                    ? colors.bg.brandPressed
                    : colors.bg.brand,
              borderColor: variant === 'search' ? colors.border.default : colors.border.brandEdge,
              borderWidth: isLight ? 1 : 0,
              transform: [{ scale: pressed ? 0.96 : 1 }],
            },
          ]}
        >
          <Text
            style={[
              typography.label,
              {
                color: variant === 'search' ? colors.text.primary : colors.text.onBrand,
              },
            ]}
          >
            {actionLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing[6],
    paddingBottom: spacing[6],
    gap: spacing[4],
  },
  visualBox: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  circlesWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing[2],
  },
  pulseCircle: {
    width: 48,
    height: 48,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photosStage: {
    width: 150,
    height: 98,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  photoFrame: {
    position: 'absolute',
    width: 62,
    height: 82,
    borderRadius: radius.lg,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 3,
  },
  frontPhotoFrame: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniLockBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    width: 22,
    height: 22,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skeletonStack: {
    width: 184,
    gap: 10,
    paddingBottom: spacing[1],
  },
  skeletonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  skeletonSquare: {
    width: 16,
    height: 16,
    borderRadius: 5,
  },
  skeletonLine: {
    height: 10,
    borderRadius: radius.full,
  },
  copyWrap: {
    alignItems: 'center',
    gap: spacing[1],
  },
  ctaPill: {
    minHeight: 42,
    borderRadius: radius.full,
    paddingHorizontal: spacing[5],
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing[1],
  },
});
