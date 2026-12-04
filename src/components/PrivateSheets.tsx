import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { File, Paths } from 'expo-file-system';
import * as Haptics from 'expo-haptics';
import {
  Camera,
  Check,
  FileArrowUp,
  FolderOpen,
  FolderPlus,
  FolderSimple,
  Images,
  Microphone,
  NotePencil,
  Pause,
  Play,
  Stop,
  X,
} from 'phosphor-react-native';
import { VaultButton, VaultInput } from '@/components/ui';
import { BANK_SWATCHES, BankTint, getBankSwatch } from '@/core/validation/banks';
import {
  classifyPrivateFile,
  formatMediaDuration,
  PrivateFolder,
  PrivateFolderDraft,
  PrivateItem,
  PrivateItemDraft,
} from '@/core/validation/privateFiles';
import { useTheme } from '@/theme/ThemeContext';
import { radius, sizes, spacing, typography } from '@/theme/tokens';

// ---------------------------------------------------------------------------
// 1. Add / Import Action Sheet
// ---------------------------------------------------------------------------

interface PrivateAddActionSheetProps {
  visible: boolean;
  activeFolderName: string | null;
  onClose: () => void;
  onPickMediaLibrary: () => void;
  onTakeMedia: () => void;
  onImportFiles: () => void;
  onRecordVoiceMemo: () => void;
  onWriteNote: () => void;
  onCreateFolder: () => void;
}

export function PrivateAddActionSheet({
  visible,
  activeFolderName,
  onClose,
  onPickMediaLibrary,
  onTakeMedia,
  onImportFiles,
  onRecordVoiceMemo,
  onWriteNote,
  onCreateFolder,
}: PrivateAddActionSheetProps) {
  if (!visible) return null;

  return (
    <PrivateAddActionSheetInner
      visible={visible}
      activeFolderName={activeFolderName}
      onClose={onClose}
      onPickMediaLibrary={onPickMediaLibrary}
      onTakeMedia={onTakeMedia}
      onImportFiles={onImportFiles}
      onRecordVoiceMemo={onRecordVoiceMemo}
      onWriteNote={onWriteNote}
      onCreateFolder={onCreateFolder}
    />
  );
}

