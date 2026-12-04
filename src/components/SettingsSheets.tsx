import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Constants from 'expo-constants';
import { File, Paths } from 'expo-file-system';
import * as Haptics from 'expo-haptics';
import * as Sharing from 'expo-sharing';
import {
  CheckCircle,
  DownloadSimple,
  Key,
  LockKey,
  Scales,
  Scroll,
  ShareNetwork,
  ShieldCheck,
  Trash,
  X,
} from 'phosphor-react-native';
import { FibbiaMark } from '@/components/FibbiaMark';
import {
  InlineVerifyStatus,
  PinSlotRow,
  StatusBanner,
  VaultButton,
  VaultInput,
} from '@/components/ui';
import { BankRecord } from '@/core/validation/banks';
import { IdRecord } from '@/core/validation/ids';
import {
  APP_CREATOR,
  APP_NAME,
  buildAppPolicyShareMessage,
  buildVaultExportPayload,
  LEGAL_EFFECTIVE_DATE,
  LICENSE_SECTIONS,
  LICENSE_VERSION,
  PRIVACY_POLICY_SECTIONS,
  PRIVACY_POLICY_VERSION,
  validatePassphraseChange,
  validatePinChange,
} from '@/core/validation/legal';
import { LoginRecord } from '@/core/validation/logins';
import { PrivateFolder, PrivateItem } from '@/core/validation/privateFiles';
import { useTheme } from '@/theme/ThemeContext';
import { radius, spacing, typography } from '@/theme/tokens';

export function getAppVersion(): string {
  return Constants.expoConfig?.version ?? '0.1.0';
}

// ---------------------------------------------------------------------------
// 1. Privacy Policy & Proprietary License Sheet
// ---------------------------------------------------------------------------

interface LegalDocumentSheetProps {
  visible: boolean;
  docType: 'privacy' | 'license' | null;
  acceptedAt: number | null;
  onAccept: () => void;
  onClose: () => void;
}

export function LegalDocumentSheet(props: LegalDocumentSheetProps) {
  if (!props.visible || !props.docType) return null;
  return <LegalDocumentSheetInner {...props} docType={props.docType} />;
}

