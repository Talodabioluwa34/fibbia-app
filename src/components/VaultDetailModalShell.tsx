import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import {
  ArrowsInSimple,
  ArrowsOutSimple,
  CaretLeft,
  PencilSimple,
  PushPin,
  ShareNetwork,
  X,
} from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BankFolderArtwork } from '@/components/BankFolderCard';
import { BankTint } from '@/core/validation/banks';
import { useTheme } from '@/theme/ThemeContext';
import { radius, spacing, typography } from '@/theme/tokens';

interface VaultDetailModalShellProps {
  title: string;
  subtitle?: string;
  artwork: {
    bankName: string;
    tint: BankTint;
    pinned: boolean;
    badgeText?: string;
  };
  accentColor: string;
  pinned: boolean;
  pinLabel: string;
  editLabel: string;
  fullDetailsHint?: string;
  onClose: () => void;
  onEdit: () => void;
  onTogglePin: () => void;
  onShare?: () => void;
  renderContent: (mode: 'popup' | 'full') => React.ReactNode;
}

/**
 * Shared two-mode detail shell for Banks, IDs, and Logins:
 * opens as a lightweight Quick Pop-Up Sheet with 1-tap expansion into Full Details.
 */
export function VaultDetailModalShell({
  title,
  subtitle,
  artwork,
  accentColor,
  pinned,
  pinLabel,
  editLabel,
  fullDetailsHint,
  onClose,
  onEdit,
  onTogglePin,
  onShare,
  renderContent,
}: VaultDetailModalShellProps) {
  const { colors, elevation } = useTheme();
  const [mode, setMode] = useState<'popup' | 'full'>('popup');

  const switchMode = (next: 'popup' | 'full') => {
    void Haptics.selectionAsync().catch(() => {});
    setMode(next);
  };

  return (
    <Modal
      visible
      transparent={mode === 'popup'}
      animationType={mode === 'full' ? 'slide' : 'fade'}
      onRequestClose={onClose}
    >
      {mode === 'popup' ? (
        <Pressable
          style={[styles.scrim, { backgroundColor: colors.bg.scrim }]}
          onPress={onClose}
        >
          <View style={styles.sheetOuter}>
            <View style={styles.peekingHeroWrap} pointerEvents="none">
              <BankFolderArtwork bank={artwork} variant="hero" />
            </View>

            <Pressable
              onPress={(e) => e.stopPropagation()}
              style={[
                styles.detailSheet,
                { backgroundColor: colors.bg.surfaceElevated, boxShadow: elevation.sheet },
              ]}
            >
              <View style={styles.detailTopControls}>
                <View style={styles.leftControlCluster}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={pinLabel}
                    onPress={onTogglePin}
                    style={[styles.iconCircle, { backgroundColor: colors.bg.subtle }]}
                  >
                    <PushPin
                      size={17}
                      weight={pinned ? 'fill' : 'regular'}
                      color={pinned ? accentColor : colors.icon.default}
                    />
                  </Pressable>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Expand to full details"
                    onPress={() => switchMode('full')}
                    style={[styles.iconCircle, { backgroundColor: colors.bg.subtle }]}
                  >
                    <ArrowsOutSimple size={17} weight="regular" color={colors.icon.default} />
                  </Pressable>
                </View>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Close details"
                  onPress={onClose}
                  style={[styles.iconCircle, { backgroundColor: colors.bg.subtle }]}
                >
                  <X size={17} weight="bold" color={colors.icon.default} />
                </Pressable>
              </View>

              <View style={styles.detailHeaderBlock}>
                <View style={styles.titleRow}>
                  <Text style={[typography.title, { color: colors.text.primary }]}>
                    {title}
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={editLabel}
                    hitSlop={10}
                    onPress={onEdit}
                    style={styles.inlineEditBtn}
                  >
                    <PencilSimple size={17} weight="regular" color={colors.icon.default} />
                  </Pressable>
                </View>

                {subtitle ? (
                  <Text style={[typography.caption, { color: colors.text.tertiary }]}>
                    {subtitle}
                  </Text>
                ) : null}
              </View>

              <ScrollView
                style={styles.detailScroll}
                contentContainerStyle={styles.detailBody}
                showsVerticalScrollIndicator={false}
              >
                {renderContent('popup')}

                <Pressable
                  accessibilityRole="button"
                  onPress={() => switchMode('full')}
                  style={({ pressed }) => [
                    styles.expandBannerBtn,
                    {
                      backgroundColor: pressed ? colors.bg.surface : colors.bg.subtle,
                    },
                  ]}
                >
                  <View style={styles.expandLeft}>
                    <ArrowsOutSimple size={16} weight="bold" color={colors.text.brand} />
                    <Text style={[typography.bodyStrong, { color: colors.text.primary }]}>
                      Full details
                    </Text>
                  </View>
                  {fullDetailsHint ? (
                    <Text
                      numberOfLines={1}
                      style={[
                        typography.caption,
                        { color: colors.text.tertiary, flexShrink: 1, textAlign: 'right' },
                      ]}
                    >
                      {fullDetailsHint}
                    </Text>
                  ) : null}
                </Pressable>
              </ScrollView>
            </Pressable>
          </View>
        </Pressable>
      ) : (
        <SafeAreaView
          style={[styles.fullRoot, { backgroundColor: colors.bg.canvas }]}
          edges={['top', 'bottom']}
        >
          {/* Full-screen top toolbar */}
          <View style={styles.fullNav}>
            <Pressable
              accessibilityRole="button"
              onPress={onClose}
              style={styles.backBtn}
            >
              <CaretLeft size={20} weight="bold" color={colors.text.primary} />
              <Text style={[typography.bodyStrong, { color: colors.text.primary }]}>
                Back
              </Text>
            </Pressable>

            <View style={styles.fullActions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Compact pop-up view"
                onPress={() => switchMode('popup')}
                style={[styles.iconCircle, { backgroundColor: colors.bg.surface }]}
              >
                <ArrowsInSimple size={17} weight="regular" color={colors.icon.default} />
              </Pressable>

              {onShare ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Share ${title}`}
                  onPress={onShare}
                  style={[styles.iconCircle, { backgroundColor: colors.bg.surface }]}
                >
                  <ShareNetwork size={17} weight="regular" color={colors.icon.default} />
                </Pressable>
              ) : null}

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={pinLabel}
                onPress={onTogglePin}
                style={[styles.iconCircle, { backgroundColor: colors.bg.surface }]}
              >
                <PushPin
                  size={17}
                  weight={pinned ? 'fill' : 'regular'}
                  color={pinned ? accentColor : colors.icon.default}
                />
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={editLabel}
                onPress={onEdit}
                style={[styles.editPillBtn, { backgroundColor: colors.bg.surface }]}
              >
                <PencilSimple size={15} weight="regular" color={colors.text.primary} />
                <Text style={[typography.label, { color: colors.text.primary }]}>Edit</Text>
              </Pressable>
            </View>
          </View>

          <ScrollView
            contentContainerStyle={styles.fullScroll}
            showsVerticalScrollIndicator={false}
          >
            {/* Spacious folder hero + record header */}
            <View style={styles.fullHeroHeader}>
              <BankFolderArtwork bank={artwork} variant="hero" />
              <Text
                style={[
                  typography.display,
                  { color: colors.text.primary, textAlign: 'center', marginTop: spacing[2] },
                ]}
              >
                {title}
              </Text>
              {subtitle ? (
                <Text
                  style={[
                    typography.label,
                    { color: colors.text.secondary, textAlign: 'center' },
                  ]}
                >
                  {subtitle}
                </Text>
              ) : null}
            </View>

            <View style={styles.fullSections}>{renderContent('full')}</View>
          </ScrollView>
        </SafeAreaView>
      )}
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheetOuter: {
    width: '100%',
    maxHeight: '92%',
    alignItems: 'center',
  },
  peekingHeroWrap: {
    zIndex: 5,
    marginBottom: -48,
  },
  detailSheet: {
    width: '100%',
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingTop: spacing[4],
    overflow: 'hidden',
  },
  detailTopControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing[4],
  },
  leftControlCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailHeaderBlock: {
    alignItems: 'center',
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
    paddingBottom: spacing[3],
    gap: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  inlineEditBtn: {
    padding: 4,
  },
  detailScroll: {
    flexGrow: 0,
  },
  detailBody: {
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[6],
    gap: spacing[3],
  },
  expandBannerBtn: {
    minHeight: 48,
    borderRadius: radius.lg,
    paddingHorizontal: spacing[4],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[3],
    marginTop: spacing[1],
  },
  expandLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  fullRoot: {
    flex: 1,
  },
  fullNav: {
    height: 54,
    paddingHorizontal: spacing[4],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: spacing[2],
    paddingRight: spacing[3],
  },
  fullActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  editPillBtn: {
    height: 36,
    borderRadius: radius.full,
    paddingHorizontal: spacing[3],
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  fullScroll: {
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[12],
    gap: spacing[5],
  },
  fullHeroHeader: {
    alignItems: 'center',
    paddingTop: spacing[2],
    gap: 4,
  },
  fullSections: {
    gap: spacing[4],
  },
});
