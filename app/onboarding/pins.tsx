import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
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

  const sanitizePin = (v: string) => v.replace(/\D/g, '').slice(0, 6);
  const validation = validateDualPins(mainPin, privatePin);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg.canvas }]}>
      <TopHeader title="Set Quick PINs" onBack={() => router.back()} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <StepProgress step={3} caption="Step 3 of 4 · Cryptographic lock boundary" />

          <Text style={[typography.title, { color: colors.text.primary }]}>
            Set your quick PINs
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
              Used when opening the app daily for logins and bank details.
            </Text>
            <PinSlotRow value={mainPin} />
            <TextInput
              keyboardType="number-pad"
              maxLength={6}
              value={mainPin}
              onChangeText={(t) => setMainPin(sanitizePin(t))}
              placeholder="Tap to type 6-digit Main PIN"
              placeholderTextColor={colors.text.tertiary}
              style={[
                typography.monoSecret,
                styles.hiddenHelperInput,
                {
                  color: colors.text.primary,
                  borderColor: colors.border.default,
                  backgroundColor: colors.bg.canvas,
                },
              ]}
            />

            <View style={[styles.divider, { backgroundColor: colors.border.default }]} />

            <Pressable
              onPress={() => setBiometricsEnabled(!biometricsEnabled)}
              style={styles.toggleRow}
            >
              <Text style={[typography.bodyStrong, { color: colors.text.primary, flex: 1 }]}>
                Use Face ID / Fingerprint for main vault
              </Text>
              <ToggleSwitch
                value={biometricsEnabled}
                onValueChange={setBiometricsEnabled}
                accessibilityLabel="Use biometrics for main vault"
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
                Private Space PIN (must differ)
              </Text>
            </View>
            <Text style={[typography.label, { color: colors.text.secondary }]}>
              Required every time you open Confidential Pictures. Locks immediately when you leave
              that tab.
            </Text>
            <PinSlotRow value={privatePin} error={Boolean(validation.samePinWarning)} />
            <TextInput
              keyboardType="number-pad"
              maxLength={6}
              value={privatePin}
              onChangeText={(t) => setPrivatePin(sanitizePin(t))}
              placeholder="Tap to type distinct 6-digit Private PIN"
              placeholderTextColor={colors.text.tertiary}
              style={[
                typography.monoSecret,
                styles.hiddenHelperInput,
                {
                  color: colors.text.primary,
                  borderColor: colors.border.default,
                  backgroundColor: colors.bg.canvas,
                },
              ]}
            />
          </View>

          {validation.samePinWarning ? (
            <StatusBanner tone="warning" message={validation.samePinWarning} />
          ) : null}
        </ScrollView>

        <View style={styles.ctaBar}>
          <VaultButton
            label="Finish setup"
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
  hiddenHelperInput: {
    minHeight: 44,
    borderRadius: radius.sm,
    borderWidth: 1,
    paddingHorizontal: spacing[3],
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
