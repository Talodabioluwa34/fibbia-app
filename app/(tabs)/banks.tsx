import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  Share,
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
  ShareNetwork,
  X,
} from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BankFolderCard } from '@/components/BankFolderCard';
import { BankLogoMark } from '@/components/BankLogoMark';
import { BankDetailSheet, BankFormSheet } from '@/components/BankSheets';
import { CardContextMenu } from '@/components/CardContextMenu';
import { ActionPill, ProfileHeaderButton, TopHeader } from '@/components/ui';
import { VaultEmptyState } from '@/components/VaultEmptyState';
import { useVaultPreview } from '@/core/state/VaultPreviewStore';
import {
  BankDraft,
  BankRecord,
  filterAndSortBanks,
  getBankInitials,
  getBankSwatch,
  matchBankBrand,
} from '@/core/validation/banks';
import { useTheme } from '@/theme/ThemeContext';
import { radius, sizes, spacing, typography } from '@/theme/tokens';

export default function BanksTabScreen() {
  const { colors, elevation, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const router = useRouter();
  const {
    banks,
    driveConnected,
    viewMode,
    addBank,
    updateBank,
    deleteBank,
    togglePinBank,
    copySensitiveWithAutoClear,
    clipboardToast,
    lockVault,
  } = useVaultPreview();

  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'pinned'>('all');

  const [selectedBankId, setSelectedBankId] = useState<string | null>(null);
  const [menuBankId, setMenuBankId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingBank, setEditingBank] = useState<BankRecord | null>(null);
  const [duplicateBank, setDuplicateBank] = useState<BankRecord | null>(null);

  const hasPinnedMix = useMemo(
    () => banks.some((b) => b.pinned) && banks.some((b) => !b.pinned),
    [banks],
  );

  const visibleBanks = useMemo(
    () => filterAndSortBanks(banks, query, hasPinnedMix ? filter : 'all'),
    [banks, query, filter, hasPinnedMix],
  );

  const selectedBank = useMemo(
    () => banks.find((b) => b.id === selectedBankId) ?? null,
    [banks, selectedBankId],
  );

  const menuBank = useMemo(
    () => banks.find((b) => b.id === menuBankId) ?? null,
    [banks, menuBankId],
  );

  const copiedLabel = clipboardToast ? clipboardToast.replace(/ copied$/, '') : null;

  const openAddForm = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setEditingBank(null);
    setDuplicateBank(null);
    setFormOpen(true);
  };

  const openCardMenu = (bank: BankRecord) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setMenuBankId(bank.id);
  };

  const handleSaveBank = (draft: BankDraft, existingId: string | null) => {
    if (existingId) {
      updateBank(existingId, draft);
    } else {
      addBank(draft);
    }
    setFormOpen(false);
    setEditingBank(null);
    setDuplicateBank(null);
  };

  const handleCopyAccount = (bank: BankRecord) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    void copySensitiveWithAutoClear(bank.accountNumber, `${bank.bankName} account`);
  };

  const handleShareBank = (bank: BankRecord) => {
    const lines = [bank.bankName, bank.accountNumber, bank.accountHolder].filter(Boolean);
    void Share.share({ message: lines.join('\n') }).catch(() => {});
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg.canvas }]} edges={['top']}>
      <TopHeader
        title="Banks"
        rightElement={
          <View style={styles.headerActions}>
            {banks.length > 0 ? (
              <Pressable
                onPress={() => {
                  setSearchOpen((prev) => {
                    if (prev) setQuery('');
                    return !prev;
                  });
                }}
                accessibilityRole="button"
                accessibilityLabel="Search banks"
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
              placeholder="Search bank, currency, or number"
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
        {visibleBanks.length === 0 ? (
          banks.length === 0 ? (
            <VaultEmptyState
              variant="folders"
              title="No banks yet"
              subtitle="Save an account number or card for fast copying."
              actionLabel="Add bank"
              onAction={openAddForm}
            />
          ) : (
            <VaultEmptyState
              variant="search"
              title="No matching banks"
              subtitle="Try another bank name, currency, or clear your search."
              actionLabel="Clear search"
              onAction={() => {
                setQuery('');
                setSearchOpen(false);
              }}
            />
          )
        ) : viewMode === 'grid' ? (
          <View style={styles.grid}>
            {visibleBanks.map((bank) => (
              <BankFolderCard
                key={bank.id}
                bank={bank}
                onPress={() => setSelectedBankId(bank.id)}
                onLongPress={() => openCardMenu(bank)}
              />
            ))}
          </View>
        ) : (
          <View style={{ gap: spacing[3] }}>
            {visibleBanks.map((bank) => {
              const swatch = getBankSwatch(bank.tint);
              const badgeBg = isLight ? swatch.folderLightFront : swatch.folderDarkFront;
              const isCopied = copiedLabel === `${bank.bankName} account`;
              const brandMatch = matchBankBrand(bank.bankName);

              return (
                <Pressable
                  key={bank.id}
                  accessibilityRole="button"
                  onPress={() => setSelectedBankId(bank.id)}
                  onLongPress={() => openCardMenu(bank)}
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
                  {brandMatch ? (
                    <BankLogoMark brand={brandMatch.id} size={44} borderRadius={radius.md} />
                  ) : (
                    <View style={[styles.monogram, { backgroundColor: badgeBg }]}>
                      <Text style={[typography.bodyStrong, { color: swatch.accent }]}>
                        {getBankInitials(bank.bankName)}
                      </Text>
                    </View>
                  )}

                  <View style={{ flex: 1, gap: 2 }}>
                    <View style={styles.cardTitleRow}>
                      <Text numberOfLines={1} style={[typography.bodyStrong, { color: colors.text.primary }]}>
                        {bank.bankName}
                      </Text>
                      {bank.pinned ? (
                        <PushPin size={13} weight="fill" color={swatch.accent} />
                      ) : null}
                      {bank.currency !== 'NGN' ? (
                        <Text style={[typography.caption, { color: swatch.accent }]}>
                          · {bank.currency}
                        </Text>
                      ) : bank.label ? (
                        <Text numberOfLines={1} style={[typography.label, { color: colors.text.tertiary, flexShrink: 1 }]}>
                          · {bank.label}
                        </Text>
                      ) : null}
                    </View>
                    <Text style={[typography.monoSecret, { color: colors.text.secondary }]}>
                      {bank.accountNumber}
                    </Text>
                  </View>

                  <ActionPill
                    label="Copy"
                    copied={isCopied}
                    onPress={() => handleCopyAccount(bank)}
                  />
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>

      {banks.length > 0 ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add bank account"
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

      <BankDetailSheet
        bank={selectedBank}
        copiedFieldLabel={copiedLabel}
        onClose={() => setSelectedBankId(null)}
        onEdit={(item) => {
          setSelectedBankId(null);
          setDuplicateBank(null);
          setEditingBank(item);
          setFormOpen(true);
        }}
        onDelete={(id) => {
          deleteBank(id);
          setSelectedBankId(null);
        }}
        onTogglePin={togglePinBank}
        onCopy={(val, label) => void copySensitiveWithAutoClear(val, label)}
      />

      <CardContextMenu
        visible={Boolean(menuBank)}
        title={menuBank?.bankName ?? ''}
        subtitle={
          menuBank
            ? [
                menuBank.currency,
                menuBank.accountNumber,
                menuBank.label,
              ]
                .filter(Boolean)
                .join(' · ')
            : ''
        }
        pinned={menuBank?.pinned}
        accentColor={menuBank ? getBankSwatch(menuBank.tint).accent : undefined}
        actions={
          menuBank
            ? [
                {
                  id: 'copy',
                  label: 'Copy account number',
                  icon: <Copy size={19} weight="regular" color={colors.text.primary} />,
                  onPress: () => handleCopyAccount(menuBank),
                },
                {
                  id: 'share',
                  label: 'Send account details',
                  icon: <ShareNetwork size={19} weight="regular" color={colors.text.primary} />,
                  onPress: () => handleShareBank(menuBank),
                },
                {
                  id: 'pin',
                  label: menuBank.pinned ? 'Unpin' : 'Pin to top',
                  icon: (
                    <PushPin
                      size={19}
                      weight={menuBank.pinned ? 'fill' : 'regular'}
                      color={menuBank.pinned ? colors.text.brand : colors.text.primary}
                    />
                  ),
                  tone: menuBank.pinned ? 'brand' : 'default',
                  onPress: () => togglePinBank(menuBank.id),
                },
                {
                  id: 'edit',
                  label: 'Edit',
                  icon: <PencilSimple size={19} weight="regular" color={colors.text.primary} />,
                  onPress: () => {
                    setDuplicateBank(null);
                    setEditingBank(menuBank);
                    setFormOpen(true);
                  },
                },
                {
                  id: 'duplicate',
                  label: 'Duplicate',
                  icon: <CopySimple size={19} weight="regular" color={colors.text.primary} />,
                  onPress: () => {
                    setEditingBank(null);
                    setDuplicateBank(menuBank);
                    setFormOpen(true);
                  },
                },
              ]
            : []
        }
        onConfirmDelete={
          menuBank
            ? () => {
                deleteBank(menuBank.id);
                setMenuBankId(null);
              }
            : undefined
        }
        onClose={() => setMenuBankId(null)}
      />

      <BankFormSheet
        visible={formOpen}
        initialBank={editingBank}
        duplicateFrom={duplicateBank}
        onClose={() => {
          setFormOpen(false);
          setEditingBank(null);
          setDuplicateBank(null);
        }}
        onSave={handleSaveBank}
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
