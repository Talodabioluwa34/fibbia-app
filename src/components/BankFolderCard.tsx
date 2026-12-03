import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  BankRecord,
  getBankInitials,
  getBankSwatch,
  trailingDigits,
} from '@/core/validation/banks';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, radius, spacing, typography } from '@/theme/tokens';

interface BankFolderArtworkProps {
  bank: Pick<BankRecord, 'bankName' | 'tint' | 'pinned'>;
  variant?: 'grid' | 'hero';
}

export function BankFolderArtwork({ bank, variant = 'grid' }: BankFolderArtworkProps) {
  const { colors, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const swatch = getBankSwatch(bank.tint);

  const backBg = isLight ? swatch.folderLightBack : swatch.folderDarkBack;
  const frontBg = isLight ? swatch.folderLightFront : swatch.folderDarkFront;
  const badgeBg = isLight ? swatch.badgeLightBg : swatch.badgeDarkBg;
  const paperBg = isLight ? '#FFFFFF' : '#2D2D33';
  const scaleSize = variant === 'hero' ? 0.78 : 1;

  return (
    <View style={[styles.folderWrap, variant === 'hero' && { width: 122 }]}>
      <View
        style={[
          styles.folderTab,
          {
            backgroundColor: backBg,
            width: Math.round(64 * scaleSize),
            height: Math.round(22 * scaleSize),
          },
        ]}
      />

      <View
        style={[
          styles.folderBackBody,
          {
            backgroundColor: backBg,
            top: Math.round(10 * scaleSize),
            borderRadius: variant === 'hero' ? 16 : 20,
          },
        ]}
      />

      <View
        style={[
          styles.peekingCard,
          {
            backgroundColor: paperBg,
            right: Math.round(14 * scaleSize),
            top: Math.round(3 * scaleSize),
            width: Math.round(68 * scaleSize),
            height: Math.round(36 * scaleSize),
          },
        ]}
      >
        <View
          style={[
            styles.peekDot,
            {
              backgroundColor: bank.pinned ? colors.status.successInk : swatch.accent,
            },
          ]}
        />
      </View>

      <View
        style={[
          styles.frontPocket,
          {
            backgroundColor: frontBg,
            marginTop: Math.round(16 * scaleSize),
            height: variant === 'hero' ? 88 : 116,
            borderRadius: variant === 'hero' ? 16 : 20,
            padding: variant === 'hero' ? spacing[3] : spacing[3],
          },
        ]}
      >
        <View style={styles.pocketTopLine} />

        <View style={styles.pocketBottomRow}>
          <Text
            style={[
              styles.fibbiaStamp,
              {
                color: swatch.accent,
                fontSize: variant === 'hero' ? 10 : 11,
              },
            ]}
          >
            fibbia
          </Text>

          <View
            style={[
              styles.monogramTile,
              {
                backgroundColor: badgeBg,
                width: variant === 'hero' ? 36 : 44,
                height: variant === 'hero' ? 36 : 44,
                borderRadius: variant === 'hero' ? 10 : 13,
              },
            ]}
          >
            <Text
              style={[
                variant === 'hero' ? typography.label : typography.section,
                { color: swatch.accent, fontFamily: fontFamilies.sansBold },
              ]}
            >
              {getBankInitials(bank.bankName)}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

interface BankFolderCardProps {
  bank: BankRecord;
  onPress: () => void;
  onLongPress: () => void;
}

export function BankFolderCard({ bank, onPress, onLongPress }: BankFolderCardProps) {
  const { colors } = useTheme();
  const tail = trailingDigits(bank.accountNumber);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${bank.bankName} ${bank.label ? `${bank.label} ` : ''}ending in ${tail}`}
      accessibilityHint="Tap for details, hold to copy account number"
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={260}
      style={({ pressed }) => [
        styles.cardWrap,
        {
          transform: [{ scale: pressed ? 0.96 : 1 }],
          opacity: pressed ? 0.9 : 1,
        },
      ]}
    >
      <BankFolderArtwork bank={bank} variant="grid" />

      <View style={styles.captionRow}>
        <Text numberOfLines={1} style={[typography.bodyStrong, { color: colors.text.primary, flexShrink: 1 }]}>
          {bank.bankName}
        </Text>
        <Text style={[typography.label, { color: colors.text.tertiary }]}>
          {bank.currency !== 'NGN' ? `${bank.currency} · ` : ''}
          {tail}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cardWrap: {
    width: '48%',
    alignItems: 'center',
    gap: spacing[2],
    paddingBottom: spacing[2],
  },
  folderWrap: {
    width: '100%',
    position: 'relative',
  },
  folderTab: {
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    marginLeft: 2,
  },
  folderBackBody: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  peekingCard: {
    position: 'absolute',
    borderRadius: 10,
    transform: [{ rotate: '4deg' }],
    padding: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 1,
  },
  peekDot: {
    width: 7,
    height: 7,
    borderRadius: radius.full,
  },
  frontPocket: {
    width: '100%',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 3,
  },
  pocketTopLine: {
    height: 1,
    opacity: 0.08,
  },
  pocketBottomRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  fibbiaStamp: {
    fontFamily: fontFamilies.sansSemiBold,
    letterSpacing: -0.2,
    opacity: 0.56,
    paddingLeft: 2,
    paddingBottom: 2,
  },
  monogramTile: {
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-3deg' }],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  captionRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    gap: spacing[2],
    paddingHorizontal: spacing[1],
  },
});
