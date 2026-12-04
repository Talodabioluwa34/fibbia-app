import React, { useEffect, useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import * as LocalAuthentication from 'expo-local-authentication';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  CaretDown,
  CaretRight,
  Check,
  CloudCheck,
  CloudSlash,
  DownloadSimple,
  Eye,
  EyeSlash,
  Fingerprint,
  Images,
  Info,
  Key,
  LockKey,
  LockSimple,
  MoonStars,
  PencilSimple,
  Scales,
  Scroll as ScrollIcon,
  ShareNetwork,
  ShieldCheck,
  SlidersHorizontal,
  SquaresFour,
  Sun,
  Trash,
  User,
  Vault,
  Vibrate,
  X,
} from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DriveManageSheet } from '@/components/DriveBackupSheet';
import {
  AboutFibbiaSheet,
  buildAppPolicyShareMessage,
  ChangePassphraseSheet,
  ChangePinSheet,
  DeleteVaultSheet,
  DownloadDataSheet,
  getAppVersion,
  LegalDocumentSheet,
} from '@/components/SettingsSheets';
import {
  ActionPill,
  StatusBanner,
  ToggleSwitch,
  VaultButton,
  VaultInput,
} from '@/components/ui';
import { useVaultPreview } from '@/core/state/VaultPreviewStore';
import { APP_CREATOR } from '@/core/validation/legal';
import { getBankInitials } from '@/core/validation/banks';
import { useTheme } from '@/theme/ThemeContext';
import { ColorModePreference, radius, spacing, typography } from '@/theme/tokens';

interface SettingsRowProps {
  icon: React.ReactNode;
  badgeColor: string;
  label: string;
  valueText?: string;
  danger?: boolean;
  isLast?: boolean;
  rightElement?: React.ReactNode;
  onPress?: () => void;
}

