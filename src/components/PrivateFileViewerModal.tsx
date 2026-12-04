import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  LayoutChangeEvent,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { File } from 'expo-file-system';
import * as Haptics from 'expo-haptics';
import * as Sharing from 'expo-sharing';
import { useVideoPlayer, VideoView } from 'expo-video';
import {
  ArrowClockwise,
  ArrowCounterClockwise,
  ArrowLeft,
  BookOpen,
  Copy,
  Export,
  File as FileIcon,
  FileArchive,
  FileCode,
  FileDoc,
  FilePdf,
  FilePpt,
  FileText,
  FileVideo,
  FileXls,
  FolderSimple,
  Image as ImageIcon,
  Microphone,
  MusicNotes,
  NotePencil,
  Pause,
  Play,
  PushPin,
  ShareNetwork,
  Trash,
} from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { VaultButton } from '@/components/ui';
import { getBankSwatch } from '@/core/validation/banks';
import {
  CATEGORY_TINT_MAP,
  formatFileSize,
  formatMediaDuration,
  getPrivateItemBadge,
  PrivateItem,
} from '@/core/validation/privateFiles';
import { useTheme } from '@/theme/ThemeContext';
import { radius, sizes, spacing, typography } from '@/theme/tokens';

/**
 * Shared icon resolver mapped by extension + category so cards and the viewer stay consistent.
 */
export function PrivateFileCategoryIcon({
  item,
  size = 24,
  color,
}: {
  item: Pick<PrivateItem, 'category' | 'extension' | 'name'>;
  size?: number;
  color: string;
}) {
  const ext = item.extension.toLowerCase();
  if (ext === 'pdf') return <FilePdf size={size} weight="duotone" color={color} />;
  if (ext === 'epub') return <BookOpen size={size} weight="duotone" color={color} />;
  if (ext === 'doc' || ext === 'docx' || ext === 'rtf' || ext === 'odt') {
    return <FileDoc size={size} weight="duotone" color={color} />;
  }
  if (ext === 'ppt' || ext === 'pptx' || ext === 'key' || ext === 'odp') {
    return <FilePpt size={size} weight="duotone" color={color} />;
  }
  if (ext === 'xls' || ext === 'xlsx' || ext === 'csv' || ext === 'numbers' || ext === 'ods') {
    return <FileXls size={size} weight="duotone" color={color} />;
  }
  if (ext === 'zip' || ext === 'rar' || ext === '7z' || ext === 'tar' || ext === 'gz') {
    return <FileArchive size={size} weight="duotone" color={color} />;
  }

  switch (item.category) {
    case 'photo':
      return <ImageIcon size={size} weight="duotone" color={color} />;
    case 'video':
      return <FileVideo size={size} weight="duotone" color={color} />;
    case 'audio':
      return item.name.toLowerCase().includes('memo') ? (
        <Microphone size={size} weight="duotone" color={color} />
      ) : (
        <MusicNotes size={size} weight="duotone" color={color} />
      );
    case 'doc':
      return <FileText size={size} weight="duotone" color={color} />;
    case 'script':
      return ext === 'txt' || ext === 'md' || ext === 'markdown' ? (
        <FileText size={size} weight="duotone" color={color} />
      ) : (
        <FileCode size={size} weight="duotone" color={color} />
      );
    default:
      return <FileIcon size={size} weight="duotone" color={color} />;
  }
}

interface PrivateFileViewerModalProps {
  visible: boolean;
  item: PrivateItem | null;
  folderName: string | null;
  onClose: () => void;
  onTogglePin: (item: PrivateItem) => void;
  onMoveToFolder: (item: PrivateItem) => void;
  onEditScript: (item: PrivateItem) => void;
  onDelete: (item: PrivateItem) => void;
  onCopyText: (value: string, label: string) => void;
}

export function PrivateFileViewerModal(props: PrivateFileViewerModalProps) {
  if (!props.visible || !props.item) return null;
  return <PrivateFileViewerInner {...props} item={props.item} />;
}

