import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { VaultButton } from '@/components/ui';
import { VaultMatrixHero } from '@/components/VaultMatrixHero';
import { useTheme } from '@/theme/ThemeContext';
import { spacing, typography } from '@/theme/tokens';

export default function WelcomeScreen() {
  const { colors } = useTheme();
  const router = useRouter();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg.canvas }]}>
      <View style={styles.visualStage}>
        <VaultMatrixHero />
      </View>

      <View style={styles.copyBlock}>
        <Text
          style={[
            typography.display,
            {
              color: colors.text.primary,
              textAlign: 'center',
            },
          ]}
        >
          Keep your secrets in one private place
        </Text>
        <Text
          style={[
            typography.body,
            {
              color: colors.text.secondary,
              textAlign: 'center',
            },
          ]}
        >
          Encrypted on this device. No account required.
        </Text>
      </View>

      <View style={styles.ctaBar}>
        <VaultButton
          label="Create new vault"
          variant="primary"
          onPress={() => router.push('/onboarding/passphrase')}
        />
        <VaultButton
          label="Restore existing vault"
          variant="secondary"
          onPress={() => router.push('/onboarding/drive-connect')}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[4],
  },
  visualStage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: spacing[4],
  },
  copyBlock: {
    paddingHorizontal: spacing[3],
    paddingBottom: spacing[6],
    gap: spacing[2],
    alignItems: 'center',
  },
  ctaBar: {
    gap: spacing[2],
  },
});
