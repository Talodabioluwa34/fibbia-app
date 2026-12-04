import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import {
  CaretRight,
  CloudArrowUp,
  CloudCheck,
  CloudSlash,
  LockSimple,
  ShieldCheck,
  UserCircle,
  WarningCircle,
  X,
} from 'phosphor-react-native';
import { StatusBanner, ToggleSwitch, VaultButton, VaultInput } from '@/components/ui';
import {
  DEMO_GOOGLE_ACCOUNTS,
  DriveAccountOption,
  DriveConnectOutcome,
  estimateEncryptedBackupSize,
  validateGoogleEmail,
} from '@/core/validation/driveSync';
import { useTheme } from '@/theme/ThemeContext';
import { radius, spacing, typography } from '@/theme/tokens';

function formatBackupTime(timestamp: number | null): string {
  if (!timestamp) return 'Not backed up yet';
  return `Last synced at ${new Date(timestamp).toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  })}`;
}

// ---------------------------------------------------------------------------
// 1. Guided Connect Google Drive Sheet (Onboarding + Settings Switch Account)
// ---------------------------------------------------------------------------

interface DriveConnectSheetProps {
  visible: boolean;
  allowExistingConflict?: boolean;
  onConnected: (email: string) => void;
  onSwitchToRestore?: () => void;
  onCancel: () => void;
}

export function DriveConnectSheet(props: DriveConnectSheetProps) {
  if (!props.visible) return null;
  return <DriveConnectSheetInner {...props} />;
}

