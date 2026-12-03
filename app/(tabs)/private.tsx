import React, { useCallback, useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useFocusEffect, useRouter } from 'expo-router';
import { LockKey } from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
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
import { validateDualPins } from '@/core/validation/onboarding';
import { useTheme } from '@/theme/ThemeContext';
import { sizes, spacing, typography } from '@/theme/tokens';

export default function PrivateTabScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const {
    vaultPin,
    privatePin,
    privateUnlocked,
    driveConnected,
    setPrivatePin,
    setPrivateUnlocked,
  } = useVaultPreview();

  const [entryPin, setEntryPin] = useState('');
  const [wrongPinError, setWrongPinError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const verifyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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
                Protects hidden photos separately. Locks the moment you switch tabs.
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

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg.canvas }]} edges={['top']}>
        <TopHeader
          title="Private"
          rightElement={
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Lock Private Space"
                onPress={() => setPrivateUnlocked(false)}
                style={{ minHeight: sizes.touchMin, justifyContent: 'center', paddingHorizontal: spacing[3] }}
              >
                <Text style={[typography.bodyStrong, { color: colors.text.brand }]}>Lock</Text>
              </Pressable>
              <ProfileHeaderButton
                showBackupDot={!driveConnected}
                onPress={() => router.push('/settings')}
              />
            </View>
          }
        />
      <VaultEmptyState
        variant="photos"
        title="Private space is empty"
        subtitle="Hidden photos stay encrypted here and never show elsewhere."
        actionLabel="Import photos"
        onAction={() => {}}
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
});
