import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { CloudArrowUp } from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TopHeader, VaultButton } from '@/components/ui';
import { useVaultPreview } from '@/core/state/VaultPreviewStore';
import { useTheme } from '@/theme/ThemeContext';
import { spacing, typography } from '@/theme/tokens';

export default function DriveConnectScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { completeOnboarding, setDriveConnected } = useVaultPreview();

  const finish = (connected: boolean) => {
    setDriveConnected(connected);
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
        <CloudArrowUp size={40} weight="fill" color={colors.icon.active} />
        <View style={{ gap: spacing[2], alignItems: 'center' }}>
          <Text style={[typography.display, { color: colors.text.primary, textAlign: 'center' }]}>
            Back up to Drive?
          </Text>
          <Text style={[typography.body, { color: colors.text.secondary, textAlign: 'center' }]}>
            Your backup is encrypted before it leaves this phone.
          </Text>
        </View>
      </View>

      <View style={styles.ctaBar}>
        <VaultButton label="Connect Google Drive" onPress={() => finish(true)} />
        <VaultButton label="Skip for now" variant="secondary" onPress={() => finish(false)} />
      </View>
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
    paddingBottom: spacing[8],
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[5],
  },
  ctaBar: {
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[4],
    gap: spacing[2],
  },
});
