import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import { useFocusEffect, useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import {
  FolderOpen,
  FolderSimple,
  LockKey,
  LockSimple,
  MagnifyingGlass,
  NotePencil,
  PencilSimple,
  Play,
  Plus,
  PushPin,
  ShareNetwork,
  X,
} from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FolderCardTile } from '@/components/BankFolderCard';
import { CardContextMenu } from '@/components/CardContextMenu';
import {
  PrivateFileCategoryIcon,
  PrivateFileViewerModal,
} from '@/components/PrivateFileViewerModal';
import {
  PrivateAddActionSheet,
  PrivateFolderFormSheet,
  PrivateFolderPickerSheet,
  PrivateNoteEditorSheet,
  VoiceMemoRecorderSheet,
} from '@/components/PrivateSheets';
import {
  InlineVerifyStatus,
  PinSlotRow,
  ProfileHeaderButton,
  StatusBanner,
  TopHeader,
  VaultButton,
} from '@/components/ui';
import { VaultEmptyState } from '@/components/VaultEmptyState';
import { useVaultPreview } from '@/core/state/VaultPreviewStore';
import { getBankSwatch } from '@/core/validation/banks';
import { validateDualPins } from '@/core/validation/onboarding';
import {
  CATEGORY_TINT_MAP,
  classifyPrivateFile,
  filterAndSortPrivateFolders,
  filterAndSortPrivateItems,
  formatFileSize,
  formatMediaDuration,
  getPrivateItemBadge,
  PRIVATE_FILTER_OPTIONS,
  PrivateFileCategory,
  PrivateFolder,
  PrivateItem,
  PrivateItemDraft,
} from '@/core/validation/privateFiles';
import { useTheme } from '@/theme/ThemeContext';
import { radius, sizes, spacing, typography } from '@/theme/tokens';

