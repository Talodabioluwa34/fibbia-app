import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LockSimple, Plus, PushPin } from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActionPill, StatusBanner, TopHeader, VaultButton } from '@/components/ui';
import { useVaultPreview } from '@/core/state/VaultPreviewStore';
import { useTheme } from '@/theme/ThemeContext';
import { radius, sizes, spacing, typography } from '@/theme/tokens';

export default function BanksTabScreen() {
  const { colors } = useTheme();
  const { driveConnected, copySensitiveWithAutoClear, clipboardToast, lockVault } = useVaultPreview();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg.canvas }]} edges={['top']}>
      <TopHeader
        title="Banks"
        rightElement={
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Pressable
              onPress={lockVault}
              accessibilityRole="button"
              accessibilityLabel="Lock vault"
              style={styles.hit48}
            >
              <LockSimple size={22} weight="regular" color={colors.icon.default} />
            </Pressable>
            <Pressable
              onPress={() => {}}
              accessibilityRole="button"
              accessibilityLabel="Add bank details"
              style={styles.hit48}
            >
              <Plus size={24} weight="regular" color={colors.icon.default} />
            </Pressable>
          </View>
        }
      />

      <ScrollView contentContainerStyle={styles.scroll}>
        {!driveConnected ? (
          <StatusBanner
            tone="warning"
            message="Local vault active · Connect Google Drive on Settings tab for offsite backup"
          />
        ) : (
          <StatusBanner
            tone="success"
            message="Onboarding verified · Flow 02 Banks screens coming next"
          />
        )}

        <View
          style={[
            styles.rowCard,
            { backgroundColor: colors.bg.surface, borderColor: colors.border.default },
          ]}
        >
          <View style={{ flex: 1, gap: spacing[1] }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[1] }}>
              <PushPin size={14} weight="fill" color={colors.icon.active} />
              <Text style={[typography.bodyStrong, { color: colors.text.primary }]}>
                GTBank · Daily spend
              </Text>
            </View>
            <Text style={[typography.monoSecret, { color: colors.text.secondary }]}>
              0123456789
            </Text>
          </View>

          <ActionPill
            label="Copy"
            copied={clipboardToast?.startsWith('Account number') ?? false}
            onPress={() => void copySensitiveWithAutoClear('0123456789', 'Account number')}
          />
        </View>

        <View
          style={[
            styles.emptyNote,
            { backgroundColor: colors.bg.surface, borderColor: colors.border.default },
          ]}
        >
          <Text style={[typography.section, { color: colors.text.primary }]}>
            Phase 0 · Device Shell Verified
          </Text>
          <Text style={[typography.body, { color: colors.text.secondary }]}>
            Tap Copy above to test the real clipboard 30s countdown toast, or switch Dark/Light
            parity in Settings.
          </Text>
          <VaultButton label="Add bank account (Phase 1)" variant="secondary" onPress={() => {}} />
        </View>
      </ScrollView>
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
  scroll: {
    padding: spacing[4],
    gap: spacing[3],
  },
  rowCard: {
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing[4],
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  },
  emptyNote: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing[4],
    gap: spacing[3],
  },
});
