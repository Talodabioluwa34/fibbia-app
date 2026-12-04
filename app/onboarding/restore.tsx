import React, { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import {
  CaretRight,
  CloudArrowDown,
  CloudCheck,
  CloudSlash,
  FileLock,
  ShieldCheck,
} from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  InlineVerifyStatus,
  PinSlotRow,
  StatusBanner,
  ToggleSwitch,
  TopHeader,
  VaultButton,
  VaultInput,
} from '@/components/ui';
import { useVaultPreview } from '@/core/state/VaultPreviewStore';
import {
  parseRestoreBackupFile,
  RestoredVaultData,
  validateRestorePinPair,
} from '@/core/validation/backupRestore';
import {
  parseRecoveryWordsInput,
  RestoreUnlockMode,
  validateRestoreUnlock,
  validateSinglePin,
} from '@/core/validation/onboarding';
import { useTheme } from '@/theme/ThemeContext';
import { radius, spacing, typography } from '@/theme/tokens';

type RestoreStep = 'source' | 'driveSnapshots' | 'unlock' | 'pin';
type BackupSource = 'drive' | 'file' | 'json';

interface BackupOption {
  id: string;
  title: string;
  meta: string;
}

const DRIVE_SNAPSHOTS: BackupOption[] = [
  { id: 'latest', title: 'Latest backup', meta: 'Yesterday, 9:42 PM · 1.4 MB' },
  { id: 'prev', title: 'Previous backup', meta: 'Nov 28, 4:15 PM · 1.3 MB' },
];

const DEMO_LOCAL_BACKUP: BackupOption = {
  id: 'demo-local',
  title: 'fibbia-vault-sample.fibbia',
  meta: 'Sample encrypted archive · 1.4 MB',
};

