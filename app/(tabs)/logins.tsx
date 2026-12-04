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
  ShieldCheck,
  User,
  X,
} from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LoginFolderCard } from '@/components/BankFolderCard';
import { CardContextMenu, CardMenuAction } from '@/components/CardContextMenu';
import { LoginDetailSheet, LoginFormSheet } from '@/components/LoginSheets';
import { ActionPill, ProfileHeaderButton, TopHeader } from '@/components/ui';
import { VaultEmptyState } from '@/components/VaultEmptyState';
import { useVaultPreview } from '@/core/state/VaultPreviewStore';
import { getBankSwatch } from '@/core/validation/banks';
import {
  filterAndSortLogins,
  getLoginBadge,
  getLoginPrimaryIdentifier,
  LoginDraft,
  LoginRecord,
} from '@/core/validation/logins';
import { useTheme } from '@/theme/ThemeContext';
import { radius, sizes, spacing, typography } from '@/theme/tokens';

export default function LoginsTabScreen() {
  const { colors, elevation, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const router = useRouter();
  const {
    logins,
    driveConnected,
    viewMode,
    addLogin,
    updateLogin,
    deleteLogin,
    togglePinLogin,
    toggleBackupCodeUsed,
    copySensitiveWithAutoClear,
    clipboardToast,
    lockVault,
  } = useVaultPreview();

  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'pinned'>('all');

  const [selectedLoginId, setSelectedLoginId] = useState<string | null>(null);
  const [menuLoginId, setMenuLoginId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingLogin, setEditingLogin] = useState<LoginRecord | null>(null);
  const [duplicateLogin, setDuplicateLogin] = useState<LoginRecord | null>(null);

  const hasPinnedMix = useMemo(
    () => logins.some((l) => l.pinned) && logins.some((l) => !l.pinned),
    [logins],
  );

  const visibleLogins = useMemo(
    () => filterAndSortLogins(logins, query, hasPinnedMix ? filter : 'all'),
    [logins, query, filter, hasPinnedMix],
  );

  const selectedLogin = useMemo(
    () => logins.find((l) => l.id === selectedLoginId) ?? null,
    [logins, selectedLoginId],
  );

  const menuLogin = useMemo(
    () => logins.find((l) => l.id === menuLoginId) ?? null,
    [logins, menuLoginId],
  );

  const copiedLabel = clipboardToast ? clipboardToast.replace(/ copied$/, '') : null;

  const openAddForm = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setEditingLogin(null);
    setDuplicateLogin(null);
    setFormOpen(true);
  };

  const openCardMenu = (record: LoginRecord) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setMenuLoginId(record.id);
  };

  const handleSaveLogin = (draft: LoginDraft, existingId: string | null) => {
    if (existingId) {
      updateLogin(existingId, draft);
    } else {
      addLogin(draft);
    }
    setFormOpen(false);
    setEditingLogin(null);
    setDuplicateLogin(null);
  };

  const handleCopyPassword = (record: LoginRecord) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    void copySensitiveWithAutoClear(record.password, `${record.platform} password`);
  };

  const menuActions: CardMenuAction[] = (() => {
    if (!menuLogin) return [];
    const identifier = getLoginPrimaryIdentifier(menuLogin);
    const list: CardMenuAction[] = [
      {
        id: 'copy-password',
        label: 'Copy password',
        icon: <Copy size={19} weight="regular" color={colors.text.primary} />,
        onPress: () => handleCopyPassword(menuLogin),
      },
    ];
    if (identifier) {
      list.push({
        id: 'copy-identifier',
        label: menuLogin.handle ? 'Copy username' : 'Copy email',
        icon: <User size={19} weight="regular" color={colors.text.primary} />,
        onPress: () => {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
          void copySensitiveWithAutoClear(
            identifier,
            `${menuLogin.platform} ${menuLogin.handle ? 'handle' : 'email'}`,
          );
        },
      });
    }
    list.push(
      {
        id: 'pin',
        label: menuLogin.pinned ? 'Unpin' : 'Pin to top',
        icon: (
          <PushPin
            size={19}
            weight={menuLogin.pinned ? 'fill' : 'regular'}
            color={menuLogin.pinned ? colors.text.brand : colors.text.primary}
          />
        ),
        tone: menuLogin.pinned ? 'brand' : 'default',
        onPress: () => togglePinLogin(menuLogin.id),
      },
      {
        id: 'edit',
        label: 'Edit',
        icon: <PencilSimple size={19} weight="regular" color={colors.text.primary} />,
        onPress: () => {
          setDuplicateLogin(null);
          setEditingLogin(menuLogin);
          setFormOpen(true);
        },
      },
      {
        id: 'duplicate',
        label: 'Duplicate',
        icon: <CopySimple size={19} weight="regular" color={colors.text.primary} />,
        onPress: () => {
          setEditingLogin(null);
          setDuplicateLogin(menuLogin);
          setFormOpen(true);
        },
      },
    );
    return list;
  })();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg.canvas }]} edges={['top']}>
      <TopHeader
        title="Logins"
        rightElement={
          <View style={styles.headerActions}>
            {logins.length > 0 ? (
              <Pressable
                onPress={() => {
                  setSearchOpen((prev) => {
                    if (prev) setQuery('');
                    return !prev;
                  });
                }}
                accessibilityRole="button"
                accessibilityLabel="Search logins"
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
          <View style={[styles.searchBox, { backgroundColor: colors.bg.surface }]}>
            <MagnifyingGlass size={18} weight="regular" color={colors.icon.default} />
            <TextInput
              autoFocus
              value={query}
              onChangeText={setQuery}
              placeholder="Search platform, @handle, or email"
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
        {visibleLogins.length === 0 ? (
          logins.length === 0 ? (
            <VaultEmptyState
              variant="circles"
              title="No logins yet"
              subtitle="Save handles, passwords, and 2FA codes out of plain notes."
              actionLabel="Add login"
              onAction={openAddForm}
            />
          ) : (
            <VaultEmptyState
              variant="search"
              title="No matching logins"
              subtitle="Try another platform, handle, or clear your search."
              actionLabel="Clear search"
              onAction={() => {
                setQuery('');
                setSearchOpen(false);
              }}
            />
          )
        ) : viewMode === 'grid' ? (
          <View style={styles.grid}>
            {visibleLogins.map((item) => (
              <LoginFolderCard
                key={item.id}
                record={item}
                onPress={() => setSelectedLoginId(item.id)}
                onLongPress={() => openCardMenu(item)}
              />
            ))}
          </View>
        ) : (
          <View style={{ gap: spacing[3] }}>
            {visibleLogins.map((item) => {
              const swatch = getBankSwatch(item.tint);
              const badgeBg = isLight ? swatch.folderLightFront : swatch.folderDarkFront;
              const isCopied = copiedLabel === `${item.platform} password`;
              const identifier = getLoginPrimaryIdentifier(item);

              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  onPress={() => setSelectedLoginId(item.id)}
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
                    <Text style={[typography.bodyStrong, { color: swatch.accent }]}>
                      {getLoginBadge(item)}
                    </Text>
                  </View>

                  <View style={{ flex: 1, gap: 2 }}>
                    <View style={styles.cardTitleRow}>
                      <Text numberOfLines={1} style={[typography.bodyStrong, { color: colors.text.primary }]}>
                        {item.platform}
                      </Text>
                      {item.pinned ? (
                        <PushPin size={13} weight="fill" color={swatch.accent} />
                      ) : null}
                      {item.twoFaType !== 'none' ? (
                        <ShieldCheck size={14} weight="fill" color={colors.status.successInk} />
                      ) : null}
                    </View>
                    <Text numberOfLines={1} style={[typography.label, { color: colors.text.secondary }]}>
                      {identifier}
                    </Text>
                  </View>

                  <ActionPill
                    label="Copy"
                    copied={isCopied}
                    onPress={() => handleCopyPassword(item)}
                  />
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>

      {logins.length > 0 ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add social login"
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

      <LoginDetailSheet
        record={selectedLogin}
        copiedFieldLabel={copiedLabel}
        onClose={() => setSelectedLoginId(null)}
        onEdit={(item) => {
          setSelectedLoginId(null);
          setDuplicateLogin(null);
          setEditingLogin(item);
          setFormOpen(true);
        }}
        onDelete={(id) => {
          deleteLogin(id);
          setSelectedLoginId(null);
        }}
        onTogglePin={togglePinLogin}
        onToggleCodeUsed={toggleBackupCodeUsed}
        onCopy={(val, label) => void copySensitiveWithAutoClear(val, label)}
      />

      <CardContextMenu
        visible={Boolean(menuLogin)}
        title={menuLogin?.platform ?? ''}
        subtitle={menuLogin ? getLoginPrimaryIdentifier(menuLogin) : ''}
        pinned={menuLogin?.pinned}
        accentColor={menuLogin ? getBankSwatch(menuLogin.tint).accent : undefined}
        actions={menuActions}
        onConfirmDelete={
          menuLogin
            ? () => {
                deleteLogin(menuLogin.id);
                setMenuLoginId(null);
              }
            : undefined
        }
        onClose={() => setMenuLoginId(null)}
      />

      <LoginFormSheet
        visible={formOpen}
        initialRecord={editingLogin}
        duplicateFrom={duplicateLogin}
        onClose={() => {
          setFormOpen(false);
          setEditingLogin(null);
          setDuplicateLogin(null);
        }}
        onSave={handleSaveLogin}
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
