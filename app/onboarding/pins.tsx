import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  PinSlotRow,
  StatusBanner,
  ToggleSwitch,
  TopHeader,
  VaultButton,
} from '@/components/ui';
import { useVaultPreview } from '@/core/state/VaultPreviewStore';
import { validateDualPins } from '@/core/validation/onboarding';
import { useTheme } from '@/theme/ThemeContext';
import { spacing, typography } from '@/theme/tokens';

export default function PinsScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { biometricsEnabled, setBiometricsEnabled } = useVaultPreview();

  const [mainPin, setMainPin] = useState('');
  const [privatePin, setPrivatePin] = useState('');

  const validation = validateDualPins(mainPin, privatePin);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg.canvas }]}>
      <TopHeader
        onBack={() => router.back()}
        rightElement={
          <Text style={[typography.caption, { color: colors.text.tertiary }]}>3 / 4</Text>
        }
      />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={{ gap: spacing[2] }}>
            <Text style={[typography.display, { color: colors.text.primary }]}>
              Set your PINs
            </Text>
            <Text style={[typography.body, { color: colors.text.secondary }]}>
              Choose two different 6-digit codes.
            </Text>
          </View>

          <View style={styles.sectionBlock}>
            <View style={styles.labelRow}>
              <Text style={[typography.bodyStrong, { color: colors.text.primary }]}>Vault PIN</Text>
              <Text style={[typography.caption, { color: colors.text.tertiary }]}>
                Banks & logins
              </Text>
            </View>
            <PinSlotRow
              value={mainPin}
              onChangeText={setMainPin}
              accessibilityLabel="Main Vault 6-digit PIN"
            />
          </View>

          <View style={styles.sectionBlock}>
            <View style={styles.labelRow}>
              <Text style={[typography.bodyStrong, { color: colors.text.primary }]}>
                Private PIN
              </Text>
              <Text style={[typography.caption, { color: colors.text.tertiary }]}>
                Hidden photos
              </Text>
            </View>
            <PinSlotRow
              value={privatePin}
              onChangeText={setPrivatePin}
              error={Boolean(validation.samePinWarning)}
              accessibilityLabel="Private Space 6-digit PIN"
            />
          </View>

          {validation.samePinWarning ? (
            <StatusBanner tone="warning" message={validation.samePinWarning} />
          ) : null}

          <Pressable
            onPress={() => setBiometricsEnabled(!biometricsEnabled)}
            style={styles.toggleRow}
          >
            <Text style={[typography.body, { color: colors.text.secondary, flex: 1 }]}>
              Unlock with biometrics
            </Text>
            <ToggleSwitch
              value={biometricsEnabled}
              onValueChange={setBiometricsEnabled}
              accessibilityLabel="Unlock main vault with biometrics"
            />
          </Pressable>
        </ScrollView>

        <View style={styles.ctaBar}>
          <VaultButton
            label="Create vault"
            disabled={!validation.valid}
            onPress={() => router.push('/onboarding/drive-connect')}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing[4],
    paddingTop: spacing[2],
    paddingBottom: spacing[6],
    gap: spacing[6],
  },
  sectionBlock: {
    gap: spacing[3],
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  },
  ctaBar: {
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[4],
  },
});
