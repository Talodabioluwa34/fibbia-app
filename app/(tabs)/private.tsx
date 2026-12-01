import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LockKey } from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PinSlotRow, TopHeader } from '@/components/ui';
import { useTheme } from '@/theme/ThemeContext';
import { radius, spacing, typography } from '@/theme/tokens';

export default function PrivateTabScreen() {
  const { colors } = useTheme();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg.canvas }]} edges={['top']}>
      <TopHeader title="Private Space" />
      <View style={styles.center}>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.bg.surface, borderColor: colors.border.default },
          ]}
        >
          <LockKey size={28} weight="fill" color={colors.icon.active} />
          <Text style={[typography.title, { color: colors.text.primary, textAlign: 'center' }]}>
            Private Space
          </Text>
          <Text style={[typography.label, { color: colors.text.secondary, textAlign: 'center' }]}>
            Enter your Private PIN. Locks automatically the moment you switch away. Zero thumbnails
            or item counts load while locked.
          </Text>
          <PinSlotRow value="" />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  center: {
    flex: 1,
    padding: spacing[4],
    justifyContent: 'center',
  },
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing[5],
    alignItems: 'center',
    gap: spacing[3],
  },
});
