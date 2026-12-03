import React, { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { InlineVerifyStatus, TopHeader, VaultButton, VaultInput } from '@/components/ui';
import { useVaultPreview } from '@/core/state/VaultPreviewStore';
import { validatePassphrasePair } from '@/core/validation/onboarding';
import { useTheme } from '@/theme/ThemeContext';
import { spacing, typography } from '@/theme/tokens';

export default function PassphraseScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { setMasterPassphrase } = useVaultPreview();
  const [passphrase, setPassphrase] = useState('');
  const [confirm, setConfirm] = useState('');
  const [passTouched, setPassTouched] = useState(false);
  const [confirmTouched, setConfirmTouched] = useState(false);
  const [deriving, setDeriving] = useState(false);

  const deriveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (deriveTimerRef.current) clearTimeout(deriveTimerRef.current);
    };
  }, []);

  const result = validatePassphrasePair(passphrase, confirm);
  const showPassError = passTouched ? result.passphraseError : null;
  const showConfirmError =
    confirmTouched || (confirm.length > 0 && confirm.length >= passphrase.length)
      ? result.confirmError
      : null;

  const verifyStatus = deriving
    ? 'verifying'
    : result.valid
      ? 'success'
      : 'idle';
  const verifyMessage = deriving
    ? 'Deriving vault key...'
    : result.valid
      ? 'Passphrases match'
      : null;

  const handleContinue = () => {
    if (!result.valid || deriving) return;
    void Haptics.selectionAsync().catch(() => {});
    setDeriving(true);
    setMasterPassphrase(passphrase);
    if (deriveTimerRef.current) clearTimeout(deriveTimerRef.current);
    deriveTimerRef.current = setTimeout(() => {
      setDeriving(false);
      router.push('/onboarding/recovery-key');
    }, 280);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg.canvas }]}>
      <TopHeader
        onBack={() => {
          if (!deriving) router.back();
        }}
        rightElement={
          <Text style={[typography.caption, { color: colors.text.tertiary }]}>1 / 4</Text>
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
          <View style={{ gap: spacing[2] }}>
            <Text style={[typography.display, { color: colors.text.primary }]}>
              Create a passphrase
            </Text>
            <Text style={[typography.body, { color: colors.text.secondary }]}>
              Locks your vault and backups. We cannot reset it.
            </Text>
          </View>

          <View style={{ gap: spacing[4], marginTop: spacing[2] }}>
            <VaultInput
              label="Passphrase"
              secret
              autoCapitalize="none"
              autoCorrect={false}
              placeholder="At least 10 characters"
              value={passphrase}
              onChangeText={setPassphrase}
              onBlur={() => setPassTouched(true)}
              error={showPassError}
            />

            <View style={{ gap: spacing[2] }}>
              <VaultInput
                label="Confirm passphrase"
                secret
                autoCapitalize="none"
                autoCorrect={false}
                placeholder="Enter it again"
                value={confirm}
                onChangeText={setConfirm}
                onBlur={() => setConfirmTouched(true)}
                error={showConfirmError}
              />
              <InlineVerifyStatus status={verifyStatus} message={verifyMessage} />
            </View>
          </View>
        </ScrollView>

        <View style={styles.ctaBar}>
          <VaultButton
            label="Continue"
            disabled={!result.valid || deriving}
            onPress={handleContinue}
          />
        </View>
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
    gap: spacing[4],
  },
  ctaBar: {
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[4],
  },
});