function PrivateAddActionSheetInner({
  activeFolderName,
  onClose,
  onPickMediaLibrary,
  onTakeMedia,
  onImportFiles,
  onRecordVoiceMemo,
  onWriteNote,
  onCreateFolder,
}: PrivateAddActionSheetProps) {
  const { colors, elevation, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const rowBg = isLight ? colors.bg.subtle : colors.bg.surface;

  const actions: {
    id: string;
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    onPress: () => void;
  }[] = [
    {
      id: 'library',
      title: 'Photos & Videos',
      subtitle: 'JPG, PNG, HEIC, WEBP, GIF, MP4, MOV, MKV',
      icon: <Images size={20} weight="regular" color={colors.text.brand} />,
      onPress: onPickMediaLibrary,
    },
    {
      id: 'camera',
      title: 'Take Photo or Video',
      subtitle: 'Capture directly into your locked Private space',
      icon: <Camera size={20} weight="regular" color={colors.text.brand} />,
      onPress: onTakeMedia,
    },
    {
      id: 'files',
      title: 'Import Any File',
      subtitle: 'PDF, EPUB, Word, Excel, PowerPoint, MP3, WAV, ZIP, scripts',
      icon: <FileArrowUp size={20} weight="regular" color={colors.text.brand} />,
      onPress: onImportFiles,
    },
    {
      id: 'voice',
      title: 'Record Voice Memo',
      subtitle: 'Record private audio notes with instant playback',
      icon: <Microphone size={20} weight="regular" color={colors.text.brand} />,
      onPress: onRecordVoiceMemo,
    },
    {
      id: 'script',
      title: 'Write Note or Script',
      subtitle: 'Plain text, Markdown, JSON, Python, Shell, SQL',
      icon: <NotePencil size={20} weight="regular" color={colors.text.brand} />,
      onPress: onWriteNote,
    },
    ...(!activeFolderName
      ? [
          {
            id: 'folder',
            title: 'New Custom Folder',
            subtitle: 'Organize private media, books, audio, and docs',
            icon: <FolderPlus size={20} weight="regular" color={colors.text.brand} />,
            onPress: onCreateFolder,
          },
        ]
      : []),
  ];

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <Pressable
        style={[styles.backdropBottom, { backgroundColor: colors.bg.scrim }]}
        onPress={onClose}
      >
        <Pressable
          onPress={(e) => e.stopPropagation()}
          style={[
            styles.sheetCard,
            { backgroundColor: colors.bg.surfaceElevated, boxShadow: elevation.sheet },
          ]}
        >
          <View style={styles.sheetHandleWrap}>
            <View style={[styles.sheetHandle, { backgroundColor: colors.border.strong }]} />
          </View>

          <View style={styles.sheetHeaderRow}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[typography.section, { color: colors.text.primary }]}>
                Add to Private Space
              </Text>
              <Text style={[typography.caption, { color: colors.text.secondary }]}>
                {activeFolderName
                  ? `Saving inside "${activeFolderName}"`
                  : 'All formats stay locked behind your Private PIN'}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close add sheet"
              hitSlop={8}
              onPress={onClose}
              style={[styles.closeCircle, { backgroundColor: rowBg }]}
            >
              <X size={16} weight="bold" color={colors.icon.default} />
            </Pressable>
          </View>

          <View style={{ gap: spacing[2] }}>
            {actions.map((action) => (
              <Pressable
                key={action.id}
                accessibilityRole="button"
                accessibilityLabel={action.title}
                onPress={() => {
                  void Haptics.selectionAsync().catch(() => {});
                  onClose();
                  action.onPress();
                }}
                style={({ pressed }) => [
                  styles.actionRow,
                  { backgroundColor: rowBg, opacity: pressed ? 0.85 : 1 },
                ]}
              >
                <View style={[styles.actionIconBox, { backgroundColor: colors.bg.brandSubtle }]}>
                  {action.icon}
                </View>
                <View style={{ flex: 1, gap: 1 }}>
                  <Text style={[typography.bodyStrong, { color: colors.text.primary }]}>
                    {action.title}
                  </Text>
                  <Text style={[typography.caption, { color: colors.text.secondary }]} numberOfLines={2}>
                    {action.subtitle}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// 2. Create / Rename Custom Folder Sheet
// ---------------------------------------------------------------------------

interface PrivateFolderFormSheetProps {
  visible: boolean;
  folder?: PrivateFolder | null;
  onSave: (draft: PrivateFolderDraft) => void;
  onClose: () => void;
}

export function PrivateFolderFormSheet(props: PrivateFolderFormSheetProps) {
  if (!props.visible) return null;
  return <PrivateFolderFormSheetInner {...props} />;
}

function PrivateFolderFormSheetInner({
  folder,
  onSave,
  onClose,
}: PrivateFolderFormSheetProps) {
  const { colors, elevation, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const [name, setName] = useState(folder?.name ?? '');
  const [tint, setTint] = useState<BankTint>(folder?.tint ?? 'orange');
  const [error, setError] = useState<string | undefined>();

  const handleSave = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Enter a folder name.');
      return;
    }
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    onSave({
      name: trimmed,
      tint,
      pinned: folder?.pinned ?? false,
    });
    onClose();
  };

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[styles.backdropBottom, { backgroundColor: colors.bg.scrim }]}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View
          style={[
            styles.sheetCard,
            { backgroundColor: colors.bg.surfaceElevated, boxShadow: elevation.sheet },
          ]}
        >
          <View style={styles.sheetHeaderRow}>
            <Text style={[typography.section, { color: colors.text.primary }]}>
              {folder ? 'Rename Folder' : 'New Private Folder'}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cancel"
              hitSlop={8}
              onPress={onClose}
              style={[
                styles.closeCircle,
                { backgroundColor: isLight ? colors.bg.subtle : colors.bg.surface },
              ]}
            >
              <X size={16} weight="bold" color={colors.icon.default} />
            </Pressable>
          </View>

          <VaultInput
            label="Folder name"
            value={name}
            onChangeText={(next) => {
              setName(next);
              if (error) setError(undefined);
            }}
            placeholder="e.g. Contracts, Books, Voice Notes"
            autoFocus
            error={error}
            returnKeyType="done"
            onSubmitEditing={handleSave}
          />

          <View style={{ gap: spacing[2] }}>
            <Text style={[typography.caption, { color: colors.text.secondary }]}>Folder color</Text>
            <View style={styles.swatchRow}>
              {BANK_SWATCHES.map((swatch) => {
                const selected = tint === swatch.id;
                return (
                  <Pressable
                    key={swatch.id}
                    accessibilityRole="button"
                    accessibilityLabel={`${swatch.label} folder color`}
                    accessibilityState={{ selected }}
                    onPress={() => {
                      void Haptics.selectionAsync().catch(() => {});
                      setTint(swatch.id);
                    }}
                    style={[
                      styles.swatchDot,
                      {
                        backgroundColor: swatch.accent,
                        borderWidth: selected ? 3 : 0,
                        borderColor: colors.bg.surfaceElevated,
                        boxShadow: selected ? `0 0 0 2px ${swatch.accent}` : undefined,
                      },
                    ]}
                  >
                    {selected ? <Check size={14} weight="bold" color="#FFFFFF" /> : null}
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.buttonRow}>
            <View style={{ flex: 1 }}>
              <VaultButton label="Cancel" variant="secondary" onPress={onClose} />
            </View>
            <View style={{ flex: 1 }}>
              <VaultButton
                label={folder ? 'Save Folder' : 'Create Folder'}
                variant="primary"
                onPress={handleSave}
              />
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// 3. Move Item to Folder Picker Sheet
// ---------------------------------------------------------------------------

interface PrivateFolderPickerSheetProps {
  visible: boolean;
  item: PrivateItem | null;
  folders: PrivateFolder[];
  onSelectFolder: (folderId: string | null) => void;
  onClose: () => void;
}

export function PrivateFolderPickerSheet(props: PrivateFolderPickerSheetProps) {
  if (!props.visible || !props.item) return null;
  return <PrivateFolderPickerSheetInner {...props} item={props.item} />;
}

function PrivateFolderPickerSheetInner({
  item,
  folders,
  onSelectFolder,
  onClose,
}: PrivateFolderPickerSheetProps & { item: PrivateItem }) {
  const { colors, elevation, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const rowBg = isLight ? colors.bg.subtle : colors.bg.surface;

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <Pressable
        style={[styles.backdropBottom, { backgroundColor: colors.bg.scrim }]}
        onPress={onClose}
      >
        <Pressable
          onPress={(e) => e.stopPropagation()}
          style={[
            styles.sheetCard,
            { backgroundColor: colors.bg.surfaceElevated, boxShadow: elevation.sheet },
          ]}
        >
          <View style={styles.sheetHeaderRow}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[typography.section, { color: colors.text.primary }]}>
                Move to Folder
              </Text>
              <Text style={[typography.caption, { color: colors.text.secondary }]} numberOfLines={1}>
                {item.name}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close move sheet"
              hitSlop={8}
              onPress={onClose}
              style={[styles.closeCircle, { backgroundColor: rowBg }]}
            >
              <X size={16} weight="bold" color={colors.icon.default} />
            </Pressable>
          </View>

          <ScrollView style={{ maxHeight: 320 }} contentContainerStyle={{ gap: spacing[2] }}>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                onSelectFolder(null);
                onClose();
              }}
              style={[styles.pickerRow, { backgroundColor: rowBg }]}
            >
              <FolderOpen size={20} weight="regular" color={colors.text.brand} />
              <Text style={[typography.bodyStrong, { color: colors.text.primary, flex: 1 }]}>
                Private Vault (Root)
              </Text>
              {item.folderId === null ? (
                <Check size={18} weight="bold" color={colors.text.brand} />
              ) : null}
            </Pressable>

            {folders.map((folder) => {
              const swatch = getBankSwatch(folder.tint);
              const selected = item.folderId === folder.id;
              return (
                <Pressable
                  key={folder.id}
                  accessibilityRole="button"
                  onPress={() => {
                    onSelectFolder(folder.id);
                    onClose();
                  }}
                  style={[styles.pickerRow, { backgroundColor: rowBg }]}
                >
                  <FolderSimple size={20} weight="fill" color={swatch.accent} />
                  <Text style={[typography.bodyStrong, { color: colors.text.primary, flex: 1 }]}>
                    {folder.name}
                  </Text>
                  {selected ? <Check size={18} weight="bold" color={colors.text.brand} /> : null}
                </Pressable>
              );
            })}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// 4. Voice Memo Recorder Sheet
// ---------------------------------------------------------------------------

interface VoiceMemoRecorderSheetProps {
  visible: boolean;
  activeFolderId: string | null;
  onSave: (draft: PrivateItemDraft) => void;
  onClose: () => void;
}

export function VoiceMemoRecorderSheet(props: VoiceMemoRecorderSheetProps) {
  if (!props.visible) return null;
  return <VoiceMemoRecorderInner {...props} />;
}

function buildDefaultMemoName(): string {
  const now = new Date();
  const stamp = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
    '-',
    String(now.getHours()).padStart(2, '0'),
    String(now.getMinutes()).padStart(2, '0'),
  ].join('');
  return `Voice Memo ${stamp}`;
}

function VoiceMemoRecorderInner({
  activeFolderId,
  onSave,
  onClose,
}: VoiceMemoRecorderSheetProps) {
  const { colors, elevation, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const tileBg = isLight ? colors.bg.subtle : colors.bg.surface;

  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(recorder, 200);

  const [recordedUri, setRecordedUri] = useState<string | null>(null);
  const [recordedDurationSec, setRecordedDurationSec] = useState<number>(0);
  const [recordedBytes, setRecordedBytes] = useState<number | null>(null);
  const [title, setTitle] = useState<string>(buildDefaultMemoName);
  const [permError, setPermError] = useState<string | null>(null);

  const previewPlayer = useAudioPlayer(recordedUri, { updateInterval: 250 });
  const previewStatus = useAudioPlayerStatus(previewPlayer);

  useEffect(() => {
    return () => {
      void setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true }).catch(() => {});
    };
  }, []);

  const handleClose = async () => {
    try {
      if (recorder.isRecording) {
        await recorder.stop();
      }
      previewPlayer.pause();
    } catch {
      // Ignore cleanup errors on dismiss
    } finally {
      void setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true }).catch(() => {});
      onClose();
    }
  };

  const handleStartRecording = async () => {
    setPermError(null);
    const perm = await requestRecordingPermissionsAsync();
    if (!perm.granted) {
      setPermError('Microphone permission is required to record voice memos.');
      return;
    }

    try {
      previewPlayer.pause();
      setRecordedUri(null);
      setRecordedDurationSec(0);
      setRecordedBytes(null);
      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      });
      await recorder.prepareToRecordAsync();
      recorder.record();
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    } catch {
      setPermError('Could not start audio recording on this device.');
    }
  };

  const handleStopRecording = async () => {
    try {
      const durationBeforeStop = Math.max(1, Math.round(recorderState.durationMillis / 1000));
      const sizeBeforeStop = recorderState.fileSize > 0 ? recorderState.fileSize : null;
      await recorder.stop();
      await setAudioModeAsync({
        allowsRecording: false,
        playsInSilentMode: true,
      });
      const rawUri = recorder.uri;
      if (!rawUri) {
        setPermError('Recording finished without a valid audio file.');
        return;
      }

      let finalUri = rawUri;
      let finalSize = sizeBeforeStop;
      try {
        const safeFilename = `fibbia-memo-${Date.now()}.m4a`;
        const sourceFile = new File(rawUri);
        const destFile = new File(Paths.document, safeFilename);
        sourceFile.copy(destFile);
        finalUri = destFile.uri;
        if (typeof destFile.size === 'number' && destFile.size > 0) {
          finalSize = destFile.size;
        }
      } catch {
        // Keep recorded cache URI if persistent copy fails in Expo Go environment
      }

      setRecordedUri(finalUri);
      setRecordedDurationSec(durationBeforeStop);
      setRecordedBytes(finalSize);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch {
      setPermError('Could not finalize the recording cleanly.');
    }
  };

  const handleSaveMemo = () => {
    if (!recordedUri) return;
    const cleanTitle = (title.trim() || buildDefaultMemoName()).replace(/\.m4a$/i, '');
    const filename = `${cleanTitle}.m4a`;
    const classified = classifyPrivateFile(filename, 'audio/mp4');
    previewPlayer.pause();
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    onSave({
      folderId: activeFolderId,
      name: filename,
      category: classified.category,
      extension: classified.extension,
      mimeType: 'audio/mp4',
      sizeBytes: recordedBytes,
      durationSeconds: recordedDurationSec,
      uri: recordedUri,
      pinned: false,
    });
    onClose();
  };

  const liveSeconds = Math.floor(recorderState.durationMillis / 1000);
  const displayDuration = recorderState.isRecording
    ? formatMediaDuration(liveSeconds)
    : recordedUri
      ? formatMediaDuration(recordedDurationSec)
      : '0:00';

  return (
    <Modal visible transparent animationType="slide" onRequestClose={() => void handleClose()}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[styles.backdropBottom, { backgroundColor: colors.bg.scrim }]}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={() => void handleClose()} />
        <View
          style={[
            styles.sheetCard,
            { backgroundColor: colors.bg.surfaceElevated, boxShadow: elevation.sheet },
          ]}
        >
          <View style={styles.sheetHeaderRow}>
            <View style={{ gap: 2 }}>
              <Text style={[typography.section, { color: colors.text.primary }]}>
                Voice Memo
              </Text>
              <Text style={[typography.caption, { color: colors.text.secondary }]}>
                Recorded locally inside Private Space
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cancel voice memo"
              hitSlop={8}
              onPress={() => void handleClose()}
              style={[styles.closeCircle, { backgroundColor: tileBg }]}
            >
              <X size={16} weight="bold" color={colors.icon.default} />
            </Pressable>
          </View>

          <View style={[styles.recorderStage, { backgroundColor: tileBg }]}>
            <View
              style={[
                styles.recorderBadge,
                {
                  backgroundColor: recorderState.isRecording
                    ? colors.status.dangerBg
                    : colors.bg.brandSubtle,
                },
              ]}
            >
              <Text
                style={[
                  typography.caption,
                  {
                    color: recorderState.isRecording ? colors.status.dangerInk : colors.text.brand,
                    fontWeight: '700',
                  },
                ]}
              >
                {recorderState.isRecording ? 'RECORDING LIVE' : recordedUri ? 'READY TO SAVE' : 'M4A · HIGH QUALITY'}
              </Text>
            </View>

            <Text style={[typography.monoSecret, styles.timerText, { color: colors.text.primary }]}>
              {displayDuration}
            </Text>

            {recorderState.isRecording ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Stop recording"
                onPress={() => void handleStopRecording()}
                style={[styles.recordCircle, { backgroundColor: colors.status.dangerInk }]}
              >
                <Stop size={24} weight="fill" color="#FFFFFF" />
              </Pressable>
            ) : recordedUri ? (
              <View style={styles.previewControlsRow}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={previewStatus.playing ? 'Pause preview' : 'Play preview'}
                  onPress={() => {
                    if (previewStatus.playing) {
                      previewPlayer.pause();
                    } else {
                      if (
                        previewStatus.duration > 0 &&
                        previewStatus.currentTime >= previewStatus.duration - 0.3
                      ) {
                        void previewPlayer.seekTo(0);
                      }
                      previewPlayer.play();
                    }
                  }}
                  style={[styles.recordCircle, { backgroundColor: colors.bg.brand }]}
                >
                  {previewStatus.playing ? (
                    <Pause size={24} weight="fill" color={colors.text.onBrand} />
                  ) : (
                    <Play size={24} weight="fill" color={colors.text.onBrand} />
                  )}
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => void handleStartRecording()}
                  style={[styles.reRecordPill, { backgroundColor: colors.bg.surfaceElevated }]}
                >
                  <Microphone size={16} weight="regular" color={colors.text.primary} />
                  <Text style={[typography.label, { color: colors.text.primary }]}>Re-record</Text>
                </Pressable>
              </View>
            ) : (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Start recording"
                onPress={() => void handleStartRecording()}
                style={[styles.recordCircle, { backgroundColor: colors.bg.brand }]}
              >
                <Microphone size={26} weight="fill" color={colors.text.onBrand} />
              </Pressable>
            )}

            {permError ? (
              <Text style={[typography.caption, { color: colors.status.dangerInk, textAlign: 'center' }]}>
                {permError}
              </Text>
            ) : null}
          </View>

          {recordedUri ? (
            <>
              <VaultInput
                label="Memo name"
                value={title}
                onChangeText={setTitle}
                placeholder="Voice Memo"
              />
              <View style={styles.buttonRow}>
                <View style={{ flex: 1 }}>
                  <VaultButton label="Discard" variant="secondary" onPress={() => void handleClose()} />
                </View>
                <View style={{ flex: 1 }}>
                  <VaultButton label="Save Memo" variant="primary" onPress={handleSaveMemo} />
                </View>
              </View>
            </>
          ) : (
            <VaultButton label="Close" variant="secondary" onPress={() => void handleClose()} />
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// 5. Write / Edit Note or Script Sheet
// ---------------------------------------------------------------------------

interface PrivateNoteEditorSheetProps {
  visible: boolean;
  activeFolderId: string | null;
  editingItem?: PrivateItem | null;
  onSaveNew: (draft: PrivateItemDraft) => void;
  onSaveExisting: (id: string, draft: PrivateItemDraft) => void;
  onClose: () => void;
}

const SCRIPT_PRESETS = ['.txt', '.md', '.json', '.py', '.sh', '.sql'] as const;

export function PrivateNoteEditorSheet(props: PrivateNoteEditorSheetProps) {
  if (!props.visible) return null;
  return <PrivateNoteEditorInner {...props} />;
}

function PrivateNoteEditorInner({
  activeFolderId,
  editingItem,
  onSaveNew,
  onSaveExisting,
  onClose,
}: PrivateNoteEditorSheetProps) {
  const { colors, elevation, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const inputBg = isLight ? colors.bg.subtle : colors.bg.surface;

  const initialExt = editingItem ? `.${editingItem.extension || 'txt'}` : '.txt';
  const [fileName, setFileName] = useState(editingItem?.name ?? '');
  const [selectedExt, setSelectedExt] = useState<string>(
    SCRIPT_PRESETS.includes(initialExt as (typeof SCRIPT_PRESETS)[number]) ? initialExt : '.txt',
  );
  const [content, setContent] = useState(editingItem?.textContent ?? '');
  const [error, setError] = useState<string | undefined>();

  const handleSave = () => {
    const trimmedContent = content;
    if (!trimmedContent.trim() && !fileName.trim()) {
      setError('Add a title or some content before saving.');
      return;
    }

    const baseName = fileName.trim() || `note-${new Date().toISOString().slice(0, 10)}`;
    const hasExtension = /\.[a-z0-9]{1,8}$/i.test(baseName);
    const finalName = hasExtension ? baseName : `${baseName}${selectedExt}`;
    const classified = classifyPrivateFile(finalName, 'text/plain');
    const byteLength = trimmedContent.length;

    let fileUri = editingItem?.uri ?? '';
    try {
      const targetName = `fibbia-note-${Date.now()}-${finalName.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
      const file = editingItem?.uri
        ? new File(editingItem.uri)
        : new File(Paths.document, targetName);
      file.write(trimmedContent);
      fileUri = file.uri;
    } catch {
      if (!fileUri) {
        fileUri = `fibbia-inline://${encodeURIComponent(finalName)}`;
      }
    }

    const draft: PrivateItemDraft = {
      folderId: editingItem ? editingItem.folderId : activeFolderId,
      name: finalName,
      category: classified.category === 'other' ? 'script' : classified.category,
      extension: classified.extension || selectedExt.replace('.', ''),
      mimeType: 'text/plain',
      sizeBytes: byteLength,
      uri: fileUri,
      textContent: trimmedContent,
      pinned: editingItem?.pinned ?? false,
    };

    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    if (editingItem) {
      onSaveExisting(editingItem.id, draft);
    } else {
      onSaveNew(draft);
    }
    onClose();
  };

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[styles.backdropBottom, { backgroundColor: colors.bg.scrim }]}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View
          style={[
            styles.sheetCard,
            styles.tallSheet,
            { backgroundColor: colors.bg.surfaceElevated, boxShadow: elevation.sheet },
          ]}
        >
          <View style={styles.sheetHeaderRow}>
            <Text style={[typography.section, { color: colors.text.primary }]}>
              {editingItem ? 'Edit Script / Note' : 'New Script or Note'}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close note editor"
              hitSlop={8}
              onPress={onClose}
              style={[styles.closeCircle, { backgroundColor: inputBg }]}
            >
              <X size={16} weight="bold" color={colors.icon.default} />
            </Pressable>
          </View>

          <VaultInput
            label="File name"
            value={fileName}
            onChangeText={(next) => {
              setFileName(next);
              if (error) setError(undefined);
            }}
            placeholder={`e.g. deploy${selectedExt}`}
            error={error}
          />

          <View style={styles.presetRow}>
            {SCRIPT_PRESETS.map((ext) => {
              const active = selectedExt === ext;
              return (
                <Pressable
                  key={ext}
                  accessibilityRole="button"
                  onPress={() => setSelectedExt(ext)}
                  style={[
                    styles.extChip,
                    {
                      backgroundColor: active ? colors.bg.brandSubtle : inputBg,
                      borderColor: active ? colors.bg.brand : 'transparent',
                      borderWidth: 1,
                    },
                  ]}
                >
                  <Text
                    style={[
                      typography.caption,
                      {
                        color: active ? colors.text.brand : colors.text.secondary,
                        fontWeight: active ? '700' : '500',
                      },
                    ]}
                  >
                    {ext}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={{ flex: 1, minHeight: 170, gap: spacing[1] }}>
            <Text style={[typography.caption, { color: colors.text.secondary }]}>
              Content
            </Text>
            <TextInput
              value={content}
              onChangeText={(next) => {
                setContent(next);
                if (error) setError(undefined);
              }}
              multiline
              textAlignVertical="top"
              placeholder="Write notes, snippets, JSON config, Python/Bash scripts..."
              placeholderTextColor={colors.text.placeholder}
              autoCapitalize="none"
              autoCorrect={false}
              style={[
                styles.codeInput,
                typography.monoSecret,
                { backgroundColor: inputBg, color: colors.text.primary },
              ]}
            />
          </View>

          <View style={styles.buttonRow}>
            <View style={{ flex: 1 }}>
              <VaultButton label="Cancel" variant="secondary" onPress={onClose} />
            </View>
            <View style={{ flex: 1 }}>
              <VaultButton
                label={editingItem ? 'Save Changes' : 'Save File'}
                variant="primary"
                onPress={handleSave}
              />
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdropBottom: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheetCard: {
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing[5],
    paddingTop: spacing[3],
    paddingBottom: spacing[6],
    gap: spacing[4],
  },
  tallSheet: {
    maxHeight: '88%',
  },
  sheetHandleWrap: {
    alignItems: 'center',
  },
  sheetHandle: {
    width: 38,
    height: 4,
    borderRadius: radius.full,
  },
  sheetHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[3],
  },
  closeCircle: {
    width: 34,
    height: 34,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[3],
    borderRadius: radius.lg,
  },
  actionIconBox: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchRow: {
    flexDirection: 'row',
    gap: spacing[3],
    paddingVertical: spacing[1],
  },
  swatchDot: {
    width: 34,
    height: 34,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: spacing[3],
  },
  pickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    minHeight: sizes.touchMin,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    borderRadius: radius.lg,
  },
  recorderStage: {
    borderRadius: radius.lg,
    paddingVertical: spacing[6],
    paddingHorizontal: spacing[4],
    alignItems: 'center',
    gap: spacing[4],
  },
  recorderBadge: {
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
    borderRadius: radius.full,
  },
  timerText: {
    fontSize: 36,
    lineHeight: 42,
    fontVariant: ['tabular-nums'],
  },
  recordCircle: {
    width: 68,
    height: 68,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewControlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[4],
  },
  reRecordPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    borderRadius: radius.full,
  },
  presetRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[2],
  },
  extChip: {
    paddingHorizontal: spacing[3],
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  codeInput: {
    flex: 1,
    minHeight: 160,
    borderRadius: radius.lg,
    padding: spacing[3],
    fontSize: 13,
    lineHeight: 19,
  },
});
