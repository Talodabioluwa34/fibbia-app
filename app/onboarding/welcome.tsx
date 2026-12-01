import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { CloudArrowUp, Key, LockKey } from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FibbiaMark } from '@/components/FibbiaMark';
import { VaultButton } from '@/components/ui';
import { useTheme } from '@/theme/ThemeContext';
import { radius, spacing, typography } from '@/theme/tokens';

export default function WelcomeScreen() {
  const { colors } = useTheme();
  const router = useRouter();

  const items = [
    {
      Icon: Key,
      title: 'Banks & social logins fast',
      sub: '1-tap copy with automatic 30s clipboard clear.',
    },
    {
      Icon: LockKey,
      title: 'Isolated Private Space',
      sub: 'Confidential photos sit behind a separate Second Lock.',
    },
    {
      Icon: CloudArrowUp,
      title: 'Zero-knowledge Drive backup',
      sub: 'Locked .fibbia snapshot encrypted before leaving your phone.',
    },
  ];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg.canvas }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBlock}>
          <FibbiaMark presentation="tile" size={80} />
          <View style={{ gap: spacing[2] }}>
            <Text style={[typography.display, { color: colors.text.primary }]}>
              Keep your secrets in one private place
            </Text>
            <Text style={[typography.body, { color: colors.text.secondary }]}>
              Encrypted on this device. No tracking, no cloud account required to start.
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.bg.surface,
              borderColor: colors.border.default,
            },
          ]}
        >
          {items.map(({ Icon, title, sub }, idx) => (
            <React.Fragment key={title}>
              <View style={styles.featureRow}>
                <Icon size={20} weight="fill" color={colors.icon.active} />
                <View style={{ flex: 1, gap: spacing[1] }}>
                  <Text style={[typography.bodyStrong, { color: colors.text.primary }]}>
                    {title}
                  </Text>
                  <Text style={[typography.label, { color: colors.text.secondary }]}>
                    {sub}
                  </Text>
                </View>
              </View>
              {idx < items.length - 1 ? (
                <View style={[styles.divider, { backgroundColor: colors.border.default }]} />
              ) : null}
            </React.Fragment>
          ))}
        </View>
      </ScrollView>

      <View style={styles.ctaBar}>
        <VaultButton
          label="Create new vault"
          variant="primary"
          onPress={() => router.push('/onboarding/passphrase')}
        />
        <VaultButton
          label="Restore from Google Drive or backup file"
          variant="ghost"
          onPress={() => router.push('/onboarding/drive-connect')}
        />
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
    paddingTop: spacing[6],
    paddingBottom: spacing[6],
    gap: spacing[5],
  },
  topBlock: {
    gap: spacing[5],
  },
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing[4],
    gap: spacing[3],
  },
  featureRow: {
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