function LegalDocumentSheetInner({
  docType,
  acceptedAt,
  onAccept,
  onClose,
}: LegalDocumentSheetProps & { docType: 'privacy' | 'license' }) {
  const { colors, elevation, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const tileBg = isLight ? colors.bg.subtle : colors.bg.surface;

  const isPrivacy = docType === 'privacy';
  const title = isPrivacy ? 'Privacy Policy' : 'Terms & Proprietary License';
  const docVersion = isPrivacy ? PRIVACY_POLICY_VERSION : LICENSE_VERSION;
  const sections = isPrivacy ? PRIVACY_POLICY_SECTIONS : LICENSE_SECTIONS;

  const acceptedDateLabel = acceptedAt
    ? new Date(acceptedAt).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : null;

  const handleShareDoc = () => {
    const body = sections.map((s) => `${s.title}\n${s.body}`).join('\n\n');
    void Share.share({
      message: `${APP_NAME} — ${title} (${docVersion})\nPublished by ${APP_CREATOR}\nEffective ${LEGAL_EFFECTIVE_DATE}\n\n${body}`,
    }).catch(() => {});
  };

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <Pressable
        style={[styles.backdropBottom, { backgroundColor: colors.bg.scrim }]}
        onPress={onClose}
      >
        <Pressable
          onPress={(e) => e.stopPropagation()}
          style={[
            styles.tallSheet,
            { backgroundColor: colors.bg.surfaceElevated, boxShadow: elevation.sheet },
          ]}
        >
          <View style={styles.sheetHeaderRow}>
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing[3] }}>
              <View style={[styles.headerBadgeIcon, { backgroundColor: colors.bg.brandSubtle }]}>
                {isPrivacy ? (
                  <Scroll size={20} weight="fill" color={colors.text.brand} />
                ) : (
                  <Scales size={20} weight="fill" color={colors.text.brand} />
                )}
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[typography.section, { color: colors.text.primary }]} numberOfLines={1}>
                  {title}
                </Text>
                <Text style={[typography.caption, { color: colors.text.secondary }]} numberOfLines={1}>
                  {APP_CREATOR} · {docVersion}
                </Text>
              </View>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Share ${title}`}
              hitSlop={8}
              onPress={handleShareDoc}
              style={[styles.iconCircle, { backgroundColor: tileBg }]}
            >
              <ShareNetwork size={16} weight="regular" color={colors.icon.default} />
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Close ${title}`}
              hitSlop={8}
              onPress={onClose}
              style={[styles.iconCircle, { backgroundColor: tileBg }]}
            >
              <X size={16} weight="bold" color={colors.icon.default} />
            </Pressable>
          </View>

          {acceptedDateLabel ? (
            <StatusBanner
              tone="success"
              message={`Accepted on ${acceptedDateLabel}. Applies on-device across ${APP_NAME}.`}
            />
          ) : (
            <StatusBanner
              tone="info"
              message={`Effective ${LEGAL_EFFECTIVE_DATE}. Review and agree to the Privacy Policy & Proprietary License below.`}
            />
          )}

          <ScrollView
            style={styles.docScroll}
            contentContainerStyle={{ gap: spacing[3], paddingBottom: spacing[2] }}
            showsVerticalScrollIndicator={false}
          >
            {sections.map((section) => (
              <View
                key={section.title}
                style={[styles.sectionCard, { backgroundColor: tileBg }]}
              >
                <Text style={[typography.bodyStrong, { color: colors.text.primary }]}>
                  {section.title}
                </Text>
                <Text style={[typography.label, { color: colors.text.secondary, lineHeight: 20 }]}>
                  {section.body}
                </Text>
              </View>
            ))}
          </ScrollView>

          <View style={styles.btnRow}>
            {!acceptedAt ? (
              <>
                <View style={{ flex: 1 }}>
                  <VaultButton label="Close" variant="secondary" onPress={onClose} />
                </View>
                <View style={{ flex: 1.3 }}>
                  <VaultButton
                    label="Agree & Accept"
                    variant="primary"
                    onPress={() => {
                      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
                        () => {},
                      );
                      onAccept();
                      onClose();
                    }}
                  />
                </View>
              </>
            ) : (
              <View style={{ flex: 1 }}>
                <VaultButton label="Done" variant="secondary" onPress={onClose} />
              </View>
            )}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// 2. About Fibbia Sheet
// ---------------------------------------------------------------------------

interface AboutFibbiaSheetProps {
  visible: boolean;
  onOpenPolicy: (docType: 'privacy' | 'license') => void;
  onSharePolicy: () => void;
  onClose: () => void;
}

export function AboutFibbiaSheet(props: AboutFibbiaSheetProps) {
  if (!props.visible) return null;
  return <AboutFibbiaSheetInner {...props} />;
}