async function shareFileExternally(item: PrivateItem) {
  try {
    const canShare = await Sharing.isAvailableAsync();
    if (!canShare) {
      Alert.alert('Sharing unavailable', 'System file sharing is not available on this device.');
      return;
    }
    await Sharing.shareAsync(item.uri, {
      mimeType: item.mimeType || undefined,
      dialogTitle: item.name,
    });
  } catch {
    Alert.alert('Could not open file', 'The system share sheet could not access this file.');
  }
}

async function openWithSystemPreview(item: PrivateItem) {
  try {
    const file = new File(item.uri);
    const canPreview = await file.canPreview().catch(() => false);
    if (canPreview) {
      await file.preview();
      return;
    }
  } catch {
    // Fall back to system share sheet when native QuickLook / ACTION_VIEW rejects
  }
  await shareFileExternally(item);
}

function PrivateFileViewerInner({
  item,
  folderName,
  onClose,
  onTogglePin,
  onMoveToFolder,
  onEditScript,
  onDelete,
  onCopyText,
}: PrivateFileViewerModalProps & { item: PrivateItem }) {
  const { colors, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const swatch = getBankSwatch(CATEGORY_TINT_MAP[item.category]);
  const badge = getPrivateItemBadge(item);
  const sizeLabel = formatFileSize(item.sizeBytes);
  const subtitleParts = [
    badge,
    sizeLabel || undefined,
    item.durationSeconds ? formatMediaDuration(item.durationSeconds) : undefined,
    folderName ?? undefined,
  ].filter(Boolean);

  const [confirmDelete, setConfirmDelete] = useState(false);

  const pillBg = isLight ? colors.bg.subtle : colors.bg.surface;

  return (
    <Modal visible animationType="slide" presentationStyle="fullScreen" onRequestClose={onClose}>
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg.canvas }]} edges={['top', 'bottom']}>
        {/* Header Bar */}
        <View style={styles.headerRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close viewer"
            onPress={onClose}
            style={[styles.iconBtn, { backgroundColor: pillBg }]}
          >
            <ArrowLeft size={20} weight="bold" color={colors.text.primary} />
          </Pressable>

          <View style={styles.headerMeta}>
            <Text style={[typography.bodyStrong, { color: colors.text.primary }]} numberOfLines={1}>
              {item.name}
            </Text>
            <Text style={[typography.caption, { color: colors.text.secondary }]} numberOfLines={1}>
              {subtitleParts.join(' · ')}
            </Text>
          </View>

          <View style={styles.headerActions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={item.pinned ? 'Unpin file' : 'Pin file'}
              onPress={() => {
                void Haptics.selectionAsync().catch(() => {});
                onTogglePin(item);
              }}
              style={[
                styles.iconBtn,
                { backgroundColor: item.pinned ? colors.bg.brandSubtle : pillBg },
              ]}
            >
              <PushPin
                size={18}
                weight={item.pinned ? 'fill' : 'regular'}
                color={item.pinned ? colors.text.brand : colors.icon.default}
              />
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Share or export file"
              onPress={() => void shareFileExternally(item)}
              style={[styles.iconBtn, { backgroundColor: pillBg }]}
            >
              <ShareNetwork size={18} weight="regular" color={colors.icon.default} />
            </Pressable>
          </View>
        </View>

        {/* Body Stage by File Category */}
        <View style={styles.stageWrap}>
          {item.category === 'photo' ? (
            <View style={styles.mediaCenter}>
              <Image source={{ uri: item.uri }} style={styles.fullImage} resizeMode="contain" />
            </View>
          ) : item.category === 'video' ? (
            <VideoStage item={item} accent={swatch.accent} />
          ) : item.category === 'audio' ? (
            <AudioStage item={item} accent={swatch.accent} />
          ) : item.category === 'script' ? (
            <ScriptStage
              item={item}
              accent={swatch.accent}
              onCopyText={onCopyText}
              onEdit={() => {
                onClose();
                onEditScript(item);
              }}
            />
          ) : (
            <DocumentStage item={item} accent={swatch.accent} badge={badge} />
          )}
        </View>

        {/* Bottom Utility Toolbar */}
        <View
          style={[
            styles.bottomBar,
            { backgroundColor: isLight ? colors.bg.surface : colors.bg.surfaceElevated },
          ]}
        >
          {confirmDelete ? (
            <View style={styles.deleteConfirmRow}>
              <Text style={[typography.label, { color: colors.text.primary, flex: 1 }]}>
                Remove this file from Private?
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => setConfirmDelete(false)}
                style={[styles.toolPill, { backgroundColor: colors.bg.subtle }]}
              >
                <Text style={[typography.label, { color: colors.text.primary }]}>Cancel</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
                  onDelete(item);
                  onClose();
                }}
                style={[styles.toolPill, { backgroundColor: colors.status.dangerBg }]}
              >
                <Text style={[typography.label, { color: colors.status.dangerInk }]}>Delete</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.toolRow}>
              <Pressable
                accessibilityRole="button"
                onPress={() => onMoveToFolder(item)}
                style={[styles.toolPill, { backgroundColor: colors.bg.subtle }]}
              >
                <FolderSimple size={16} weight="regular" color={colors.icon.default} />
                <Text style={[typography.label, { color: colors.text.primary }]}>Move</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                onPress={() => void openWithSystemPreview(item)}
                style={[styles.toolPill, { backgroundColor: colors.bg.subtle }]}
              >
                <Export size={16} weight="regular" color={colors.icon.default} />
                <Text style={[typography.label, { color: colors.text.primary }]}>Open With</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                onPress={() => setConfirmDelete(true)}
                style={[styles.toolPill, { backgroundColor: colors.status.dangerBg }]}
              >
                <Trash size={16} weight="regular" color={colors.status.dangerInk} />
                <Text style={[typography.label, { color: colors.status.dangerInk }]}>Delete</Text>
              </Pressable>
            </View>
          )}
        </View>
      </SafeAreaView>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// Video Stage (expo-video)
