import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LegalDocumentSheet } from '@/components/SettingsSheets';
import { VaultButton } from '@/components/ui';
import { VaultMatrixHero } from '@/components/VaultMatrixHero';
import { useVaultPreview } from '@/core/state/VaultPreviewStore';
import { useTheme } from '@/theme/ThemeContext';
import { spacing, typography } from '@/theme/tokens';

export default function WelcomeScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { legalAcceptedAt, acceptLegalPolicies } = useVaultPreview();

  const [openDoc, setOpenDoc] = useState<'privacy' | 'license' | null>(null);

  const handleProceed = (route: '/onboarding/passphrase' | '/onboarding/restore') => {
    acceptLegalPolicies();
    router.push(route);
  };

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
          onPress={() => handleProceed('/onboarding/passphrase')}
        />
        <VaultButton
          label="Restore existing vault"
          variant="secondary"
          onPress={() => handleProceed('/onboarding/restore')}
        />
      </View>

      <Text
        style={[
          typography.caption,
          styles.legalFooter,
          { color: colors.text.tertiary },
        ]}
      >
        By continuing, you agree to Fibbia&apos;s{' '}
        <Text
          accessibilityRole="link"
          onPress={() => setOpenDoc('privacy')}
          style={{ color: colors.text.brand }}
        >
          Privacy Policy
        </Text>{' '}
        and{' '}
        <Text
          accessibilityRole="link"
          onPress={() => setOpenDoc('license')}
          style={{ color: colors.text.brand }}
        >
          Proprietary License
        </Text>
        .
      </Text>

      <LegalDocumentSheet
        visible={openDoc !== null}
        docType={openDoc}
        acceptedAt={legalAcceptedAt}
        onAccept={acceptLegalPolicies}
        onClose={() => setOpenDoc(null)}
      />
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
  legalFooter: {
    textAlign: 'center',
    paddingTop: spacing[3],
    paddingHorizontal: spacing[4],
    lineHeight: 18,
  },
});
