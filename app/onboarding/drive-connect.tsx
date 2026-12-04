import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { CloudArrowUp, ShieldCheck } from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DriveConnectSheet } from '@/components/DriveBackupSheet';
import { StatusBanner, TopHeader, VaultButton } from '@/components/ui';
import { useVaultPreview } from '@/core/state/VaultPreviewStore';
import { useTheme } from '@/theme/ThemeContext';
import { radius, spacing, typography } from '@/theme/tokens';

export default function DriveConnectScreen() {
  const { colors, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const router = useRouter();
  const {
    completeOnboarding,
    connectGoogleDrive,
    setDriveConnected,
  } = useVaultPreview();

  const [connectSheetOpen, setConnectSheetOpen] = useState(false);
  const [canceledNotice, setCanceledNotice] = useState<string | null>(null);

  const finishSkipped = () => {
    setDriveConnected(false);
    completeOnboarding();
    router.replace('/(tabs)/banks');
  };

  const finishConnected = (email: string) => {
    connectGoogleDrive(email);
    setConnectSheetOpen(false);
    completeOnboarding();
    router.replace('/(tabs)/banks');
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg.canvas }]}>
      <TopHeader
        onBack={() => router.back()}
        rightElement={
          <Text style={[typography.caption, { color: colors.text.tertiary }]}>4 / 4</Text>
        }
      />

      <View style={styles.centerStage}>
        <CloudArrowUp size={44} weight="fill" color={colors.icon.active} />
        <View style={{ gap: spacing[2], alignItems: 'center' }}>
          <Text style={[typography.display, { color: colors.text.primary, textAlign: 'center' }]}>
            Back up to Drive?
          </Text>
          <Text style={[typography.body, { color: colors.text.secondary, textAlign: 'center' }]}>
            Your backup is encrypted before it leaves this phone so you can restore cleanly if you switch devices.
          </Text>
        </View>

        <View
          style={[
            styles.scopeCard,
            { backgroundColor: isLight ? colors.bg.subtle : colors.bg.surface },
          ]}
        >
          <ShieldCheck size={18} weight="fill" color={colors.status.successInk} />
          <Text style={[typography.caption, { color: colors.text.secondary, flex: 1 }]}>
            Hidden app folder only — Fibbia never sees your personal Drive files, and you can connect or disconnect anytime in Settings.
          </Text>
        </View>

        {canceledNotice ? (
          <View style={{ width: '100%' }}>
            <StatusBanner tone="info" message={canceledNotice} />
          </View>
        ) : null}
      </View>

      <View style={styles.ctaBar}>
        <VaultButton
          label="Connect Google Drive"
          onPress={() => {
            setCanceledNotice(null);
            setConnectSheetOpen(true);
          }}
        />
        <VaultButton
          label="Skip for now (Keep local only)"
          variant="secondary"
          onPress={finishSkipped}
        />
      </View>

      <DriveConnectSheet
        visible={connectSheetOpen}
        allowExistingConflict
        onConnected={finishConnected}
        onSwitchToRestore={() => {
          setConnectSheetOpen(false);
          router.replace('/onboarding/restore');
        }}
        onCancel={() => {
          setConnectSheetOpen(false);
          setCanceledNotice(
            'Google Drive sign-in canceled. Your vault stays encrypted on this device — you can connect anytime in Settings.',
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  centerStage: {
    flex: 1,
    paddingHorizontal: spacing[6],
    paddingBottom: spacing[6],
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[5],
  },
  scopeCard: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[3],
    borderRadius: radius.md,
  },
  ctaBar: {
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[4],
    gap: spacing[2],
  },
});
