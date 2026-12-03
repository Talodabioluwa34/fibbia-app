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
import {
  LockSimple,
  MagnifyingGlass,
  Plus,
  PushPin,
  Rows,
  SquaresFour,
  X,
} from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BankDetailSheet, BankFormSheet } from '@/components/BankSheets';
import { ActionPill, TopHeader, VaultButton } from '@/components/ui';
import { useVaultPreview } from '@/core/state/VaultPreviewStore';
import {
  BankDraft,
  BankRecord,
  filterAndSortBanks,
  getBankInitials,
  getBankSwatch,
  maskTrailingDigits,
} from '@/core/validation/banks';
import { useTheme } from '@/theme/ThemeContext';
import { radius, sizes, spacing, typography } from '@/theme/tokens';

export default function BanksTabScreen() {
  const { colors, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const {
    banks,
    addBank,
    updateBank,
    deleteBank,
    togglePinBank,
    copySensitiveWithAutoClear,
    clipboardToast,
    lockVault,
  } = useVaultPreview();

  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'pinned'>('all');

  const [selectedBankId, setSelectedBankId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingBank, setEditingBank] = useState<BankRecord | null>(null);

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

  const copiedLabel = clipboardToast ? clipboardToast.replace(/ copied$/, '') : null;

  const openAddForm = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setEditingBank(null);
    setFormOpen(true);
  };

  const handleSaveBank = (draft: BankDraft, existingId: string | null) => {
    if (existingId) {
      updateBank(existingId, draft);
    } else {
      addBank(draft);
    }
    setFormOpen(false);
    setEditingBank(null);
  };

  const handleCopyAccount = (bank: BankRecord) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    void copySensitiveWithAutoClear(bank.accountNumber, `${bank.bankName} account`);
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

            {banks.length > 0 ? (
              <Pressable
                onPress={() => setViewMode((prev) => (prev === 'list' ? 'grid' : 'list'))}
                accessibilityRole="button"
                accessibilityLabel={viewMode === 'list' ? 'Switch to grid view' : 'Switch to list view'}
                style={styles.hit48}
              >
                {viewMode === 'list' ? (
                  <SquaresFour size={21} weight="regular" color={colors.icon.default} />
                ) : (
                  <Rows size={21} weight="regular" color={colors.icon.default} />
                )}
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
                borderColor: colors.border.default,
                borderWidth: isLight ? 1 : 0,
              },
            ]}
          >
            <MagnifyingGlass size={18} weight="regular" color={colors.icon.default} />
            <TextInput
              autoFocus
              value={query}
              onChangeText={setQuery}
              placeholder="Search bank or number"
              placeholderTextColor={colors.text.tertiary}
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
                    backgroundColor: active ? colors.bg.surfaceElevated : colors.bg.surface,
                    borderColor: colors.border.default,
                    borderWidth: isLight ? 1 : 0,
                  },
                ]}
              >
                <Text
                  style={[
                    typography.label,
                    {
                      color: active ? colors.text.primary : colors.text.secondary,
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
          <View style={styles.emptyState}>
            <Text style={[typography.title, { color: colors.text.primary, textAlign: 'center' }]}>
              {banks.length === 0 ? 'No bank accounts yet' : 'No matching banks'}
            </Text>
            <Text style={[typography.body, { color: colors.text.secondary, textAlign: 'center' }]}>
              {banks.length === 0
                ? 'Tap + to save an account number, card, or PIN for fast copying.'
                : 'Try another bank name or clear your search.'}
            </Text>
            {banks.length === 0 ? (
              <View style={{ width: 180, marginTop: spacing[2] }}>
                <VaultButton label="Add bank" onPress={openAddForm} />
              </View>
            ) : null}
          </View>
        ) : viewMode === 'list' ? (
          <View style={{ gap: spacing[3] }}>
            {visibleBanks.map((bank) => {
              const swatch = getBankSwatch(bank.tint);
              const badgeBg = isLight ? swatch.badgeLightBg : swatch.badgeDarkBg;
              const isCopied = copiedLabel === `${bank.bankName} account`;

              return (
                <Pressable
                  key={bank.id}
                  accessibilityRole="button"
                  onPress={() => setSelectedBankId(bank.id)}
                  style={({ pressed }) => [
                    styles.listCard,
                    {
                      backgroundColor: pressed ? colors.bg.surfaceElevated : colors.bg.surface,
                      borderColor: colors.border.default,
                      borderWidth: isLight ? 1 : 0,
                      transform: [{ scale: pressed ? 0.99 : 1 }],
                    },
                  ]}
                >
                  <View style={[styles.monogram, { backgroundColor: badgeBg }]}>
                    <Text style={[typography.bodyStrong, { color: swatch.accent }]}>
                      {getBankInitials(bank.bankName)}
                    </Text>
                  </View>

                  <View style={{ flex: 1, gap: 2 }}>
                    <View style={styles.cardTitleRow}>
                      <Text numberOfLines={1} style={[typography.bodyStrong, { color: colors.text.primary }]}>
                        {bank.bankName}
                      </Text>
                      {bank.pinned ? (
                        <PushPin size={13} weight="fill" color={swatch.accent} />
                      ) : null}
                      {bank.label ? (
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
        ) : (
          <View style={styles.grid}>
            {visibleBanks.map((bank) => {
              const swatch = getBankSwatch(bank.tint);
              const badgeBg = isLight ? swatch.badgeLightBg : swatch.badgeDarkBg;
              const cardBg = isLight ? swatch.cardLightBg : swatch.cardDarkBg;
              const isCopied = copiedLabel === `${bank.bankName} account`;

              return (
                <Pressable
                  key={bank.id}
                  accessibilityRole="button"
                  onPress={() => setSelectedBankId(bank.id)}
                  style={({ pressed }) => [
                    styles.gridCard,
                    {
                      backgroundColor: cardBg,
                      borderColor: colors.border.default,
                      borderWidth: isLight ? 1 : 0,
                      transform: [{ scale: pressed ? 0.98 : 1 }],
                    },
                  ]}
                >
                  <View style={styles.gridTop}>
                    <View style={[styles.gridBadge, { backgroundColor: badgeBg }]}>
                      <Text style={[typography.label, { color: swatch.accent }]}>
                        {getBankInitials(bank.bankName)}
                      </Text>
                    </View>
                    {bank.pinned ? (
                      <PushPin size={14} weight="fill" color={swatch.accent} />
                    ) : null}
                  </View>

                  <View style={{ gap: 2 }}>
                    <Text numberOfLines={1} style={[typography.bodyStrong, { color: colors.text.primary }]}>
                      {bank.bankName}
                    </Text>
                    {bank.label ? (
                      <Text numberOfLines={1} style={[typography.caption, { color: colors.text.secondary }]}>
                        {bank.label}
                      </Text>
                    ) : null}
                  </View>

                  <View style={styles.gridBottom}>
                    <Text style={[typography.monoSecret, { color: colors.text.secondary, fontSize: 13 }]}>
                      {maskTrailingDigits(bank.accountNumber)}
                    </Text>
                    <View style={{ alignSelf: 'flex-start' }}>
                      <ActionPill
                        label="Copy"
                        copied={isCopied}
                        onPress={() => handleCopyAccount(bank)}
                      />
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Add bank account"
        onPress={openAddForm}
        style={({ pressed }) => [
          styles.fab,
          {
            backgroundColor: pressed ? colors.bg.brandPressed : colors.bg.brand,
            borderColor: colors.border.brandEdge,
            borderWidth: isLight ? 1 : 0,
            transform: [{ scale: pressed ? 0.94 : 1 }],
          },
        ]}
      >
        <Plus size={24} weight="bold" color={colors.text.onBrand} />
      </Pressable>

      <BankDetailSheet
        bank={selectedBank}
        copiedFieldLabel={copiedLabel}
        onClose={() => setSelectedBankId(null)}
        onEdit={(item) => {
          setSelectedBankId(null);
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

      <BankFormSheet
        visible={formOpen}
        initialBank={editingBank}
        onClose={() => {
          setFormOpen(false);
          setEditingBank(null);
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
    paddingTop: spacing[2],
    paddingBottom: 96,
    flexGrow: 1,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing[6],
    gap: spacing[2],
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: spacing[3],
  },
  gridCard: {
    width: '48%',
    borderRadius: radius.lg,
    padding: spacing[4],
    gap: spacing[3],
    justifyContent: 'space-between',
    minHeight: 158,
  },
  gridTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  gridBadge: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridBottom: {
    gap: spacing[2],
    paddingTop: spacing[1],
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
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 8,
  },
});
