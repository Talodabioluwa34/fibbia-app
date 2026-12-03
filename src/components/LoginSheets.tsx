import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import {
  ArrowsClockwise,
  Check,
  Copy,
  EnvelopeSimple,
  Eye,
  EyeSlash,
  Note,
  PencilSimple,
  PushPin,
  ShieldCheck,
  Trash,
  X,
} from 'phosphor-react-native';
import { BankFolderArtwork } from '@/components/BankFolderCard';
import { ActionPill, VaultButton, VaultInput } from '@/components/ui';
import { BANK_SWATCHES, BankTint, getBankSwatch } from '@/core/validation/banks';
import {
  formatBackupCodesText,
  generateStrongPassword,
  getLoginBadge,
  getLoginPreset,
  getLoginPrimaryIdentifier,
  getTwoFaLabel,
  LOGIN_PRESETS,
  LoginDraft,
  LoginPresetId,
  LoginRecord,
  parseBackupCodesText,
  TWO_FA_OPTIONS,
  TwoFaType,
  validateLoginDraft,
} from '@/core/validation/logins';
import { useTheme } from '@/theme/ThemeContext';
import { radius, sizes, spacing, typography } from '@/theme/tokens';

interface LoginDetailSheetProps {
  record: LoginRecord | null;
  copiedFieldLabel: string | null;
  onClose: () => void;
  onEdit: (record: LoginRecord) => void;
  onDelete: (id: string) => void;
  onTogglePin: (id: string) => void;
  onToggleCodeUsed: (loginId: string, codeId: string) => void;
  onCopy: (value: string, label: string) => void;
}

export function LoginDetailSheet({
  record,
  copiedFieldLabel,
  onClose,
  onEdit,
  onDelete,
  onTogglePin,
  onToggleCodeUsed,
  onCopy,
}: LoginDetailSheetProps) {
  if (!record) return null;
  return (
    <LoginDetailSheetInner
      key={record.id}
      record={record}
      copiedFieldLabel={copiedFieldLabel}
      onClose={onClose}
      onEdit={onEdit}
      onDelete={onDelete}
      onTogglePin={onTogglePin}
      onToggleCodeUsed={onToggleCodeUsed}
      onCopy={onCopy}
    />
  );
}

