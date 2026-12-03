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
import { useRouter } from 'expo-router';
import { CaretRight, CloudArrowDown, CloudCheck, FileLock } from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PinSlotRow, ToggleSwitch, TopHeader, VaultButton, VaultInput } from '@/components/ui';
import { useVaultPreview } from '@/core/state/VaultPreviewStore';
import {
  parseRecoveryWordsInput,
  RestoreUnlockMode,
  validateRestoreUnlock,
  validateSinglePin,
} from '@/core/validation/onboarding';
import { useTheme } from '@/theme/ThemeContext';
import { radius, spacing, typography } from '@/theme/tokens';

type RestoreStep = 'source' | 'driveSnapshots' | 'unlock' | 'pin';
type BackupSource = 'drive' | 'file';

interface BackupOption {
  id: string;
  title: string;
  meta: string;
}

const DRIVE_SNAPSHOTS: BackupOption[] = [
  { id: 'latest', title: 'Latest backup', meta: 'Yesterday, 9:42 PM · 1.4 MB' },
  { id: 'prev', title: 'Previous backup', meta: 'Nov 28, 4:15 PM · 1.3 MB' },
];

const LOCAL_BACKUP_FILE: BackupOption = {
  id: 'local',
  title: 'fibbia-vault-2026-12-02.fibbia',
  meta: 'On this phone · 1.4 MB',
};

