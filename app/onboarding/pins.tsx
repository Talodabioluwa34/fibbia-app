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
import { LockKey } from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  PinSlotRow,
  StatusBanner,
  StepProgress,
  ToggleSwitch,
  TopHeader,
  VaultButton,
} from '@/components/ui';
import { useVaultPreview } from '@/core/state/VaultPreviewStore';
import { validateDualPins } from '@/core/validation/onboarding';
import { useTheme } from '@/theme/ThemeContext';
import { radius, spacing, typography } from '@/theme/tokens';

export default function PinsScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { biometricsEnabled, setBiometricsEnabled } = useVaultPreview();

  const [mainPin, setMainPin] = useState('');
  const [privatePin, setPrivatePin] = useState('');

  const validation = validateDualPins(mainPin, privatePin);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg.canvas }]}>
      <TopHeader title="Step 3 of 4" onBack={() => router.back()} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <StepProgress step={3} caption="Cryptographic lock boundary" />

          <Text style={[typography.title, { color: colors.text.primary }]}>
            Set your lock PINs
          </Text>

          <View
            style={[
              styles.card,
              { backgroundColor: colors.bg.surface, borderColor: colors.border.default },
            ]}
          >
            <Text style={[typography.section, { color: colors.text.primary }]}>
              Main Vault PIN
            </Text>
            <Text style={[typography.label, { color: colors.text.secondary }]}>
              Unlocks Banks and Logins daily.
            </Text>
            <PinSlotRow
              value={mainPin}
              onChangeText={setMainPin}
              accessibilityLabel="Main Vault 6-digit PIN"
            />

            <View style={[styles.divider, { backgroundColor: colors.border.default }]} />

            <Pressable
              onPress={() => setBiometricsEnabled(!biometricsEnabled)}
              style={styles.toggleRow}
            >
              <Text style={[typography.bodyStrong, { color: colors.text.primary, flex: 1 }]}>
                Unlock with biometrics
              </Text>
              <ToggleSwitch
                value={biometricsEnabled}
                onValueChange={setBiometricsEnabled}
                accessibilityLabel="Unlock main vault with biometrics"
              />
            </Pressable>
          </View>

          <View
            style={[
              styles.card,
              { backgroundColor: colors.bg.surface, borderColor: colors.border.default },
            ]}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
              <LockKey size={18} weight="fill" color={colors.icon.active} />
              <Text style={[typography.section, { color: colors.text.primary }]}>
                Private Space PIN
              </Text>
            </View>
            <Text style={[typography.label, { color: colors.text.secondary }]}>
              Separate lock for hidden photos. Locks the moment you leave.
            </Text>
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
    paddingTop: spacing[3],
    paddingBottom: spacing[6],
    gap: spacing[3],
  },
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing[4],
    gap: spacing[3],
  },
  divider: {
    height: 1,
    width: '100%',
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