function LoginDetailSheetInner({
  record,
  copiedFieldLabel,
  onClose,
  onEdit,
  onDelete,
  onTogglePin,
  onToggleCodeUsed,
  onCopy,
}: Omit<LoginDetailSheetProps, 'record'> & { record: LoginRecord }) {
  const { colors, elevation, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';

  const [passwordRevealed, setPasswordRevealed] = useState(false);
  const [codesRevealed, setCodesRevealed] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const swatch = getBankSwatch(record.tint);
  const badge = getLoginBadge(record);
  const primaryIdentifier = getLoginPrimaryIdentifier(record);
  const showSecondaryEmail =
    Boolean(record.handle.trim()) && Boolean(record.emailOrPhone.trim());

  const rowBg = isLight ? colors.bg.subtle : colors.bg.surface;
  const pillBg = isLight ? colors.bg.surface : colors.bg.subtle;
  const unusedCount = record.backupCodes.filter((c) => !c.used).length;

  const triggerCopy = (value: string, label: string) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onCopy(value, label);
  };

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={[styles.scrim, { backgroundColor: colors.bg.scrim }]} onPress={onClose}>
        <View style={styles.sheetOuter}>
          <View style={styles.peekingHeroWrap} pointerEvents="none">
            <BankFolderArtwork
              bank={{
                bankName: record.platform,
                tint: record.tint,
                pinned: record.pinned,
                badgeText: badge,
              }}
              variant="hero"
            />
          </View>

          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={[
              styles.detailSheet,
              { backgroundColor: colors.bg.surfaceElevated, boxShadow: elevation.sheet },
            ]}
          >
            <View style={styles.detailTopControls}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={record.pinned ? 'Unpin login' : 'Pin login'}
                onPress={() => onTogglePin(record.id)}
                style={[styles.iconCircle, { backgroundColor: colors.bg.subtle }]}
              >
                <PushPin
                  size={17}
                  weight={record.pinned ? 'fill' : 'regular'}
                  color={record.pinned ? swatch.accent : colors.icon.default}
                />
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close details"
                onPress={onClose}
                style={[styles.iconCircle, { backgroundColor: colors.bg.subtle }]}
              >
                <X size={17} weight="bold" color={colors.icon.default} />
              </Pressable>
            </View>

            <View style={styles.detailHeaderBlock}>
              <View style={styles.titleRow}>
                <Text style={[typography.title, { color: colors.text.primary }]}>
                  {record.platform}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Edit ${record.platform}`}
                  hitSlop={10}
                  onPress={() => onEdit(record)}
                  style={styles.inlineEditBtn}
                >
                  <PencilSimple size={17} weight="regular" color={colors.icon.default} />
                </Pressable>
              </View>

              {record.twoFaType !== 'none' ? (
                <Text style={[typography.caption, { color: colors.text.tertiary }]}>
                  2FA · {getTwoFaLabel(record.twoFaType)}
                </Text>
              ) : null}
            </View>

            <ScrollView
              style={styles.detailScroll}
              contentContainerStyle={styles.detailBody}
              showsVerticalScrollIndicator={false}
            >
              {/* Credentials Hero Slab */}
              <View
                style={[
                  styles.heroCard,
                  {
                    backgroundColor: isLight ? swatch.folderLightFront : swatch.folderDarkFront,
                  },
                ]}
              >
                <View style={styles.heroFieldRow}>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={[typography.caption, { color: colors.text.secondary }]}>
                      {record.handle.trim() ? 'Username / Handle' : 'Email / Phone'}
                    </Text>
                    <Text
                      numberOfLines={2}
                      style={[typography.bodyStrong, { color: colors.text.primary, flexShrink: 1 }]}
                    >
                      {primaryIdentifier}
                    </Text>
                  </View>
                  <ActionPill
                    label="Copy"
                    copied={copiedFieldLabel === `${record.platform} handle`}
                    onPress={() => triggerCopy(primaryIdentifier, `${record.platform} handle`)}
                  />
                </View>

                <View style={[styles.heroDivider, { backgroundColor: colors.border.default }]} />

                <View style={styles.heroFieldRow}>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={[typography.caption, { color: colors.text.secondary }]}>
                      Password
                    </Text>
                    <Text
                      numberOfLines={1}
                      style={[typography.monoSecret, { color: colors.text.primary }]}
                    >
                      {passwordRevealed ? record.password : '••••••••••••'}
                    </Text>
                  </View>

                  <View style={styles.actionCluster}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={passwordRevealed ? 'Hide password' : 'Reveal password'}
                      hitSlop={8}
                      onPress={() => setPasswordRevealed((prev) => !prev)}
                      style={[styles.miniCircle, { backgroundColor: pillBg }]}
                    >
                      {passwordRevealed ? (
                        <EyeSlash size={15} weight="regular" color={colors.icon.default} />
                      ) : (
                        <Eye size={15} weight="regular" color={colors.icon.default} />
                      )}
                    </Pressable>
                    <ActionPill
                      label="Copy"
                      copied={copiedFieldLabel === `${record.platform} password`}
                      onPress={() => triggerCopy(record.password, `${record.platform} password`)}
                    />
                  </View>
                </View>
              </View>

              {showSecondaryEmail ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => triggerCopy(record.emailOrPhone, `${record.platform} email`)}
                  style={[styles.infoRow, { backgroundColor: rowBg }]}
                >
                  <View style={styles.infoLeft}>
                    <EnvelopeSimple size={17} weight="regular" color={colors.icon.default} />
                    <View style={{ gap: 1, flex: 1 }}>
                      <Text style={[typography.caption, { color: colors.text.tertiary }]}>
                        Email / Phone
                      </Text>
                      <Text numberOfLines={1} style={[typography.bodyStrong, { color: colors.text.primary }]}>
                        {record.emailOrPhone}
                      </Text>
                    </View>
                  </View>
                  <Copy size={15} weight="regular" color={colors.text.tertiary} />
                </Pressable>
              ) : null}

              {record.backupCodes.length > 0 ? (
                <View style={[styles.codesCard, { backgroundColor: rowBg }]}>
                  <View style={styles.codesHeader}>
                    <View style={styles.codesTitleLeft}>
                      <ShieldCheck size={17} weight="regular" color={swatch.accent} />
                      <Text style={[typography.label, { color: colors.text.primary }]}>
                        2FA backup codes
                      </Text>
                      <Text style={[typography.caption, { color: colors.text.tertiary }]}>
                        · {unusedCount} left
                      </Text>
                    </View>
                    <Pressable
                      accessibilityRole="button"
                      hitSlop={8}
                      onPress={() => setCodesRevealed((prev) => !prev)}
                      style={[styles.miniCircle, { backgroundColor: pillBg }]}
                    >
                      {codesRevealed ? (
                        <EyeSlash size={15} weight="regular" color={colors.icon.default} />
                      ) : (
                        <Eye size={15} weight="regular" color={colors.icon.default} />
                      )}
                    </Pressable>
                  </View>

                  <View style={{ gap: spacing[2] }}>
                    {record.backupCodes.map((item) => {
                      const codeCopied = copiedFieldLabel === `${record.platform} 2FA`;
                      return (
                        <View key={item.id} style={styles.codeRow}>
                          <Pressable
                            accessibilityRole="checkbox"
                            accessibilityState={{ checked: item.used }}
                            accessibilityLabel={`Mark backup code ${item.code} as ${item.used ? 'unused' : 'used'}`}
                            hitSlop={6}
                            onPress={() => {
                              void Haptics.selectionAsync().catch(() => {});
                              onToggleCodeUsed(record.id, item.id);
                            }}
                            style={styles.codeLeftHit}
                          >
                            <View
                              style={[
                                styles.checkCircle,
                                {
                                  backgroundColor: item.used ? colors.bg.brand : pillBg,
                                },
                              ]}
                            >
                              {item.used ? (
                                <Check size={12} weight="bold" color={colors.text.onBrand} />
                              ) : null}
                            </View>
                            <Text
                              style={[
                                typography.monoSecret,
                                {
                                  color: item.used ? colors.text.tertiary : colors.text.primary,
                                  textDecorationLine: item.used ? 'line-through' : 'none',
                                  opacity: item.used ? 0.65 : 1,
                                },
                              ]}
                            >
                              {codesRevealed ? item.code : '••••-••••'}
                            </Text>
                          </Pressable>

                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`Copy backup code`}
                            hitSlop={8}
                            onPress={() => triggerCopy(item.code, `${record.platform} 2FA`)}
                            style={[
                              styles.miniCircle,
                              { backgroundColor: codeCopied ? colors.status.successBg : pillBg },
                            ]}
                          >
                            <Copy size={14} weight="regular" color={colors.icon.default} />
                          </Pressable>
                        </View>
                      );
                    })}
                  </View>
                </View>
              ) : null}

              {record.notes.trim() ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => triggerCopy(record.notes, `${record.platform} note`)}
                  style={[styles.infoRow, { backgroundColor: rowBg }]}
                >
                  <View style={styles.infoLeft}>
                    <Note size={17} weight="regular" color={colors.icon.default} />
                    <View style={{ gap: 1, flex: 1 }}>
                      <Text style={[typography.caption, { color: colors.text.tertiary }]}>
                        Notes
                      </Text>
                      <Text style={[typography.body, { color: colors.text.primary }]}>
                        {record.notes}
                      </Text>
                    </View>
                  </View>
                  <Copy size={15} weight="regular" color={colors.text.tertiary} />
                </Pressable>
              ) : null}

              <View style={styles.detailFooter}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    if (!confirmDelete) {
                      setConfirmDelete(true);
                      return;
                    }
                    onDelete(record.id);
                  }}
                  style={[
                    styles.deleteBtn,
                    {
                      backgroundColor: confirmDelete ? colors.status.dangerBg : 'transparent',
                    },
                  ]}
                >
                  <Trash size={15} weight="regular" color={colors.text.danger} />
                  <Text style={[typography.label, { color: colors.text.danger }]}>
                    {confirmDelete ? 'Tap again to delete' : 'Delete login'}
                  </Text>
                </Pressable>
              </View>
            </ScrollView>
          </Pressable>
        </View>
      </Pressable>
    </Modal>
  );
}

interface LoginFormSheetProps {
  visible: boolean;
  initialRecord: LoginRecord | null;
  duplicateFrom?: LoginRecord | null;
  onClose: () => void;
  onSave: (draft: LoginDraft, existingId: string | null) => void;
}

export function LoginFormSheet({
  visible,
  initialRecord,
  duplicateFrom = null,
  onClose,
  onSave,
}: LoginFormSheetProps) {
  if (!visible) return null;
  return (
    <LoginFormSheetInner
      key={initialRecord?.id ?? (duplicateFrom ? `dup-${duplicateFrom.id}` : 'new')}
      initialRecord={initialRecord}
      duplicateFrom={duplicateFrom}
      onClose={onClose}
      onSave={onSave}
    />
  );
}

function LoginFormSheetInner({
  initialRecord,
  duplicateFrom,
  onClose,
  onSave,
}: Omit<LoginFormSheetProps, 'visible'>) {
  const { colors, elevation, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const seed = initialRecord ?? duplicateFrom ?? null;

  const [preset, setPreset] = useState<LoginPresetId>(seed?.preset ?? 'instagram');
  const [platform, setPlatform] = useState(seed?.platform ?? 'Instagram');
  const [handle, setHandle] = useState(seed?.handle ?? '');
  const [emailOrPhone, setEmailOrPhone] = useState(seed?.emailOrPhone ?? '');
  const [password, setPassword] = useState(seed?.password ?? '');
  const [tint, setTint] = useState<BankTint>(seed?.tint ?? 'plum');

  const [twoFaType, setTwoFaType] = useState<TwoFaType>(seed?.twoFaType ?? 'none');
  const [codesText, setCodesText] = useState(
    seed ? formatBackupCodesText(seed.backupCodes) : '',
  );
  const [notes, setNotes] = useState(seed?.notes ?? '');

  const [showGeneratorControls, setShowGeneratorControls] = useState(false);
  const [pwLength, setPwLength] = useState<12 | 16 | 20>(16);
  const [includeSymbols, setIncludeSymbols] = useState(true);

  const [showTwoFa, setShowTwoFa] = useState(
    Boolean(
      (seed && seed.twoFaType !== 'none') ||
        seed?.backupCodes.length ||
        seed?.notes,
    ),
  );
  const [codesFocused, setCodesFocused] = useState(false);

  const [platformErr, setPlatformErr] = useState<string | null>(null);
  const [identifierErr, setIdentifierErr] = useState<string | null>(null);
  const [passwordErr, setPasswordErr] = useState<string | null>(null);

  const presetMeta = getLoginPreset(preset);

  const handleSelectPreset = (nextId: LoginPresetId) => {
    const nextMeta = getLoginPreset(nextId);
    setPreset(nextId);
    if (!initialRecord) {
      setPlatform(nextMeta.label);
      setTint(nextMeta.defaultTint);
      setPlatformErr(null);
    }
  };

  const runGenerator = (len: 12 | 16 | 20 = pwLength, symbols: boolean = includeSymbols) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setPassword(generateStrongPassword(len, symbols));
    setShowGeneratorControls(true);
    if (passwordErr) setPasswordErr(null);
  };

  const handleSubmit = () => {
    const check = validateLoginDraft({ platform, handle, emailOrPhone, password });
    setPlatformErr(check.platformError);
    setIdentifierErr(check.identifierError);
    setPasswordErr(check.passwordError);
    if (!check.valid) return;

    const backupCodes = parseBackupCodesText(
      codesText,
      initialRecord?.backupCodes,
    );
    onSave(
      {
        preset,
        platform: platform.trim(),
        handle: handle.trim(),
        emailOrPhone: emailOrPhone.trim(),
        password,
        twoFaType,
        backupCodes,
        notes: notes.trim(),
        tint,
        pinned: initialRecord ? initialRecord.pinned : false,
      },
      initialRecord?.id ?? null,
    );
  };

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={[styles.scrim, { backgroundColor: colors.bg.scrim }]}>
          <View
            style={[
              styles.formSheet,
              { backgroundColor: colors.bg.surfaceElevated, boxShadow: elevation.sheet },
            ]}
          >
            <View style={styles.grabberWrap}>
              <View style={[styles.grabber, { backgroundColor: colors.border.strong }]} />
            </View>

            <View style={styles.formHeader}>
              <Pressable onPress={onClose} accessibilityRole="button" style={styles.headerAction}>
                <Text style={[typography.bodyStrong, { color: colors.text.secondary }]}>Cancel</Text>
              </Pressable>
              <Text style={[typography.section, { color: colors.text.primary }]}>
                {initialRecord ? 'Edit login' : 'Add login'}
              </Text>
              <Pressable onPress={handleSubmit} accessibilityRole="button" style={styles.headerAction}>
                <Text style={[typography.bodyStrong, { color: colors.text.brand }]}>Save</Text>
              </Pressable>
            </View>

            <ScrollView
              contentContainerStyle={styles.formScroll}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.presetRow}
              >
                {LOGIN_PRESETS.map((item) => {
                  const active = preset === item.id;
                  return (
                    <Pressable
                      key={item.id}
                      accessibilityRole="button"
                      onPress={() => handleSelectPreset(item.id)}
                      style={[
                        styles.presetChip,
                        {
                          backgroundColor: active ? colors.bg.brand : colors.bg.subtle,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          typography.label,
                          { color: active ? colors.text.onBrand : colors.text.primary },
                        ]}
                      >
                        {item.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              <View style={styles.swatchRow}>
                {BANK_SWATCHES.map((sw) => {
                  const selected = tint === sw.id;
                  return (
                    <Pressable
                      key={sw.id}
                      accessibilityRole="button"
                      accessibilityLabel={`${sw.label} color`}
                      onPress={() => setTint(sw.id)}
                      style={[
                        styles.swatchDot,
                        {
                          backgroundColor: isLight ? sw.folderLightFront : sw.folderDarkFront,
                          borderColor: selected ? sw.accent : 'transparent',
                        },
                      ]}
                    >
                      <View style={[styles.swatchCore, { backgroundColor: sw.accent }]}>
                        {selected ? <Check size={12} weight="bold" color="#FFFFFF" /> : null}
                      </View>
                    </Pressable>
                  );
                })}
              </View>

              <VaultInput
                label="Platform"
                autoCapitalize="words"
                placeholder="e.g. Instagram"
                value={platform}
                onChangeText={(txt) => {
                  setPlatform(txt);
                  if (platformErr) setPlatformErr(null);
                }}
                error={platformErr}
              />

              <VaultInput
                label="Username or handle"
                autoCapitalize="none"
                autoCorrect={false}
                placeholder={presetMeta.handlePlaceholder}
                value={handle}
                onChangeText={(txt) => {
                  setHandle(txt);
                  if (identifierErr) setIdentifierErr(null);
                }}
                error={identifierErr}
              />

              <VaultInput
                label="Email or phone (optional)"
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                placeholder="name@example.com"
                value={emailOrPhone}
                onChangeText={(txt) => {
                  setEmailOrPhone(txt);
                  if (identifierErr) setIdentifierErr(null);
                }}
              />

              <View style={{ gap: spacing[2] }}>
                <View style={styles.pwLabelRow}>
                  <Text style={[typography.label, { color: colors.text.secondary }]}>Password</Text>
                  <Pressable
                    accessibilityRole="button"
                    hitSlop={8}
                    onPress={() => runGenerator()}
                    style={[styles.generateChip, { backgroundColor: colors.bg.subtle }]}
                  >
                    <ArrowsClockwise size={13} weight="bold" color={colors.text.brand} />
                    <Text style={[typography.caption, { color: colors.text.brand }]}>
                      Generate strong
                    </Text>
                  </Pressable>
                </View>

                <VaultInput
                  label=""
                  secret
                  autoCapitalize="none"
                  autoCorrect={false}
                  placeholder="Enter password"
                  value={password}
                  onChangeText={(txt) => {
                    setPassword(txt);
                    if (passwordErr) setPasswordErr(null);
                  }}
                  error={passwordErr}
                />

                {showGeneratorControls ? (
                  <View style={[styles.genControls, { backgroundColor: colors.bg.subtle }]}>
                    <View style={styles.genRow}>
                      {([12, 16, 20] as const).map((len) => {
                        const active = pwLength === len;
                        return (
                          <Pressable
                            key={len}
                            accessibilityRole="button"
                            onPress={() => {
                              setPwLength(len);
                              runGenerator(len, includeSymbols);
                            }}
                            style={[
                              styles.genChip,
                              {
                                backgroundColor: active
                                  ? colors.bg.brand
                                  : isLight
                                    ? colors.bg.surface
                                    : colors.bg.surfaceElevated,
                              },
                            ]}
                          >
                            <Text
                              style={[
                                typography.caption,
                                { color: active ? colors.text.onBrand : colors.text.primary },
                              ]}
                            >
                              {len} chars
                            </Text>
                          </Pressable>
                        );
                      })}

                      <Pressable
                        accessibilityRole="button"
                        onPress={() => {
                          const nextSym = !includeSymbols;
                          setIncludeSymbols(nextSym);
                          runGenerator(pwLength, nextSym);
                        }}
                        style={[
                          styles.genChip,
                          {
                            backgroundColor: includeSymbols
                              ? colors.bg.brand
                              : isLight
                                ? colors.bg.surface
                                : colors.bg.surfaceElevated,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            typography.caption,
                            { color: includeSymbols ? colors.text.onBrand : colors.text.primary },
                          ]}
                        >
                          !@#
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                ) : null}
              </View>

              <Pressable
                accessibilityRole="button"
                onPress={() => setShowTwoFa((prev) => !prev)}
                style={styles.extrasToggle}
              >
                <Text style={[typography.label, { color: colors.text.brand }]}>
                  {showTwoFa ? 'Hide 2FA & notes' : '+ Add 2FA, backup codes & notes'}
                </Text>
              </Pressable>

              {showTwoFa ? (
                <View style={{ gap: spacing[4] }}>
                  <View style={{ gap: spacing[2] }}>
                    <Text style={[typography.label, { color: colors.text.secondary }]}>
                      2FA method
                    </Text>
                    <View style={styles.twoFaRow}>
                      {TWO_FA_OPTIONS.map((opt) => {
                        const active = twoFaType === opt.id;
                        return (
                          <Pressable
                            key={opt.id}
                            accessibilityRole="button"
                            onPress={() => setTwoFaType(opt.id)}
                            style={[
                              styles.twoFaPill,
                              {
                                backgroundColor: active ? colors.bg.brand : colors.bg.subtle,
                              },
                            ]}
                          >
                            <Text
                              style={[
                                typography.caption,
                                { color: active ? colors.text.onBrand : colors.text.primary },
                              ]}
                            >
                              {opt.label}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>

                  <View style={{ gap: spacing[2] }}>
                    <Text style={[typography.label, { color: colors.text.secondary }]}>
                      2FA backup codes (optional)
                    </Text>
                    <View
                      style={[
                        styles.codesInputBox,
                        {
                          backgroundColor: isLight
                            ? colors.bg.subtle
                            : codesFocused
                              ? colors.bg.surfaceElevated
                              : colors.bg.surface,
                          borderColor: codesFocused ? colors.border.focus : 'transparent',
                          borderWidth: codesFocused ? 1.5 : 0,
                        },
                      ]}
                    >
                      <TextInput
                        multiline
                        autoCapitalize="none"
                        autoCorrect={false}
                        textAlignVertical="top"
                        placeholder="Paste codes, one per line"
                        placeholderTextColor={colors.text.placeholder}
                        value={codesText}
                        onFocus={() => setCodesFocused(true)}
                        onBlur={() => setCodesFocused(false)}
                        onChangeText={setCodesText}
                        style={[
                          typography.monoSecret,
                          {
                            color: colors.text.primary,
                            minHeight: 86,
                          },
                        ]}
                      />
                    </View>
                  </View>

                  <VaultInput
                    label="Notes (optional)"
                    placeholder="Recovery email or notes"
                    value={notes}
                    onChangeText={setNotes}
                  />
                </View>
              ) : null}

              <View style={{ paddingTop: spacing[2] }}>
                <VaultButton
                  label={initialRecord ? 'Save changes' : 'Save login'}
                  onPress={handleSubmit}
                />
              </View>
            </ScrollView>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheetOuter: {
    width: '100%',
    maxHeight: '92%',
    alignItems: 'center',
  },
  peekingHeroWrap: {
    zIndex: 5,
    marginBottom: -48,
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
  detailSheet: {
    width: '100%',
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    maxHeight: '90%',
  },
  detailTopControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
    minHeight: 54,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailHeaderBlock: {
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: spacing[4],
    paddingTop: spacing[2],
    paddingBottom: spacing[4],
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  inlineEditBtn: {
    padding: 4,
  },
  detailScroll: {
    flexGrow: 0,
  },
  detailBody: {
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[6],
    gap: spacing[3],
  },
  heroCard: {
    borderRadius: radius.lg,
    padding: spacing[4],
    gap: spacing[3],
  },
  heroFieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[3],
  },
  heroDivider: {
    height: StyleSheet.hairlineWidth,
    opacity: 0.45,
  },
  actionCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  miniCircle: {
    width: 34,
    height: 34,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoRow: {
    borderRadius: radius.md,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[3],
  },
  infoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    flex: 1,
  },
  codesCard: {
    borderRadius: radius.lg,
    padding: spacing[4],
    gap: spacing[3],
  },
  codesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  codesTitleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  codeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[3],
  },
  codeLeftHit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    flex: 1,
    paddingVertical: 4,
  },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: radius.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailFooter: {
    paddingTop: spacing[2],
    alignItems: 'center',
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    borderRadius: radius.full,
    minHeight: 40,
  },
  formSheet: {
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    maxHeight: '90%',
  },
  formHeader: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing[4],
  },
  headerAction: {
    minHeight: sizes.touchMin,
    justifyContent: 'center',
    paddingHorizontal: spacing[1],
  },
  formScroll: {
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[6],
    gap: spacing[4],
  },
  presetRow: {
    gap: spacing[2],
    paddingVertical: spacing[1],
  },
  presetChip: {
    borderRadius: radius.full,
    paddingHorizontal: spacing[3],
    paddingVertical: 8,
  },
  swatchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing[1],
  },
  swatchDot: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchCore: {
    width: 24,
    height: 24,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pwLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  generateChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: radius.full,
    paddingHorizontal: spacing[3],
    paddingVertical: 6,
  },
  genControls: {
    borderRadius: radius.md,
    padding: spacing[2],
  },
  genRow: {
    flexDirection: 'row',
    gap: spacing[2],
  },
  genChip: {
    flex: 1,
    borderRadius: radius.sm,
    minHeight: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  extrasToggle: {
    alignSelf: 'flex-start',
    paddingVertical: spacing[1],
  },
  twoFaRow: {
    flexDirection: 'row',
    gap: spacing[2],
  },
  twoFaPill: {
    flex: 1,
    minHeight: 38,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  codesInputBox: {
    borderRadius: radius.md,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
  },
});
