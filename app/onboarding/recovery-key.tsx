import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActionPill, TopHeader, VaultButton, VaultInput } from '@/components/ui';
import { useVaultPreview } from '@/core/state/VaultPreviewStore';
import { verifySpotCheckWords } from '@/core/validation/onboarding';
import { useTheme } from '@/theme/ThemeContext';
import { radius, sizes, spacing, typography } from '@/theme/tokens';

export default function RecoveryKeyScreen() {
  const { colors, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const router = useRouter();
  const { recoveryWords, copySensitiveWithAutoClear, clipboardToast } = useVaultPreview();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [word4Input, setWord4Input] = useState('');
  const [word19Input, setWord19Input] = useState('');
  const [word4Err, setWord4Err] = useState<string | null>(null);
  const [word19Err, setWord19Err] = useState<string | null>(null);

  const handleCopy = () => {
    void copySensitiveWithAutoClear(recoveryWords.join(' '), 'Recovery key');
  };

  const handleConfirmSpotCheck = () => {
    const check = verifySpotCheckWords(recoveryWords, 4, word4Input, 19, word19Input);
    setWord4Err(check.firstError);
    setWord19Err(check.secondError);
    if (check.ok) {
      setSheetOpen(false);
      router.push('/onboarding/pins');
    }
  };

  const leftCol = recoveryWords.slice(0, 12);
  const rightCol = recoveryWords.slice(12, 24);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg.canvas }]}>
      <TopHeader
        onBack={() => router.back()}
        rightElement={
          <Text style={[typography.caption, { color: colors.text.tertiary }]}>2 / 4</Text>
        }
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={{ gap: spacing[2] }}>
          <Text style={[typography.display, { color: colors.text.primary }]}>
            Save your recovery key
          </Text>
          <Text style={[typography.body, { color: colors.text.secondary }]}>
            Use these 24 words if you forget your passphrase or lose this phone.
          </Text>
        </View>

        <View
          style={[
            styles.gridCard,
            {
              backgroundColor: colors.bg.surface,
              borderColor: colors.border.default,
              borderWidth: isLight ? 1 : 0,
            },
          ]}
        >
          <View style={styles.col}>
            {leftCol.map((w, idx) => (
              <View key={idx} style={styles.wordRow}>
                <Text style={[typography.caption, { color: colors.text.tertiary, width: 22 }]}>
                  {idx + 1}
                </Text>
                <Text style={[typography.monoSecret, { color: colors.text.primary }]}>{w}</Text>
              </View>
            ))}
          </View>
          <View style={styles.col}>
            {rightCol.map((w, idx) => (
              <View key={idx + 12} style={styles.wordRow}>
                <Text style={[typography.caption, { color: colors.text.tertiary, width: 22 }]}>
                  {idx + 13}
                </Text>
                <Text style={[typography.monoSecret, { color: colors.text.primary }]}>{w}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.copyRow}>
          <ActionPill
            label="Copy words"
            copied={clipboardToast?.startsWith('Recovery key') ?? false}
            onPress={handleCopy}
          />
          <Text style={[typography.caption, { color: colors.text.tertiary }]}>
            Next: confirm two words
          </Text>
        </View>
      </ScrollView>

      <View style={styles.ctaBar}>
        <VaultButton label="I saved it" onPress={() => setSheetOpen(true)} />
      </View>

      <Modal visible={sheetOpen} transparent animationType="fade" onRequestClose={() => setSheetOpen(false)}>
        <View style={[styles.scrim, { backgroundColor: colors.bg.scrim }]}>
          <View
            style={[
              styles.sheet,
              {
                backgroundColor: colors.bg.surfaceElevated,
              },
            ]}
          >
            <View style={styles.grabberWrap}>
              <View style={[styles.grabber, { backgroundColor: colors.border.strong }]} />
            </View>
            <View style={styles.sheetHeader}>
              <Text style={[typography.title, { color: colors.text.primary, flex: 1 }]}>
                Confirm two words
              </Text>
              <Pressable
                onPress={() => setSheetOpen(false)}
                accessibilityRole="button"
                style={styles.cancelHit}
              >
                <Text style={[typography.bodyStrong, { color: colors.text.brand }]}>Cancel</Text>
              </Pressable>
            </View>

            <View style={styles.sheetBody}>
              <VaultInput
                label="Word 4"
                autoCapitalize="none"
                autoCorrect={false}
                placeholder="Type word 4"
                value={word4Input}
                onChangeText={(txt) => {
                  setWord4Input(txt);
                  if (word4Err) setWord4Err(null);
                }}
                error={word4Err}
              />
              <VaultInput
                label="Word 19"
                autoCapitalize="none"
                autoCorrect={false}
                placeholder="Type word 19"
                value={word19Input}
                onChangeText={(txt) => {
                  setWord19Input(txt);
                  if (word19Err) setWord19Err(null);
                }}
                error={word19Err}
              />
              <VaultButton
                label="Confirm"
                disabled={!word4Input.trim() || !word19Input.trim()}
                onPress={handleConfirmSpotCheck}
              />
            </View>
          </View>
        </View>
      </Modal>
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
    gap: spacing[4],
  },
  gridCard: {
    borderRadius: radius.lg,
    padding: spacing[4],
    flexDirection: 'row',
    gap: spacing[4],
  },
  col: {
    flex: 1,
    gap: spacing[2],
  },
  wordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  copyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ctaBar: {
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[4],
  },
  scrim: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
  },
  grabberWrap: {
    alignItems: 'center',
    paddingTop: spacing[3],
  },
  grabber: {
    width: 36,
    height: 4,
    borderRadius: radius.full,
  },
  sheetHeader: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[4],
    paddingTop: spacing[2],
  },
  cancelHit: {
    minWidth: sizes.touchMin,
    minHeight: sizes.touchMin,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  sheetBody: {
    paddingHorizontal: spacing[4],
    paddingTop: spacing[3],
    paddingBottom: spacing[8],
    gap: spacing[4],
  },
});
