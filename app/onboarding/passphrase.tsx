import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StepProgress, TopHeader, VaultButton, VaultInput } from '@/components/ui';
import { validatePassphrasePair } from '@/core/validation/onboarding';
import { useTheme } from '@/theme/ThemeContext';
import { radius, spacing, typography } from '@/theme/tokens';

export default function PassphraseScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const [passphrase, setPassphrase] = useState('');
  const [confirm, setConfirm] = useState('');

  const result = validatePassphrasePair(passphrase, confirm);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg.canvas }]}>
      <TopHeader title="Create Master Passphrase" onBack={() => router.back()} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <StepProgress step={1} caption="Step 1 of 4 · Vault encryption key" />

          <View style={{ gap: spacing[2] }}>
            <Text style={[typography.title, { color: colors.text.primary }]}>
              Create your Master Passphrase
            </Text>
            <Text style={[typography.body, { color: colors.text.secondary }]}>
              This locks your entire vault and encrypts your Google Drive backups. We never see it
              and cannot reset it for you.
            </Text>
          </View>

          <VaultInput
            label="Master Passphrase"
            secret
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="At least 10 characters, mix words you remember"
            value={passphrase}
            onChangeText={setPassphrase}
            error={result.passphraseError}
          />

          <View style={{ gap: spacing[2] }}>
            <View style={{ flexDirection: 'row', gap: spacing[1] }}>
              {[1, 2, 3, 4].map((idx) => (
                <View
                  key={idx}
                  style={{
                    flex: 1,
                    height: 4,
                    borderRadius: radius.full,
                    backgroundColor:
                      idx <= result.strengthSegments
                        ? result.strengthSegments >= 3
                          ? colors.status.successInk
                          : colors.status.warningInk
                        : colors.bg.subtle,
                  }}
                />
              ))}
            </View>
            <Text
              style={[
                typography.caption,
                {
                  color:
                    result.strengthSegments >= 3
                      ? colors.status.successInk
                      : colors.text.secondary,
                },
              ]}
            >
              {result.strengthLabel}
            </Text>
          </View>

          <VaultInput
            label="Confirm passphrase"
            secret
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="Re-enter your Master Passphrase"
            value={confirm}
            onChangeText={setConfirm}
            error={result.confirmError}
          />
        </ScrollView>

        <View style={styles.ctaBar}>
          <VaultButton
            label="Save Master Passphrase"
            disabled={!result.valid}
            onPress={() => router.push('/onboarding/recovery-key')}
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
    paddingTop: spacing[4],
    paddingBottom: spacing[6],
    gap: spacing[4],
  },
  ctaBar: {
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[4],
  },
});