function SettingsRow({
  icon,
  badgeColor,
  label,
  valueText,
  danger = false,
  isLast = false,
  rightElement,
  onPress,
}: SettingsRowProps) {
  const { colors } = useTheme();

  return (
    <Pressable
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: pressed && onPress ? colors.bg.subtle : 'transparent',
        },
      ]}
    >
      <View style={styles.rowInner}>
        <View style={[styles.iconBadge, { backgroundColor: badgeColor }]}>{icon}</View>

        <View
          style={[
            styles.rowContent,
            !isLast
              ? {
                  borderBottomWidth: StyleSheet.hairlineWidth,
                  borderBottomColor: colors.border.default,
                }
              : null,
          ]}
        >
          <Text
            numberOfLines={1}
            style={[
              typography.bodyStrong,
              { color: danger ? colors.text.danger : colors.text.primary, flex: 1 },
            ]}
          >
            {label}
          </Text>

          {rightElement ? (
            rightElement
          ) : (
            <View style={styles.rowRight}>
              {valueText ? (
                <Text
                  numberOfLines={1}
                  style={[typography.label, { color: colors.text.tertiary }]}
                >
                  {valueText}
                </Text>
              ) : null}
              {onPress ? (
                <CaretRight size={15} weight="bold" color={colors.text.tertiary} />
              ) : null}
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
}

function SettingsGroup({
  label,
  children,
}: {
  label?: string;
  children: React.ReactNode;
}) {
  const { colors, elevation } = useTheme();

  return (
    <View style={styles.groupWrap}>
      {label ? (
        <Text style={[styles.groupLabel, typography.caption, { color: colors.text.tertiary }]}>
          {label}
        </Text>
      ) : null}
      <View
        style={[
          styles.groupCard,
          {
            backgroundColor: colors.bg.surface,
            boxShadow: elevation.card,
          },
        ]}
      >
        {children}
      </View>
    </View>
  );
}

export default function SettingsScreen() {
  const { colors, elevation, preference, setPreference, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const router = useRouter();
  const {
    hasVault,
    unlocked,
    banks,
    ids,
    logins,
    privateFolders,
    privateItems,
    masterPassphrase,
    vaultPin,
    privatePin,
    recoveryWords,
    profileName,
    profileAvatarUri,
    biometricsEnabled,
    hapticsEnabled,
    driveConnected,
    driveAccountEmail,
    driveLastBackupAt,
    driveIncludePrivate,
    legalAcceptedAt,
    viewMode,
    setProfile,
    setBiometricsEnabled,
    setHapticsEnabled,
    setMasterPassphrase,
    setVaultPin,
    setPrivatePin,
    setDriveIncludePrivate,
    connectGoogleDrive,
    triggerDriveBackup,
    disconnectGoogleDrive,
    acceptLegalPolicies,
    setViewMode,
    clearSampleItems,
    restoreSampleItems,
    lockVault,
    resetDemoOnboarding,
    deleteVaultAndWipeData,
    copySensitiveWithAutoClear,
    clipboardToast,
  } = useVaultPreview();

  const [showStickyTitle, setShowStickyTitle] = useState(false);
  const [bioBanner, setBioBanner] = useState<string | null>(null);
  const [previewExpanded, setPreviewExpanded] = useState(false);

  const [activeSheet, setActiveSheet] = useState<
    | null
    | 'profile'
    | 'summary'
    | 'recovery'
    | 'privacy'
    | 'appearance'
    | 'about'
    | 'drive'
    | 'changeVaultPin'
    | 'changePrivatePin'
    | 'changePassphrase'
    | 'downloadData'
    | 'deleteVault'
  >(null);
  const [legalDocType, setLegalDocType] = useState<'privacy' | 'license' | null>(null);

  const [draftName, setDraftName] = useState(profileName);
  const [draftAvatar, setDraftAvatar] = useState<string | null>(profileAvatarUri);
  const [recoveryRevealed, setRecoveryRevealed] = useState(false);

  useEffect(() => {
    if (hasVault && !unlocked) {
      router.replace('/lock');
    }
  }, [hasVault, unlocked, router]);

  if (hasVault && !unlocked) {
    return null;
  }

  const appVersion = getAppVersion();
  const hasCustomName =
    profileName.trim().length > 0 && profileName.trim() !== 'Personal Vault';
  const initials = hasCustomName ? getBankInitials(profileName) : '';
  const totalItems = banks.length + ids.length + logins.length + privateItems.length;
  const totalPhotos =
    banks.reduce((sum, b) => sum + (b.photos?.length ?? 0), 0) +
    ids.reduce((sum, i) => sum + (i.photos?.length ?? 0), 0);

  const handleShareAppPolicy = () => {
    triggerHaptic();
    void Share.share({
      message: buildAppPolicyShareMessage(appVersion),
    }).catch(() => {});
  };

  const hasAnyItems = totalItems > 0;
  const wordsCopied = clipboardToast === 'Recovery key copied';

  const triggerHaptic = () => {
    if (!hapticsEnabled) return;
    void Haptics.selectionAsync().catch(() => {});
  };

  const openEditProfile = () => {
    triggerHaptic();
    setDraftName(profileName === 'Personal Vault' ? '' : profileName);
    setDraftAvatar(profileAvatarUri);
    setActiveSheet('profile');
  };

  const pickAvatarPhoto = async () => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
      });
      if (!res.canceled && res.assets?.[0]?.uri) {
        setDraftAvatar(res.assets[0].uri);
      }
    } catch {
      // Ignore picker cancel/error cleanly
    }
  };

  const testAndToggleBiometrics = async () => {
    triggerHaptic();
    if (biometricsEnabled) {
      setBiometricsEnabled(false);
      setBioBanner('Biometric quick unlock paused. Passphrase / PIN still active.');
      return;
    }
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      if (!hasHardware || !enrolled) {
        setBioBanner('Device has no enrolled fingerprint or Face ID sensor.');
        return;
      }
      const res = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Verify Fibbia hardware biometrics',
      });
      if (res.success) {
        setBiometricsEnabled(true);
        setBioBanner('Biometric quick unlock enabled.');
      } else {
        setBioBanner('Biometric check canceled.');
      }
    } catch (err) {
      setBioBanner(err instanceof Error ? err.message : 'Biometric check unavailable.');
    }
  };

  const cycleLayout = () => {
    triggerHaptic();
    setViewMode(viewMode === 'grid' ? 'list' : 'grid');
  };

  const handleLockNow = () => {
    triggerHaptic();
    lockVault();
    router.replace('/lock');
  };

  const replaySplash = () => {
    triggerHaptic();
    resetDemoOnboarding();
    router.replace('/');
  };

  const appearanceLabel =
    preference === 'dark' ? 'Dark' : preference === 'light' ? 'Light' : 'System';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg.canvas }]} edges={['top', 'bottom']}>
      {/* Sticky top bar */}
      <View style={styles.topNav}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Close profile"
          style={[styles.navBtn, { backgroundColor: colors.bg.surface }]}
        >
          <ArrowLeft size={19} weight="bold" color={colors.text.primary} />
        </Pressable>

        <Text
          numberOfLines={1}
          style={[
            typography.section,
            {
              color: colors.text.primary,
              opacity: showStickyTitle ? 1 : 0,
              flex: 1,
              textAlign: 'center',
            },
          ]}
        >
          {profileName}
        </Text>

        <Pressable
          onPress={openEditProfile}
          accessibilityRole="button"
          accessibilityLabel="Edit profile"
          style={[styles.navBtn, { backgroundColor: colors.bg.surface }]}
        >
          <PencilSimple size={17} weight="regular" color={colors.icon.default} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={(e) => {
          const y = e.nativeEvent.contentOffset.y;
          if (y > 76 && !showStickyTitle) setShowStickyTitle(true);
          else if (y <= 76 && showStickyTitle) setShowStickyTitle(false);
        }}
      >
        {/* Centered Profile Identity Hero */}
        <View style={styles.heroBlock}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Edit vault avatar"
            onPress={openEditProfile}
            style={styles.avatarWrap}
          >
            <View
              style={[
                styles.avatarCircle,
                {
                  backgroundColor: isLight ? colors.bg.surface : colors.bg.surfaceElevated,
                  boxShadow: elevation.card,
                },
              ]}
            >
              <View style={styles.avatarClip}>
                {profileAvatarUri ? (
                  <Image
                    source={{ uri: profileAvatarUri }}
                    style={styles.avatarImg}
                    resizeMode="cover"
                  />
                ) : initials ? (
                  <Text style={[typography.display, { color: colors.text.brand }]}>
                    {initials}
                  </Text>
                ) : (
                  <User size={34} weight="bold" color={colors.text.primary} />
                )}
              </View>
            </View>

            <View
              style={[
                styles.avatarBadge,
                {
                  backgroundColor: driveConnected
                    ? colors.status.successInk
                    : colors.bg.brand,
                  borderColor: colors.bg.canvas,
                },
              ]}
            >
              {driveConnected ? (
                <CloudCheck size={12} weight="fill" color="#FFFFFF" />
              ) : (
                <LockSimple size={11} weight="fill" color="#0A0A0B" />
              )}
            </View>
          </Pressable>

          <Text style={[typography.title, { color: colors.text.primary, textAlign: 'center' }]}>
            {profileName}
          </Text>
          <Text style={[typography.label, { color: colors.text.tertiary, textAlign: 'center' }]}>
            {driveConnected
              ? `Google Drive backup · ${totalItems} ${totalItems === 1 ? 'item' : 'items'}`
              : `Local vault · ${totalItems} ${totalItems === 1 ? 'item' : 'items'}`}
          </Text>
        </View>

        {bioBanner ? <StatusBanner tone="info" message={bioBanner} /> : null}

        {/* Group 1: Vault Identity */}
        <SettingsGroup>
          <SettingsRow
            badgeColor="#2F6FED"
            icon={<PencilSimple size={16} weight="fill" color="#FFFFFF" />}
            label="Edit Profile"
            valueText={hasCustomName ? profileName : 'Set name'}
            onPress={openEditProfile}
          />
          <SettingsRow
            badgeColor={driveConnected ? '#198754' : '#D97706'}
            icon={
              driveConnected ? (
                <CloudCheck size={16} weight="fill" color="#FFFFFF" />
              ) : (
                <CloudSlash size={16} weight="bold" color="#FFFFFF" />
              )
            }
            label="Google Drive Backup"
            valueText={driveConnected ? (driveAccountEmail ?? 'Connected') : 'Off'}
            onPress={() => {
              triggerHaptic();
              setActiveSheet('drive');
            }}
          />
          <SettingsRow
            badgeColor="#A17420"
            icon={<Vault size={16} weight="fill" color="#FFFFFF" />}
            label="Vault Summary"
            valueText={`${totalItems} items`}
            isLast
            onPress={() => {
              triggerHaptic();
              setActiveSheet('summary');
            }}
          />
        </SettingsGroup>

        {/* Group 2: Security */}
        <SettingsGroup label="SECURITY">
          <SettingsRow
            badgeColor="#7C4DFF"
            icon={<Fingerprint size={16} weight="bold" color="#FFFFFF" />}
            label="Biometrics & Unlock"
            valueText={biometricsEnabled ? 'Active' : 'Off'}
            onPress={() => void testAndToggleBiometrics()}
          />
          <SettingsRow
            badgeColor="#2F6FED"
            icon={<LockSimple size={16} weight="fill" color="#FFFFFF" />}
            label="Change Login PIN"
            valueText={vaultPin ? '6-digit PIN' : 'Set PIN'}
            onPress={() => {
              triggerHaptic();
              setActiveSheet('changeVaultPin');
            }}
          />
          <SettingsRow
            badgeColor="#A17420"
            icon={<Key size={16} weight="fill" color="#FFFFFF" />}
            label="Change Master Passphrase"
            valueText={masterPassphrase ? 'Configured' : 'Set phrase'}
            onPress={() => {
              triggerHaptic();
              setActiveSheet('changePassphrase');
            }}
          />
          <SettingsRow
            badgeColor="#E8590C"
            icon={<LockKey size={16} weight="fill" color="#FFFFFF" />}
            label="Change Private Space PIN"
            valueText={privatePin ? 'Configured' : 'Not set'}
            onPress={() => {
              triggerHaptic();
              setActiveSheet('changePrivatePin');
            }}
          />
          <SettingsRow
            badgeColor="#198754"
            icon={<Key size={16} weight="fill" color="#FFFFFF" />}
            label="Recovery Key"
            valueText="12 words"
            onPress={() => {
              triggerHaptic();
              setRecoveryRevealed(false);
              setActiveSheet('recovery');
            }}
          />
          <SettingsRow
            badgeColor="#5C6270"
            icon={<ShieldCheck size={16} weight="fill" color="#FFFFFF" />}
            label="Block Screenshots"
            isLast
            rightElement={
              <ToggleSwitch
                value
                locked
                accessibilityLabel="Screen capture protection locked on"
              />
            }
          />
        </SettingsGroup>

        {/* Group 3: Preferences */}
        <SettingsGroup label="PREFERENCES">
          <SettingsRow
            badgeColor="#2F6FED"
            icon={<SquaresFour size={16} weight="fill" color="#FFFFFF" />}
            label="Folder Layout"
            valueText={viewMode === 'grid' ? 'Folder grid' : 'List'}
            onPress={cycleLayout}
          />
          <SettingsRow
            badgeColor="#6D4AFF"
            icon={
              resolvedMode === 'dark' ? (
                <MoonStars size={16} weight="fill" color="#FFFFFF" />
              ) : (
                <Sun size={16} weight="fill" color="#FFFFFF" />
              )
            }
            label="Appearance"
            valueText={appearanceLabel}
            onPress={() => {
              triggerHaptic();
              setActiveSheet('appearance');
            }}
          />
          <SettingsRow
            badgeColor="#D9480F"
            icon={<Vibrate size={16} weight="fill" color="#FFFFFF" />}
            label="Haptics"
            isLast
            rightElement={
              <ToggleSwitch
                value={hapticsEnabled}
                onValueChange={(next) => {
                  setHapticsEnabled(next);
                  if (next) void Haptics.selectionAsync().catch(() => {});
                }}
                accessibilityLabel="Toggle haptic feedback"
              />
            }
          />
        </SettingsGroup>

        {/* Group 4: Privacy, Data & Legal */}
        <SettingsGroup label="PRIVACY, DATA & LEGAL">
          <SettingsRow
            badgeColor="#198754"
            icon={<ShieldCheck size={16} weight="fill" color="#FFFFFF" />}
            label="Privacy & Encryption"
            valueText="On-device"
            onPress={() => {
              triggerHaptic();
              setActiveSheet('privacy');
            }}
          />
          <SettingsRow
            badgeColor="#2B6CB0"
            icon={<ScrollIcon size={16} weight="fill" color="#FFFFFF" />}
            label="Privacy Policy"
            valueText={legalAcceptedAt ? 'Agreed' : 'Agree needed'}
            onPress={() => {
              triggerHaptic();
              setLegalDocType('privacy');
            }}
          />
          <SettingsRow
            badgeColor="#7C4DFF"
            icon={<Scales size={16} weight="fill" color="#FFFFFF" />}
            label="Terms & License"
            valueText={legalAcceptedAt ? 'Proprietary' : 'Agree needed'}
            onPress={() => {
              triggerHaptic();
              setLegalDocType('license');
            }}
          />
          <SettingsRow
            badgeColor="#D97706"
            icon={<DownloadSimple size={16} weight="bold" color="#FFFFFF" />}
            label="Download Personal Information"
            valueText="JSON export"
            onPress={() => {
              triggerHaptic();
              setActiveSheet('downloadData');
            }}
          />
          <SettingsRow
            badgeColor="#5C6270"
            icon={<ShareNetwork size={16} weight="bold" color="#FFFFFF" />}
            label="Share App & Policy"
            isLast
            onPress={handleShareAppPolicy}
          />
        </SettingsGroup>

        {/* Group 5: About & Vault */}
        <SettingsGroup label="ABOUT & VAULT">
          <SettingsRow
            badgeColor="#2F6FED"
            icon={<Info size={16} weight="fill" color="#FFFFFF" />}
            label="About Fibbia"
            valueText={`v${appVersion} · ${APP_CREATOR}`}
            onPress={() => {
              triggerHaptic();
              setActiveSheet('about');
            }}
          />
          <SettingsRow
            badgeColor="#FF8232"
            icon={<LockSimple size={16} weight="fill" color="#0A0A0B" />}
            label="Lock Vault Now"
            onPress={handleLockNow}
          />
          <SettingsRow
            badgeColor="#6E6A63"
            icon={<SlidersHorizontal size={16} weight="bold" color="#FFFFFF" />}
            label="Preview & Demo Tools"
            rightElement={
              <CaretDown
                size={15}
                weight="bold"
                color={colors.text.tertiary}
                style={{ transform: [{ rotate: previewExpanded ? '180deg' : '0deg' }] }}
              />
            }
            onPress={() => {
              triggerHaptic();
              setPreviewExpanded((prev) => !prev);
            }}
          />
          <SettingsRow
            badgeColor="#C42B2B"
            icon={<Trash size={16} weight="bold" color="#FFFFFF" />}
            label="Delete Vault & Wipe Data"
            danger
            isLast
            onPress={() => {
              triggerHaptic();
              setActiveSheet('deleteVault');
            }}
          />
        </SettingsGroup>

        {previewExpanded ? (
          <View style={styles.previewPanel}>
            <VaultButton
              label={
                hasAnyItems ? 'Preview empty states (Clear items)' : 'Restore sample Banks & IDs'
              }
              variant="secondary"
              onPress={hasAnyItems ? clearSampleItems : restoreSampleItems}
            />
            <VaultButton
              label="Replay Splash & Onboarding Flow"
              variant="ghost"
              onPress={replaySplash}
            />
          </View>
        ) : null}

        <Text style={[styles.versionFoot, typography.caption, { color: colors.text.tertiary }]}>
          Fibbia Vault v{appVersion} · Built by {APP_CREATOR}
        </Text>
      </ScrollView>

      {/* Edit Profile Sheet */}
      <Modal
        visible={activeSheet === 'profile'}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveSheet(null)}
      >
        <Pressable
          style={[styles.modalScrim, { backgroundColor: colors.bg.scrim }]}
          onPress={() => setActiveSheet(null)}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={[
              styles.modalSheet,
              { backgroundColor: colors.bg.surfaceElevated, boxShadow: elevation.sheet },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={[typography.section, { color: colors.text.primary }]}>
                Edit Vault Profile
              </Text>
              <Pressable
                onPress={() => setActiveSheet(null)}
                accessibilityRole="button"
                style={[styles.closeCircle, { backgroundColor: colors.bg.subtle }]}
              >
                <X size={16} weight="bold" color={colors.icon.default} />
              </Pressable>
            </View>

            <View style={styles.avatarEditorRow}>
              <View
                style={[
                  styles.avatarPreviewSmall,
                  { backgroundColor: colors.bg.subtle },
                ]}
              >
                {draftAvatar ? (
                  <Image source={{ uri: draftAvatar }} style={styles.avatarPreviewImg} />
                ) : draftName.trim() ? (
                  <Text style={[typography.title, { color: colors.text.brand }]}>
                    {getBankInitials(draftName)}
                  </Text>
                ) : (
                  <User size={24} weight="bold" color={colors.icon.default} />
                )}
              </View>

              <View style={styles.avatarBtnCol}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => void pickAvatarPhoto()}
                  style={[styles.inlineChipBtn, { backgroundColor: colors.bg.subtle }]}
                >
                  <Images size={16} weight="regular" color={colors.text.primary} />
                  <Text style={[typography.label, { color: colors.text.primary }]}>
                    {draftAvatar ? 'Change photo' : 'Choose photo'}
                  </Text>
                </Pressable>
                {draftAvatar ? (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => setDraftAvatar(null)}
                    style={styles.removeAvatarHit}
                  >
                    <Text style={[typography.caption, { color: colors.text.danger }]}>
                      Remove photo
                    </Text>
                  </Pressable>
                ) : null}
              </View>
            </View>

            <VaultInput
              label="Display name"
              autoCapitalize="words"
              placeholder="e.g. Jordan Okafor"
              value={draftName}
              onChangeText={setDraftName}
            />

            <VaultButton
              label="Save profile"
              onPress={() => {
                setProfile({ name: draftName, avatarUri: draftAvatar });
                setActiveSheet(null);
              }}
            />
          </Pressable>
        </Pressable>
      </Modal>

      {/* Appearance Picker Sheet */}
      <Modal
        visible={activeSheet === 'appearance'}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveSheet(null)}
      >
        <Pressable
          style={[styles.modalScrim, { backgroundColor: colors.bg.scrim }]}
          onPress={() => setActiveSheet(null)}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={[
              styles.modalSheet,
              { backgroundColor: colors.bg.surfaceElevated, boxShadow: elevation.sheet },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={[typography.section, { color: colors.text.primary }]}>Appearance</Text>
              <Pressable
                onPress={() => setActiveSheet(null)}
                accessibilityRole="button"
                style={[styles.closeCircle, { backgroundColor: colors.bg.subtle }]}
              >
                <X size={16} weight="bold" color={colors.icon.default} />
              </Pressable>
            </View>

            <View style={{ gap: spacing[2] }}>
              {(['dark', 'light', 'system'] as ColorModePreference[]).map((modeOption) => {
                const selected = preference === modeOption;
                return (
                  <Pressable
                    key={modeOption}
                    accessibilityRole="button"
                    onPress={() => {
                      triggerHaptic();
                      setPreference(modeOption);
                      setActiveSheet(null);
                    }}
                    style={[
                      styles.optionRow,
                      {
                        backgroundColor: selected ? colors.bg.brandSubtle : colors.bg.subtle,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        typography.bodyStrong,
                        {
                          color: selected ? colors.text.brand : colors.text.primary,
                          textTransform: 'capitalize',
                        },
                      ]}
                    >
                      {modeOption === 'system' ? 'Match system' : `${modeOption} mode`}
                    </Text>
                    {selected ? <Check size={17} weight="bold" color={colors.text.brand} /> : null}
                  </Pressable>
                );
              })}
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Vault Summary Sheet */}
      <Modal
        visible={activeSheet === 'summary'}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveSheet(null)}
      >
        <Pressable
          style={[styles.modalScrim, { backgroundColor: colors.bg.scrim }]}
          onPress={() => setActiveSheet(null)}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={[
              styles.modalSheet,
              { backgroundColor: colors.bg.surfaceElevated, boxShadow: elevation.sheet },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={[typography.section, { color: colors.text.primary }]}>Vault Summary</Text>
              <Pressable
                onPress={() => setActiveSheet(null)}
                accessibilityRole="button"
                style={[styles.closeCircle, { backgroundColor: colors.bg.subtle }]}
              >
                <X size={16} weight="bold" color={colors.icon.default} />
              </Pressable>
            </View>

            <View style={styles.summaryGrid}>
              {[
                { label: 'Banks', count: banks.length },
                { label: 'IDs', count: ids.length },
                { label: 'Logins', count: logins.length },
                { label: 'Private', count: privateItems.length },
                { label: 'Scans', count: totalPhotos },
              ].map((stat) => (
                <View
                  key={stat.label}
                  style={[styles.statBox, { backgroundColor: colors.bg.subtle }]}
                >
                  <Text style={[typography.title, { color: colors.text.primary }]}>
                    {stat.count}
                  </Text>
                  <Text style={[typography.caption, { color: colors.text.secondary }]}>
                    {stat.label}
                  </Text>
                </View>
              ))}
            </View>

            <Text style={[typography.label, { color: colors.text.secondary }]}>
              {driveConnected
                ? 'Google Drive encrypted sync is turned on.'
                : 'Backup is off — everything is stored locally on this device only.'}
            </Text>

            <VaultButton label="Done" variant="secondary" onPress={() => setActiveSheet(null)} />
          </Pressable>
        </Pressable>
      </Modal>

      {/* Recovery Key Sheet */}
      <Modal
        visible={activeSheet === 'recovery'}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveSheet(null)}
      >
        <Pressable
          style={[styles.modalScrim, { backgroundColor: colors.bg.scrim }]}
          onPress={() => setActiveSheet(null)}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={[
              styles.modalSheet,
              { backgroundColor: colors.bg.surfaceElevated, boxShadow: elevation.sheet },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={[typography.section, { color: colors.text.primary }]}>Recovery Key</Text>
              <Pressable
                onPress={() => setActiveSheet(null)}
                accessibilityRole="button"
                style={[styles.closeCircle, { backgroundColor: colors.bg.subtle }]}
              >
                <X size={16} weight="bold" color={colors.icon.default} />
              </Pressable>
            </View>

            <Text style={[typography.label, { color: colors.text.secondary }]}>
              Keep these 12 words offline. Anyone with this phrase and your passphrase can recover your vault.
            </Text>

            <View style={[styles.wordsCard, { backgroundColor: colors.bg.subtle }]}>
              <View style={styles.wordsToolbar}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setRecoveryRevealed((prev) => !prev)}
                  style={[styles.wordActionPill, { backgroundColor: colors.bg.surface }]}
                >
                  {recoveryRevealed ? (
                    <EyeSlash size={15} weight="regular" color={colors.icon.default} />
                  ) : (
                    <Eye size={15} weight="regular" color={colors.text.brand} />
                  )}
                  <Text style={[typography.caption, { color: colors.text.primary }]}>
                    {recoveryRevealed ? 'Hide words' : 'Reveal words'}
                  </Text>
                </Pressable>

                <ActionPill
                  label="Copy"
                  copied={wordsCopied}
                  onPress={() => {
                    void copySensitiveWithAutoClear(recoveryWords.join(' '), 'Recovery key');
                  }}
                />
              </View>

              <View style={styles.wordsGrid}>
                {recoveryWords.map((word, idx) => (
                  <View
                    key={`${idx}-${word}`}
                    style={[styles.wordPill, { backgroundColor: colors.bg.surface }]}
                  >
                    <Text style={[typography.caption, { color: colors.text.tertiary }]}>
                      {idx + 1}.
                    </Text>
                    <Text style={[typography.monoSecret, { color: colors.text.primary }]}>
                      {recoveryRevealed ? word : '••••'}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            <VaultButton label="Close" variant="secondary" onPress={() => setActiveSheet(null)} />
          </Pressable>
        </Pressable>
      </Modal>

      {/* Privacy & Encryption Sheet */}
      <Modal
        visible={activeSheet === 'privacy'}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveSheet(null)}
      >
        <Pressable
          style={[styles.modalScrim, { backgroundColor: colors.bg.scrim }]}
          onPress={() => setActiveSheet(null)}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={[
              styles.modalSheet,
              { backgroundColor: colors.bg.surfaceElevated, boxShadow: elevation.sheet },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={[typography.section, { color: colors.text.primary }]}>
                Privacy & Encryption
              </Text>
              <Pressable
                onPress={() => setActiveSheet(null)}
                accessibilityRole="button"
                style={[styles.closeCircle, { backgroundColor: colors.bg.subtle }]}
              >
                <X size={16} weight="bold" color={colors.icon.default} />
              </Pressable>
            </View>

            <View style={{ gap: spacing[3] }}>
              <Text style={[typography.body, { color: colors.text.secondary }]}>
                • All secrets, card scans, and ID images stay encrypted on your device with zero Fibbia server storage.
              </Text>
              <Text style={[typography.body, { color: colors.text.secondary }]}>
                • Google Drive backup (when enabled) stores only an encrypted vault blob locked by your master key.
              </Text>
              <Text style={[typography.body, { color: colors.text.secondary }]}>
                • Screenshot capture blocking stays active and Private Space wipes memory the moment you leave the tab.
              </Text>
            </View>

            <VaultButton label="Got it" variant="secondary" onPress={() => setActiveSheet(null)} />
          </Pressable>
        </Pressable>
      </Modal>

      <LegalDocumentSheet
        visible={legalDocType !== null}
        docType={legalDocType}
        acceptedAt={legalAcceptedAt}
        onAccept={acceptLegalPolicies}
        onClose={() => setLegalDocType(null)}
      />

      <AboutFibbiaSheet
        visible={activeSheet === 'about'}
        onOpenPolicy={(docType) => setLegalDocType(docType)}
        onSharePolicy={handleShareAppPolicy}
        onClose={() => setActiveSheet(null)}
      />

      <ChangePinSheet
        visible={activeSheet === 'changeVaultPin' || activeSheet === 'changePrivatePin'}
        mode={
          activeSheet === 'changeVaultPin'
            ? 'vault'
            : activeSheet === 'changePrivatePin'
              ? 'private'
              : null
        }
        currentPin={activeSheet === 'changeVaultPin' ? vaultPin : privatePin}
        otherPin={activeSheet === 'changeVaultPin' ? privatePin : vaultPin}
        onSavePin={(nextPin) => {
          if (activeSheet === 'changeVaultPin') {
            setVaultPin(nextPin);
            setBioBanner('Login PIN updated.');
          } else {
            setPrivatePin(nextPin);
            setBioBanner('Private Space PIN updated.');
          }
        }}
        onClose={() => setActiveSheet(null)}
      />

      <ChangePassphraseSheet
        visible={activeSheet === 'changePassphrase'}
        currentPassphrase={masterPassphrase}
        onSavePassphrase={(nextPass) => {
          setMasterPassphrase(nextPass);
          setBioBanner('Master passphrase updated.');
        }}
        onClose={() => setActiveSheet(null)}
      />

      <DownloadDataSheet
        visible={activeSheet === 'downloadData'}
        vaultPin={vaultPin}
        profileName={profileName}
        driveConnected={driveConnected}
        biometricsEnabled={biometricsEnabled}
        legalAcceptedAt={legalAcceptedAt}
        banks={banks}
        ids={ids}
        logins={logins}
        privateFolders={privateFolders}
        privateItems={privateItems}
        onClose={() => setActiveSheet(null)}
      />

      <DeleteVaultSheet
        visible={activeSheet === 'deleteVault'}
        totalItems={totalItems}
        onDownloadFirst={() => setActiveSheet('downloadData')}
        onConfirmDelete={() => {
          deleteVaultAndWipeData();
          router.replace('/');
        }}
        onClose={() => setActiveSheet(null)}
      />

      <DriveManageSheet
        visible={activeSheet === 'drive'}
        driveConnected={driveConnected}
        driveAccountEmail={driveAccountEmail}
        driveLastBackupAt={driveLastBackupAt}
        driveIncludePrivate={driveIncludePrivate}
        counts={{
          banks: banks.length,
          ids: ids.length,
          logins: logins.length,
          privateItems: privateItems.length,
        }}
        onConnectAccount={(email) => connectGoogleDrive(email)}
        onBackupNow={() => triggerDriveBackup()}
        onToggleIncludePrivate={setDriveIncludePrivate}
        onDisconnect={() => {
          disconnectGoogleDrive();
          setBioBanner('Google Drive sync paused. Local vault unchanged.');
        }}
        onClose={() => setActiveSheet(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  topNav: {
    height: 52,
    paddingHorizontal: spacing[4],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[3],
  },
  navBtn: {
    width: 38,
    height: 38,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[12],
    gap: spacing[5],
  },
  heroBlock: {
    alignItems: 'center',
    paddingTop: spacing[2],
    paddingBottom: spacing[1],
    gap: spacing[1],
  },
  avatarWrap: {
    position: 'relative',
    marginBottom: spacing[2],
  },
  avatarCircle: {
    width: 84,
    height: 84,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarClip: {
    width: 84,
    height: 84,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImg: {
    width: 84,
    height: 84,
  },
  avatarBadge: {
    position: 'absolute',
    right: -1,
    bottom: -1,
    width: 26,
    height: 26,
    borderRadius: radius.full,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  groupWrap: {
    gap: spacing[2],
  },
  groupLabel: {
    paddingLeft: spacing[2],
    letterSpacing: 0.6,
  },
  groupCard: {
    borderRadius: radius.xl,
    overflow: 'hidden',
  },
  row: {
    paddingLeft: spacing[4],
  },
  rowInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  },
  iconBadge: {
    width: 30,
    height: 30,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowContent: {
    flex: 1,
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingRight: spacing[4],
    gap: spacing[3],
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[1],
    flexShrink: 1,
  },
  previewPanel: {
    gap: spacing[2],
  },
  versionFoot: {
    textAlign: 'center',
    marginTop: spacing[1],
  },
  modalScrim: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing[4],
    paddingTop: spacing[5],
    paddingBottom: spacing[8],
    gap: spacing[4],
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  closeCircle: {
    width: 34,
    height: 34,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarEditorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[4],
  },
  avatarPreviewSmall: {
    width: 64,
    height: 64,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarPreviewImg: {
    width: 64,
    height: 64,
  },
  avatarBtnCol: {
    flex: 1,
    gap: spacing[2],
    alignItems: 'flex-start',
  },
  inlineChipBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    paddingHorizontal: spacing[3],
    paddingVertical: 8,
    borderRadius: radius.full,
  },
  removeAvatarHit: {
    paddingLeft: 4,
  },
  optionRow: {
    minHeight: 50,
    borderRadius: radius.md,
    paddingHorizontal: spacing[4],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryGrid: {
    flexDirection: 'row',
    gap: spacing[2],
  },
  statBox: {
    flex: 1,
    borderRadius: radius.md,
    paddingVertical: spacing[3],
    alignItems: 'center',
    gap: 2,
  },
  wordsCard: {
    borderRadius: radius.lg,
    padding: spacing[3],
    gap: spacing[3],
  },
  wordsToolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  wordActionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing[3],
    paddingVertical: 7,
    borderRadius: radius.full,
  },
  wordsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[2],
  },
  wordPill: {
    width: '31%',
    borderRadius: radius.sm,
    paddingHorizontal: spacing[2],
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
});
