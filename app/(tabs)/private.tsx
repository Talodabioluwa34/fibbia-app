import React, { useCallback, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { LockKey } from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PinSlotRow, ProfileHeaderButton, StatusBanner, TopHeader, VaultButton } from '@/components/ui';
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

  // Security invariant: MDEK & Private unlock wipe immediately on leaving this tab
  useFocusEffect(
    useCallback(() => {
      return () => {
        setPrivateUnlocked(false);
        setEntryPin('');
        setWrongPinError(null);
      };
    }, [setPrivateUnlocked]),
  );

  const handlePinChange = (next: string) => {
    setEntryPin(next);
    if (wrongPinError) setWrongPinError(null);

    if (privatePin && next.length === 6) {
      if (next === privatePin) {
        setPrivateUnlocked(true);
        setEntryPin('');
      } else {
        setWrongPinError('Incorrect Private PIN.');
        setEntryPin('');
      }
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

          <PinSlotRow
            value={entryPin}
            error={Boolean(wrongPinError)}
            onChangeText={handlePinChange}
            accessibilityLabel="Enter Private Space PIN"
          />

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
      <View style={styles.gateBody}>
        <View style={{ gap: spacing[2] }}>
          <Text style={[typography.title, { color: colors.text.primary }]}>
            No hidden photos yet
          </Text>
          <Text style={[typography.body, { color: colors.text.secondary }]}>
            Photos imported here are encrypted on-device and never shown on Banks or Logins.
          </Text>
        </View>
        <VaultButton label="Import photos (Phase 1)" onPress={() => {}} />
      </View>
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
