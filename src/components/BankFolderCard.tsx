import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { PushPin } from 'phosphor-react-native';
import Svg, { Defs, Ellipse, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { BankLogoMark } from '@/components/BankLogoMark';
import {
  BankRecord,
  BankTint,
  getBankInitials,
  getBankSwatch,
  matchBankBrand,
  trailingDigits,
} from '@/core/validation/banks';
import { getIdBadge, IdRecord } from '@/core/validation/ids';
import {
  getLoginBadge,
  getLoginPrimaryIdentifier,
  LoginRecord,
} from '@/core/validation/logins';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, spacing, typography } from '@/theme/tokens';

interface BankFolderArtworkProps {
  bank: { bankName: string; tint: BankTint; pinned: boolean; badgeText?: string };
  variant?: 'grid' | 'hero';
}

export function BankFolderArtwork({ bank, variant = 'grid' }: BankFolderArtworkProps) {
  const { colors, elevation, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const swatch = getBankSwatch(bank.tint);
  const badgeText = bank.badgeText ?? getBankInitials(bank.bankName);
  const brandMatch = !bank.badgeText ? matchBankBrand(bank.bankName) : null;

  const backFill = isLight ? swatch.folderLightBack : swatch.folderDarkBack;
  const frontTop = isLight ? swatch.folderLightFront : swatch.folderDarkFront;
  const frontBottom = isLight ? swatch.folderLightBack : swatch.folderDarkBack;
  const badgeBg = isLight ? swatch.badgeLightBg : swatch.badgeDarkBg;
  const slipMainBg = isLight ? '#FFFFFF' : '#2E2F36';
  const slipBackBg = isLight ? '#F3F1ED' : '#25262C';
  const lineTint = isLight ? '#DDD8D0' : '#43454E';
  const topHighlight = isLight ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.12)';

  const isHero = variant === 'hero';
  const width = isHero ? 128 : 168;
  const height = isHero ? 106 : 140;

  return (
    <View style={[styles.artBox, { width, height }]}>
      <Svg width="100%" height="100%" viewBox="0 0 180 150" fill="none">
        <Defs>
          <LinearGradient id={`pocket-${bank.tint}-${variant}`} x1="0" y1="30" x2="0" y2="144" gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor={frontTop} />
            <Stop offset="1" stopColor={frontBottom} />
          </LinearGradient>
        </Defs>

        {/* Soft curved ground contact shadow (no boxy Android shadow) */}
        <Ellipse
          cx={90}
          cy={144}
          rx={72}
          ry={3.5}
          fill={isLight ? 'rgba(20, 19, 17, 0.08)' : 'rgba(0, 0, 0, 0.42)'}
        />

        {/* Unified continuous folder back plate with curved tab shoulder */}
        <Path
          d="M 16 10 H 64 C 73 10 78 14 84 22 C 88 26 93 28 100 28 H 164 C 173 28 178 34 178 44 V 126 C 178 136 172 142 162 142 H 18 C 8 142 2 136 2 126 V 26 C 2 16 8 10 16 10 Z"
          fill={backFill}
        />

        {/* Secondary back slip */}
        <Rect
          x={64}
          y={13}
          width={88}
          height={46}
          rx={9}
          transform="rotate(-4 64 13)"
          fill={slipBackBg}
        />

        {/* Primary peeking vault slip with verified status dot */}
        <Rect
          x={82}
          y={15}
          width={80}
          height={48}
          rx={10}
          transform="rotate(3 82 15)"
          fill={slipMainBg}
        />
        <Rect
          x={92}
          y={23}
          width={8}
          height={8}
          rx={4}
          transform="rotate(3 92 23)"
          fill={bank.pinned ? colors.status.successInk : swatch.accent}
        />
        <Rect
          x={106}
          y={25}
          width={40}
          height={3.5}
          rx={1.75}
          transform="rotate(3 106 25)"
          fill={lineTint}
        />

        {/* Overlapping front pocket with subtle soft gradient */}
        <Path
          d="M 2 44 C 2 35 8 30 18 30 H 162 C 172 30 178 35 178 44 V 124 C 178 135 171 142 160 142 H 20 C 9 142 2 135 2 124 V 44 Z"
          fill={`url(#pocket-${bank.tint}-${variant})`}
        />

        {/* Subtle top rim specular highlight */}
        <Path
          d="M 18 31 H 162"
          stroke={topHighlight}
          strokeWidth={1.5}
          strokeLinecap="round"
        />

        {/* Embossed Fibbia clasp emblem at bottom-left */}
        <Rect
          x={14}
          y={114}
          width={15}
          height={10}
          rx={2.5}
          stroke={swatch.accent}
          strokeOpacity={0.5}
          strokeWidth={1.6}
        />
        <Rect
          x={23}
          y={118}
          width={6.5}
          height={2}
          rx={1}
          fill={swatch.accent}
          fillOpacity={0.5}
        />
      </Svg>

      {/* Tactile top-left tab pin glyph when pinned */}
      {bank.pinned ? (
        <View
          style={[
            styles.tabPinWrap,
            {
              left: isHero ? 11 : 15,
              top: isHero ? 11 : 15,
            },
          ]}
        >
          <PushPin size={isHero ? 10 : 12} weight="fill" color={swatch.accent} />
        </View>
      ) : null}

      {/* Crisp bottom-left fibbia stamp next to SVG clasp */}
      <Text
        style={[
          styles.fibbiaStamp,
          {
            color: swatch.accent,
            left: isHero ? 24 : 31,
            bottom: isHero ? 16 : 21,
            fontSize: isHero ? 9.5 : 11,
          },
        ]}
      >
        fibbia
      </Text>

      {/* Clean tactile monogram tile at bottom-right */}
      <View
        style={[
          styles.monogramTile,
          {
            backgroundColor: badgeBg,
            boxShadow: elevation.tile,
            width: isHero ? 36 : 44,
            height: isHero ? 36 : 44,
            borderRadius: isHero ? 11 : 13,
            right: isHero ? 11 : 14,
            bottom: isHero ? 12 : 16,
            overflow: 'hidden',
          },
        ]}
      >
        {brandMatch ? (
          <BankLogoMark
            brand={brandMatch.id}
            size={isHero ? 36 : 44}
            borderRadius={isHero ? 11 : 13}
          />
        ) : (
          <Text
            style={[
              isHero ? typography.label : typography.section,
              {
                color: swatch.accent,
                fontFamily: fontFamilies.sansBold,
                fontSize: badgeText.length >= 3 ? (isHero ? 10 : 12) : undefined,
              },
            ]}
          >
            {badgeText}
          </Text>
        )}
      </View>
    </View>
  );
}