function AboutFibbiaSheetInner({
  onOpenPolicy,
  onSharePolicy,
  onClose,
}: AboutFibbiaSheetProps) {
  const { colors, elevation, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const tileBg = isLight ? colors.bg.subtle : colors.bg.surface;
  const appVersion = getAppVersion();

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <Pressable
        style={[styles.backdropBottom, { backgroundColor: colors.bg.scrim }]}
        onPress={onClose}
      >
        <Pressable
          onPress={(e) => e.stopPropagation()}
          style={[
            styles.sheetCard,
            { backgroundColor: colors.bg.surfaceElevated, boxShadow: elevation.sheet },
          ]}
        >
          <View style={styles.sheetHeaderRow}>
            <Text style={[typography.section, { color: colors.text.primary }]}>
              About {APP_NAME}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close About"
              hitSlop={8}
              onPress={onClose}
              style={[styles.iconCircle, { backgroundColor: tileBg }]}
            >
              <X size={16} weight="bold" color={colors.icon.default} />
            </Pressable>
          </View>

          <View style={[styles.aboutHero, { backgroundColor: tileBg }]}>
            <FibbiaMark presentation="tile" size={64} />
            <View style={{ alignItems: 'center', gap: 2 }}>
              <Text style={[typography.title, { color: colors.text.primary }]}>
                {APP_NAME}
              </Text>
              <Text style={[typography.label, { color: colors.text.brand }]}>
                Version {appVersion} · Proprietary Release
              </Text>
              <Text style={[typography.caption, { color: colors.text.secondary }]}>
                Built by {APP_CREATOR}
              </Text>
            </View>
          </View>

          <View style={[styles.metaList, { backgroundColor: tileBg }]}>
            <View style={styles.metaRow}>
              <Text style={[typography.label, { color: colors.text.secondary }]}>Builder</Text>
              <Text style={[typography.bodyStrong, { color: colors.text.primary }]}>
                {APP_CREATOR}
              </Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={[typography.label, { color: colors.text.secondary }]}>App Version</Text>
              <Text style={[typography.monoSecret, { color: colors.text.primary }]}>
                v{appVersion}
              </Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={[typography.label, { color: colors.text.secondary }]}>License</Text>
              <Text style={[typography.label, { color: colors.text.primary }]}>
                Proprietary (All Rights Reserved)
              </Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={[typography.label, { color: colors.text.secondary }]}>Vault Model</Text>
              <Text style={[typography.label, { color: colors.status.successInk }]}>
                On-device · Zero accounts
              </Text>
            </View>
          </View>

          <View style={styles.btnRow}>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                onClose();
                onOpenPolicy('privacy');
              }}
              style={[styles.linkPill, { backgroundColor: tileBg }]}
            >
              <Scroll size={15} weight="regular" color={colors.text.primary} />
              <Text style={[typography.label, { color: colors.text.primary }]}>
                Privacy Policy
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                onClose();
                onOpenPolicy('license');
              }}
              style={[styles.linkPill, { backgroundColor: tileBg }]}
            >
              <Scales size={15} weight="regular" color={colors.text.primary} />
              <Text style={[typography.label, { color: colors.text.primary }]}>
                License
              </Text>
            </Pressable>
          </View>

          <VaultButton
            label="Share App & Security Policy"
            variant="primary"
            onPress={onSharePolicy}
          />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// 3. Change Login PIN / Private Space PIN Sheet
// ---------------------------------------------------------------------------

interface ChangePinSheetProps {
  visible: boolean;
  mode: 'vault' | 'private' | null;
  currentPin: string | null;
  otherPin: string | null;
  onSavePin: (nextPin: string) => void;
  onClose: () => void;
}

export function ChangePinSheet(props: ChangePinSheetProps) {
  if (!props.visible || !props.mode) return null;
  return <ChangePinSheetInner {...props} mode={props.mode} />;
}

