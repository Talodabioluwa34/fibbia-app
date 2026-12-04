import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import * as LocalAuthentication from 'expo-local-authentication';
import { useRouter } from 'expo-router';
import { Backspace, Fingerprint } from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FibbiaMark } from '@/components/FibbiaMark';
import { InlineVerifyStatus, TopHeader, VaultButton, VaultInput } from '@/components/ui';
import { useVaultPreview } from '@/core/state/VaultPreviewStore';
import { verifyLockPassphrase, verifyVaultPinAttempt } from '@/core/validation/onboarding';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, radius, spacing, typography } from '@/theme/tokens';

const KEYPAD_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['bio', '0', 'back'],
] as const;

export default function LockScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const {
    vaultPin,
    masterPassphrase,
    biometricsEnabled,
    unlockVault,
  } = useVaultPreview();

  const [mode, setMode] = useState<'pin' | 'passphrase'>('pin');
  const [pin, setPin] = useState('');
  const [failedCount, setFailedCount] = useState(0);
  const [cooldown, setCooldown] = useState(0);
  const [pinError, setPinError] = useState<string | null>(null);
  const [verifyingPin, setVerifyingPin] = useState(false);

  const [passphraseInput, setPassphraseInput] = useState('');
  const [passError, setPassError] = useState<string | null>(null);
  const [verifyingPassphrase, setVerifyingPassphrase] = useState(false);

  const mountedRef = useRef(true);
  const bioAttemptedRef = useRef(false);
  const clearPinTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const verifyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (clearPinTimerRef.current) clearTimeout(clearPinTimerRef.current);
      if (verifyTimerRef.current) clearTimeout(verifyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => {
        if (prev <= 1) {
          setPinError(null);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const completeUnlock = useCallback(() => {
    unlockVault();
    router.replace('/(tabs)/banks');
  }, [router, unlockVault]);

  const triggerBiometrics = useCallback(async () => {
    if (!biometricsEnabled) return;
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      if (!hasHardware || !enrolled || !mountedRef.current) return;

      const res = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Unlock Fibbia',
        cancelLabel: 'Use PIN',
      });
      if (res.success && mountedRef.current) {
        completeUnlock();
      }
    } catch {
      // Fall back quietly to 6-digit PIN entry
    }
  }, [biometricsEnabled, completeUnlock]);

  useEffect(() => {
    if (biometricsEnabled && !bioAttemptedRef.current) {
      bioAttemptedRef.current = true;
      void triggerBiometrics();
    }
  }, [biometricsEnabled, triggerBiometrics]);

  const handleDigitPress = (digit: string) => {
    if (cooldown > 0 || verifyingPin || pin.length >= 6) return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});

    const next = `${pin}${digit}`;
    setPin(next);
    if (pinError) setPinError(null);

    if (next.length === 6) {
      setVerifyingPin(true);
      if (verifyTimerRef.current) clearTimeout(verifyTimerRef.current);
      verifyTimerRef.current = setTimeout(() => {
        if (!mountedRef.current) return;
        setVerifyingPin(false);
        const attempt = verifyVaultPinAttempt(vaultPin, next, failedCount);
        if (attempt.unlocked) {
          completeUnlock();
          return;
        }

        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
        setFailedCount(attempt.nextFailedCount);
        setCooldown(attempt.cooldownSeconds);
        setPinError(attempt.error);

        if (clearPinTimerRef.current) clearTimeout(clearPinTimerRef.current);
        clearPinTimerRef.current = setTimeout(() => {
          if (mountedRef.current) setPin('');
        }, 160);
      }, 240);
    }
  };

  const handleBackspace = () => {
    if (cooldown > 0 || verifyingPin || pin.length === 0) return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setPin((prev) => prev.slice(0, -1));
  };

  const handlePassphraseUnlock = () => {
    if (verifyingPassphrase) return;
    setPassError(null);
    setVerifyingPassphrase(true);
    if (verifyTimerRef.current) clearTimeout(verifyTimerRef.current);
    verifyTimerRef.current = setTimeout(() => {
      if (!mountedRef.current) return;
      setVerifyingPassphrase(false);
      const check = verifyLockPassphrase(masterPassphrase, passphraseInput);
      if (!check.valid) {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
        setPassError(check.error);
        return;
      }
      completeUnlock();
    }, 240);
  };

  if (mode === 'passphrase') {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg.canvas }]}>
        <TopHeader
          onBack={() => {
            if (verifyingPassphrase) return;
            setPassError(null);
            setMode('pin');
          }}
        />
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.passphraseScroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={{ gap: spacing[2] }}>
              <Text style={[typography.display, { color: colors.text.primary }]}>
                Use passphrase
              </Text>
              <Text style={[typography.body, { color: colors.text.secondary }]}>
                Enter your master passphrase to unlock your vault.
              </Text>
            </View>

            <View style={{ gap: spacing[2] }}>
              <VaultInput
                label="Master passphrase"
                secret
                autoCapitalize="none"
                autoCorrect={false}
                placeholder="Enter passphrase"
                value={passphraseInput}
                onChangeText={(txt) => {
                  setPassphraseInput(txt);
                  if (passError) setPassError(null);
                }}
                error={passError}
              />

              <InlineVerifyStatus
                status={verifyingPassphrase ? 'verifying' : 'idle'}
                message={verifyingPassphrase ? 'Verifying passphrase...' : null}
              />
            </View>
          </ScrollView>

          <View style={styles.passphraseCta}>
            <VaultButton
              label="Unlock"
              disabled={verifyingPassphrase}
              onPress={handlePassphraseUnlock}
            />
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  const statusText =
    cooldown > 0
      ? `Try again in ${cooldown}s`
      : pinError ?? '';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg.canvas }]}>
      <View style={styles.topStage}>
        <FibbiaMark presentation="glyph" size={38} />
        <Text style={[typography.title, { color: colors.text.primary }]}>Unlock Fibbia</Text>

        <View
          accessible
          accessibilityLabel={`Entered ${pin.length} of 6 digits`}
          style={styles.dotsRow}
        >
          {Array.from({ length: 6 }, (_, idx) => {
            const filled = idx < pin.length;
            const dotColor = pinError && filled ? colors.status.dangerInk : colors.text.primary;
            return (
              <View
                key={idx}
                style={[
                  styles.pinDot,
                  {
                    backgroundColor: filled ? dotColor : 'transparent',
                    borderColor: filled ? dotColor : colors.border.strong,
                  },
                ]}
              />
            );
          })}
        </View>

        <InlineVerifyStatus
          align="center"
          status={
            verifyingPin
              ? 'verifying'
              : statusText
                ? 'error'
                : 'idle'
          }
          message={verifyingPin ? null : statusText}
        />
      </View>

      <View style={[styles.keypad, { opacity: cooldown > 0 || verifyingPin ? 0.45 : 1 }]}>
        {KEYPAD_ROWS.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.keyRow}>
            {row.map((key) => {
              if (key === 'bio') {
                if (!biometricsEnabled) {
                  return <View key="bio-empty" style={styles.keyCell} />;
                }
                return (
                  <Pressable
                    key="bio"
                    disabled={cooldown > 0}
                    accessibilityRole="button"
                    accessibilityLabel="Unlock with biometrics"
                    onPress={() => void triggerBiometrics()}
                    style={({ pressed }) => [
                      styles.keyCell,
                      {
                        backgroundColor: pressed ? colors.bg.subtle : 'transparent',
                        transform: [{ scale: pressed ? 0.94 : 1 }],
                      },
                    ]}
                  >
                    <Fingerprint size={26} weight="regular" color={colors.icon.active} />
                  </Pressable>
                );
              }

              if (key === 'back') {
                return (
                  <Pressable
                    key="back"
                    disabled={cooldown > 0 || pin.length === 0}
                    accessibilityRole="button"
                    accessibilityLabel="Delete digit"
                    onPress={handleBackspace}
                    style={({ pressed }) => [
                      styles.keyCell,
                      {
                        backgroundColor: pressed ? colors.bg.subtle : 'transparent',
                        opacity: pin.length === 0 ? 0.35 : 1,
                        transform: [{ scale: pressed ? 0.94 : 1 }],
                      },
                    ]}
                  >
                    <Backspace size={24} weight="regular" color={colors.text.secondary} />
                  </Pressable>
                );
              }

              return (
                <Pressable
                  key={key}
                  disabled={cooldown > 0}
                  accessibilityRole="button"
                  accessibilityLabel={key}
                  onPress={() => handleDigitPress(key)}
                  style={({ pressed }) => [
                    styles.keyCell,
                    {
                      backgroundColor: pressed ? colors.bg.subtle : 'transparent',
                      transform: [{ scale: pressed ? 0.94 : 1 }],
                    },
                  ]}
                >
                  <Text style={[styles.keyDigit, { color: colors.text.primary }]}>{key}</Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      <View style={styles.bottomBar}>
        <Pressable
          accessibilityRole="button"
          hitSlop={10}
          onPress={() => {
            setPin('');
            setPinError(null);
            setMode('passphrase');
          }}
          style={styles.escapeBtn}
        >
          <Text style={[typography.label, { color: colors.text.brand }]}>Use passphrase</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  topStage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing[6],
    gap: spacing[4],
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[4],
    marginTop: spacing[2],
  },
  pinDot: {
    width: 12,
    height: 12,
    borderRadius: radius.full,
    borderWidth: 1.5,
  },
  statusSlot: {
    minHeight: 24,
    justifyContent: 'center',
  },
  keypad: {
    paddingHorizontal: spacing[6],
    gap: spacing[2],
  },
  keyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing[3],
  },
  keyCell: {
    flex: 1,
    height: 68,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyDigit: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 28,
    lineHeight: 32,
    fontVariant: ['tabular-nums'],
  },
  bottomBar: {
    alignItems: 'center',
    paddingTop: spacing[3],
    paddingBottom: spacing[5],
  },
  escapeBtn: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: spacing[4],
  },
  passphraseScroll: {
    paddingHorizontal: spacing[4],
    paddingTop: spacing[2],
    paddingBottom: spacing[6],
    gap: spacing[5],
  },
  passphraseCta: {
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[4],
  },
});
