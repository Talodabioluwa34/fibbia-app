import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as LocalAuthentication from 'expo-local-authentication';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBanner, ToggleSwitch, TopHeader, VaultButton } from '@/components/ui';
import { useVaultPreview } from '@/core/state/VaultPreviewStore';
import { useTheme } from '@/theme/ThemeContext';
import { ColorModePreference, radius, sizes, spacing, typography } from '@/theme/tokens';

export default function SettingsTabScreen() {
  const { colors, preference, setPreference } = useTheme();
  const router = useRouter();
  const { lockVault, resetDemoOnboarding } = useVaultPreview();
  const [bioStatus, setBioStatus] = useState<string | null>(null);

  const testBiometrics = async () => {
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      if (!hasHardware || !enrolled) {
        setBioStatus('Device has no enrolled fingerprint/face sensor.');
        return;
      }
      const res = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Verify Fibbia hardware biometrics',
      });
      setBioStatus(res.success ? 'Biometric authentication verified.' : 'Biometric prompt canceled.');
    } catch (err) {
      setBioStatus(err instanceof Error ? err.message : 'Biometric check unavailable.');
    }
  };

  const replaySplash = () => {
    resetDemoOnboarding();
    router.replace('/');
  };

  const modes: ColorModePreference[] = ['dark', 'light', 'system'];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg.canvas }]} edges={['top']}>
      <TopHeader title="Backup & Lock" />

      <ScrollView contentContainerStyle={styles.scroll}>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.bg.surface, borderColor: colors.border.default },
          ]}
        >
          <Text style={[typography.section, { color: colors.text.primary }]}>Appearance</Text>
          <View style={styles.segmentRow}>
            {modes.map((m) => {
              const active = preference === m;
              return (
                <Pressable
                  key={m}
                  onPress={() => setPreference(m)}
                  accessibilityRole="button"
                  style={[
                    styles.segmentBtn,
                    {
                      backgroundColor: active ? colors.bg.brand : colors.bg.canvas,
                      borderColor: active ? colors.border.brandEdge : colors.border.default,
                    },
                  ]}
                >
                  <Text
                    style={[
                      typography.label,
                      {
                        color: active ? colors.text.onBrand : colors.text.primary,
                        textTransform: 'capitalize',
                      },
                    ]}
                  >
                    {m}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: colors.bg.surface, borderColor: colors.border.default },
          ]}
        >
          <View style={styles.toggleRow}>
            <View style={{ flex: 1, gap: spacing[1] }}>
              <Text style={[typography.bodyStrong, { color: colors.text.primary }]}>
                Block screenshots & app previews
              </Text>
              <Text style={[typography.label, { color: colors.text.secondary }]}>
                FLAG_SECURE and 0ms Privacy Veil active while app is inactive.
              </Text>
            </View>
            <ToggleSwitch
              value
              locked
              accessibilityLabel="Screen capture protection locked on"
            />
          </View>
        </View>

        {bioStatus ? <StatusBanner tone="info" message={bioStatus} /> : null}

        <VaultButton
          label="Lock vault now"
          variant="primary"
          onPress={lockVault}
        />

        <VaultButton
          label="Test Native Biometrics"
          variant="secondary"
          onPress={() => void testBiometrics()}
        />

        <VaultButton
          label="Replay Splash & Onboarding Flow"
          variant="ghost"
          onPress={replaySplash}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {
    padding: spacing[4],
    gap: spacing[3],
  },
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing[4],
    gap: spacing[3],
  },
  segmentRow: {
    flexDirection: 'row',
    gap: spacing[2],
  },
  segmentBtn: {
    flex: 1,
    minHeight: sizes.touchMin,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  },
});