export default function RestoreVaultScreen() {
  const { colors, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const router = useRouter();
  const {
    biometricsEnabled,
    setBiometricsEnabled,
    setVaultPin,
    setDriveConnected,
    completeOnboarding,
  } = useVaultPreview();

  const [step, setStep] = useState<RestoreStep>('source');
  const [source, setSource] = useState<BackupSource | null>(null);
  const [selectedBackup, setSelectedBackup] = useState<BackupOption | null>(null);

  const [unlockMode, setUnlockMode] = useState<RestoreUnlockMode>('passphrase');
  const [passphraseInput, setPassphraseInput] = useState('');
  const [wordsInput, setWordsInput] = useState('');
  const [wordsFocused, setWordsFocused] = useState(false);
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const [decrypting, setDecrypting] = useState(false);

  const [pin, setPin] = useState('');

  const decryptTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (decryptTimerRef.current) clearTimeout(decryptTimerRef.current);
    };
  }, []);

  const stepNumber = step === 'pin' ? 3 : step === 'unlock' ? 2 : 1;
  const wordCount = parseRecoveryWordsInput(wordsInput).length;
  const pinValid = validateSinglePin(pin);

  const handleBack = () => {
    if (decrypting) return;
    if (step === 'pin') {
      setStep('unlock');
      return;
    }
    if (step === 'unlock') {
      setUnlockError(null);
      setStep(source === 'drive' ? 'driveSnapshots' : 'source');
      return;
    }
    if (step === 'driveSnapshots') {
      setStep('source');
      return;
    }
    router.back();
  };

  const handlePickFile = () => {
    setSource('file');
    setSelectedBackup(LOCAL_BACKUP_FILE);
    setUnlockError(null);
    setStep('unlock');
  };

  const handlePickDriveSnapshot = (snapshot: BackupOption) => {
    setSource('drive');
    setSelectedBackup(snapshot);
    setUnlockError(null);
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
      setUnlockError(res.error);
      return;
    }

    setUnlockError(null);
    setDecrypting(true);
    decryptTimerRef.current = setTimeout(() => {
      setDecrypting(false);
      setStep('pin');
    }, 180);
  };

  const handleFinishRestore = () => {
    if (!pinValid) return;
    setVaultPin(pin);
    setDriveConnected(source === 'drive');
    completeOnboarding();
    router.replace('/(tabs)/banks');
  };

  const renderSurfaceCardStyle = (pressed: boolean) => ({
    backgroundColor: pressed ? colors.bg.surfaceElevated : colors.bg.surface,
    borderColor: colors.border.default,
    borderWidth: isLight ? 1 : 0,
    transform: [{ scale: pressed ? 0.985 : 1 }],
  });

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg.canvas }]}>
      <TopHeader
        onBack={handleBack}
        rightElement={
          <Text style={[typography.caption, { color: colors.text.tertiary }]}>
            {stepNumber} / 3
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
          {step === 'source' ? (
            <>
              <View style={{ gap: spacing[2] }}>
                <Text style={[typography.display, { color: colors.text.primary }]}>
                  Restore your vault
                </Text>
                <Text style={[typography.body, { color: colors.text.secondary }]}>
                  Choose where your backup is stored.
                </Text>
              </View>

              <View style={{ gap: spacing[3], marginTop: spacing[2] }}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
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
                      Restore from your encrypted app folder
                    </Text>
                  </View>
                  <CaretRight size={18} weight="bold" color={colors.text.tertiary} />
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  onPress={handlePickFile}
                  style={({ pressed }) => [styles.sourceCard, renderSurfaceCardStyle(pressed)]}
                >
                  <FileLock size={24} weight="regular" color={colors.icon.default} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={[typography.bodyStrong, { color: colors.text.primary }]}>
                      Choose .fibbia file
                    </Text>
                    <Text style={[typography.label, { color: colors.text.secondary }]}>
                      Open a backup saved on this phone
                    </Text>
                  </View>
                  <CaretRight size={18} weight="bold" color={colors.text.tertiary} />
                </Pressable>
              </View>
            </>
          ) : null}

          {step === 'driveSnapshots' ? (
            <>
              <View style={{ gap: spacing[2] }}>
                <Text style={[typography.display, { color: colors.text.primary }]}>
                  Google Drive backups
                </Text>
                <Text style={[typography.body, { color: colors.text.secondary }]}>
                  Choose which snapshot to open.
                </Text>
              </View>

              <View style={{ gap: spacing[3], marginTop: spacing[2] }}>
                {DRIVE_SNAPSHOTS.map((snap, index) => (
                  <Pressable
                    key={snap.id}
                    accessibilityRole="button"
                    onPress={() => handlePickDriveSnapshot(snap)}
                    style={({ pressed }) => [styles.sourceCard, renderSurfaceCardStyle(pressed)]}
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
            </>
          ) : null}

          {step === 'unlock' && selectedBackup ? (
            <>
              <View style={{ gap: spacing[2] }}>
                <Text style={[typography.display, { color: colors.text.primary }]}>
                  Unlock backup
                </Text>
                <Text style={[typography.body, { color: colors.text.secondary }]}>
                  Enter your passphrase or 12-word recovery key.
                </Text>
              </View>

              <View
                style={[
                  styles.summaryRow,
                  {
                    backgroundColor: colors.bg.surface,
                    borderColor: colors.border.default,
                    borderWidth: isLight ? 1 : 0,
                  },
                ]}
              >
                {source === 'drive' ? (
                  <CloudCheck size={18} weight="fill" color={colors.icon.active} />
                ) : (
                  <FileLock size={18} weight="regular" color={colors.icon.active} />
                )}
                <View style={{ flex: 1, gap: 1 }}>
                  <Text numberOfLines={1} style={[typography.label, { color: colors.text.primary }]}>
                    {selectedBackup.title}
                  </Text>
                  <Text style={[typography.caption, { color: colors.text.tertiary }]}>
                    {selectedBackup.meta}
                  </Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  hitSlop={8}
                  onPress={() => {
                    setUnlockError(null);
                    setStep('source');
                  }}
                  style={styles.changeHit}
                >
                  <Text style={[typography.label, { color: colors.text.brand }]}>Change</Text>
                </Pressable>
              </View>

              <View
                style={[
                  styles.modeTrack,
                  {
                    backgroundColor: colors.bg.surface,
                    borderColor: colors.border.default,
                    borderWidth: isLight ? 1 : 0,
                  },
                ]}
              >
                {(
                  [
                    { key: 'passphrase', label: 'Passphrase' },
                    { key: 'recoveryKey', label: '12-word key' },
                  ] as const
                ).map((item) => {
                  const active = unlockMode === item.key;
                  return (
                    <Pressable
                      key={item.key}
                      accessibilityRole="button"
                      onPress={() => {
                        setUnlockMode(item.key);
                        setUnlockError(null);
                      }}
                      style={[
                        styles.modeTab,
                        {
                          backgroundColor: active ? colors.bg.surfaceElevated : 'transparent',
                        },
                      ]}
                    >
                      <Text
                        style={[
                          typography.label,
                          { color: active ? colors.text.primary : colors.text.secondary },
                        ]}
                      >
                        {item.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {unlockMode === 'passphrase' ? (
                <VaultInput
                  label="Master passphrase"
                  secret
                  autoCapitalize="none"
                  autoCorrect={false}
                  placeholder="Enter your passphrase"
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
                    12-word recovery key
                  </Text>
                  <View
                    style={[
                      styles.wordsBox,
                      {
                        backgroundColor:
                          wordsFocused && !isLight ? colors.bg.surfaceElevated : colors.bg.surface,
                        borderColor: unlockError
                          ? colors.status.dangerInk
                          : wordsFocused
                            ? colors.border.focus
                            : colors.border.default,
                        borderWidth: unlockError || wordsFocused ? 1.5 : isLight ? 1 : 0,
                      },
                    ]}
                  >
                    <TextInput
                      multiline
                      autoCapitalize="none"
                      autoCorrect={false}
                      textAlignVertical="top"
                      placeholder="Paste or type 12 words separated by spaces"
                      placeholderTextColor={colors.text.tertiary}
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
            </>
          ) : null}

          {step === 'pin' ? (
            <>
              <View style={{ gap: spacing[2] }}>
                <Text style={[typography.display, { color: colors.text.primary }]}>
                  Set a PIN for this phone
                </Text>
                <Text style={[typography.body, { color: colors.text.secondary }]}>
                  Choose a 6-digit PIN to unlock your restored vault.
                </Text>
              </View>

              <View style={{ paddingTop: spacing[2] }}>
                <PinSlotRow
                  value={pin}
                  onChangeText={setPin}
                  accessibilityLabel="6-digit Vault PIN"
                />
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
              label="Unlock backup"
              loading={decrypting}
              onPress={handleUnlockBackup}
            />
          </View>
        ) : null}

        {step === 'pin' ? (
          <View style={styles.ctaBar}>
            <VaultButton
              label="Open vault"
              disabled={!pinValid}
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
    padding: spacing[4],
    minHeight: 74,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  },
  summaryRow: {
    borderRadius: radius.md,
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[4],
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  },
  changeHit: {
    paddingVertical: spacing[1],
    paddingLeft: spacing[2],
  },
  modeTrack: {
    flexDirection: 'row',
    borderRadius: radius.md,
    padding: 4,
    gap: 4,
  },
  modeTab: {
    flex: 1,
    minHeight: 40,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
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
    borderRadius: radius.full,
    paddingHorizontal: spacing[3],
    paddingVertical: 6,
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