function DriveConnectSheetInner({
  allowExistingConflict = false,
  onConnected,
  onSwitchToRestore,
  onCancel,
}: DriveConnectSheetProps) {
  const { colors, elevation, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const tileBg = isLight ? colors.bg.subtle : colors.bg.surface;

  const [stage, setStage] = useState<
    'pick' | 'customEmail' | 'connecting' | 'conflict' | 'error'
  >('pick');
  const [simulatedOutcome, setSimulatedOutcome] =
    useState<DriveConnectOutcome>('success');
  const [selectedAccount, setSelectedAccount] =
    useState<DriveAccountOption | null>(null);
  const [customEmail, setCustomEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorReason, setErrorReason] = useState('');

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const timer2Ref = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (timer2Ref.current) clearTimeout(timer2Ref.current);
    };
  }, []);

  const beginConnection = (account: DriveAccountOption) => {
    setSelectedAccount(account);
    setStage('connecting');
    setStatusMessage(`Authorizing ${account.email}...`);

    if (timerRef.current) clearTimeout(timerRef.current);
    if (timer2Ref.current) clearTimeout(timer2Ref.current);

    timerRef.current = setTimeout(() => {
      if (simulatedOutcome === 'canceled') {
        void Haptics.selectionAsync().catch(() => {});
        onCancel();
        return;
      }
      if (simulatedOutcome === 'offline') {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
        setErrorReason(
          'No internet connection detected. Check your network and try again, or continue storing locally.',
        );
        setStage('error');
        return;
      }
      if (simulatedOutcome === 'permissionDenied') {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
        setErrorReason(
          'Google Drive app-folder access was declined. Fibbia needs hidden appDataFolder access only to save your encrypted vault.',
        );
        setStage('error');
        return;
      }

      if (allowExistingConflict && account.hasExistingBackup) {
        void Haptics.selectionAsync().catch(() => {});
        setStage('conflict');
        return;
      }

      setStatusMessage('Encrypting vault snapshot before upload...');
      timer2Ref.current = setTimeout(() => {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        onConnected(account.email);
      }, 360);
    }, 450);
  };

  const handleSubmitCustomEmail = () => {
    const check = validateGoogleEmail(customEmail);
    if (!check.valid) {
      setEmailError(check.error);
      return;
    }
    setEmailError(null);
    beginConnection({
      email: check.normalized,
      displayName: 'Google Account',
      hasExistingBackup: false,
    });
  };

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onCancel}>
      <Pressable
        style={[styles.backdropBottom, { backgroundColor: colors.bg.scrim }]}
        onPress={stage === 'connecting' ? undefined : onCancel}
      >
        <Pressable
          onPress={(e) => e.stopPropagation()}
          style={[
            styles.sheetCard,
            { backgroundColor: colors.bg.surfaceElevated, boxShadow: elevation.sheet },
          ]}
        >
          {/* Header */}
          <View style={styles.sheetHeaderRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[3], flex: 1 }}>
              <View style={[styles.headerBadgeIcon, { backgroundColor: colors.bg.brandSubtle }]}>
                <CloudArrowUp size={20} weight="fill" color={colors.text.brand} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[typography.section, { color: colors.text.primary }]} numberOfLines={1}>
                  Connect Google Drive
                </Text>
                <Text style={[typography.caption, { color: colors.text.secondary }]} numberOfLines={1}>
                  Isolated app folder · Zero-knowledge encryption
                </Text>
              </View>
            </View>
            {stage !== 'connecting' ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Cancel Google Drive setup"
                hitSlop={8}
                onPress={onCancel}
                style={[styles.iconCircle, { backgroundColor: tileBg }]}
              >
                <X size={16} weight="bold" color={colors.icon.default} />
              </Pressable>
            ) : null}
          </View>

          {stage === 'pick' ? (
            <>
              <View style={[styles.scopeBox, { backgroundColor: tileBg }]}>
                <ShieldCheck size={18} weight="fill" color={colors.status.successInk} />
                <Text style={[typography.caption, { color: colors.text.secondary, flex: 1 }]}>
                  Fibbia only requests access to its hidden <Text style={{ fontWeight: '700' }}>appDataFolder</Text>. It cannot view your Drive photos, docs, or other files.
                </Text>
              </View>

              <View style={{ gap: spacing[2] }}>
                {DEMO_GOOGLE_ACCOUNTS.map((acct) => (
                  <Pressable
                    key={acct.email}
                    accessibilityRole="button"
                    onPress={() => beginConnection(acct)}
                    style={({ pressed }) => [
                      styles.accountRow,
                      { backgroundColor: tileBg, opacity: pressed ? 0.85 : 1 },
                    ]}
                  >
                    <UserCircle size={28} weight="duotone" color={colors.text.brand} />
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={[typography.bodyStrong, { color: colors.text.primary }]}>
                        {acct.email}
                      </Text>
                      <Text style={[typography.caption, { color: colors.text.secondary }]}>
                        {acct.hasExistingBackup
                          ? acct.existingBackupMeta
                          : `${acct.displayName} · Ready for new backup`}
                      </Text>
                    </View>
                    <CaretRight size={16} weight="bold" color={colors.text.tertiary} />
                  </Pressable>
                ))}

                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    setEmailError(null);
                    setStage('customEmail');
                  }}
                  style={[styles.accountRow, { backgroundColor: tileBg }]}
                >
                  <CloudArrowUp size={24} weight="regular" color={colors.icon.default} />
                  <View style={{ flex: 1 }}>
                    <Text style={[typography.bodyStrong, { color: colors.text.primary }]}>
                      Use another Google account
                    </Text>
                  </View>
                  <CaretRight size={16} weight="bold" color={colors.text.tertiary} />
                </Pressable>
              </View>

              {/* Preview Scenario Switcher for testing Offline / Permission Denied / Cancel */}
              <View style={{ gap: spacing[1] }}>
                <Text style={[typography.caption, { color: colors.text.tertiary }]}>
                  Preview test outcome:
                </Text>
                <View style={styles.pillRow}>
                  {(
                    [
                      { id: 'success', label: 'Normal' },
                      { id: 'offline', label: 'Offline' },
                      { id: 'permissionDenied', label: 'Denied' },
                      { id: 'canceled', label: 'Cancel auth' },
                    ] as const
                  ).map((item) => {
                    const active = simulatedOutcome === item.id;
                    return (
                      <Pressable
                        key={item.id}
                        accessibilityRole="button"
                        onPress={() => setSimulatedOutcome(item.id)}
                        style={[
                          styles.testPill,
                          {
                            backgroundColor: active ? colors.bg.brandSubtle : tileBg,
                            borderColor: active ? colors.bg.brand : 'transparent',
                            borderWidth: 1,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            typography.caption,
                            { color: active ? colors.text.brand : colors.text.secondary },
                          ]}
                        >
                          {item.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <VaultButton label="Cancel" variant="secondary" onPress={onCancel} />
            </>
          ) : null}

          {stage === 'customEmail' ? (
            <>
              <VaultInput
                label="Google account email"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                placeholder="name@gmail.com"
                value={customEmail}
                onChangeText={(next) => {
                  setCustomEmail(next);
                  if (emailError) setEmailError(null);
                }}
                error={emailError}
                returnKeyType="done"
                onSubmitEditing={handleSubmitCustomEmail}
              />
              <View style={styles.btnRow}>
                <View style={{ flex: 1 }}>
                  <VaultButton label="Back" variant="secondary" onPress={() => setStage('pick')} />
                </View>
                <View style={{ flex: 1.2 }}>
                  <VaultButton label="Continue" variant="primary" onPress={handleSubmitCustomEmail} />
                </View>
              </View>
            </>
          ) : null}

          {stage === 'connecting' ? (
            <View style={[styles.centerBox, { backgroundColor: tileBg }]}>
              <ActivityIndicator size="large" color={colors.bg.brand} />
              <Text style={[typography.bodyStrong, { color: colors.text.primary, textAlign: 'center' }]}>
                {statusMessage}
              </Text>
              <Text style={[typography.caption, { color: colors.text.secondary, textAlign: 'center' }]}>
                Locking vault contents with your Master Passphrase...
              </Text>
            </View>
          ) : null}

          {stage === 'conflict' && selectedAccount ? (
            <>
              <StatusBanner
                tone="warning"
                message={`An earlier Fibbia backup already exists on ${selectedAccount.email} (${selectedAccount.existingBackupMeta ?? 'prior snapshot'}).`}
              />
              <Text style={[typography.body, { color: colors.text.secondary }]}>
                Do you want to keep setting up this new vault (and replace the Drive snapshot on sync), or restore the existing backup instead?
              </Text>
              <View style={{ gap: spacing[2] }}>
                <VaultButton
                  label="Keep this new vault & connect"
                  variant="primary"
                  onPress={() => onConnected(selectedAccount.email)}
                />
                {onSwitchToRestore ? (
                  <VaultButton
                    label="Restore existing backup instead"
                    variant="secondary"
                    onPress={onSwitchToRestore}
                  />
                ) : null}
              </View>
            </>
          ) : null}

          {stage === 'error' ? (
            <>
              <View style={[styles.centerBox, { backgroundColor: colors.status.dangerBg }]}>
                <WarningCircle size={28} weight="fill" color={colors.status.dangerInk} />
                <Text
                  style={[
                    typography.bodyStrong,
                    { color: colors.status.dangerInk, textAlign: 'center' },
                  ]}
                >
                  Could not connect Google Drive
                </Text>
                <Text
                  style={[
                    typography.label,
                    { color: colors.status.dangerInk, textAlign: 'center' },
                  ]}
                >
                  {errorReason}
                </Text>
              </View>
              <View style={styles.btnRow}>
                <View style={{ flex: 1 }}>
                  <VaultButton label="Skip for now" variant="secondary" onPress={onCancel} />
                </View>
                <View style={{ flex: 1.2 }}>
                  <VaultButton
                    label="Try again"
                    variant="primary"
                    onPress={() => {
                      setSimulatedOutcome('success');
                      setStage('pick');
                    }}
                  />
                </View>
              </View>
            </>
          ) : null}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// 2. Settings Google Drive Backup Management Sheet
// ---------------------------------------------------------------------------

interface DriveManageSheetProps {
  visible: boolean;
  driveConnected: boolean;
  driveAccountEmail: string | null;
  driveLastBackupAt: number | null;
  driveIncludePrivate: boolean;
  counts: {
    banks: number;
    ids: number;
    logins: number;
    privateItems: number;
  };
  onConnectAccount: (email: string) => void;
  onBackupNow: () => void;
  onToggleIncludePrivate: (next: boolean) => void;
  onDisconnect: () => void;
  onClose: () => void;
}

export function DriveManageSheet(props: DriveManageSheetProps) {
  if (!props.visible) return null;
  return <DriveManageSheetInner {...props} />;
}

function DriveManageSheetInner({
  driveConnected,
  driveAccountEmail,
  driveLastBackupAt,
  driveIncludePrivate,
  counts,
  onConnectAccount,
  onBackupNow,
  onToggleIncludePrivate,
  onDisconnect,
  onClose,
}: DriveManageSheetProps) {
  const { colors, elevation, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const tileBg = isLight ? colors.bg.subtle : colors.bg.surface;

  const [switchingAccount, setSwitchingAccount] = useState(!driveConnected);
  const [syncingNow, setSyncingNow] = useState(false);
  const [syncDoneBanner, setSyncDoneBanner] = useState<string | null>(null);
  const [confirmDisconnect, setConfirmDisconnect] = useState(false);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  if (switchingAccount) {
    return (
      <DriveConnectSheet
        visible
        allowExistingConflict={false}
        onConnected={(email) => {
          onConnectAccount(email);
          setSwitchingAccount(false);
          setSyncDoneBanner(`Connected & backed up to ${email}.`);
        }}
        onCancel={() => {
          if (!driveConnected) {
            onClose();
          } else {
            setSwitchingAccount(false);
          }
        }}
      />
    );
  }

  const estSize = estimateEncryptedBackupSize({
    ...counts,
    includePrivate: driveIncludePrivate,
  });

  const handleSyncNow = () => {
    setSyncDoneBanner(null);
    setSyncingNow(true);
    timerRef.current = setTimeout(() => {
      setSyncingNow(false);
      onBackupNow();
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setSyncDoneBanner(`Encrypted backup (${estSize}) uploaded to Google Drive.`);
    }, 450);
  };

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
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
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[3], flex: 1 }}>
              <View style={[styles.headerBadgeIcon, { backgroundColor: colors.status.successBg }]}>
                <CloudCheck size={20} weight="fill" color={colors.status.successInk} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[typography.section, { color: colors.text.primary }]}>
                  Google Drive Backup
                </Text>
                <Text style={[typography.caption, { color: colors.text.secondary }]} numberOfLines={1}>
                  {driveAccountEmail ?? 'personal.vault@gmail.com'}
                </Text>
              </View>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close backup manager"
              hitSlop={8}
              onPress={onClose}
              style={[styles.iconCircle, { backgroundColor: tileBg }]}
            >
              <X size={16} weight="bold" color={colors.icon.default} />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={{ gap: spacing[3] }} showsVerticalScrollIndicator={false}>
            {syncDoneBanner ? <StatusBanner tone="success" message={syncDoneBanner} /> : null}

            <View style={[styles.metaList, { backgroundColor: tileBg }]}>
              <View style={styles.metaRow}>
                <Text style={[typography.label, { color: colors.text.secondary }]}>Status</Text>
                <Text style={[typography.bodyStrong, { color: colors.status.successInk }]}>
                  {formatBackupTime(driveLastBackupAt)}
                </Text>
              </View>
              <View style={styles.metaRow}>
                <Text style={[typography.label, { color: colors.text.secondary }]}>
                  Snapshot size
                </Text>
                <Text style={[typography.monoSecret, { color: colors.text.primary }]}>
                  {estSize}
                </Text>
              </View>
              <View style={styles.metaRow}>
                <Text style={[typography.label, { color: colors.text.secondary }]}>Scope</Text>
                <Text style={[typography.caption, { color: colors.text.primary }]}>
                  Hidden appDataFolder · Encrypted
                </Text>
              </View>
            </View>

            <Pressable
              accessibilityRole="switch"
              onPress={() => onToggleIncludePrivate(!driveIncludePrivate)}
              style={[styles.toggleCard, { backgroundColor: tileBg }]}
            >
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[typography.bodyStrong, { color: colors.text.primary }]}>
                  Include Private Space files
                </Text>
                <Text style={[typography.caption, { color: colors.text.secondary }]}>
                  Also sync encrypted media, voice memos & docs ({counts.privateItems} files)
                </Text>
              </View>
              <ToggleSwitch
                value={driveIncludePrivate}
                onValueChange={onToggleIncludePrivate}
                accessibilityLabel="Include Private Space files in Google Drive backup"
              />
            </Pressable>

            <VaultButton
              label="Back Up Now"
              variant="primary"
              loading={syncingNow}
              onPress={handleSyncNow}
            />

            <VaultButton
              label="Switch Google Account"
              variant="secondary"
              onPress={() => setSwitchingAccount(true)}
            />

            {confirmDisconnect ? (
              <View style={[styles.disconnectCard, { backgroundColor: colors.status.dangerBg }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
                  <LockSimple size={16} weight="fill" color={colors.status.dangerInk} />
                  <Text style={[typography.label, { color: colors.status.dangerInk, flex: 1 }]}>
                    Pause Google Drive sync? Local items stay untouched on this phone.
                  </Text>
                </View>
                <View style={styles.btnRow}>
                  <View style={{ flex: 1 }}>
                    <VaultButton
                      label="Keep connected"
                      variant="secondary"
                      onPress={() => setConfirmDisconnect(false)}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <VaultButton
                      label="Disconnect"
                      variant="danger"
                      onPress={() => {
                        void Haptics.notificationAsync(
                          Haptics.NotificationFeedbackType.Warning,
                        ).catch(() => {});
                        onDisconnect();
                        onClose();
                      }}
                    />
                  </View>
                </View>
              </View>
            ) : (
              <Pressable
                accessibilityRole="button"
                onPress={() => setConfirmDisconnect(true)}
                style={styles.disconnectLink}
              >
                <CloudSlash size={16} weight="regular" color={colors.status.dangerInk} />
                <Text style={[typography.label, { color: colors.status.dangerInk }]}>
                  Disconnect Google Drive
                </Text>
              </Pressable>
            )}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdropBottom: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheetCard: {
    maxHeight: '86%',
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing[5],
    paddingTop: spacing[5],
    paddingBottom: spacing[8],
    gap: spacing[4],
  },
  sheetHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[2],
  },
  headerBadgeIcon: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scopeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    padding: spacing[3],
    borderRadius: radius.md,
  },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[3],
    borderRadius: radius.lg,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[2],
  },
  testPill: {
    paddingHorizontal: spacing[3],
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  btnRow: {
    flexDirection: 'row',
    gap: spacing[3],
  },
  centerBox: {
    borderRadius: radius.lg,
    paddingVertical: spacing[6],
    paddingHorizontal: spacing[4],
    alignItems: 'center',
    gap: spacing[3],
  },
  metaList: {
    borderRadius: radius.lg,
    padding: spacing[4],
    gap: spacing[3],
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[3],
  },
  toggleCard: {
    borderRadius: radius.lg,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  },
  disconnectCard: {
    borderRadius: radius.lg,
    padding: spacing[3],
    gap: spacing[3],
  },
  disconnectLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
    paddingVertical: spacing[2],
  },
});