export default function RestoreVaultScreen() {
  const { colors, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const router = useRouter();
  const {
    biometricsEnabled,
    setBiometricsEnabled,
    setMasterPassphrase,
    setVaultPin,
    setDriveConnected,
    applyRestoredVaultData,
    acceptLegalPolicies,
    completeOnboarding,
  } = useVaultPreview();

  const [step, setStep] = useState<RestoreStep>('source');
  const [source, setSource] = useState<BackupSource | null>(null);
  const [selectedBackup, setSelectedBackup] = useState<BackupOption | null>(null);
  const [restoredData, setRestoredData] = useState<RestoredVaultData | null>(null);
  const [sourceError, setSourceError] = useState<string | null>(null);

  // Google Drive empty-state preview toggle so users & testers can inspect "No backup found"
  const [driveEmptySimulated, setDriveEmptySimulated] = useState(false);

  // Encrypted archive credential unlock state
  const [unlockMode, setUnlockMode] = useState<RestoreUnlockMode>('passphrase');
  const [passphraseInput, setPassphraseInput] = useState('');
  const [wordsInput, setWordsInput] = useState('');
  const [wordsFocused, setWordsFocused] = useState(false);
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const [decrypting, setDecrypting] = useState(false);
  const [lostKeysExpanded, setLostKeysExpanded] = useState(false);

  // Two-step 6-digit PIN setup & confirm on the restored device
  const [pinStage, setPinStage] = useState<'enter' | 'confirm'>('enter');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);

  const decryptTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (decryptTimerRef.current) clearTimeout(decryptTimerRef.current);
    };
  }, []);

  const totalSteps = source === 'json' ? 2 : 3;
  const stepNumber =
    step === 'pin'
      ? totalSteps
      : step === 'unlock'
        ? 2
        : 1;
  const wordCount = parseRecoveryWordsInput(wordsInput).length;
  const pinCheck = validateRestorePinPair(pin, confirmPin);
  const canOpenVault = pinStage === 'confirm' && pinCheck.valid;

  const resetPinState = () => {
    setPinStage('enter');
    setPin('');
    setConfirmPin('');
    setPinError(null);
  };

  const handleBack = () => {
    if (decrypting) return;
    if (step === 'pin') {
      if (pinStage === 'confirm') {
        resetPinState();
        return;
      }
      if (source === 'json') {
        setStep('source');
      } else {
        setStep('unlock');
      }
      return;
    }
    if (step === 'unlock') {
      setUnlockError(null);
      setLostKeysExpanded(false);
      setStep(source === 'drive' ? 'driveSnapshots' : 'source');
      return;
    }
    if (step === 'driveSnapshots') {
      setStep('source');
      return;
    }
    router.back();
  };

  const handleCreateNewVaultInstead = () => {
    acceptLegalPolicies();
    router.replace('/onboarding/passphrase');
  };

  const handlePickLocalFile = async () => {
    setSourceError(null);
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: ['application/json', 'application/octet-stream', '*/*'],
        multiple: false,
        copyToCacheDirectory: true,
      });
      if (res.canceled || !res.assets || res.assets.length === 0) {
        return;
      }

      const asset = res.assets[0];
      if (!asset) return;

      let rawText = '';
      try {
        rawText = await new File(asset.uri).text();
      } catch {
        setSourceError('Could not read the selected file on this device.');
        return;
      }

      const parsed = parseRestoreBackupFile(asset.name, rawText);
      if (!parsed.ok) {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
        setSourceError(parsed.error);
        return;
      }

      void Haptics.selectionAsync().catch(() => {});
      resetPinState();
      setUnlockError(null);

      if (parsed.format === 'json-export' && parsed.data) {
        setSource('json');
        setRestoredData(parsed.data);
        setSelectedBackup({
          id: 'json-import',
          title: asset.name,
          meta: parsed.summaryText,
        });
        setStep('pin');
        return;
      }

      setSource('file');
      setRestoredData(null);
      setSelectedBackup({
        id: 'local-file',
        title: asset.name,
        meta: parsed.summaryText,
      });
      setStep('unlock');
    } catch {
      setSourceError('File picker could not open. Try again or create a new vault.');
    }
  };

  const handleUseDemoBackup = () => {
    setSourceError(null);
    setSource('file');
    setRestoredData(null);
    setSelectedBackup(DEMO_LOCAL_BACKUP);
    setUnlockError(null);
    resetPinState();
    setStep('unlock');
  };

  const handlePickDriveSnapshot = (snapshot: BackupOption) => {
    setSource('drive');
    setRestoredData(null);
    setSelectedBackup(snapshot);
    setUnlockError(null);
    resetPinState();
    setStep('unlock');
  };

  const handlePasteWords = async () => {
    try {
      const text = await Clipboard.getStringAsync();
      if (text.trim().length > 0) {
        setWordsInput(text.trim());
        if (unlockError) setUnlockError(null);
      }
    } catch {
      // Clipboard read unavailable in environment
    }
  };

  const handleUnlockBackup = () => {
    const raw = unlockMode === 'passphrase' ? passphraseInput : wordsInput;
    const res = validateRestoreUnlock(unlockMode, raw);
    if (!res.valid) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      setUnlockError(res.error);
      return;
    }

    setUnlockError(null);
    setMasterPassphrase(unlockMode === 'passphrase' ? passphraseInput : null);
    setDecrypting(true);
    decryptTimerRef.current = setTimeout(() => {
      setDecrypting(false);
      resetPinState();
      setStep('pin');
    }, 260);
  };

  const handlePrimaryPinInput = (next: string) => {
    setPin(next);
    setPinError(null);
    if (next.length === 6 && validateSinglePin(next)) {
      void Haptics.selectionAsync().catch(() => {});
      setPinStage('confirm');
    }
  };

  const handleConfirmPinInput = (next: string) => {
    setConfirmPin(next);
    if (next.length < 6) {
      setPinError(null);
      return;
    }
    const pair = validateRestorePinPair(pin, next);
    if (!pair.valid) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      setPinError(pair.error);
    } else {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setPinError(null);
    }
  };

  const handleFinishRestore = () => {
    if (!canOpenVault) return;
    if (restoredData) {
      applyRestoredVaultData(restoredData);
    }
    acceptLegalPolicies();
    setVaultPin(confirmPin);
    setDriveConnected(source === 'drive');
    completeOnboarding();
    router.replace('/(tabs)/banks');
  };

  const renderSurfaceCardStyle = (pressed: boolean) => ({
    backgroundColor: pressed ? colors.bg.surfaceElevated : colors.bg.surface,
    transform: [{ scale: pressed ? 0.985 : 1 }],
  });

  const subtleBoxBg = isLight ? colors.bg.subtle : colors.bg.surface;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg.canvas }]}>
      <TopHeader
        onBack={handleBack}
        rightElement={
          <Text style={[typography.caption, { color: colors.text.tertiary }]}>
            {stepNumber} / {totalSteps}
          </Text>
        }
      />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* STEP 1A: Backup Source & First-Timer Off-Ramp */}
          {step === 'source' ? (
            <>
              <View style={{ gap: spacing[2] }}>
                <Text style={[typography.display, { color: colors.text.primary }]}>
                  Restore your vault
                </Text>
                <Text style={[typography.body, { color: colors.text.secondary }]}>
                  Fibbia doesn&apos;t use email accounts. Restore from Google Drive or a backup file exported earlier.
                </Text>
              </View>

              {sourceError ? (
                <StatusBanner
                  tone="danger"
                  message={sourceError}
                  actionLabel="Clear"
                  onAction={() => setSourceError(null)}
                />
              ) : null}

              <View style={{ gap: spacing[3] }}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    setSourceError(null);
                    setSource('drive');
                    setStep('driveSnapshots');
                  }}
                  style={({ pressed }) => [styles.sourceCard, renderSurfaceCardStyle(pressed)]}
                >
                  <CloudArrowDown size={24} weight="fill" color={colors.icon.active} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={[typography.bodyStrong, { color: colors.text.primary }]}>
                      Google Drive
                    </Text>
                    <Text style={[typography.label, { color: colors.text.secondary }]}>
                      Restore from your encrypted Fibbia app folder
                    </Text>
                  </View>
                  <CaretRight size={18} weight="bold" color={colors.text.tertiary} />
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  onPress={() => void handlePickLocalFile()}
                  style={({ pressed }) => [styles.sourceCard, renderSurfaceCardStyle(pressed)]}
                >
                  <FileLock size={24} weight="regular" color={colors.icon.default} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={[typography.bodyStrong, { color: colors.text.primary }]}>
                      Choose .fibbia or .json file
                    </Text>
                    <Text style={[typography.label, { color: colors.text.secondary }]}>
                      Import a vault backup saved on this phone
                    </Text>
                  </View>
                  <CaretRight size={18} weight="bold" color={colors.text.tertiary} />
                </Pressable>
              </View>

              {/* First-timer / Never created a vault before card */}
              <View style={[styles.firstTimerCard, { backgroundColor: subtleBoxBg }]}>
                <View style={{ gap: spacing[1] }}>
                  <Text style={[typography.bodyStrong, { color: colors.text.primary }]}>
                    First time using Fibbia?
                  </Text>
                  <Text style={[typography.label, { color: colors.text.secondary }]}>
                    If you haven&apos;t signed up or backed up a vault before, there&apos;s nothing to restore yet — create a fresh local vault in seconds.
                  </Text>
                </View>
                <VaultButton
                  label="Create a new vault instead"
                  variant="secondary"
                  onPress={handleCreateNewVaultInstead}
                />
              </View>

              <Pressable
                accessibilityRole="button"
                onPress={handleUseDemoBackup}
                style={styles.demoLinkHit}
              >
                <Text style={[typography.caption, { color: colors.text.tertiary }]}>
                  Testing preview mode? Tap to load sample .fibbia archive
                </Text>
              </Pressable>
            </>
          ) : null}

          {/* STEP 1B: Google Drive Snapshots OR No-Backup Empty State */}
          {step === 'driveSnapshots' ? (
            <>
              <View style={{ gap: spacing[2] }}>
                <Text style={[typography.display, { color: colors.text.primary }]}>
                  Google Drive backups
                </Text>
                <Text style={[typography.body, { color: colors.text.secondary }]}>
                  {driveEmptySimulated
                    ? 'We checked your Google Drive app folder for Fibbia backups.'
                    : 'Choose which encrypted snapshot to restore.'}
                </Text>
              </View>

              {driveEmptySimulated ? (
                <View style={[styles.emptyDriveCard, { backgroundColor: subtleBoxBg }]}>
                  <View style={[styles.emptyIconCircle, { backgroundColor: colors.bg.surface }]}>
                    <CloudSlash size={28} weight="regular" color={colors.text.brand} />
                  </View>
                  <View style={{ gap: spacing[1], alignItems: 'center' }}>
                    <Text
                      style={[
                        typography.section,
                        { color: colors.text.primary, textAlign: 'center' },
                      ]}
                    >
                      No backup found on Drive
                    </Text>
                    <Text
                      style={[
                        typography.label,
                        { color: colors.text.secondary, textAlign: 'center' },
                      ]}
                    >
                      If this is your first time or backup was off on your previous phone, you won&apos;t see a cloud snapshot here.
                    </Text>
                  </View>

                  <View style={{ width: '100%', gap: spacing[2] }}>
                    <VaultButton
                      label="Choose .fibbia / .json file instead"
                      variant="primary"
                      onPress={() => void handlePickLocalFile()}
                    />
                    <VaultButton
                      label="New to Fibbia? Create a vault"
                      variant="secondary"
                      onPress={handleCreateNewVaultInstead}
                    />
                    <VaultButton
                      label="Check Drive again"
                      variant="ghost"
                      onPress={() => setDriveEmptySimulated(false)}
                    />
                  </View>
                </View>
              ) : (
                <>
                  <View style={{ gap: spacing[3] }}>
                    {DRIVE_SNAPSHOTS.map((snap, index) => (
                      <Pressable
                        key={snap.id}
                        accessibilityRole="button"
                        onPress={() => handlePickDriveSnapshot(snap)}
                        style={({ pressed }) => [
                          styles.sourceCard,
                          renderSurfaceCardStyle(pressed),
                        ]}
                      >
                        <CloudCheck
                          size={22}
                          weight={index === 0 ? 'fill' : 'regular'}
                          color={index === 0 ? colors.icon.active : colors.icon.default}
                        />
                        <View style={{ flex: 1, gap: 2 }}>
                          <Text style={[typography.bodyStrong, { color: colors.text.primary }]}>
                            {snap.title}
                          </Text>
                          <Text style={[typography.label, { color: colors.text.secondary }]}>
                            {snap.meta}
                          </Text>
                        </View>
                        <CaretRight size={18} weight="bold" color={colors.text.tertiary} />
                      </Pressable>
                    ))}
                  </View>

                  <Pressable
                    accessibilityRole="button"
                    onPress={() => setDriveEmptySimulated(true)}
                    style={styles.demoLinkHit}
                  >
                    <Text style={[typography.caption, { color: colors.text.brand }]}>
                      Wrong Google account or testing no-backup state?
                    </Text>
                  </Pressable>
                </>
              )}
            </>
          ) : null}

          {/* STEP 2: Unlock Encrypted Backup (.fibbia / Drive) */}
          {step === 'unlock' && selectedBackup ? (
            <>
              <View style={{ gap: spacing[2] }}>
                <Text style={[typography.display, { color: colors.text.primary }]}>
                  {unlockMode === 'passphrase'
                    ? 'Enter your passphrase'
                    : 'Enter your 12-word key'}
                </Text>
                <Text style={[typography.body, { color: colors.text.secondary }]}>
                  {source === 'drive'
                    ? `Google Drive · ${selectedBackup.meta}`
                    : selectedBackup.title}
                </Text>
              </View>

              {unlockMode === 'passphrase' ? (
                <VaultInput
                  label="Passphrase"
                  secret
                  autoCapitalize="none"
                  autoCorrect={false}
                  placeholder="Enter passphrase"
                  value={passphraseInput}
                  onChangeText={(txt) => {
                    setPassphraseInput(txt);
                    if (unlockError) setUnlockError(null);
                  }}
                  error={unlockError}
                />
              ) : (
                <View style={{ gap: spacing[2] }}>
                  <Text style={[typography.label, { color: colors.text.secondary }]}>
                    12-word key
                  </Text>
                  <View
                    style={[
                      styles.wordsBox,
                      {
                        backgroundColor: isLight
                          ? colors.bg.subtle
                          : wordsFocused
                            ? colors.bg.surfaceElevated
                            : colors.bg.surface,
                        borderColor: unlockError
                          ? colors.status.dangerInk
                          : wordsFocused
                            ? colors.border.focus
                            : 'transparent',
                        borderWidth: unlockError || wordsFocused ? 1.5 : 0,
                      },
                    ]}
                  >
                    <TextInput
                      multiline
                      autoCapitalize="none"
                      autoCorrect={false}
                      textAlignVertical="top"
                      placeholder="Paste or type 12 words separated by spaces"
                      placeholderTextColor={colors.text.placeholder}
                      value={wordsInput}
                      onFocus={() => setWordsFocused(true)}
                      onBlur={() => setWordsFocused(false)}
                      onChangeText={(txt) => {
                        setWordsInput(txt);
                        if (unlockError) setUnlockError(null);
                      }}
                      accessibilityLabel="12-word recovery key"
                      style={[
                        typography.monoSecret,
                        {
                          color: colors.text.primary,
                          minHeight: 100,
                        },
                      ]}
                    />
                  </View>

                  <View style={styles.wordsMetaRow}>
                    <Text
                      style={[
                        typography.caption,
                        {
                          color:
                            wordCount === 12 ? colors.status.successInk : colors.text.tertiary,
                        },
                      ]}
                    >
                      {wordCount} / 12 words
                    </Text>
                    <Pressable
                      accessibilityRole="button"
                      hitSlop={8}
                      onPress={() => void handlePasteWords()}
                      style={[styles.pastePill, { backgroundColor: colors.bg.subtle }]}
                    >
                      <Text style={[typography.caption, { color: colors.text.primary }]}>Paste</Text>
                    </Pressable>
                  </View>

                  {unlockError ? (
                    <Text style={[typography.label, { color: colors.text.danger }]}>
                      {unlockError}
                    </Text>
                  ) : null}
                </View>
              )}

              <InlineVerifyStatus
                status={decrypting ? 'verifying' : 'idle'}
                message={decrypting ? 'Verifying & decrypting backup...' : null}
              />

              <View style={{ gap: spacing[3] }}>
                <Pressable
                  accessibilityRole="button"
                  hitSlop={8}
                  onPress={() => {
                    if (decrypting) return;
                    setUnlockMode(unlockMode === 'passphrase' ? 'recoveryKey' : 'passphrase');
                    setUnlockError(null);
                  }}
                  style={styles.switchModeHit}
                >
                  <Text style={[typography.label, { color: colors.text.brand }]}>
                    {unlockMode === 'passphrase'
                      ? 'Forgot passphrase? Use 12-word key'
                      : 'Use passphrase instead'}
                  </Text>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  hitSlop={8}
                  onPress={() => setLostKeysExpanded((prev) => !prev)}
                  style={styles.switchModeHit}
                >
                  <Text style={[typography.caption, { color: colors.text.secondary }]}>
                    Don&apos;t have your passphrase or 12-word key?
                  </Text>
                </Pressable>

                {lostKeysExpanded ? (
                  <View style={[styles.firstTimerCard, { backgroundColor: subtleBoxBg }]}>
                    <Text style={[typography.label, { color: colors.text.secondary }]}>
                      Because Fibbia encrypts everything locally with zero server copies, encrypted backups cannot be opened without your passphrase or 12-word key.
                    </Text>
                    <VaultButton
                      label="Start fresh · Create new vault"
                      variant="secondary"
                      onPress={handleCreateNewVaultInstead}
                    />
                  </View>
                ) : null}
              </View>
            </>
          ) : null}

          {/* STEP 3: Confirm 6-Digit PIN on This Phone (+ Verified Summary for JSON imports) */}
          {step === 'pin' ? (
            <>
              <View style={{ gap: spacing[2] }}>
                <Text style={[typography.display, { color: colors.text.primary }]}>
                  {pinStage === 'enter'
                    ? 'Set a PIN for this phone'
                    : 'Confirm your vault PIN'}
                </Text>
                <Text style={[typography.body, { color: colors.text.secondary }]}>
                  {pinStage === 'enter'
                    ? 'Choose a 6-digit Login PIN for your restored vault.'
                    : 'Re-enter your 6-digit PIN so you do not get locked out.'}
                </Text>
              </View>

              {restoredData ? (
                <View style={[styles.verifiedBanner, { backgroundColor: colors.status.successBg }]}>
                  <ShieldCheck size={20} weight="fill" color={colors.status.successInk} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={[typography.bodyStrong, { color: colors.status.successInk }]}>
                      Ready to restore {restoredData.profileName}
                    </Text>
                    <Text style={[typography.caption, { color: colors.status.successInk }]}>
                      {restoredData.summaryText}
                    </Text>
                  </View>
                </View>
              ) : null}

              <View style={{ gap: spacing[3], paddingTop: spacing[1] }}>
                <PinSlotRow
                  value={pinStage === 'enter' ? pin : confirmPin}
                  error={Boolean(pinError)}
                  onChangeText={
                    pinStage === 'enter' ? handlePrimaryPinInput : handleConfirmPinInput
                  }
                  accessibilityLabel={
                    pinStage === 'enter' ? '6-digit Vault PIN' : 'Confirm 6-digit Vault PIN'
                  }
                />

                <InlineVerifyStatus
                  status={
                    pinError
                      ? 'error'
                      : canOpenVault
                        ? 'success'
                        : 'idle'
                  }
                  message={
                    pinError ?? (canOpenVault ? 'PINs match — ready to open vault' : null)
                  }
                />

                {pinStage === 'confirm' ? (
                  <Pressable
                    accessibilityRole="button"
                    onPress={resetPinState}
                    style={styles.switchModeHit}
                  >
                    <Text style={[typography.caption, { color: colors.text.brand }]}>
                      Use a different PIN
                    </Text>
                  </Pressable>
                ) : null}
              </View>

              <Pressable
                onPress={() => setBiometricsEnabled(!biometricsEnabled)}
                style={styles.toggleRow}
              >
                <Text style={[typography.body, { color: colors.text.secondary, flex: 1 }]}>
                  Unlock with biometrics
                </Text>
                <ToggleSwitch
                  value={biometricsEnabled}
                  onValueChange={setBiometricsEnabled}
                  accessibilityLabel="Unlock vault with biometrics"
                />
              </Pressable>
            </>
          ) : null}
        </ScrollView>

        {step === 'unlock' ? (
          <View style={styles.ctaBar}>
            <VaultButton
              label="Continue"
              disabled={decrypting}
              onPress={handleUnlockBackup}
            />
          </View>
        ) : null}

        {step === 'pin' ? (
          <View style={styles.ctaBar}>
            <VaultButton
              label="Open restored vault"
              disabled={!canOpenVault}
              onPress={handleFinishRestore}
            />
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing[4],
    paddingTop: spacing[2],
    paddingBottom: spacing[6],
    gap: spacing[5],
  },
  sourceCard: {
    borderRadius: radius.lg,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  },
  firstTimerCard: {
    borderRadius: radius.lg,
    padding: spacing[4],
    gap: spacing[3],
  },
  emptyDriveCard: {
    borderRadius: radius.xl,
    padding: spacing[5],
    alignItems: 'center',
    gap: spacing[4],
  },
  emptyIconCircle: {
    width: 60,
    height: 60,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  demoLinkHit: {
    alignItems: 'center',
    paddingVertical: spacing[1],
  },
  wordsBox: {
    borderRadius: radius.md,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
  },
  wordsMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pastePill: {
    paddingHorizontal: spacing[3],
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  switchModeHit: {
    alignSelf: 'flex-start',
    paddingVertical: 2,
  },
  verifiedBanner: {
    borderRadius: radius.md,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[3],
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  },
  ctaBar: {
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[4],
  },
});