export interface FolderCardTileProps {
  title: string;
  secondary: string;
  tint: BankTint;
  pinned: boolean;
  badgeText?: string;
  accessibilityLabel: string;
  accessibilityHint: string;
  onPress: () => void;
  onLongPress: () => void;
}

export function FolderCardTile({
  title,
  secondary,
  tint,
  pinned,
  badgeText,
  accessibilityLabel,
  accessibilityHint,
  onPress,
  onLongPress,
}: FolderCardTileProps) {
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={250}
      style={({ pressed }) => [
        styles.cardWrap,
        {
          transform: [{ scale: pressed ? 0.96 : 1 }],
          opacity: pressed ? 0.9 : 1,
        },
      ]}
    >
      <BankFolderArtwork
        bank={{
          bankName: title,
          tint,
          pinned,
          badgeText,
        }}
        variant="grid"
      />

      <View style={styles.captionRow}>
        <Text
          numberOfLines={1}
          style={[typography.bodyStrong, { color: colors.text.primary, flexShrink: 0 }]}
        >
          {title}
        </Text>
        <Text
          numberOfLines={1}
          style={[typography.label, { color: colors.text.tertiary, flexShrink: 1 }]}
        >
          {secondary}
        </Text>
      </View>
    </Pressable>
  );
}

interface BankFolderCardProps {
  bank: BankRecord;
  onPress: () => void;
  onLongPress: () => void;
}

export function BankFolderCard({ bank, onPress, onLongPress }: BankFolderCardProps) {
  const tail = trailingDigits(bank.accountNumber);
  const secondary = bank.currency !== 'NGN' ? `${bank.currency} · ${tail}` : tail;

  return (
    <FolderCardTile
      title={bank.bankName}
      secondary={secondary}
      tint={bank.tint}
      pinned={bank.pinned}
      accessibilityLabel={`${bank.bankName} ending in ${tail}`}
      accessibilityHint="Tap for details, hold for options"
      onPress={onPress}
      onLongPress={onLongPress}
    />
  );
}

interface IdFolderCardProps {
  record: IdRecord;
  onPress: () => void;
  onLongPress: () => void;
}

export function IdFolderCard({ record, onPress, onLongPress }: IdFolderCardProps) {
  const tail = trailingDigits(record.idNumber);

  return (
    <FolderCardTile
      title={record.title}
      secondary={tail}
      tint={record.tint}
      pinned={record.pinned}
      badgeText={getIdBadge(record)}
      accessibilityLabel={`${record.title} ending in ${tail}`}
      accessibilityHint="Tap for details, hold for options"
      onPress={onPress}
      onLongPress={onLongPress}
    />
  );
}

interface LoginFolderCardProps {
  record: LoginRecord;
  onPress: () => void;
  onLongPress: () => void;
}

export function LoginFolderCard({ record, onPress, onLongPress }: LoginFolderCardProps) {
  const identifier = getLoginPrimaryIdentifier(record);

  return (
    <FolderCardTile
      title={record.platform}
      secondary={identifier}
      tint={record.tint}
      pinned={record.pinned}
      badgeText={getLoginBadge(record)}
      accessibilityLabel={`${record.platform} ${identifier}`}
      accessibilityHint="Tap for details, hold for options"
      onPress={onPress}
      onLongPress={onLongPress}
    />
  );
}

const styles = StyleSheet.create({
  cardWrap: {
    width: '48%',
    alignItems: 'center',
    gap: spacing[2],
    paddingBottom: spacing[1],
  },
  artBox: {
    position: 'relative',
  },
  fibbiaStamp: {
    position: 'absolute',
    fontFamily: fontFamilies.sansSemiBold,
    letterSpacing: -0.25,
    opacity: 0.56,
  },
  tabPinWrap: {
    position: 'absolute',
    opacity: 0.9,
  },
  monogramTile: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-3deg' }],
  },
  captionRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: spacing[1],
  },
});
