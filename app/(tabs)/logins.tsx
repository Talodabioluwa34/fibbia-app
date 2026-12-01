import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TopHeader, VaultButton } from '@/components/ui';
import { useTheme } from '@/theme/ThemeContext';
import { radius, spacing, typography } from '@/theme/tokens';

export default function LoginsTabScreen() {
  const { colors } = useTheme();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg.canvas }]} edges={['top']}>
      <TopHeader title="Logins" />
      <View style={styles.body}>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.bg.surface, borderColor: colors.border.default },
          ]}
        >
          <Text style={[typography.title, { color: colors.text.primary }]}>
            No social logins saved yet
          </Text>
          <Text style={[typography.body, { color: colors.text.secondary }]}>
            Save handles, passwords, and 2FA backup codes cleanly—no digging through plain text
            notes.
          </Text>
          <VaultButton label="Add social login (Phase 1)" onPress={() => {}} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  body: { flex: 1, padding: spacing[4], justifyContent: 'center' },
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing[5],
    gap: spacing[3],
  },
});
