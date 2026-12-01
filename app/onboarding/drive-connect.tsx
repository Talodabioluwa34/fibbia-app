import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { CaretRight, CloudArrowUp, Key, LockSimple, ShieldCheck } from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StepProgress, TopHeader, VaultButton } from '@/components/ui';
import { useVaultPreview } from '@/core/state/VaultPreviewStore';
import { useTheme } from '@/theme/ThemeContext';
import { radius, spacing, typography } from '@/theme/tokens';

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
      <TopHeader title="Backup Setup" onBack={() => router.back()} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <StepProgress step={4} caption="Step 4 of 4 · Optional encrypted cloud copy" />

        <View
          style={[
            styles.card,
            { backgroundColor: colors.bg.surface, borderColor: colors.border.default },
          ]}
        >
          <View
            style={[
              styles.diagramPill,
              { backgroundColor: colors.bg.canvas, borderColor: colors.border.default },
            ]}
          >
            <View style={styles.nodeItem}>
              <LockSimple size={16} weight="regular" color={colors.text.primary} />
              <Text style={[typography.caption, { color: colors.text.primary }]}>
                Phone (.fibbia)
              </Text>
            </View>
            <CaretRight size={14} weight="regular" color={colors.icon.default} />
            <View style={styles.nodeItem}>
              <CloudArrowUp size={16} weight="fill" color={colors.icon.active} />
              <Text style={[typography.caption, { color: colors.text.brand }]}>
                Drive App Folder
              </Text>
            </View>
          </View>
        </View>

        <View style={{ gap: spacing[2] }}>
          <Text style={[typography.title, { color: colors.text.primary }]}>
            Back up safely to Google Drive?
          </Text>
          <Text style={[typography.body, { color: colors.text.secondary }]}>
            Fibbia encrypts everything on this phone first, then saves a locked snapshot to a
            hidden folder in your Google Drive.
          </Text>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: colors.bg.surface, borderColor: colors.border.default },
          ]}
        >
          <View style={styles.assureRow}>
            <ShieldCheck size={20} weight="fill" color={colors.icon.active} />
            <View style={{ flex: 1, gap: spacing[1] }}>
              <Text style={[typography.bodyStrong, { color: colors.text.primary }]}>
                Hidden appDataFolder scope
              </Text>
              <Text style={[typography.label, { color: colors.text.secondary }]}>
                Fibbia cannot view, list, or edit your personal Drive files.
              </Text>
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border.default }]} />

          <View style={styles.assureRow}>
            <Key size={20} weight="fill" color={colors.icon.active} />
            <View style={{ flex: 1, gap: spacing[1] }}>
              <Text style={[typography.bodyStrong, { color: colors.text.primary }]}>
                Restores without lock-in
              </Text>
              <Text style={[typography.label, { color: colors.text.secondary }]}>
                Also supports offline .fibbia exports via Share Sheet anytime.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={styles.ctaBar}>
        <VaultButton label="Connect Google Drive" onPress={() => finish(true)} />
        <VaultButton label="Skip for now" variant="ghost" onPress={() => finish(false)} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing[4],
    paddingTop: spacing[3],
    paddingBottom: spacing[6],
    gap: spacing[4],
  },
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing[4],
    gap: spacing[3],
  },
  diagramPill: {
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing[3],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  nodeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  assureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[3],
  },
  divider: {
    height: 1,
    width: '100%',
  },
  ctaBar: {
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[4],
    gap: spacing[2],
  },
});
