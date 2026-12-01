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
import { ActionPill, StepProgress, TopHeader, VaultButton, VaultInput } from '@/components/ui';
import { useVaultPreview } from '@/core/state/VaultPreviewStore';
import { verifySpotCheckWords } from '@/core/validation/onboarding';
import { useTheme } from '@/theme/ThemeContext';
import { radius, sizes, spacing, typography } from '@/theme/tokens';

export default function RecoveryKeyScreen() {
  const { colors } = useTheme();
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
      <TopHeader title="Save Recovery Key" onBack={() => router.back()} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <StepProgress step={2} caption="Step 2 of 4 · Mandatory recovery gate" />

        <View style={{ gap: spacing[1] }}>
          <Text style={[typography.title, { color: colors.text.primary }]}>
            Save your Recovery Key
          </Text>
          <Text style={[typography.label, { color: colors.text.secondary }]}>
            If you forget your Master Passphrase or lose this phone, this 24-word key is the only
            way to unlock your Google Drive backup. Write it down or save it outside this phone.
          </Text>
        </View>

        <View
          style={[
            styles.gridCard,
            { backgroundColor: colors.bg.surface, borderColor: colors.border.default },
          ]}
        >
          <View style={styles.col}>
            {leftCol.map((w, idx) => (
              <View key={idx} style={styles.wordRow}>
                <Text style={[typography.caption, { color: colors.text.secondary, width: 24 }]}>
                  {String(idx + 1).padStart(2, '0')}.
                </Text>
                <Text style={[typography.monoSecret, { color: colors.text.primary }]}>{w}</Text>
              </View>
            ))}
          </View>
          <View style={styles.col}>
            {rightCol.map((w, idx) => (
              <View key={idx + 12} style={styles.wordRow}>
                <Text style={[typography.caption, { color: colors.text.secondary, width: 24 }]}>
                  {String(idx + 13).padStart(2, '0')}.
                </Text>
                <Text style={[typography.monoSecret, { color: colors.text.primary }]}>{w}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.copyRow}>
          <ActionPill
            label="Copy recovery key"
            copied={clipboardToast?.startsWith('Recovery key') ?? false}
            onPress={handleCopy}
          />
          <Text style={[typography.caption, { color: colors.text.secondary, flex: 1 }]}>
            Or write down words #4 & #19 to confirm
          </Text>
        </View>
      </ScrollView>

      <View style={styles.ctaBar}>
        <VaultButton
          label="I saved it — verify now"
          onPress={() => setSheetOpen(true)}
        />
      </View>

      <Modal visible={sheetOpen} transparent animationType="fade" onRequestClose={() => setSheetOpen(false)}>
        <View style={[styles.scrim, { backgroundColor: colors.bg.scrim }]}>
          <View
            style={[
              styles.sheet,
              {
                backgroundColor: colors.bg.surfaceElevated,
                borderColor: colors.border.strong,
              },
            ]}
          >
            <View style={styles.grabberWrap}>
              <View style={[styles.grabber, { backgroundColor: colors.border.strong }]} />
            </View>
            <View style={[styles.sheetHeader, { borderBottomColor: colors.border.default }]}>
              <Text style={[typography.section, { color: colors.text.primary, flex: 1 }]}>
                Confirm two words from your key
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
              <Text style={[typography.body, { color: colors.text.secondary }]}>
                Prove your offline copy matches before vault creation finishes.
              </Text>
              <VaultInput
                label="Word #4"
                autoCapitalize="none"
                autoCorrect={false}
                placeholder="Enter word #4 (hint: canyon)"
                value={word4Input}
                onChangeText={(txt) => {
                  setWord4Input(txt);
                  if (word4Err) setWord4Err(null);
                }}
                error={word4Err}
              />
              <VaultInput
                label="Word #19"
                autoCapitalize="none"
                autoCorrect={false}
                placeholder="Enter word #19 (hint: prism)"
                value={word19Input}
                onChangeText={(txt) => {
                  setWord19Input(txt);
                  if (word19Err) setWord19Err(null);
                }}
                error={word19Err}
              />
              <VaultButton
                label="Confirm & continue"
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
    paddingTop: spacing[3],
    paddingBottom: spacing[6],
    gap: spacing[3],
  },
  gridCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing[3],
    flexDirection: 'row',
    gap: spacing[4],
  },
  col: {
    flex: 1,
    gap: spacing[1],
  },
  wordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  copyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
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
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
  },
  grabberWrap: {
    alignItems: 'center',
    paddingTop: spacing[2],
  },
  grabber: {
    width: 36,
    height: 4,
    borderRadius: radius.full,
  },
  sheetHeader: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[4],
    borderBottomWidth: 1,
  },
  cancelHit: {
    minWidth: sizes.touchMin,
    minHeight: sizes.touchMin,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  sheetBody: {
    padding: spacing[4],
    paddingBottom: spacing[8],
    gap: spacing[4],
  },
});
