import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { LockSimple } from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ProfileHeaderButton, TopHeader } from '@/components/ui';
import { VaultEmptyState } from '@/components/VaultEmptyState';
import { useVaultPreview } from '@/core/state/VaultPreviewStore';
import { useTheme } from '@/theme/ThemeContext';
import { sizes } from '@/theme/tokens';

export default function LoginsTabScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { driveConnected, lockVault } = useVaultPreview();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg.canvas }]} edges={['top']}>
      <TopHeader
        title="Logins"
        rightElement={
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Pressable
              onPress={lockVault}
              accessibilityRole="button"
              accessibilityLabel="Lock vault"
              style={styles.hit48}
            >
              <LockSimple size={21} weight="regular" color={colors.icon.default} />
            </Pressable>
            <ProfileHeaderButton
              showBackupDot={!driveConnected}
              onPress={() => router.push('/settings')}
            />
          </View>
        }
      />

      <VaultEmptyState
        variant="circles"
        title="No logins yet"
        subtitle="Save handles, passwords, and 2FA codes out of plain notes."
        actionLabel="Add login"
        onAction={() => {}}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  hit48: {
    minWidth: sizes.touchMin,
    minHeight: sizes.touchMin,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
