import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { LockSimple } from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FibbiaMark } from '@/components/FibbiaMark';
import { useTheme } from '@/theme/ThemeContext';
import { useVaultPreview } from '@/core/state/VaultPreviewStore';
import { spacing, typography } from '@/theme/tokens';

export default function SplashRouteScreen() {
  const { colors } = useTheme();
  const { hasVault } = useVaultPreview();
  const router = useRouter();

  useEffect(() => {
    // Hold only briefly to verify optical hand-off on device while routing cleanly
    const timer = setTimeout(() => {
      router.replace(hasVault ? '/(tabs)/banks' : '/onboarding/welcome');
    }, 320);
    return () => clearTimeout(timer);
  }, [hasVault, router]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg.canvas }]}>
      <View style={styles.upperOpticalSpacer} />

      <View style={styles.heroCenter}>
        <FibbiaMark presentation="tile" size={80} />
        <View style={styles.wordStack}>
          <Text style={[typography.display, { color: colors.text.primary }]}>Fibbia</Text>
          <Text style={[typography.label, { color: colors.text.secondary }]}>
            Zero-knowledge vault
          </Text>
        </View>
      </View>

      <View style={styles.flexSpacer} />

      <View style={styles.footer}>
        <LockSimple size={14} weight="regular" color={colors.text.secondary} />
        <Text style={[typography.caption, { color: colors.text.secondary }]}>
          Encrypted on this device
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    alignItems: 'center',
  },
  upperOpticalSpacer: {
    flex: 0.72,
  },
  heroCenter: {
    alignItems: 'center',
    gap: spacing[5],
  },
  wordStack: {
    alignItems: 'center',
    gap: spacing[1],
  },
  flexSpacer: {
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    paddingBottom: spacing[4],
  },
});
