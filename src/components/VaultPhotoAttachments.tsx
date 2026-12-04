import React, { useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import {
  Camera,
  Eye,
  EyeSlash,
  Images,
  LockSimple,
  Scan,
  ShareNetwork,
  Trash,
  X,
} from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CardScannerModal } from '@/components/CardScannerModal';
import {
  ScanAspectPreset,
  VaultPhotoAttachment,
} from '@/core/validation/attachments';
import { useTheme } from '@/theme/ThemeContext';
import { radius, spacing, typography } from '@/theme/tokens';

interface VaultPhotoFieldProps {
  photos: VaultPhotoAttachment[];
  slotLabels: string[];
  defaultAspect?: ScanAspectPreset;
  onChange: (next: VaultPhotoAttachment[]) => void;
}

/**
 * Editable attachment slots for Add/Edit Bank & ID forms.
 * Launches the guided CardScannerModal (camera or gallery) into Crop & Recalibrate.
 */
export function VaultPhotoField({
  photos,
  slotLabels,
  defaultAspect = 'card',
  onChange,
}: VaultPhotoFieldProps) {
  const { colors, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const tileBg = isLight ? colors.bg.subtle : colors.bg.surface;

  const [scannerState, setScannerState] = useState<{
    slotLabel: string;
    source: 'camera' | 'gallery';
    recalibrate?: VaultPhotoAttachment | null;
  } | null>(null);

  const upsertPhoto = (
    slotLabel: string,
    result: { uri: string; width: number; height: number },
  ) => {
    const existing = photos.find((p) => p.label === slotLabel);
    const nextItem: VaultPhotoAttachment = {
      id: existing?.id ?? `photo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label: slotLabel,
      uri: result.uri,
      width: result.width,
      height: result.height,
      addedAt: Date.now(),
    };
    const withoutSlot = photos.filter((p) => p.label !== slotLabel);
    // Keep slot ordering consistent with slotLabels
    const merged = [...withoutSlot, nextItem].sort(
      (a, b) => slotLabels.indexOf(a.label) - slotLabels.indexOf(b.label),
    );
    onChange(merged);
    setScannerState(null);
  };

  const removePhoto = (slotLabel: string) => {
    void Haptics.selectionAsync().catch(() => {});
    onChange(photos.filter((p) => p.label !== slotLabel));
  };

  return (
    <View style={styles.fieldWrap}>
      {slotLabels.map((slotLabel) => {
        const photo = photos.find((p) => p.label === slotLabel) ?? null;

        return (
          <View
            key={slotLabel}
            style={[styles.slotCard, { backgroundColor: tileBg }]}
          >
            <View style={styles.slotHeader}>
              <Text style={[typography.label, { color: colors.text.secondary }]}>
                {slotLabel}
              </Text>
              {photo ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${slotLabel}`}
                  hitSlop={8}
                  onPress={() => removePhoto(slotLabel)}
                  style={styles.removeChip}
                >
                  <Trash size={14} weight="regular" color={colors.text.danger} />
                  <Text style={[typography.caption, { color: colors.text.danger }]}>
                    Remove
                  </Text>
                </Pressable>
              ) : null}
            </View>

            {photo ? (
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  setScannerState({
                    slotLabel,
                    source: 'camera',
                    recalibrate: photo,
                  })
                }
                style={styles.previewFrame}
              >
                <Image
                  source={{ uri: photo.uri }}
                  style={[
                    styles.previewImage,
                    {
                      aspectRatio: Math.max(0.65, photo.width / Math.max(1, photo.height)),
                    },
                  ]}
                  resizeMode="cover"
                />
                <View style={styles.recalibrateBadge}>
                  <Scan size={13} weight="bold" color="#F6F3EF" />
                  <Text style={[typography.caption, { color: '#F6F3EF' }]}>
                    Tap to crop / recalibrate
                  </Text>
                </View>
              </Pressable>
            ) : (
              <View style={styles.emptySlotActions}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setScannerState({ slotLabel, source: 'camera' })}
                  style={({ pressed }) => [
                    styles.pickBtn,
                    {
                      backgroundColor: pressed
                        ? colors.bg.surfaceElevated
                        : colors.bg.surface,
                    },
                  ]}
                >
                  <Camera size={17} weight="regular" color={colors.text.brand} />
                  <Text style={[typography.label, { color: colors.text.primary }]}>
                    Scan {slotLabel.toLowerCase()}
                  </Text>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  onPress={() => setScannerState({ slotLabel, source: 'gallery' })}
                  style={({ pressed }) => [
                    styles.pickBtn,
                    {
                      backgroundColor: pressed
                        ? colors.bg.surfaceElevated
                        : colors.bg.surface,
                    },
                  ]}
                >
                  <Images size={17} weight="regular" color={colors.icon.default} />
                  <Text style={[typography.label, { color: colors.text.secondary }]}>
                    Gallery
                  </Text>
                </Pressable>
              </View>
            )}
          </View>
        );
      })}

      <CardScannerModal
        visible={Boolean(scannerState)}
        slotLabel={scannerState?.slotLabel ?? 'Card'}
        initialSource={scannerState?.source ?? 'camera'}
        defaultAspect={defaultAspect}
        recalibratePhoto={scannerState?.recalibrate ?? null}
        onCancel={() => setScannerState(null)}
        onComplete={(res) => {
          if (!scannerState) return;
          upsertPhoto(scannerState.slotLabel, res);
        }}
      />
    </View>
  );
}

