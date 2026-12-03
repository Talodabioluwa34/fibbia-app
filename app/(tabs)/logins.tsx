import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { LockSimple } from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ProfileHeaderButton, TopHeader, VaultButton } from '@/components/ui';
import { useVaultPreview } from '@/core/state/VaultPreviewStore';
import { useTheme } from '@/theme/ThemeContext';
import { radius, sizes, spacing, typography } from '@/theme/tokens';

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
      <View style={styles.body}>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.bg.surface, borderColor: colors.border.default },
          ]}
        >
          <Text style={[typography.title, { color: colors.text.primary }]}>
            No social logins saved yet
          </Text>
          <Text style={[typography.body, { color: colors.text.secondary }]}>
            Save handles, passwords, and 2FA backup codes cleanly—no digging through plain text
            notes.
          </Text>
          <VaultButton label="Add social login (Phase 1)" onPress={() => {}} />
        </View>
      </View>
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
  body: { flex: 1, padding: spacing[4], justifyContent: 'center' },
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing[5],
    gap: spacing[3],
  },
});