function ChangePinSheetInner({
  mode,
  currentPin,
  otherPin,
  onSavePin,
  onClose,
}: ChangePinSheetProps & { mode: 'vault' | 'private' }) {
  const { colors, elevation, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const tileBg = isLight ? colors.bg.subtle : colors.bg.surface;

  const isVault = mode === 'vault';
  const title = isVault
    ? currentPin
      ? 'Change Login PIN'
      : 'Set Login PIN'
    : currentPin
      ? 'Change Private Space PIN'
      : 'Set Private Space PIN';
  const otherPinLabel = isVault ? 'Private Space PIN' : 'Login PIN';

  const [step, setStep] = useState<'verify' | 'new' | 'confirm'>(
    currentPin ? 'verify' : 'new',
  );
  const [currentInput, setCurrentInput] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [inlineError, setInlineError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCurrentEntry = (val: string) => {
    if (verifying) return;
    setCurrentInput(val);
    setInlineError(null);
    if (val.length === 6) {
      setVerifying(true);
      timerRef.current = setTimeout(() => {
        setVerifying(false);
        if (val === currentPin) {
          void Haptics.selectionAsync().catch(() => {});
          setStep('new');
        } else {
          void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
          setInlineError('Current PIN does not match.');
          setCurrentInput('');
        }
      }, 200);
    }
  };

  const handleNewEntry = (val: string) => {
    setNewPin(val);
    setInlineError(null);
    if (val.length === 6) {
      const check = validatePinChange({
        expectedCurrentPin: currentPin,
        currentPinInput: currentPin ?? '',
        newPin: val,
        confirmNewPin: val,
        otherPin,
        otherPinLabel,
      });
      if (!check.valid) {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
        setInlineError(check.newPinError);
        setNewPin('');
        return;
      }
      void Haptics.selectionAsync().catch(() => {});
      setStep('confirm');
    }
  };

  const handleConfirmEntry = (val: string) => {
    if (verifying) return;
    setConfirmPin(val);
    setInlineError(null);
    if (val.length === 6) {
      const check = validatePinChange({
        expectedCurrentPin: currentPin,
        currentPinInput: currentPin ?? '',
        newPin,
        confirmNewPin: val,
        otherPin,
        otherPinLabel,
      });
      if (!check.valid) {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
        setInlineError(check.confirmError ?? check.newPinError ?? 'PINs do not match.');
        setConfirmPin('');
        return;
      }
      setVerifying(true);
      timerRef.current = setTimeout(() => {
        setVerifying(false);
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        onSavePin(val);
        onClose();
      }, 200);
    }
  };

  const activeValue =
    step === 'verify' ? currentInput : step === 'new' ? newPin : confirmPin;
  const activePrompt =
    step === 'verify'
      ? `Enter your current 6-digit ${isVault ? 'Login' : 'Private Space'} PIN.`
      : step === 'new'
        ? `Choose a new 6-digit ${isVault ? 'Login' : 'Private Space'} PIN.`
        : 'Re-enter your new 6-digit PIN to confirm.';

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[styles.backdropBottom, { backgroundColor: colors.bg.scrim }]}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View
          style={[
            styles.sheetCard,
            { backgroundColor: colors.bg.surfaceElevated, boxShadow: elevation.sheet },
          ]}
        >
          <View style={styles.sheetHeaderRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[3] }}>
              <View style={[styles.headerBadgeIcon, { backgroundColor: colors.bg.brandSubtle }]}>
                <LockKey size={20} weight="fill" color={colors.text.brand} />
              </View>
              <View style={{ gap: 2 }}>
                <Text style={[typography.section, { color: colors.text.primary }]}>{title}</Text>
                <Text style={[typography.caption, { color: colors.text.secondary }]}>
                  Step {step === 'verify' ? '1' : step === 'new' ? (currentPin ? '2' : '1') : (currentPin ? '3' : '2')} of {currentPin ? '3' : '2'}
                </Text>
              </View>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cancel PIN change"
              hitSlop={8}
              onPress={onClose}
              style={[styles.iconCircle, { backgroundColor: tileBg }]}
            >
              <X size={16} weight="bold" color={colors.icon.default} />
            </Pressable>
          </View>

          <Text style={[typography.body, { color: colors.text.secondary }]}>{activePrompt}</Text>

          <PinSlotRow
            value={activeValue}
            error={Boolean(inlineError)}
            onChangeText={
              step === 'verify'
                ? handleCurrentEntry
                : step === 'new'
                  ? handleNewEntry
                  : handleConfirmEntry
            }
            accessibilityLabel={activePrompt}
          />

          <InlineVerifyStatus
            status={verifying ? 'verifying' : inlineError ? 'error' : 'idle'}
            message={inlineError}
          />

          <View style={styles.btnRow}>
            {step === 'confirm' ? (
              <View style={{ flex: 1 }}>
                <VaultButton
                  label="Start over"
                  variant="secondary"
                  onPress={() => {
                    setNewPin('');
                    setConfirmPin('');
                    setInlineError(null);
                    setStep('new');
                  }}
                />
              </View>
            ) : null}
            <View style={{ flex: 1 }}>
              <VaultButton label="Cancel" variant="secondary" onPress={onClose} />
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// 4. Change Master Passphrase Sheet
// ---------------------------------------------------------------------------

interface ChangePassphraseSheetProps {
  visible: boolean;
  currentPassphrase: string | null;
  onSavePassphrase: (next: string) => void;
  onClose: () => void;
}

export function ChangePassphraseSheet(props: ChangePassphraseSheetProps) {
  if (!props.visible) return null;
  return <ChangePassphraseSheetInner {...props} />;
}

function ChangePassphraseSheetInner({
  currentPassphrase,
  onSavePassphrase,
  onClose,
}: ChangePassphraseSheetProps) {
  const { colors, elevation, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const tileBg = isLight ? colors.bg.subtle : colors.bg.surface;

  const [currentInput, setCurrentInput] = useState('');
  const [nextPassphrase, setNextPassphrase] = useState('');
  const [confirmPassphrase, setConfirmPassphrase] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const check = validatePassphraseChange({
    expectedCurrentPassphrase: currentPassphrase,
    currentInput,
    nextPassphrase,
    confirmPassphrase,
  });

  const handleSave = () => {
    setSubmitted(true);
    if (!check.valid) return;
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    onSavePassphrase(nextPassphrase);
    onClose();
  };

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[styles.backdropBottom, { backgroundColor: colors.bg.scrim }]}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View
          style={[
            styles.tallSheet,
            { backgroundColor: colors.bg.surfaceElevated, boxShadow: elevation.sheet },
          ]}
        >
          <View style={styles.sheetHeaderRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[3] }}>
              <View style={[styles.headerBadgeIcon, { backgroundColor: colors.bg.brandSubtle }]}>
                <Key size={20} weight="fill" color={colors.text.brand} />
              </View>
              <Text style={[typography.section, { color: colors.text.primary }]}>
                {currentPassphrase ? 'Change Master Passphrase' : 'Set Master Passphrase'}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close passphrase editor"
              hitSlop={8}
              onPress={onClose}
              style={[styles.iconCircle, { backgroundColor: tileBg }]}
            >
              <X size={16} weight="bold" color={colors.icon.default} />
            </Pressable>
          </View>

          <ScrollView
            contentContainerStyle={{ gap: spacing[4], paddingBottom: spacing[2] }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {currentPassphrase ? (
              <VaultInput
                label="Current master passphrase"
                secret
                autoCapitalize="none"
                autoCorrect={false}
                value={currentInput}
                onChangeText={setCurrentInput}
                error={submitted ? check.currentError : null}
              />
            ) : null}

            <VaultInput
              label="New master passphrase"
              secret
              autoCapitalize="none"
              autoCorrect={false}
              placeholder="At least 10 characters"
              value={nextPassphrase}
              onChangeText={setNextPassphrase}
              error={
                submitted || nextPassphrase.length >= 10
                  ? check.nextError
                  : null
              }
            />

            {/* 4-segment Strength Meter */}
            <View style={{ gap: spacing[1] }}>
              <View style={styles.strengthRow}>
                {[1, 2, 3, 4].map((segment) => {
                  const filled = check.strengthSegments >= segment;
                  const fillColor =
                    check.strengthSegments <= 1
                      ? colors.status.dangerInk
                      : check.strengthSegments === 2
                        ? colors.status.warningInk
                        : colors.status.successInk;
                  return (
                    <View
                      key={segment}
                      style={[
                        styles.strengthBar,
                        { backgroundColor: filled ? fillColor : tileBg },
                      ]}
                    />
                  );
                })}
              </View>
              <Text style={[typography.caption, { color: colors.text.secondary }]}>
                Strength: {check.strengthLabel}
              </Text>
            </View>

            <VaultInput
              label="Confirm new passphrase"
              secret
              autoCapitalize="none"
              autoCorrect={false}
              placeholder="Re-enter new passphrase"
              value={confirmPassphrase}
              onChangeText={setConfirmPassphrase}
              error={submitted || confirmPassphrase.length > 0 ? check.confirmError : null}
            />
          </ScrollView>

          <View style={styles.btnRow}>
            <View style={{ flex: 1 }}>
              <VaultButton label="Cancel" variant="secondary" onPress={onClose} />
            </View>
            <View style={{ flex: 1 }}>
              <VaultButton label="Save Passphrase" variant="primary" onPress={handleSave} />
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// 5. Download Personal Information Sheet
// ---------------------------------------------------------------------------

interface DownloadDataSheetProps {
  visible: boolean;
  vaultPin: string | null;
  profileName: string;
  driveConnected: boolean;
  biometricsEnabled: boolean;
  legalAcceptedAt: number | null;
  banks: BankRecord[];
  ids: IdRecord[];
  logins: LoginRecord[];
  privateFolders: PrivateFolder[];
  privateItems: PrivateItem[];
  onClose: () => void;
}

export function DownloadDataSheet(props: DownloadDataSheetProps) {
  if (!props.visible) return null;
  return <DownloadDataSheetInner {...props} />;
}

function DownloadDataSheetInner({
  vaultPin,
  profileName,
  driveConnected,
  biometricsEnabled,
  legalAcceptedAt,
  banks,
  ids,
  logins,
  privateFolders,
  privateItems,
  onClose,
}: DownloadDataSheetProps) {
  const { colors, elevation, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const tileBg = isLight ? colors.bg.subtle : colors.bg.surface;

  const [pinEntry, setPinEntry] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const pinSatisfied = !vaultPin || pinEntry === vaultPin;

  const handleExport = async () => {
    if (vaultPin && pinEntry !== vaultPin) {
      setPinError('Enter your 6-digit Login PIN to unlock export.');
      return;
    }

    setExporting(true);
    try {
      const payload = buildVaultExportPayload({
        appVersion: getAppVersion(),
        profileName,
        driveConnected,
        biometricsEnabled,
        legalAcceptedAt,
        banks,
        ids,
        logins,
        privateFolders,
        privateItems,
      });
      const jsonText = JSON.stringify(payload, null, 2);
      const stamp = new Date().toISOString().slice(0, 10);
      const file = new File(Paths.document, `fibbia-personal-data-${stamp}.json`);
      file.write(jsonText);

      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(file.uri, {
          mimeType: 'application/json',
          dialogTitle: 'Download Fibbia Personal Information',
        });
      } else {
        await Share.share({ message: jsonText });
      }
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      onClose();
    } catch {
      Alert.alert('Export failed', 'Could not create personal data archive on this device.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[styles.backdropBottom, { backgroundColor: colors.bg.scrim }]}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View
          style={[
            styles.sheetCard,
            { backgroundColor: colors.bg.surfaceElevated, boxShadow: elevation.sheet },
          ]}
        >
          <View style={styles.sheetHeaderRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[3] }}>
              <View style={[styles.headerBadgeIcon, { backgroundColor: colors.bg.brandSubtle }]}>
                <DownloadSimple size={20} weight="fill" color={colors.text.brand} />
              </View>
              <Text style={[typography.section, { color: colors.text.primary }]}>
                Download Personal Information
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close download sheet"
              hitSlop={8}
              onPress={onClose}
              style={[styles.iconCircle, { backgroundColor: tileBg }]}
            >
              <X size={16} weight="bold" color={colors.icon.default} />
            </Pressable>
          </View>

          <StatusBanner
            tone="warning"
            message="Exports a portable JSON copy of your profile, banks, IDs, logins, notes, and private file index. Store the exported file safely."
          />

          <View style={[styles.metaList, { backgroundColor: tileBg }]}>
            <View style={styles.metaRow}>
              <Text style={[typography.label, { color: colors.text.secondary }]}>Profile</Text>
              <Text style={[typography.bodyStrong, { color: colors.text.primary }]}>
                {profileName}
              </Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={[typography.label, { color: colors.text.secondary }]}>Included items</Text>
              <Text style={[typography.label, { color: colors.text.primary }]}>
                {banks.length} banks · {ids.length} IDs · {logins.length} logins · {privateItems.length} private
              </Text>
            </View>
          </View>

          {vaultPin ? (
            <View style={{ gap: spacing[2] }}>
              <Text style={[typography.label, { color: colors.text.secondary }]}>
                Confirm your 6-digit Login PIN to export:
              </Text>
              <PinSlotRow
                value={pinEntry}
                error={Boolean(pinError)}
                onChangeText={(next) => {
                  setPinEntry(next);
                  setPinError(null);
                }}
                accessibilityLabel="Confirm 6-digit Login PIN for data export"
              />
              {pinError ? (
                <Text style={[typography.caption, { color: colors.status.dangerInk }]}>
                  {pinError}
                </Text>
              ) : null}
            </View>
          ) : null}

          <View style={styles.btnRow}>
            <View style={{ flex: 1 }}>
              <VaultButton label="Cancel" variant="secondary" onPress={onClose} />
            </View>
            <View style={{ flex: 1.2 }}>
              <VaultButton
                label="Export JSON"
                variant="primary"
                loading={exporting}
                disabled={!pinSatisfied}
                onPress={() => void handleExport()}
              />
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// 6. Delete Vault & Wipe Data Dialog
// ---------------------------------------------------------------------------

interface DeleteVaultSheetProps {
  visible: boolean;
  totalItems: number;
  onDownloadFirst: () => void;
  onConfirmDelete: () => void;
  onClose: () => void;
}

export function DeleteVaultSheet(props: DeleteVaultSheetProps) {
  if (!props.visible) return null;
  return <DeleteVaultSheetInner {...props} />;
}

function DeleteVaultSheetInner({
  totalItems,
  onDownloadFirst,
  onConfirmDelete,
  onClose,
}: DeleteVaultSheetProps) {
  const { colors, elevation, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const tileBg = isLight ? colors.bg.subtle : colors.bg.surface;

  const [confirmWord, setConfirmWord] = useState('');
  const ready = confirmWord.trim().toUpperCase() === 'DELETE';

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[styles.centeredScrim, { backgroundColor: colors.bg.scrim }]}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View
          style={[
            styles.deleteCard,
            { backgroundColor: colors.bg.surfaceElevated, boxShadow: elevation.sheet },
          ]}
        >
          <View style={[styles.dangerCircle, { backgroundColor: colors.status.dangerBg }]}>
            <Trash size={24} weight="regular" color={colors.status.dangerInk} />
          </View>

          <View style={{ gap: spacing[1], alignItems: 'center' }}>
            <Text style={[typography.section, { color: colors.text.primary, textAlign: 'center' }]}>
              Delete Vault & Wipe Data?
            </Text>
            <Text style={[typography.label, { color: colors.text.secondary, textAlign: 'center' }]}>
              Fibbia stores zero server accounts. This permanently erases your local profile, credentials, and all {totalItems} stored items from this device.
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={() => {
              onClose();
              onDownloadFirst();
            }}
            style={[styles.downloadReminder, { backgroundColor: tileBg }]}
          >
            <DownloadSimple size={16} weight="regular" color={colors.text.brand} />
            <Text style={[typography.label, { color: colors.text.brand }]}>
              Download personal information first
            </Text>
          </Pressable>

          <View style={{ width: '100%' }}>
            <VaultInput
              label='Type DELETE to confirm'
              autoCapitalize="characters"
              autoCorrect={false}
              placeholder="DELETE"
              value={confirmWord}
              onChangeText={setConfirmWord}
            />
          </View>

          <View style={styles.btnRow}>
            <View style={{ flex: 1 }}>
              <VaultButton label="Cancel" variant="secondary" onPress={onClose} />
            </View>
            <View style={{ flex: 1 }}>
              <VaultButton
                label="Delete Vault"
                variant="danger"
                disabled={!ready}
                onPress={() => {
                  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(
                    () => {},
                  );
                  onConfirmDelete();
                  onClose();
                }}
              />
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// Re-export badge icons cleanly for use in settings if needed
export { CheckCircle, ShieldCheck, buildAppPolicyShareMessage };

const styles = StyleSheet.create({
  backdropBottom: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  centeredScrim: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing[5],
  },
  sheetCard: {
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing[5],
    paddingTop: spacing[5],
    paddingBottom: spacing[8],
    gap: spacing[4],
  },
  tallSheet: {
    maxHeight: '86%',
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing[5],
    paddingTop: spacing[5],
    paddingBottom: spacing[8],
    gap: spacing[4],
  },
  sheetHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[2],
  },
  headerBadgeIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  docScroll: {
    maxHeight: 380,
  },
  sectionCard: {
    padding: spacing[3],
    borderRadius: radius.lg,
    gap: spacing[1],
  },
  aboutHero: {
    borderRadius: radius.xl,
    padding: spacing[5],
    alignItems: 'center',
    gap: spacing[3],
  },
  metaList: {
    borderRadius: radius.lg,
    padding: spacing[4],
    gap: spacing[3],
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[3],
  },
  linkPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
    paddingVertical: spacing[3],
    borderRadius: radius.md,
  },
  btnRow: {
    width: '100%',
    flexDirection: 'row',
    gap: spacing[3],
  },
  strengthRow: {
    flexDirection: 'row',
    gap: 6,
  },
  strengthBar: {
    flex: 1,
    height: 5,
    borderRadius: radius.full,
  },
  deleteCard: {
    width: '100%',
    maxWidth: 360,
    borderRadius: radius.xl,
    padding: spacing[5],
    alignItems: 'center',
    gap: spacing[4],
  },
  dangerCircle: {
    width: 52,
    height: 52,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  downloadReminder: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[3],
    borderRadius: radius.md,
  },
});
