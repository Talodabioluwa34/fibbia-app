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
import { PinSlotRow, ToggleSwitch, TopHeader, VaultButton } from '@/components/ui';
import { useVaultPreview } from '@/core/state/VaultPreviewStore';
import { validateSinglePin } from '@/core/validation/onboarding';
import { useTheme } from '@/theme/ThemeContext';
import { spacing, typography } from '@/theme/tokens';

export default function PinsScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { biometricsEnabled, setBiometricsEnabled, setVaultPin } = useVaultPreview();

  const [pin, setPin] = useState('');
  const valid = validateSinglePin(pin);

  const handleCreate = () => {
    if (!valid) return;
    setVaultPin(pin);
    router.push('/onboarding/drive-connect');
  };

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
              Set your vault PIN
            </Text>
            <Text style={[typography.body, { color: colors.text.secondary }]}>
              Opens your banks and logins each day.
            </Text>
          </View>

          <View style={styles.sectionBlock}>
            <PinSlotRow
              value={pin}
              onChangeText={setPin}
              accessibilityLabel="6-digit Vault PIN"
            />
          </View>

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
              accessibilityLabel="Unlock vault with biometrics"
            />
          </Pressable>
        </ScrollView>

        <View style={styles.ctaBar}>
          <VaultButton
            label="Create vault"
            disabled={!valid}
            onPress={handleCreate}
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
    paddingTop: spacing[2],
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
