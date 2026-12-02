import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeContext';
import { useVaultPreview } from '@/core/state/VaultPreviewStore';
import { radius, spacing, typography } from '@/theme/tokens';

export default function SplashRouteScreen() {
  const { colors } = useTheme();
  const { hasVault } = useVaultPreview();
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace(hasVault ? '/(tabs)/banks' : '/onboarding/welcome');
    }, 1100);
    return () => clearTimeout(timer);
  }, [hasVault, router]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg.canvas }]}>
      <View style={styles.center}>
        <Text
          accessibilityRole="header"
          accessibilityLabel="Fibbia"
          style={[typography.wordmark, { color: colors.text.primary }]}
        >
          Fibbia
        </Text>
        <View style={[styles.accentBar, { backgroundColor: colors.icon.active }]} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    alignItems: 'center',
    gap: spacing[3],
    marginBottom: spacing[6],
  },
  accentBar: {
    width: 28,
    height: 3,
    borderRadius: radius.full,
  },
});
