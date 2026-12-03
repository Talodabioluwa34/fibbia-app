import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import {
  Copy,
  CopySimple,
  LockSimple,
  MagnifyingGlass,
  PencilSimple,
  Plus,
  PushPin,
  X,
} from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { IdFolderCard } from '@/components/BankFolderCard';
import { CardContextMenu } from '@/components/CardContextMenu';
import { IdDetailSheet, IdFormSheet } from '@/components/IdSheets';
import { ActionPill, ProfileHeaderButton, TopHeader } from '@/components/ui';
import { VaultEmptyState } from '@/components/VaultEmptyState';
import { useVaultPreview } from '@/core/state/VaultPreviewStore';
import { getBankSwatch } from '@/core/validation/banks';
import {
  filterAndSortIds,
  getIdBadge,
  IdDraft,
  IdRecord,
} from '@/core/validation/ids';
import { useTheme } from '@/theme/ThemeContext';
import { radius, sizes, spacing, typography } from '@/theme/tokens';

export default function IdsTabScreen() {
  const { colors, elevation, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const router = useRouter();
  const {
    ids,
    driveConnected,
    viewMode,
    addId,
    updateId,
    deleteId,
    togglePinId,
    copySensitiveWithAutoClear,
    clipboardToast,
    lockVault,
  } = useVaultPreview();

  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'pinned'>('all');

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [menuItemId, setMenuItemId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<IdRecord | null>(null);
  const [duplicateRecord, setDuplicateRecord] = useState<IdRecord | null>(null);

  const hasPinnedMix = useMemo(
    () => ids.some((i) => i.pinned) && ids.some((i) => !i.pinned),
    [ids],
  );

  const visibleIds = useMemo(
    () => filterAndSortIds(ids, query, hasPinnedMix ? filter : 'all'),
    [ids, query, filter, hasPinnedMix],
  );

  const selectedRecord = useMemo(
    () => ids.find((i) => i.id === selectedId) ?? null,
    [ids, selectedId],
  );

  const menuRecord = useMemo(
    () => ids.find((i) => i.id === menuItemId) ?? null,
    [ids, menuItemId],
  );

  const copiedLabel = clipboardToast ? clipboardToast.replace(/ copied$/, '') : null;

  const openAddForm = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setEditingRecord(null);
    setDuplicateRecord(null);
    setFormOpen(true);
  };

  const openCardMenu = (record: IdRecord) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setMenuItemId(record.id);
  };

  const handleSaveId = (draft: IdDraft, existingId: string | null) => {
    if (existingId) {
      updateId(existingId, draft);
    } else {
      addId(draft);
    }
    setFormOpen(false);
    setEditingRecord(null);
    setDuplicateRecord(null);
  };

  const handleCopyNumber = (record: IdRecord) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    void copySensitiveWithAutoClear(record.idNumber, `${record.title} number`);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg.canvas }]} edges={['top']}>
      <TopHeader
        title="IDs"
        rightElement={
          <View style={styles.headerActions}>
            {ids.length > 0 ? (
              <Pressable
                onPress={() => {
                  setSearchOpen((prev) => {
                    if (prev) setQuery('');
                    return !prev;
                  });
                }}
                accessibilityRole="button"
                accessibilityLabel="Search IDs"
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
              onPress={lockVault}
              accessibilityRole="button"
              accessibilityLabel="Lock vault"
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
          <View
            style={[
              styles.searchBox,
              {
                backgroundColor: colors.bg.surface,
              },
            ]}
          >
            <MagnifyingGlass size={18} weight="regular" color={colors.icon.default} />
            <TextInput
              autoFocus
              value={query}
              onChangeText={setQuery}
              placeholder="Search NIN, BVN, license, or HMO"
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

      {hasPinnedMix ? (
        <View style={styles.filterRow}>
          {(['all', 'pinned'] as const).map((tab) => {
            const active = filter === tab;
            return (
              <Pressable
                key={tab}
                accessibilityRole="button"
                onPress={() => setFilter(tab)}
                style={[
                  styles.filterPill,
                  {
                    backgroundColor: active ? colors.bg.brand : colors.bg.surface,
                  },
                ]}
              >
                <Text
                  style={[
                    typography.label,
                    {
                      color: active ? colors.text.onBrand : colors.text.secondary,
                      textTransform: 'capitalize',
                    },
                  ]}
                >
                  {tab}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {visibleIds.length === 0 ? (
          ids.length === 0 ? (
            <VaultEmptyState
              variant="ids"
              title="No IDs yet"
              subtitle="Keep NIN, BVN, passport, and health IDs ready for forms."
              actionLabel="Add ID"
              onAction={openAddForm}
            />
          ) : (
            <VaultEmptyState
              variant="search"
              title="No matching IDs"
              subtitle="Try another keyword or clear your search."
              actionLabel="Clear search"
              onAction={() => {
                setQuery('');
                setSearchOpen(false);
              }}
            />
          )
        ) : viewMode === 'grid' ? (
          <View style={styles.grid}>
            {visibleIds.map((item) => (
              <IdFolderCard
                key={item.id}
                record={item}
                onPress={() => setSelectedId(item.id)}
                onLongPress={() => openCardMenu(item)}
              />
            ))}
          </View>
        ) : (
          <View style={{ gap: spacing[3] }}>
            {visibleIds.map((item) => {
              const swatch = getBankSwatch(item.tint);
              const badgeBg = isLight ? swatch.folderLightFront : swatch.folderDarkFront;
              const isCopied = copiedLabel === `${item.title} number`;

              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  onPress={() => setSelectedId(item.id)}
                  onLongPress={() => openCardMenu(item)}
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
                  <View style={[styles.monogram, { backgroundColor: badgeBg }]}>
                    <Text style={[typography.label, { color: swatch.accent }]}>
                      {getIdBadge(item)}
                    </Text>
                  </View>

                  <View style={{ flex: 1, gap: 2 }}>
                    <View style={styles.cardTitleRow}>
                      <Text numberOfLines={1} style={[typography.bodyStrong, { color: colors.text.primary }]}>
                        {item.title}
                      </Text>
                      {item.pinned ? (
                        <PushPin size={13} weight="fill" color={swatch.accent} />
                      ) : null}
                      {item.issuer ? (
                        <Text numberOfLines={1} style={[typography.label, { color: colors.text.tertiary, flexShrink: 1 }]}>
                          · {item.issuer}
                        </Text>
                      ) : null}
                    </View>
                    <Text style={[typography.monoSecret, { color: colors.text.secondary }]}>
                      {item.idNumber}
                    </Text>
                  </View>

                  <ActionPill
                    label="Copy"
                    copied={isCopied}
                    onPress={() => handleCopyNumber(item)}
                  />
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>

      {ids.length > 0 ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add personal ID"
          onPress={openAddForm}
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

      <IdDetailSheet
        record={selectedRecord}
        copiedFieldLabel={copiedLabel}
        onClose={() => setSelectedId(null)}
        onEdit={(item) => {
          setSelectedId(null);
          setDuplicateRecord(null);
          setEditingRecord(item);
          setFormOpen(true);
        }}
        onDelete={(id) => {
          deleteId(id);
          setSelectedId(null);
        }}
        onTogglePin={togglePinId}
        onCopy={(val, label) => void copySensitiveWithAutoClear(val, label)}
      />

      <CardContextMenu
        visible={Boolean(menuRecord)}
        title={menuRecord?.title ?? ''}
        subtitle={
          menuRecord
            ? [menuRecord.issuer, menuRecord.idNumber].filter(Boolean).join(' · ')
            : ''
        }
        pinned={menuRecord?.pinned}
        accentColor={menuRecord ? getBankSwatch(menuRecord.tint).accent : undefined}
        actions={
          menuRecord
            ? [
                {
                  id: 'copy',
                  label: 'Copy ID number',
                  icon: <Copy size={19} weight="regular" color={colors.text.primary} />,
                  onPress: () => handleCopyNumber(menuRecord),
                },
                {
                  id: 'pin',
                  label: menuRecord.pinned ? 'Unpin' : 'Pin to top',
                  icon: (
                    <PushPin
                      size={19}
                      weight={menuRecord.pinned ? 'fill' : 'regular'}
                      color={menuRecord.pinned ? colors.text.brand : colors.text.primary}
                    />
                  ),
                  tone: menuRecord.pinned ? 'brand' : 'default',
                  onPress: () => togglePinId(menuRecord.id),
                },
                {
                  id: 'edit',
                  label: 'Edit',
                  icon: <PencilSimple size={19} weight="regular" color={colors.text.primary} />,
                  onPress: () => {
                    setDuplicateRecord(null);
                    setEditingRecord(menuRecord);
                    setFormOpen(true);
                  },
                },
                {
                  id: 'duplicate',
                  label: 'Duplicate',
                  icon: <CopySimple size={19} weight="regular" color={colors.text.primary} />,
                  onPress: () => {
                    setEditingRecord(null);
                    setDuplicateRecord(menuRecord);
                    setFormOpen(true);
                  },
                },
              ]
            : []
        }
        onConfirmDelete={
          menuRecord
            ? () => {
                deleteId(menuRecord.id);
                setMenuItemId(null);
              }
            : undefined
        }
        onClose={() => setMenuItemId(null)}
      />

      <IdFormSheet
        visible={formOpen}
        initialRecord={editingRecord}
        duplicateFrom={duplicateRecord}
        onClose={() => {
          setFormOpen(false);
          setEditingRecord(null);
          setDuplicateRecord(null);
        }}
        onSave={handleSaveId}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  hit48: {
    minWidth: sizes.touchMin,
    minHeight: sizes.touchMin,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchWrap: {
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[2],
  },
  searchBox: {
    minHeight: 44,
    borderRadius: radius.md,
    paddingHorizontal: spacing[3],
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  filterRow: {
    flexDirection: 'row',
    gap: spacing[2],
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[2],
  },
  filterPill: {
    borderRadius: radius.full,
    paddingHorizontal: spacing[4],
    paddingVertical: 7,
  },
  scroll: {
    paddingHorizontal: spacing[4],
    paddingTop: spacing[3],
    paddingBottom: 96,
    flexGrow: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: spacing[5],
  },
  listCard: {
    borderRadius: radius.lg,
    padding: spacing[4],
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  },
  monogram: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[1],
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
