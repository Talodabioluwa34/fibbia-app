import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TopHeader, VaultButton, VaultInput } from '@/components/ui';
import { useVaultPreview } from '@/core/state/VaultPreviewStore';
import { useTheme } from '@/theme/ThemeContext';
import { spacing, typography } from '@/theme/tokens';

export default function RestoreVaultScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { completeOnboarding, setDriveConnected } = useVaultPreview();

  const [source, setSource] = useState<'drive' | 'file' | null>(null);
  const [passphrase, setPassphrase] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleRestore = () => {
    if (passphrase.trim().length < 10) {
      setError('Enter your 10+ character passphrase or recovery key.');
      return;
    }
    setDriveConnected(source === 'drive');
    completeOnboarding();
    router.replace('/(tabs)/banks');
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg.canvas }]}>
      <TopHeader onBack={() => router.back()} />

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
              Restore your vault
            </Text>
            <Text style={[typography.body, { color: colors.text.secondary }]}>
              Sign in with Google Drive or choose a .fibbia file from this phone.
            </Text>
          </View>

          {source === null ? (
            <View style={{ gap: spacing[2], marginTop: spacing[2] }}>
              <VaultButton
                label="Restore from Google Drive"
                variant="primary"
                onPress={() => setSource('drive')}
              />
              <VaultButton
                label="Choose .fibbia file"
                variant="secondary"
                onPress={() => setSource('file')}
              />
            </View>
          ) : (
            <View style={{ gap: spacing[4], marginTop: spacing[2] }}>
              <Text style={[typography.label, { color: colors.text.brand }]}>
                {source === 'drive'
                  ? 'Google Drive backup selected (preview)'
                  : 'Local .fibbia file selected (preview)'}
              </Text>
              <VaultInput
                label="Master passphrase or 12-word key"
                secret
                autoCapitalize="none"
                autoCorrect={false}
                placeholder="Enter passphrase to decrypt"
                value={passphrase}
                onChangeText={(t) => {
                  setPassphrase(t);
                  if (error) setError(null);
                }}
                error={error}
              />
              <VaultButton
                label="Unlock backup"
                variant="primary"
                onPress={handleRestore}
              />
              <VaultButton
                label="Choose another source"
                variant="ghost"
                onPress={() => {
                  setSource(null);
                  setPassphrase('');
                  setError(null);
                }}
              />
            </View>
          )}
        </ScrollView>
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
});