async function persistPickedUri(sourceUri: string, preferredName: string): Promise<string> {
  try {
    const safeName = `fibbia-${Date.now()}-${preferredName.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const src = new File(sourceUri);
    const dest = new File(Paths.document, safeName);
    src.copy(dest);
    return dest.uri;
  } catch {
    return sourceUri;
  }
}

function deriveNameFromUri(uri: string, fallbackPrefix: string): string {
  const segment = uri.split('?')[0]?.split('/').pop();
  if (segment && segment.includes('.')) return decodeURIComponent(segment);
  return `${fallbackPrefix}-${Date.now()}.bin`;
}

export default function PrivateTabScreen() {
  const { colors, elevation, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const router = useRouter();
  const {
    vaultPin,
    privatePin,
    privateUnlocked,
    driveConnected,
    viewMode,
    privateFolders,
    privateItems,
    setPrivatePin,
    setPrivateUnlocked,
    addPrivateFolder,
    updatePrivateFolder,
    deletePrivateFolder,
    togglePinPrivateFolder,
    addPrivateItems,
    updatePrivateItem,
    deletePrivateItem,
    togglePinPrivateItem,
    movePrivateItemToFolder,
    copySensitiveWithAutoClear,
  } = useVaultPreview();

  const [entryPin, setEntryPin] = useState('');
  const [wrongPinError, setWrongPinError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const verifyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Unlocked locker state
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | PrivateFileCategory>('all');

  const [addSheetOpen, setAddSheetOpen] = useState(false);
  const [folderFormOpen, setFolderFormOpen] = useState(false);
  const [editingFolder, setEditingFolder] = useState<PrivateFolder | null>(null);
  const [voiceRecorderOpen, setVoiceRecorderOpen] = useState(false);
  const [noteEditorOpen, setNoteEditorOpen] = useState(false);
  const [editingScript, setEditingScript] = useState<PrivateItem | null>(null);
  const [viewerItemId, setViewerItemId] = useState<string | null>(null);
  const [movePickerItemId, setMovePickerItemId] = useState<string | null>(null);
  const [menuFolderId, setMenuFolderId] = useState<string | null>(null);
  const [menuItemId, setMenuItemId] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (verifyTimerRef.current) clearTimeout(verifyTimerRef.current);
    };
  }, []);

  // Security invariant: MDEK & Private unlock wipe immediately on leaving this tab
  useFocusEffect(
    useCallback(() => {
      return () => {
        if (verifyTimerRef.current) clearTimeout(verifyTimerRef.current);
        setVerifying(false);
        setPrivateUnlocked(false);
        setEntryPin('');
        setWrongPinError(null);
        setAddSheetOpen(false);
        setFolderFormOpen(false);
        setVoiceRecorderOpen(false);
        setNoteEditorOpen(false);
        setViewerItemId(null);
        setMovePickerItemId(null);
        setMenuFolderId(null);
        setMenuItemId(null);
      };
    }, [setPrivateUnlocked]),
  );

  const handlePinChange = (next: string) => {
    if (verifying) return;
    setEntryPin(next);
    if (wrongPinError) setWrongPinError(null);

    if (privatePin && next.length === 6) {
      setVerifying(true);
      if (verifyTimerRef.current) clearTimeout(verifyTimerRef.current);
      verifyTimerRef.current = setTimeout(() => {
        setVerifying(false);
        if (next === privatePin) {
          void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
            () => {},
          );
          setPrivateUnlocked(true);
          setEntryPin('');
        } else {
          void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(
            () => {},
          );
          setWrongPinError('Incorrect Private PIN.');
          setEntryPin('');
        }
      }, 240);
    }
  };

  const activeFolder = useMemo(
    () => privateFolders.find((f) => f.id === activeFolderId) ?? null,
    [privateFolders, activeFolderId],
  );

  const visibleFolders = useMemo(() => {
    if (activeFolder !== null) return [];
    if (categoryFilter !== 'all') return [];
    return filterAndSortPrivateFolders(privateFolders, query);
  }, [privateFolders, activeFolder, categoryFilter, query]);

  const visibleItems = useMemo(
    () =>
      filterAndSortPrivateItems(
        privateItems,
        query,
        categoryFilter,
        activeFolder ? activeFolder.id : null,
      ),
    [privateItems, query, categoryFilter, activeFolder],
  );

  const folderCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of privateItems) {
      if (item.folderId) {
        counts.set(item.folderId, (counts.get(item.folderId) ?? 0) + 1);
      }
    }
    return counts;
  }, [privateItems]);

  const viewerItem = useMemo(
    () => privateItems.find((i) => i.id === viewerItemId) ?? null,
    [privateItems, viewerItemId],
  );

  const movePickerItem = useMemo(
    () => privateItems.find((i) => i.id === movePickerItemId) ?? null,
    [privateItems, movePickerItemId],
  );

  const menuFolder = useMemo(
    () => privateFolders.find((f) => f.id === menuFolderId) ?? null,
    [privateFolders, menuFolderId],
  );

  const menuItem = useMemo(
    () => privateItems.find((i) => i.id === menuItemId) ?? null,
    [privateItems, menuItemId],
  );

  // Import Photos & Videos from Gallery
  const handlePickMediaLibrary = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        'Library access needed',
        'Allow photo and video library access in Settings to import media into Private Space.',
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images', 'videos'],
      allowsMultipleSelection: true,
      quality: 1,
    });
    if (result.canceled || result.assets.length === 0) return;

    const drafts: PrivateItemDraft[] = [];
    for (const asset of result.assets) {
      const name =
        asset.fileName?.trim() ||
        deriveNameFromUri(asset.uri, asset.type === 'video' ? 'video' : 'photo');
      const mimeType =
        asset.mimeType ?? (asset.type === 'video' ? 'video/mp4' : 'image/jpeg');
      const classified = classifyPrivateFile(name, mimeType);
      const storedUri = await persistPickedUri(asset.uri, name);
      const durationSec =
        typeof asset.duration === 'number' && asset.duration > 0
          ? Math.round(asset.duration > 1000 ? asset.duration / 1000 : asset.duration)
          : null;

      drafts.push({
        folderId: activeFolder ? activeFolder.id : null,
        name,
        category: classified.category,
        extension: classified.extension,
        mimeType,
        sizeBytes: typeof asset.fileSize === 'number' ? asset.fileSize : null,
        durationSeconds: durationSec,
        uri: storedUri,
        pinned: false,
      });
    }

    if (drafts.length > 0) {
      addPrivateItems(drafts);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
  };

  // Capture Photo or Video from Camera
  const handleTakeMedia = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        'Camera access needed',
        'Allow camera access in Settings to capture private photos and videos.',
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images', 'videos'],
      quality: 1,
    });
    if (result.canceled || result.assets.length === 0) return;

    const asset = result.assets[0];
    if (!asset) return;

    const name =
      asset.fileName?.trim() ||
      deriveNameFromUri(asset.uri, asset.type === 'video' ? 'capture-vid' : 'capture-img');
    const mimeType =
      asset.mimeType ?? (asset.type === 'video' ? 'video/mp4' : 'image/jpeg');
    const classified = classifyPrivateFile(name, mimeType);
    const storedUri = await persistPickedUri(asset.uri, name);

    addPrivateItems([
      {
        folderId: activeFolder ? activeFolder.id : null,
        name,
        category: classified.category,
        extension: classified.extension,
        mimeType,
        sizeBytes: typeof asset.fileSize === 'number' ? asset.fileSize : null,
        durationSeconds:
          typeof asset.duration === 'number' && asset.duration > 0
            ? Math.round(asset.duration > 1000 ? asset.duration / 1000 : asset.duration)
            : null,
        uri: storedUri,
        pinned: false,
      },
    ]);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  };

  // Import PDF, EPUB, Word, PPT, Excel, Music, Voice Memos, Scripts, Archives (*/*)
  const handleImportFiles = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        multiple: true,
        copyToCacheDirectory: true,
      });
      if (result.canceled || !result.assets || result.assets.length === 0) return;

      const drafts: PrivateItemDraft[] = [];
      for (const asset of result.assets) {
        const name = asset.name?.trim() || deriveNameFromUri(asset.uri, 'file');
        const mimeType = asset.mimeType ?? 'application/octet-stream';
        const classified = classifyPrivateFile(name, mimeType);
        const storedUri = await persistPickedUri(asset.uri, name);

        let textContent: string | undefined;
        if (classified.category === 'script' && (asset.size ?? 0) <= 400_000) {
          try {
            textContent = await new File(storedUri).text();
          } catch {
            textContent = undefined;
          }
        }

        drafts.push({
          folderId: activeFolder ? activeFolder.id : null,
          name,
          category: classified.category,
          extension: classified.extension,
          mimeType,
          sizeBytes: typeof asset.size === 'number' ? asset.size : null,
          uri: storedUri,
          textContent,
          pinned: false,
        });
      }

      if (drafts.length > 0) {
        addPrivateItems(drafts);
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      }
    } catch {
      Alert.alert('Import interrupted', 'Could not read the selected file.');
    }
  };

  const handleShareItem = async (item: PrivateItem) => {
    try {
      const available = await Sharing.isAvailableAsync();
      if (!available) return;
      await Sharing.shareAsync(item.uri, {
        mimeType: item.mimeType || undefined,
        dialogTitle: item.name,
      });
    } catch {
      Alert.alert('Share unavailable', 'Could not share this file from Private Space.');
    }
  };

  // Gate 1: Set Private PIN
  if (privatePin === null) {
    const setupCheck = validateDualPins(vaultPin ?? '', entryPin);
    const ready = entryPin.length === 6 && setupCheck.valid;

    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg.canvas }]} edges={['top']}>
        <TopHeader
          title="Private"
          rightElement={
            <ProfileHeaderButton
              showBackupDot={!driveConnected}
              onPress={() => router.push('/settings')}
            />
          }
        />
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.gateBody}>
            <View style={{ gap: spacing[2] }}>
              <LockKey size={28} weight="fill" color={colors.icon.active} />
              <Text style={[typography.display, { color: colors.text.primary }]}>
                Set a Private PIN
              </Text>
              <Text style={[typography.body, { color: colors.text.secondary }]}>
                Protects private media, voice memos, books, docs, and scripts separately. Locks the moment you switch tabs.
              </Text>
            </View>

            <PinSlotRow
              value={entryPin}
              error={Boolean(setupCheck.samePinWarning)}
              onChangeText={setEntryPin}
              accessibilityLabel="Create 6-digit Private Space PIN"
            />

            {setupCheck.samePinWarning ? (
              <StatusBanner tone="warning" message={setupCheck.samePinWarning} />
            ) : null}

            <View style={{ flex: 1 }} />

            <VaultButton
              label="Save Private PIN"
              disabled={!ready}
              onPress={() => {
                setPrivatePin(entryPin);
                setPrivateUnlocked(true);
                setEntryPin('');
              }}
            />
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  // Gate 2: Unlock Private Space
  if (!privateUnlocked) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg.canvas }]} edges={['top']}>
        <TopHeader
          title="Private"
          rightElement={
            <ProfileHeaderButton
              showBackupDot={!driveConnected}
              onPress={() => router.push('/settings')}
            />
          }
        />
        <View style={styles.gateBody}>
          <View style={{ gap: spacing[2] }}>
            <LockKey size={28} weight="fill" color={colors.icon.active} />
            <Text style={[typography.display, { color: colors.text.primary }]}>
              Private Space
            </Text>
            <Text style={[typography.body, { color: colors.text.secondary }]}>
              Enter your 6-digit Private PIN.
            </Text>
          </View>

          <View style={{ gap: spacing[3] }}>
            <PinSlotRow
              value={entryPin}
              error={Boolean(wrongPinError)}
              onChangeText={handlePinChange}
              accessibilityLabel="Enter Private Space PIN"
            />
            <InlineVerifyStatus status={verifying ? 'verifying' : 'idle'} />
          </View>

          {wrongPinError ? <StatusBanner tone="danger" message={wrongPinError} /> : null}
        </View>
      </SafeAreaView>
    );
  }

  // Unlocked Private Vault Workspace
  const hasAnyContent = privateFolders.length > 0 || privateItems.length > 0;
  const nothingVisible = visibleFolders.length === 0 && visibleItems.length === 0;
  const activeFolderLabel = activeFolder?.name ?? null;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg.canvas }]} edges={['top']}>
      <TopHeader
        title={activeFolder ? activeFolder.name : 'Private'}
        onBack={
          activeFolder
            ? () => {
                setActiveFolderId(null);
              }
            : undefined
        }
        rightElement={
          <View style={styles.headerActions}>
            {hasAnyContent ? (
              <Pressable
                onPress={() => {
                  setSearchOpen((prev) => {
                    if (prev) setQuery('');
                    return !prev;
                  });
                }}
                accessibilityRole="button"
                accessibilityLabel="Search Private Space"
                style={styles.hit48}
              >
                <MagnifyingGlass
                  size={21}
                  weight={searchOpen ? 'bold' : 'regular'}
                  color={searchOpen ? colors.icon.active : colors.icon.default}
                />
              </Pressable>
            ) : null}

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Lock Private Space"
              onPress={() => setPrivateUnlocked(false)}
              style={styles.hit48}
            >
              <LockSimple size={21} weight="regular" color={colors.icon.default} />
            </Pressable>

            <ProfileHeaderButton
              showBackupDot={!driveConnected}
              onPress={() => router.push('/settings')}
            />
          </View>
        }
      />

      {searchOpen ? (
        <View style={styles.searchWrap}>
          <View style={[styles.searchBox, { backgroundColor: colors.bg.surface }]}>
            <MagnifyingGlass size={18} weight="regular" color={colors.icon.default} />
            <TextInput
              autoFocus
              value={query}
              onChangeText={setQuery}
              placeholder="Search files, PDF, EPUB, audio, scripts..."
              placeholderTextColor={colors.text.placeholder}
              style={[typography.body, { flex: 1, color: colors.text.primary }]}
            />
            {query ? (
              <Pressable onPress={() => setQuery('')} accessibilityRole="button" hitSlop={8}>
                <X size={16} weight="bold" color={colors.icon.default} />
              </Pressable>
            ) : null}
          </View>
        </View>
      ) : null}

      {privateItems.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
          style={styles.filterScroller}
        >
          {PRIVATE_FILTER_OPTIONS.map((option) => {
            const active = categoryFilter === option.id;
            return (
              <Pressable
                key={option.id}
                accessibilityRole="button"
                onPress={() => setCategoryFilter(option.id)}
                style={[
                  styles.filterPill,
                  { backgroundColor: active ? colors.bg.brand : colors.bg.surface },
                ]}
              >
                <Text
                  style={[
                    typography.label,
                    { color: active ? colors.text.onBrand : colors.text.secondary },
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {nothingVisible ? (
          query.trim() || categoryFilter !== 'all' ? (
            <VaultEmptyState
              variant="search"
              title="No matching private files"
              subtitle="Try another file type, keyword, or clear your active filter."
              actionLabel="Reset filter"
              onAction={() => {
                setQuery('');
                setSearchOpen(false);
                setCategoryFilter('all');
              }}
            />
          ) : activeFolder ? (
            <VaultEmptyState
              variant="photos"
              title={`"${activeFolder.name}" is empty`}
              subtitle="Add photos, videos, voice memos, music, PDFs, e-books, spreadsheets, or scripts here."
              actionLabel="Add to folder"
              onAction={() => setAddSheetOpen(true)}
            />
          ) : (
            <VaultEmptyState
              variant="photos"
              title="Private space is empty"
              subtitle="Keep photos, videos, voice memos, music, PDFs, EPUBs, Office files, and scripts locked behind your Private PIN."
              actionLabel="Add files or folder"
              onAction={() => setAddSheetOpen(true)}
            />
          )
        ) : (
          <View style={styles.sectionsStack}>
            {/* Folders Section */}
            {visibleFolders.length > 0 ? (
              <View style={styles.sectionBlock}>
                <Text style={[typography.caption, { color: colors.text.tertiary }]}>
                  FOLDERS
                </Text>

                {viewMode === 'grid' ? (
                  <View style={styles.grid}>
                    {visibleFolders.map((folder) => {
                      const count = folderCounts.get(folder.id) ?? 0;
                      const secondary = count === 0 ? 'Empty' : `${count} ${count === 1 ? 'file' : 'files'}`;
                      return (
                        <FolderCardTile
                          key={folder.id}
                          title={folder.name}
                          secondary={secondary}
                          tint={folder.tint}
                          pinned={folder.pinned}
                          badgeText="PRIV"
                          accessibilityLabel={`${folder.name} folder, ${secondary}`}
                          accessibilityHint="Double tap to open folder or press and hold for folder actions"
                          onPress={() => setActiveFolderId(folder.id)}
                          onLongPress={() => {
                            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
                            setMenuFolderId(folder.id);
                          }}
                        />
                      );
                    })}
                  </View>
                ) : (
                  <View style={{ gap: spacing[3] }}>
                    {visibleFolders.map((folder) => {
                      const swatch = getBankSwatch(folder.tint);
                      const count = folderCounts.get(folder.id) ?? 0;
                      const countLabel = count === 0 ? 'Empty folder' : `${count} ${count === 1 ? 'file' : 'files'}`;
                      const iconBg = isLight ? swatch.folderLightFront : swatch.folderDarkFront;

                      return (
                        <Pressable
                          key={folder.id}
                          accessibilityRole="button"
                          onPress={() => setActiveFolderId(folder.id)}
                          onLongPress={() => {
                            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
                            setMenuFolderId(folder.id);
                          }}
                          delayLongPress={250}
                          style={({ pressed }) => [
                            styles.listCard,
                            {
                              backgroundColor: pressed ? colors.bg.surfaceElevated : colors.bg.surface,
                              boxShadow: elevation.card,
                              transform: [{ scale: pressed ? 0.99 : 1 }],
                            },
                          ]}
                        >
                          <View style={[styles.listIconTile, { backgroundColor: iconBg }]}>
                            <FolderSimple size={22} weight="fill" color={swatch.accent} />
                          </View>
                          <View style={{ flex: 1, gap: 2 }}>
                            <View style={styles.titlePinRow}>
                              <Text style={[typography.bodyStrong, { color: colors.text.primary }]} numberOfLines={1}>
                                {folder.name}
                              </Text>
                              {folder.pinned ? (
                                <PushPin size={13} weight="fill" color={swatch.accent} />
                              ) : null}
                            </View>
                            <Text style={[typography.caption, { color: colors.text.secondary }]}>
                              {countLabel}
                            </Text>
                          </View>
                        </Pressable>
                      );
                    })}
                  </View>
                )}
              </View>
            ) : null}

            {/* Files Section */}
            {visibleItems.length > 0 ? (
              <View style={styles.sectionBlock}>
                {visibleFolders.length > 0 ? (
                  <Text style={[typography.caption, { color: colors.text.tertiary }]}>
                    FILES
                  </Text>
                ) : null}

                {viewMode === 'grid' ? (
                  <View style={styles.grid}>
                    {visibleItems.map((item) => {
                      const swatch = getBankSwatch(CATEGORY_TINT_MAP[item.category]);
                      const badge = getPrivateItemBadge(item);
                      const isVisualMedia = item.category === 'photo' || item.category === 'video';
                      const stageBg = isLight ? swatch.folderLightFront : swatch.folderDarkFront;
                      const metaLine = [
                        item.durationSeconds ? formatMediaDuration(item.durationSeconds) : undefined,
                        formatFileSize(item.sizeBytes) || badge,
                      ]
                        .filter(Boolean)
                        .join(' · ');

                      return (
                        <Pressable
                          key={item.id}
                          accessibilityRole="button"
                          accessibilityLabel={`${item.name}, ${badge}`}
                          accessibilityHint="Double tap to open or press and hold for actions"
                          onPress={() => setViewerItemId(item.id)}
                          onLongPress={() => {
                            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
                            setMenuItemId(item.id);
                          }}
                          delayLongPress={250}
                          style={({ pressed }) => [
                            styles.fileGridCard,
                            {
                              backgroundColor: colors.bg.surface,
                              boxShadow: elevation.card,
                              transform: [{ scale: pressed ? 0.98 : 1 }],
                            },
                          ]}
                        >
                          <View style={[styles.fileGridPreview, { backgroundColor: stageBg }]}>
                            {isVisualMedia ? (
                              <Image
                                source={{ uri: item.uri }}
                                style={StyleSheet.absoluteFill}
                                resizeMode="cover"
                              />
                            ) : (
                              <PrivateFileCategoryIcon
                                item={item}
                                size={36}
                                color={swatch.accent}
                              />
                            )}

                            <View
                              style={[
                                styles.gridBadge,
                                {
                                  backgroundColor: isVisualMedia
                                    ? 'rgba(10,10,11,0.72)'
                                    : colors.bg.surface,
                                },
                              ]}
                            >
                              <Text
                                style={[
                                  typography.caption,
                                  {
                                    color: isVisualMedia ? '#FFFFFF' : swatch.accent,
                                    fontSize: 10,
                                    fontWeight: '700',
                                  },
                                ]}
                              >
                                {badge}
                              </Text>
                            </View>

                            {item.category === 'video' ? (
                              <View style={styles.videoPlayBadge}>
                                <Play size={14} weight="fill" color="#FFFFFF" />
                              </View>
                            ) : null}

                            {item.pinned ? (
                              <View
                                style={[
                                  styles.gridPinBadge,
                                  { backgroundColor: colors.bg.surface },
                                ]}
                              >
                                <PushPin size={11} weight="fill" color={swatch.accent} />
                              </View>
                            ) : null}
                          </View>

                          <View style={styles.fileGridFooter}>
                            <Text
                              style={[typography.label, { color: colors.text.primary }]}
                              numberOfLines={1}
                            >
                              {item.name}
                            </Text>
                            <Text
                              style={[typography.caption, { color: colors.text.secondary }]}
                              numberOfLines={1}
                            >
                              {metaLine}
                            </Text>
                          </View>
                        </Pressable>
                      );
                    })}
                  </View>
                ) : (
                  <View style={{ gap: spacing[3] }}>
                    {visibleItems.map((item) => {
                      const swatch = getBankSwatch(CATEGORY_TINT_MAP[item.category]);
                      const badge = getPrivateItemBadge(item);
                      const isVisualMedia = item.category === 'photo' || item.category === 'video';
                      const tileBg = isLight ? swatch.folderLightFront : swatch.folderDarkFront;
                      const folderTag =
                        activeFolder === null && item.folderId
                          ? privateFolders.find((f) => f.id === item.folderId)?.name
                          : undefined;
                      const subtitleParts = [
                        badge,
                        item.durationSeconds ? formatMediaDuration(item.durationSeconds) : undefined,
                        formatFileSize(item.sizeBytes) || undefined,
                        folderTag,
                      ].filter(Boolean);

                      return (
                        <Pressable
                          key={item.id}
                          accessibilityRole="button"
                          onPress={() => setViewerItemId(item.id)}
                          onLongPress={() => {
                            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
                            setMenuItemId(item.id);
                          }}
                          delayLongPress={250}
                          style={({ pressed }) => [
                            styles.listCard,
                            {
                              backgroundColor: pressed ? colors.bg.surfaceElevated : colors.bg.surface,
                              boxShadow: elevation.card,
                              transform: [{ scale: pressed ? 0.99 : 1 }],
                            },
                          ]}
                        >
                          <View style={[styles.listIconTile, { backgroundColor: tileBg }]}>
                            {isVisualMedia ? (
                              <Image
                                source={{ uri: item.uri }}
                                style={StyleSheet.absoluteFill}
                                resizeMode="cover"
                              />
                            ) : (
                              <PrivateFileCategoryIcon item={item} size={22} color={swatch.accent} />
                            )}
                          </View>

                          <View style={{ flex: 1, gap: 2 }}>
                            <View style={styles.titlePinRow}>
                              <Text
                                style={[typography.bodyStrong, { color: colors.text.primary }]}
                                numberOfLines={1}
                              >
                                {item.name}
                              </Text>
                              {item.pinned ? (
                                <PushPin size={13} weight="fill" color={swatch.accent} />
                              ) : null}
                            </View>
                            <Text
                              style={[typography.caption, { color: colors.text.secondary }]}
                              numberOfLines={1}
                            >
                              {subtitleParts.join(' · ')}
                            </Text>
                          </View>
                        </Pressable>
                      );
                    })}
                  </View>
                )}
              </View>
            ) : null}
          </View>
        )}
      </ScrollView>

      {hasAnyContent || activeFolder !== null ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add to Private Space"
          onPress={() => {
            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
            setAddSheetOpen(true);
          }}
          style={({ pressed }) => [
            styles.fab,
            {
              backgroundColor: pressed ? colors.bg.brandPressed : colors.bg.brand,
              boxShadow: elevation.fab,
              transform: [{ scale: pressed ? 0.94 : 1 }],
            },
          ]}
        >
          <Plus size={24} weight="bold" color={colors.text.onBrand} />
        </Pressable>
      ) : null}

      {/* Creation / Capture Sheets */}
      <PrivateAddActionSheet
        visible={addSheetOpen}
        activeFolderName={activeFolderLabel}
        onClose={() => setAddSheetOpen(false)}
        onPickMediaLibrary={() => void handlePickMediaLibrary()}
        onTakeMedia={() => void handleTakeMedia()}
        onImportFiles={() => void handleImportFiles()}
        onRecordVoiceMemo={() => setVoiceRecorderOpen(true)}
        onWriteNote={() => {
          setEditingScript(null);
          setNoteEditorOpen(true);
        }}
        onCreateFolder={() => {
          setEditingFolder(null);
          setFolderFormOpen(true);
        }}
      />

      <PrivateFolderFormSheet
        visible={folderFormOpen}
        folder={editingFolder}
        onClose={() => {
          setFolderFormOpen(false);
          setEditingFolder(null);
        }}
        onSave={(draft) => {
          if (editingFolder) {
            updatePrivateFolder(editingFolder.id, draft);
          } else {
            addPrivateFolder(draft);
          }
        }}
      />

      <PrivateFolderPickerSheet
        visible={Boolean(movePickerItem)}
        item={movePickerItem}
        folders={privateFolders}
        onClose={() => setMovePickerItemId(null)}
        onSelectFolder={(folderId) => {
          if (movePickerItem) {
            movePrivateItemToFolder(movePickerItem.id, folderId);
          }
        }}
      />

      <VoiceMemoRecorderSheet
        visible={voiceRecorderOpen}
        activeFolderId={activeFolder ? activeFolder.id : null}
        onClose={() => setVoiceRecorderOpen(false)}
        onSave={(draft) => addPrivateItems([draft])}
      />

      <PrivateNoteEditorSheet
        visible={noteEditorOpen}
        activeFolderId={activeFolder ? activeFolder.id : null}
        editingItem={editingScript}
        onClose={() => {
          setNoteEditorOpen(false);
          setEditingScript(null);
        }}
        onSaveNew={(draft) => addPrivateItems([draft])}
        onSaveExisting={(id, draft) => updatePrivateItem(id, draft)}
      />

      <PrivateFileViewerModal
        visible={Boolean(viewerItem)}
        item={viewerItem}
        folderName={
          viewerItem?.folderId
            ? privateFolders.find((f) => f.id === viewerItem.folderId)?.name ?? null
            : null
        }
        onClose={() => setViewerItemId(null)}
        onTogglePin={(item) => togglePinPrivateItem(item.id)}
        onMoveToFolder={(item) => {
          setViewerItemId(null);
          setMovePickerItemId(item.id);
        }}
        onEditScript={(item) => {
          setEditingScript(item);
          setNoteEditorOpen(true);
        }}
        onDelete={(item) => deletePrivateItem(item.id)}
        onCopyText={(val, label) => void copySensitiveWithAutoClear(val, label)}
      />

      {/* Long-Press Folder Menu */}
      <CardContextMenu
        visible={Boolean(menuFolder)}
        title={menuFolder?.name ?? ''}
        subtitle={
          menuFolder
            ? `${folderCounts.get(menuFolder.id) ?? 0} ${(folderCounts.get(menuFolder.id) ?? 0) === 1 ? 'file' : 'files'} inside`
            : ''
        }
        pinned={menuFolder?.pinned}
        accentColor={menuFolder ? getBankSwatch(menuFolder.tint).accent : undefined}
        actions={
          menuFolder
            ? [
                {
                  id: 'open',
                  label: 'Open folder',
                  icon: <FolderOpen size={19} weight="regular" color={colors.text.primary} />,
                  onPress: () => setActiveFolderId(menuFolder.id),
                },
                {
                  id: 'pin',
                  label: menuFolder.pinned ? 'Unpin' : 'Pin to top',
                  icon: (
                    <PushPin
                      size={19}
                      weight={menuFolder.pinned ? 'fill' : 'regular'}
                      color={menuFolder.pinned ? colors.text.brand : colors.text.primary}
                    />
                  ),
                  tone: menuFolder.pinned ? 'brand' : 'default',
                  onPress: () => togglePinPrivateFolder(menuFolder.id),
                },
                {
                  id: 'rename',
                  label: 'Rename or change color',
                  icon: <PencilSimple size={19} weight="regular" color={colors.text.primary} />,
                  onPress: () => {
                    setEditingFolder(menuFolder);
                    setFolderFormOpen(true);
                  },
                },
              ]
            : []
        }
        deleteTitle={menuFolder?.name}
        onConfirmDelete={
          menuFolder
            ? () => {
                deletePrivateFolder(menuFolder.id);
              }
            : undefined
        }
        onClose={() => setMenuFolderId(null)}
      />

      {/* Long-Press File Menu */}
      <CardContextMenu
        visible={Boolean(menuItem)}
        title={menuItem?.name ?? ''}
        subtitle={
          menuItem
            ? [getPrivateItemBadge(menuItem), formatFileSize(menuItem.sizeBytes) || undefined]
                .filter(Boolean)
                .join(' · ')
            : ''
        }
        pinned={menuItem?.pinned}
        accentColor={
          menuItem ? getBankSwatch(CATEGORY_TINT_MAP[menuItem.category]).accent : undefined
        }
        actions={
          menuItem
            ? [
                {
                  id: 'open',
                  label: 'Open file',
                  icon: <FolderOpen size={19} weight="regular" color={colors.text.primary} />,
                  onPress: () => setViewerItemId(menuItem.id),
                },
                {
                  id: 'share',
                  label: 'Share / Open With',
                  icon: <ShareNetwork size={19} weight="regular" color={colors.text.primary} />,
                  onPress: () => void handleShareItem(menuItem),
                },
                {
                  id: 'pin',
                  label: menuItem.pinned ? 'Unpin' : 'Pin to top',
                  icon: (
                    <PushPin
                      size={19}
                      weight={menuItem.pinned ? 'fill' : 'regular'}
                      color={menuItem.pinned ? colors.text.brand : colors.text.primary}
                    />
                  ),
                  tone: menuItem.pinned ? 'brand' : 'default',
                  onPress: () => togglePinPrivateItem(menuItem.id),
                },
                {
                  id: 'move',
                  label: 'Move to folder',
                  icon: <FolderSimple size={19} weight="regular" color={colors.text.primary} />,
                  onPress: () => setMovePickerItemId(menuItem.id),
                },
                ...(menuItem.category === 'script'
                  ? [
                      {
                        id: 'edit',
                        label: 'Edit text / script',
                        icon: <NotePencil size={19} weight="regular" color={colors.text.primary} />,
                        onPress: () => {
                          setEditingScript(menuItem);
                          setNoteEditorOpen(true);
                        },
                      },
                    ]
                  : []),
              ]
            : []
        }
        deleteTitle={menuItem?.name}
        onConfirmDelete={
          menuItem
            ? () => {
                deletePrivateItem(menuItem.id);
              }
            : undefined
        }
        onClose={() => setMenuItemId(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  gateBody: {
    flex: 1,
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
    paddingBottom: spacing[4],
    gap: spacing[5],
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  hit48: {
    width: sizes.touchMin,
    height: sizes.touchMin,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchWrap: {
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[3],
  },
  searchBox: {
    minHeight: sizes.input,
    borderRadius: radius.md,
    paddingHorizontal: spacing[3],
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  filterScroller: {
    flexGrow: 0,
  },
  filterRow: {
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[3],
    gap: spacing[2],
  },
  filterPill: {
    paddingHorizontal: spacing[4],
    paddingVertical: 8,
    borderRadius: radius.full,
  },
  scroll: {
    paddingHorizontal: spacing[4],
    paddingTop: spacing[1],
    paddingBottom: 112,
    flexGrow: 1,
  },
  sectionsStack: {
    gap: spacing[5],
  },
  sectionBlock: {
    gap: spacing[3],
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: spacing[3],
  },
  fileGridCard: {
    width: '48.2%',
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  fileGridPreview: {
    height: 118,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  gridBadge: {
    position: 'absolute',
    top: spacing[2],
    left: spacing[2],
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  gridPinBadge: {
    position: 'absolute',
    top: spacing[2],
    right: spacing[2],
    width: 22,
    height: 22,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoPlayBadge: {
    position: 'absolute',
    bottom: spacing[2],
    right: spacing[2],
    width: 28,
    height: 28,
    borderRadius: radius.full,
    backgroundColor: 'rgba(10,10,11,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fileGridFooter: {
    padding: spacing[3],
    gap: 2,
  },
  listCard: {
    borderRadius: radius.lg,
    padding: spacing[3],
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  },
  listIconTile: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  titlePinRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  fab: {
    position: 'absolute',
    right: spacing[4],
    bottom: spacing[4],
    width: 56,
    height: 56,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