// ---------------------------------------------------------------------------

function VideoStage({ item, accent }: { item: PrivateItem; accent: string }) {
  const { colors, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';

  const player = useVideoPlayer(item.uri, (videoPlayer) => {
    videoPlayer.play();
  });

  useEffect(() => {
    return () => {
      try {
        player.pause();
      } catch {
        // Player may already be released on unmount
      }
    };
  }, [player]);

  return (
    <View style={styles.videoStage}>
      <View style={[styles.videoFrameWrap, { backgroundColor: '#0A0A0B' }]}>
        <VideoView
          player={player}
          style={styles.videoFrame}
          nativeControls
          contentFit="contain"
        />
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={() => void openWithSystemPreview(item)}
        style={[
          styles.externalFallbackBtn,
          { backgroundColor: isLight ? colors.bg.subtle : colors.bg.surface },
        ]}
      >
        <Export size={16} weight="regular" color={accent} />
        <Text style={[typography.label, { color: colors.text.primary }]}>
          Having codec trouble? Open in external player
        </Text>
      </Pressable>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Audio / Music / Voice Memo Player Stage (expo-audio)
// ---------------------------------------------------------------------------

const PLAYBACK_RATES = [1, 1.25, 1.5, 2] as const;

function AudioStage({ item, accent }: { item: PrivateItem; accent: string }) {
  const { colors, elevation, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const cardBg = isLight ? colors.bg.surface : colors.bg.surfaceElevated;
  const trackBg = isLight ? colors.bg.subtle : colors.bg.surface;

  const player = useAudioPlayer(item.uri, { updateInterval: 250 });
  const status = useAudioPlayerStatus(player);
  const [rateIndex, setRateIndex] = useState(0);
  const [barWidth, setBarWidth] = useState(0);

  useEffect(() => {
    void setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true }).catch(() => {});
    return () => {
      try {
        player.pause();
      } catch {
        // Ignore cleanup failure
      }
    };
  }, [player]);

  const totalSeconds =
    status.duration > 0 ? status.duration : item.durationSeconds ?? 0;
  const currentSeconds = Math.min(status.currentTime, totalSeconds || status.currentTime);
  const progress = totalSeconds > 0 ? Math.min(1, Math.max(0, currentSeconds / totalSeconds)) : 0;

  const togglePlay = () => {
    void Haptics.selectionAsync().catch(() => {});
    if (status.playing) {
      player.pause();
      return;
    }
    if (totalSeconds > 0 && currentSeconds >= totalSeconds - 0.3) {
      void player.seekTo(0);
    }
    player.play();
  };

  const skipBy = (deltaSeconds: number) => {
    void Haptics.selectionAsync().catch(() => {});
    const maxSec = totalSeconds > 0 ? totalSeconds : currentSeconds + 15;
    const nextSec = Math.max(0, Math.min(maxSec, currentSeconds + deltaSeconds));
    void player.seekTo(nextSec);
  };

  const cycleRate = () => {
    const nextIndex = (rateIndex + 1) % PLAYBACK_RATES.length;
    const nextRate = PLAYBACK_RATES[nextIndex] ?? 1;
    setRateIndex(nextIndex);
    try {
      player.setPlaybackRate(nextRate);
    } catch {
      // Ignore if rate adjustment unsupported
    }
  };

  const handleTrackLayout = (e: LayoutChangeEvent) => {
    setBarWidth(e.nativeEvent.layout.width);
  };

  return (
    <View style={styles.audioCenter}>
      <View
        style={[
          styles.audioCard,
          { backgroundColor: cardBg, boxShadow: elevation.card },
        ]}
      >
        <View
          style={[
            styles.audioArtwork,
            { backgroundColor: isLight ? colors.bg.brandSubtle : trackBg },
          ]}
        >
          <PrivateFileCategoryIcon item={item} size={52} color={accent} />
        </View>

        <View style={{ alignItems: 'center', gap: 4 }}>
          <View style={[styles.formatPill, { backgroundColor: trackBg }]}>
            <Text style={[typography.caption, { color: accent, fontWeight: '700' }]}>
              {getPrivateItemBadge(item)} AUDIO
            </Text>
          </View>
          <Text
            style={[typography.section, { color: colors.text.primary, textAlign: 'center' }]}
            numberOfLines={2}
          >
            {item.name}
          </Text>
        </View>

        {/* Progress Bar */}
        <View style={{ width: '100%', gap: spacing[2] }}>
          <Pressable
            accessibilityRole="adjustable"
            accessibilityLabel="Seek audio timeline"
            onLayout={handleTrackLayout}
            onPress={(e) => {
              if (barWidth <= 0 || totalSeconds <= 0) return;
              const ratio = Math.min(1, Math.max(0, e.nativeEvent.locationX / barWidth));
              void player.seekTo(ratio * totalSeconds);
            }}
            style={[styles.progressTrack, { backgroundColor: trackBg }]}
          >
            <View
              style={[
                styles.progressFill,
                { width: `${Math.round(progress * 100)}%`, backgroundColor: colors.bg.brand },
              ]}
            />
          </Pressable>

          <View style={styles.timeRow}>
            <Text style={[typography.caption, styles.tabularTime, { color: colors.text.secondary }]}>
              {formatMediaDuration(currentSeconds)}
            </Text>
            <Text style={[typography.caption, styles.tabularTime, { color: colors.text.secondary }]}>
              {formatMediaDuration(totalSeconds)}
            </Text>
          </View>
        </View>

        {/* Playback Controls */}
        <View style={styles.controlsRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Rewind 10 seconds"
            onPress={() => skipBy(-10)}
            style={[styles.secondaryControl, { backgroundColor: trackBg }]}
          >
            <ArrowCounterClockwise size={20} weight="bold" color={colors.text.primary} />
            <Text style={[typography.caption, { color: colors.text.secondary }]}>10s</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={status.playing ? 'Pause' : 'Play'}
            onPress={togglePlay}
            style={[styles.primaryPlayBtn, { backgroundColor: colors.bg.brand }]}
          >
            {status.playing ? (
              <Pause size={28} weight="fill" color={colors.text.onBrand} />
            ) : (
              <Play size={28} weight="fill" color={colors.text.onBrand} />
            )}
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Forward 10 seconds"
            onPress={() => skipBy(10)}
            style={[styles.secondaryControl, { backgroundColor: trackBg }]}
          >
            <ArrowClockwise size={20} weight="bold" color={colors.text.primary} />
            <Text style={[typography.caption, { color: colors.text.secondary }]}>10s</Text>
          </Pressable>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={cycleRate}
          style={[styles.ratePill, { backgroundColor: trackBg }]}
        >
          <Text style={[typography.label, { color: colors.text.primary }]}>
            Speed {PLAYBACK_RATES[rateIndex]}x
          </Text>
        </Pressable>

        {status.error ? (
          <Pressable onPress={() => void openWithSystemPreview(item)}>
            <Text style={[typography.caption, { color: colors.text.brand, textAlign: 'center' }]}>
              Format not supported natively — tap to open externally
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Script / Note Stage (Inline Code & Text Viewer)
// ---------------------------------------------------------------------------

function ScriptStage({
  item,
  accent,
  onCopyText,
  onEdit,
}: {
  item: PrivateItem;
  accent: string;
  onCopyText: (value: string, label: string) => void;
  onEdit: () => void;
}) {
  const { colors, elevation, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const cardBg = isLight ? colors.bg.surface : colors.bg.surfaceElevated;
  const subtleBg = isLight ? colors.bg.subtle : colors.bg.surface;

  const [loadedText, setLoadedText] = useState<string | null>(item.textContent ?? null);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    if (item.textContent !== undefined) return;
    let cancelled = false;
    void new File(item.uri)
      .text()
      .then((contents) => {
        if (!cancelled) setLoadedText(contents);
      })
      .catch(() => {
        if (!cancelled) setLoadFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [item.uri, item.textContent]);

  const effectiveText = item.textContent ?? loadedText;

  return (
    <View style={styles.scriptWrap}>
      <View style={styles.scriptActions}>
        <Pressable
          accessibilityRole="button"
          disabled={!effectiveText}
          onPress={() => {
            if (!effectiveText) return;
            onCopyText(effectiveText, item.name);
          }}
          style={[
            styles.scriptChipBtn,
            { backgroundColor: subtleBg, opacity: effectiveText ? 1 : 0.45 },
          ]}
        >
          <Copy size={16} weight="regular" color={colors.text.primary} />
          <Text style={[typography.label, { color: colors.text.primary }]}>Copy text</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={onEdit}
          style={[styles.scriptChipBtn, { backgroundColor: colors.bg.brandSubtle }]}
        >
          <NotePencil size={16} weight="regular" color={accent} />
          <Text style={[typography.label, { color: colors.text.brand }]}>Edit file</Text>
        </Pressable>
      </View>

      <ScrollView
        style={[
          styles.scriptBox,
          { backgroundColor: cardBg, boxShadow: elevation.card },
        ]}
        contentContainerStyle={{ padding: spacing[4] }}
      >
        {effectiveText !== null ? (
          <Text selectable style={[typography.monoSecret, styles.codeText, { color: colors.text.primary }]}>
            {effectiveText || '(Empty file)'}
          </Text>
        ) : loadFailed ? (
          <View style={{ gap: spacing[3], alignItems: 'center', paddingVertical: spacing[6] }}>
            <Text style={[typography.body, { color: colors.text.secondary, textAlign: 'center' }]}>
              Could not read text preview directly from this file URI.
            </Text>
            <VaultButton
              label="Open in System Viewer"
              variant="secondary"
              onPress={() => void openWithSystemPreview(item)}
            />
          </View>
        ) : (
          <View style={{ paddingVertical: spacing[6], alignItems: 'center' }}>
            <ActivityIndicator color={colors.bg.brand} />
          </View>
        )}
      </ScrollView>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Document / Book / Office / Archive Stage (PDF, EPUB, Word, PPT, Excel, ZIP)
// ---------------------------------------------------------------------------

function DocumentStage({
  item,
  accent,
  badge,
}: {
  item: PrivateItem;
  accent: string;
  badge: string;
}) {
  const { colors, elevation, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const cardBg = isLight ? colors.bg.surface : colors.bg.surfaceElevated;
  const subtleBg = isLight ? colors.bg.subtle : colors.bg.surface;

  const formatSummary =
    badge === 'PDF'
      ? 'Portable Document Format'
      : badge === 'EPUB'
        ? 'E-Book Reader Format'
        : badge === 'DOC' || badge === 'DOCX'
          ? 'Word Document'
          : badge === 'PPT' || badge === 'PPTX'
            ? 'PowerPoint Presentation'
            : badge === 'XLS' || badge === 'XLSX'
              ? 'Excel Spreadsheet'
              : 'Private Vault File';

  return (
    <View style={styles.docCenter}>
      <View style={[styles.docCard, { backgroundColor: cardBg, boxShadow: elevation.card }]}>
        <View style={[styles.docArtwork, { backgroundColor: subtleBg }]}>
          <PrivateFileCategoryIcon item={item} size={56} color={accent} />
        </View>

        <View style={{ alignItems: 'center', gap: spacing[1] }}>
          <View style={[styles.formatPill, { backgroundColor: subtleBg }]}>
            <Text style={[typography.caption, { color: accent, fontWeight: '700' }]}>
              {badge} · {formatSummary}
            </Text>
          </View>
          <Text
            style={[typography.section, { color: colors.text.primary, textAlign: 'center' }]}
            numberOfLines={3}
          >
            {item.name}
          </Text>
          {item.sizeBytes !== null ? (
            <Text style={[typography.caption, { color: colors.text.secondary }]}>
              File size: {formatFileSize(item.sizeBytes)}
            </Text>
          ) : null}
        </View>

        <View style={{ width: '100%', gap: spacing[2] }}>
          <VaultButton
            label="Open Document Preview"
            variant="primary"
            onPress={() => void openWithSystemPreview(item)}
          />
          <VaultButton
            label="Share / Open in Reader App"
            variant="secondary"
            onPress={() => void shareFileExternally(item)}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
  },
  headerMeta: {
    flex: 1,
    gap: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stageWrap: {
    flex: 1,
    paddingHorizontal: spacing[4],
  },
  mediaCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullImage: {
    width: '100%',
    height: '100%',
    borderRadius: radius.lg,
  },
  videoStage: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing[4],
  },
  videoFrameWrap: {
    width: '100%',
    aspectRatio: 16 / 10,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  videoFrame: {
    width: '100%',
    height: '100%',
  },
  externalFallbackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[4],
    borderRadius: radius.lg,
  },
  audioCenter: {
    flex: 1,
    justifyContent: 'center',
  },
  audioCard: {
    borderRadius: radius.xl,
    padding: spacing[6],
    alignItems: 'center',
    gap: spacing[5],
  },
  audioArtwork: {
    width: 108,
    height: 108,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  formatPill: {
    paddingHorizontal: spacing[3],
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  progressTrack: {
    width: '100%',
    height: 8,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radius.full,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  tabularTime: {
    fontVariant: ['tabular-nums'],
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[5],
  },
  secondaryControl: {
    width: 54,
    height: 54,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryPlayBtn: {
    width: 72,
    height: 72,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ratePill: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    borderRadius: radius.full,
  },
  scriptWrap: {
    flex: 1,
    gap: spacing[3],
    paddingBottom: spacing[2],
  },
  scriptActions: {
    flexDirection: 'row',
    gap: spacing[2],
  },
  scriptChipBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    borderRadius: radius.full,
  },
  scriptBox: {
    flex: 1,
    borderRadius: radius.lg,
  },
  codeText: {
    fontSize: 13,
    lineHeight: 20,
  },
  docCenter: {
    flex: 1,
    justifyContent: 'center',
  },
  docCard: {
    borderRadius: radius.xl,
    padding: spacing[6],
    alignItems: 'center',
    gap: spacing[5],
  },
  docArtwork: {
    width: 112,
    height: 112,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomBar: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    marginHorizontal: spacing[4],
    marginBottom: spacing[2],
    borderRadius: radius.lg,
  },
  toolRow: {
    flexDirection: 'row',
    gap: spacing[2],
  },
  toolPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
    minHeight: sizes.touchMin,
    borderRadius: radius.md,
    paddingHorizontal: spacing[3],
  },
  deleteConfirmRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
});