interface VaultPhotoSectionProps {
  title: string;
  recordTitle: string;
  photos: VaultPhotoAttachment[];
  accentColor: string;
}

/**
 * Detail-sheet section showing scanned card/ID photos.
 * Hidden behind blur + privacy lock by default until revealed per open session.
 */
export function VaultPhotoSection({
  title,
  recordTitle,
  photos,
  accentColor,
}: VaultPhotoSectionProps) {
  const { colors, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const [revealed, setRevealed] = useState(false);
  const [viewerPhoto, setViewerPhoto] = useState<VaultPhotoAttachment | null>(null);

  if (photos.length === 0) return null;

  const boxBg = isLight ? colors.bg.subtle : colors.bg.surface;
  const pillBg = isLight ? colors.bg.surface : colors.bg.subtle;

  const handleToggleReveal = () => {
    void Haptics.selectionAsync().catch(() => {});
    setRevealed((prev) => !prev);
  };

  const handleSharePhoto = (photo: VaultPhotoAttachment) => {
    void Share.share({
      url: photo.uri,
      message: `${recordTitle} · ${photo.label}`,
    }).catch(() => {});
  };

  return (
    <View style={[styles.sectionBox, { backgroundColor: boxBg }]}>
      <View style={styles.sectionHeader}>
        <View style={styles.sectionTitleLeft}>
          <Text style={[typography.caption, { color: colors.text.tertiary }]}>
            {title} ({photos.length})
          </Text>
          {!revealed ? (
            <LockSimple size={13} weight="fill" color={accentColor} />
          ) : null}
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={revealed ? `Hide ${title}` : `Reveal ${title}`}
          onPress={handleToggleReveal}
          style={[styles.revealPill, { backgroundColor: pillBg }]}
        >
          {revealed ? (
            <EyeSlash size={14} weight="regular" color={colors.icon.default} />
          ) : (
            <Eye size={14} weight="regular" color={accentColor} />
          )}
          <Text
            style={[
              typography.caption,
              { color: revealed ? colors.text.secondary : colors.text.primary },
            ]}
          >
            {revealed ? 'Hide' : 'Reveal'}
          </Text>
        </Pressable>
      </View>

      <View style={styles.thumbGrid}>
        {photos.map((photo) => (
          <Pressable
            key={photo.id}
            accessibilityRole="button"
            onPress={() => {
              if (!revealed) {
                handleToggleReveal();
                return;
              }
              setViewerPhoto(photo);
            }}
            style={styles.thumbTile}
          >
            <Image
              source={{ uri: photo.uri }}
              blurRadius={revealed ? 0 : 28}
              style={styles.thumbImage}
              resizeMode="cover"
            />
            {!revealed ? (
              <View style={styles.hiddenVeil}>
                <LockSimple size={18} weight="fill" color="#F6F3EF" />
                <Text style={[typography.caption, { color: '#F6F3EF' }]}>
                  {photo.label} hidden
                </Text>
              </View>
            ) : (
              <View style={styles.thumbLabelPill}>
                <Text style={[typography.caption, { color: '#F6F3EF' }]}>
                  {photo.label}
                </Text>
              </View>
            )}
          </Pressable>
        ))}
      </View>

      {!revealed ? (
        <Text style={[typography.caption, { color: colors.text.tertiary }]}>
          Hidden by default · Tap Reveal to view or share
        </Text>
      ) : null}

      {/* Full-screen lightbox viewer */}
      <Modal
        visible={Boolean(viewerPhoto)}
        transparent
        animationType="fade"
        onRequestClose={() => setViewerPhoto(null)}
      >
        <SafeAreaView style={styles.viewerRoot} edges={['top', 'bottom']}>
          <View style={styles.viewerHeader}>
            <Pressable
              accessibilityRole="button"
              onPress={() => setViewerPhoto(null)}
              style={styles.viewerIconBtn}
            >
              <X size={22} weight="bold" color="#F6F3EF" />
            </Pressable>

            <Text style={[typography.bodyStrong, { color: '#F6F3EF' }]}>
              {recordTitle} · {viewerPhoto?.label}
            </Text>

            {viewerPhoto ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Share photo"
                onPress={() => handleSharePhoto(viewerPhoto)}
                style={styles.viewerIconBtn}
              >
                <ShareNetwork size={20} weight="regular" color="#F6F3EF" />
              </Pressable>
            ) : (
              <View style={styles.viewerIconBtn} />
            )}
          </View>

          <View style={styles.viewerStage}>
            {viewerPhoto ? (
              <Image
                source={{ uri: viewerPhoto.uri }}
                style={styles.viewerImage}
                resizeMode="contain"
              />
            ) : null}
          </View>
        </SafeAreaView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  fieldWrap: {
    gap: spacing[3],
  },
  slotCard: {
    borderRadius: radius.md,
    padding: spacing[3],
    gap: spacing[2],
  },
  slotHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  removeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  emptySlotActions: {
    flexDirection: 'row',
    gap: spacing[2],
  },
  pickBtn: {
    flex: 1,
    minHeight: 44,
    borderRadius: radius.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
  },
  previewFrame: {
    borderRadius: radius.sm,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#0A0A0B',
  },
  previewImage: {
    width: '100%',
    maxHeight: 170,
  },
  recalibrateBadge: {
    position: 'absolute',
    right: spacing[2],
    bottom: spacing[2],
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing[2],
    paddingVertical: 5,
    borderRadius: radius.full,
    backgroundColor: 'rgba(10, 10, 11, 0.78)',
  },
  sectionBox: {
    borderRadius: radius.lg,
    padding: spacing[4],
    gap: spacing[3],
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  revealPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing[3],
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  thumbGrid: {
    flexDirection: 'row',
    gap: spacing[3],
  },
  thumbTile: {
    flex: 1,
    height: 102,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: '#121214',
    position: 'relative',
  },
  thumbImage: {
    width: '100%',
    height: '100%',
  },
  hiddenVeil: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(10, 10, 11, 0.48)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  thumbLabelPill: {
    position: 'absolute',
    left: spacing[2],
    bottom: spacing[2],
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.full,
    backgroundColor: 'rgba(10, 10, 11, 0.72)',
  },
  viewerRoot: {
    flex: 1,
    backgroundColor: '#0A0A0B',
  },
  viewerHeader: {
    height: 54,
    paddingHorizontal: spacing[4],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  viewerIconBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewerStage: {
    flex: 1,
    padding: spacing[4],
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewerImage: {
    width: '100%',
    height: '100%',
  },
});
