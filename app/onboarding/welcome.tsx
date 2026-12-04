import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { Check } from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LegalDocumentSheet } from '@/components/SettingsSheets';
import { VaultButton } from '@/components/ui';
import { VaultMatrixHero } from '@/components/VaultMatrixHero';
import { useVaultPreview } from '@/core/state/VaultPreviewStore';
import { useTheme } from '@/theme/ThemeContext';
import { radius, spacing, typography } from '@/theme/tokens';

export default function WelcomeScreen() {
  const { colors, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const router = useRouter();
  const { legalAcceptedAt, acceptLegalPolicies } = useVaultPreview();

  const [agreed, setAgreed] = useState(legalAcceptedAt !== null);
  const [openDoc, setOpenDoc] = useState<'privacy' | 'license' | null>(null);

  const toggleAgreed = () => {
    void Haptics.selectionAsync().catch(() => {});
    const next = !agreed;
    setAgreed(next);
    if (next) acceptLegalPolicies();
  };

  const handleProceed = (route: '/onboarding/passphrase' | '/onboarding/restore') => {
    if (!agreed) return;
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

      {/* Legal Policy & Proprietary License Consent */}
      <View
        style={[
          styles.consentBox,
          { backgroundColor: isLight ? colors.bg.subtle : colors.bg.surface },
        ]}
      >
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: agreed }}
          accessibilityLabel="Agree to the Privacy Policy and Proprietary License"
          onPress={toggleAgreed}
          style={styles.checkboxHit}
        >
          <View
            style={[
              styles.checkbox,
              {
                backgroundColor: agreed ? colors.bg.brand : 'transparent',
                borderColor: agreed ? colors.bg.brand : colors.border.strong,
              },
            ]}
          >
            {agreed ? <Check size={14} weight="bold" color={colors.text.onBrand} /> : null}
          </View>
        </Pressable>

        <Text style={[typography.label, { color: colors.text.secondary, flex: 1, lineHeight: 20 }]}>
          I agree to Fibbia&apos;s{' '}
          <Text
            accessibilityRole="link"
            onPress={() => setOpenDoc('privacy')}
            style={{ color: colors.text.brand, fontWeight: '600' }}
          >
            Privacy Policy
          </Text>{' '}
          and{' '}
          <Text
            accessibilityRole="link"
            onPress={() => setOpenDoc('license')}
            style={{ color: colors.text.brand, fontWeight: '600' }}
          >
            Proprietary License
          </Text>
          .
        </Text>
      </View>

      <View style={styles.ctaBar}>
        <VaultButton
          label="Create new vault"
          variant="primary"
          disabled={!agreed}
          onPress={() => handleProceed('/onboarding/passphrase')}
        />
        <VaultButton
          label="Restore existing vault"
          variant="secondary"
          disabled={!agreed}
          onPress={() => handleProceed('/onboarding/restore')}
        />
      </View>

      <LegalDocumentSheet
        visible={openDoc !== null}
        docType={openDoc}
        acceptedAt={agreed ? legalAcceptedAt : null}
        onAccept={() => {
          setAgreed(true);
          acceptLegalPolicies();
        }}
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
    paddingBottom: spacing[4],
    gap: spacing[2],
    alignItems: 'center',
  },
  consentBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    borderRadius: radius.lg,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[3],
    marginBottom: spacing[3],
  },
  checkboxHit: {
    padding: 4,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: radius.xs,
    borderWidth: 1.8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaBar: {
    gap: spacing[2],
  },
});
