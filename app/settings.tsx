import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { useRouter } from 'expo-router';
import { CloudCheck, CloudSlash } from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBanner, ToggleSwitch, TopHeader, VaultButton } from '@/components/ui';
import { FolderViewMode, useVaultPreview } from '@/core/state/VaultPreviewStore';
import { useTheme } from '@/theme/ThemeContext';
import { ColorModePreference, radius, sizes, spacing, typography } from '@/theme/tokens';

export default function SettingsScreen() {
  const { colors, preference, setPreference, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const router = useRouter();
  const {
    hasVault,
    unlocked,
    banks,
    ids,
    driveConnected,
    setDriveConnected,
    viewMode,
    setViewMode,
    clearSampleItems,
    restoreSampleItems,
    lockVault,
    resetDemoOnboarding,
  } = useVaultPreview();
  const [bioStatus, setBioStatus] = useState<string | null>(null);
  const hasAnyItems = banks.length > 0 || ids.length > 0;

  useEffect(() => {
    if (hasVault && !unlocked) {
      router.replace('/lock');
    }
  }, [hasVault, unlocked, router]);

  if (hasVault && !unlocked) {
    return null;
  }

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

  const handleLockNow = () => {
    lockVault();
    router.replace('/lock');
  };

  const replaySplash = () => {
    resetDemoOnboarding();
    router.replace('/');
  };

  const modes: ColorModePreference[] = ['dark', 'light', 'system'];
  const layouts: { key: FolderViewMode; label: string }[] = [
    { key: 'grid', label: 'Folder grid' },
    { key: 'list', label: 'List' },
  ];

  const cardSurface = {
    backgroundColor: colors.bg.surface,
    borderColor: colors.border.default,
    borderWidth: isLight ? 1 : 0,
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg.canvas }]}>
      <TopHeader title="Profile & Settings" onBack={() => router.back()} />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={[styles.card, cardSurface]}>
          <View style={styles.backupRow}>
            {driveConnected ? (
              <CloudCheck size={22} weight="fill" color={colors.status.successInk} />
            ) : (
              <CloudSlash size={22} weight="regular" color={colors.status.warningInk} />
            )}
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[typography.bodyStrong, { color: colors.text.primary }]}>
                {driveConnected ? 'Google Drive backup on' : 'Google Drive backup off'}
              </Text>
              <Text style={[typography.label, { color: colors.text.secondary }]}>
                {driveConnected
                  ? 'Encrypted backup connected to your account.'
                  : 'Your secrets stay on this phone until Drive is connected.'}
              </Text>
            </View>
          </View>
          <VaultButton
            label={driveConnected ? 'Disconnect Drive' : 'Connect Google Drive'}
            variant="secondary"
            onPress={() => setDriveConnected(!driveConnected)}
          />
        </View>

        <View style={[styles.card, cardSurface]}>
          <Text style={[typography.section, { color: colors.text.primary }]}>Folder layout</Text>
          <View style={styles.segmentRow}>
            {layouts.map((item) => {
              const active = viewMode === item.key;
              return (
                <Pressable
                  key={item.key}
                  onPress={() => setViewMode(item.key)}
                  accessibilityRole="button"
                  style={[
                    styles.segmentBtn,
                    {
                      backgroundColor: active ? colors.bg.brand : colors.bg.canvas,
                      borderColor: active ? colors.border.brandEdge : colors.border.default,
                      borderWidth: isLight ? 1 : 0,
                    },
                  ]}
                >
                  <Text
                    style={[
                      typography.label,
                      { color: active ? colors.text.onBrand : colors.text.primary },
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={[styles.card, cardSurface]}>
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
                      borderWidth: isLight ? 1 : 0,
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

        <View style={[styles.card, cardSurface]}>
          <View style={styles.toggleRow}>
            <View style={{ flex: 1, gap: spacing[1] }}>
              <Text style={[typography.bodyStrong, { color: colors.text.primary }]}>
                Block screenshots & previews
              </Text>
              <Text style={[typography.label, { color: colors.text.secondary }]}>
                Screen capture block and privacy veil stay on while active.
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

        <VaultButton label="Lock vault now" variant="primary" onPress={handleLockNow} />

        <VaultButton
          label="Test Native Biometrics"
          variant="secondary"
          onPress={() => void testBiometrics()}
        />

        <VaultButton
          label={hasAnyItems ? 'Preview empty states (Clear items)' : 'Restore sample Banks & IDs'}
          variant="secondary"
          onPress={hasAnyItems ? clearSampleItems : restoreSampleItems}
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
    padding: spacing[4],
    gap: spacing[3],
  },
  backupRow: {
    flexDirection: 'row',
    alignItems: 'center',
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  },
});
