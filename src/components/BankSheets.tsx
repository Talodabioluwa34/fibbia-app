import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import {
  Bell,
  Check,
  Copy,
  CreditCard,
  Eye,
  EyeSlash,
  IdentificationCard,
  Key,
  PencilSimple,
  PushPin,
  Trash,
  X,
} from 'phosphor-react-native';
import { BankFolderArtwork } from '@/components/BankFolderCard';
import { ActionPill, VaultButton, VaultInput } from '@/components/ui';
import { VaultPhotoField, VaultPhotoSection } from '@/components/VaultPhotoAttachments';
import { VaultPhotoAttachment } from '@/core/validation/attachments';
import {
  BANK_SWATCHES,
  BankDraft,
  BankRecord,
  BankTint,
  calculateCardExpiryStatus,
  calculateNextDueDate,
  CURRENCY_OPTIONS,
  CurrencyCode,
  formatCardNumberDisplay,
  getBankSwatch,
  getCurrencyDisplay,
  matchBankBrand,
  parseDueDay,
  validateBankDraft,
} from '@/core/validation/banks';
import { useTheme } from '@/theme/ThemeContext';
import { radius, sizes, spacing, typography } from '@/theme/tokens';

interface SecretUtilityRowProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  revealed: boolean;
  copied: boolean;
  onToggleReveal: () => void;
  onCopy: () => void;
}

function SecretUtilityRow({
  icon,
  label,
  value,
  revealed,
  copied,
  onToggleReveal,
  onCopy,
}: SecretUtilityRowProps) {
  const { colors, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const rowBg = isLight ? colors.bg.subtle : colors.bg.surface;
  const pillBg = isLight ? colors.bg.surface : colors.bg.subtle;

  return (
    <View style={[styles.utilityRow, { backgroundColor: rowBg }]}>
      <View style={styles.utilityLeft}>
        {icon}
        <View style={{ gap: 1 }}>
          <Text style={[typography.caption, { color: colors.text.tertiary }]}>{label}</Text>
          <Text style={[typography.monoSecret, { color: colors.text.primary }]}>
            {revealed ? value : '••••••'}
          </Text>
        </View>
      </View>

      <View style={styles.utilityActions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={revealed ? `Hide ${label}` : `Reveal ${label}`}
          hitSlop={8}
          onPress={onToggleReveal}
          style={[styles.miniCircle, { backgroundColor: pillBg }]}
        >
          {revealed ? (
            <EyeSlash size={15} weight="regular" color={colors.icon.default} />
          ) : (
            <Eye size={15} weight="regular" color={colors.icon.default} />
          )}
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Copy ${label}`}
          hitSlop={8}
          onPress={onCopy}
          style={[
            styles.miniCircle,
            { backgroundColor: copied ? colors.status.successBg : pillBg },
          ]}
        >
          {copied ? (
            <Check size={15} weight="bold" color={colors.status.successInk} />
          ) : (
            <Copy size={15} weight="regular" color={colors.icon.default} />
          )}
        </Pressable>
      </View>
    </View>
  );
}

interface BankDetailSheetProps {
  bank: BankRecord | null;
  copiedFieldLabel: string | null;
  onClose: () => void;
  onEdit: (bank: BankRecord) => void;
  onDelete: (id: string) => void;
  onTogglePin: (id: string) => void;
  onCopy: (value: string, label: string) => void;
}

export function BankDetailSheet({
  bank,
  copiedFieldLabel,
  onClose,
  onEdit,
  onDelete,
  onTogglePin,
  onCopy,
}: BankDetailSheetProps) {
  if (!bank) return null;
  return (
    <BankDetailSheetInner
      key={bank.id}
      bank={bank}
      copiedFieldLabel={copiedFieldLabel}
      onClose={onClose}
      onEdit={onEdit}
      onDelete={onDelete}
      onTogglePin={onTogglePin}
      onCopy={onCopy}
    />
  );
}

function BankDetailSheetInner({
  bank,
  copiedFieldLabel,
  onClose,
  onEdit,
  onDelete,
  onTogglePin,
  onCopy,
}: Omit<BankDetailSheetProps, 'bank'> & { bank: BankRecord }) {
  const { colors, elevation, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const pillBg = isLight ? colors.bg.surface : colors.bg.subtle;

  const [cardRevealed, setCardRevealed] = useState(false);
  const [transferPinRevealed, setTransferPinRevealed] = useState(false);
  const [bvnRevealed, setBvnRevealed] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const swatch = getBankSwatch(bank.tint);
  const expiryStatus = calculateCardExpiryStatus(bank.cardExpiry);
  const dueStatus = calculateNextDueDate(bank.dueDay);

  const cardDigits = bank.cardNumber.replace(/\D/g, '');
  const hasCardSection = Boolean(
    cardDigits || bank.cardExpiry.trim() || bank.cvv.trim() || bank.cardPin.trim(),
  );

  const triggerCopy = (value: string, label: string) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => { });
    onCopy(value, label);
  };

  const subtitleParts = [bank.label.trim(), getCurrencyDisplay(bank.currency)].filter(Boolean);

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={[styles.scrim, { backgroundColor: colors.bg.scrim }]} onPress={onClose}>
        <View style={styles.sheetOuter}>
          <View style={styles.peekingHeroWrap} pointerEvents="none">
            <BankFolderArtwork bank={bank} variant="hero" />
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
                accessibilityLabel={bank.pinned ? 'Unpin bank' : 'Pin bank'}
                onPress={() => onTogglePin(bank.id)}
                style={[styles.iconCircle, { backgroundColor: colors.bg.subtle }]}
              >
                <PushPin
                  size={17}
                  weight={bank.pinned ? 'fill' : 'regular'}
                  color={bank.pinned ? swatch.accent : colors.icon.default}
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
                  {bank.bankName}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Edit ${bank.bankName}`}
                  hitSlop={10}
                  onPress={() => onEdit(bank)}
                  style={styles.inlineEditBtn}
                >
                  <PencilSimple size={17} weight="regular" color={colors.icon.default} />
                </Pressable>
              </View>

              <Text style={[typography.caption, { color: colors.text.tertiary }]}>
                {subtitleParts.join(' · ')}
              </Text>
            </View>

            <ScrollView
              style={styles.detailScroll}
              contentContainerStyle={styles.detailBody}
              showsVerticalScrollIndicator={false}
            >
              {/* Hero #1: Primary Account Card (Account number + Account name clearly shown & copyable) */}
              <View
                style={[
                  styles.accountHeroCard,
                  {
                    backgroundColor: isLight ? swatch.folderLightFront : swatch.folderDarkFront,
                  },
                ]}
              >
                <View style={styles.accountFieldRow}>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={[typography.caption, { color: colors.text.secondary }]}>
                      Account number
                    </Text>
                    <Text style={[styles.heroAccountNum, { color: colors.text.primary }]}>
                      {bank.accountNumber}
                    </Text>
                  </View>
                  <ActionPill
                    label="Copy"
                    copied={copiedFieldLabel === `${bank.bankName} account`}
                    onPress={() => triggerCopy(bank.accountNumber, `${bank.bankName} account`)}
                  />
                </View>

                <View
                  style={[
                    styles.heroDivider,
                    { backgroundColor: colors.border.default },
                  ]}
                />

                <View style={styles.accountFieldRow}>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={[typography.caption, { color: colors.text.secondary }]}>
                      Account name
                    </Text>
                    {bank.accountHolder.trim() ? (
                      <Text
                        numberOfLines={2}
                        style={[typography.bodyStrong, { color: colors.text.primary, flexShrink: 1 }]}
                      >
                        {bank.accountHolder}
                      </Text>
                    ) : (
                      <Pressable accessibilityRole="button" onPress={() => onEdit(bank)}>
                        <Text style={[typography.label, { color: colors.text.brand }]}>
                          Add account name
                        </Text>
                      </Pressable>
                    )}
                  </View>
                  {bank.accountHolder.trim() ? (
                    <ActionPill
                      label="Copy"
                      copied={copiedFieldLabel === `${bank.bankName} name`}
                      onPress={() => triggerCopy(bank.accountHolder, `${bank.bankName} name`)}
                    />
                  ) : null}
                </View>
              </View>

              {/* Hero #2: Sculpted Virtual Card Block (grouped cleanly when card data exists) */}
              {hasCardSection ? (
                <View
                  style={[
                    styles.virtualCard,
                    {
                      backgroundColor: isLight ? colors.bg.subtle : colors.bg.surface,
                    },
                  ]}
                >
                  <View style={styles.cardHeaderRow}>
                    <View style={styles.cardHeaderLeft}>
                      <CreditCard size={17} weight="regular" color={swatch.accent} />
                      <Text style={[typography.label, { color: colors.text.secondary }]}>
                        Debit / Bank card
                      </Text>
                    </View>

                    <View style={styles.cardHeaderRight}>
                      {bank.cardExpiry.trim() ? (
                        <Pressable
                          accessibilityRole="button"
                          onPress={() =>
                            triggerCopy(bank.cardExpiry.trim(), `${bank.bankName} expiry`)
                          }
                          style={[
                            styles.expiryPill,
                            {
                              backgroundColor: expiryStatus?.urgent
                                ? colors.status.warningBg
                                : colors.bg.subtle,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              typography.caption,
                              {
                                color: expiryStatus?.urgent
                                  ? colors.status.warningInk
                                  : colors.text.secondary,
                              },
                            ]}
                          >
                            {bank.cardExpiry.trim()}
                            {expiryStatus ? ` · ${expiryStatus.statusText}` : ''}
                          </Text>
                        </Pressable>
                      ) : null}

                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={cardRevealed ? 'Hide card secrets' : 'Reveal card secrets'}
                        hitSlop={8}
                        onPress={() => setCardRevealed((prev) => !prev)}
                        style={[styles.miniCircle, { backgroundColor: pillBg }]}
                      >
                        {cardRevealed ? (
                          <EyeSlash size={15} weight="regular" color={colors.icon.default} />
                        ) : (
                          <Eye size={15} weight="regular" color={colors.icon.default} />
                        )}
                      </Pressable>
                    </View>
                  </View>

                  {cardDigits ? (
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => triggerCopy(cardDigits, `${bank.bankName} card`)}
                      style={styles.cardNumRow}
                    >
                      <Text
                        style={[
                          typography.monoSecret,
                          {
                            color:
                              copiedFieldLabel === `${bank.bankName} card`
                                ? colors.status.successInk
                                : colors.text.primary,
                            fontSize: 16,
                          },
                        ]}
                      >
                        {formatCardNumberDisplay(cardDigits, cardRevealed)}
                      </Text>
                      <Copy size={15} weight="regular" color={colors.text.tertiary} />
                    </Pressable>
                  ) : null}

                  {bank.cvv.trim() || bank.cardPin.trim() ? (
                    <View style={styles.cardSecretsRow}>
                      {bank.cvv.trim() ? (
                        <Pressable
                          accessibilityRole="button"
                          onPress={() => triggerCopy(bank.cvv, `${bank.bankName} CVV`)}
                          style={[
                            styles.secretChip,
                            {
                              backgroundColor:
                                copiedFieldLabel === `${bank.bankName} CVV`
                                  ? colors.status.successBg
                                  : colors.bg.subtle,
                            },
                          ]}
                        >
                          <Text style={[typography.caption, { color: colors.text.tertiary }]}>
                            CVV
                          </Text>
                          <Text style={[typography.monoSecret, { color: colors.text.primary }]}>
                            {cardRevealed ? bank.cvv : '•••'}
                          </Text>
                        </Pressable>
                      ) : null}

                      {bank.cardPin.trim() ? (
                        <Pressable
                          accessibilityRole="button"
                          onPress={() => triggerCopy(bank.cardPin, `${bank.bankName} card PIN`)}
                          style={[
                            styles.secretChip,
                            {
                              backgroundColor:
                                copiedFieldLabel === `${bank.bankName} card PIN`
                                  ? colors.status.successBg
                                  : colors.bg.subtle,
                            },
                          ]}
                        >
                          <Text style={[typography.caption, { color: colors.text.tertiary }]}>
                            Card PIN
                          </Text>
                          <Text style={[typography.monoSecret, { color: colors.text.primary }]}>
                            {cardRevealed ? bank.cardPin : '••••'}
                          </Text>
                        </Pressable>
                      ) : null}
                    </View>
                  ) : null}
                </View>
              ) : null}

              {/* Clean Utility Rows: Transfer PIN, Monthly Due Countdown, BVN, Notes */}
              {bank.transferPin.trim() ? (
                <SecretUtilityRow
                  icon={<Key size={17} weight="regular" color={colors.icon.default} />}
                  label="Transfer PIN"
                  value={bank.transferPin}
                  revealed={transferPinRevealed}
                  copied={copiedFieldLabel === `${bank.bankName} transfer PIN`}
                  onToggleReveal={() => setTransferPinRevealed((prev) => !prev)}
                  onCopy={() => triggerCopy(bank.transferPin, `${bank.bankName} transfer PIN`)}
                />
              ) : null}

              {dueStatus ? (
                <View style={[styles.utilityRow, { backgroundColor: isLight ? colors.bg.subtle : colors.bg.surface }]}>
                  <View style={styles.utilityLeft}>
                    <Bell
                      size={17}
                      weight={dueStatus.soon ? 'fill' : 'regular'}
                      color={dueStatus.soon ? colors.status.warningInk : colors.icon.default}
                    />
                    <View style={{ gap: 1 }}>
                      <Text style={[typography.caption, { color: colors.text.tertiary }]}>
                        Monthly due date
                      </Text>
                      <Text style={[typography.bodyStrong, { color: colors.text.primary }]}>
                        {dueStatus.nextDateText}
                      </Text>
                    </View>
                  </View>
                  <View
                    style={[
                      styles.dueBadge,
                      {
                        backgroundColor: dueStatus.soon
                          ? colors.status.warningBg
                          : colors.bg.subtle,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        typography.caption,
                        {
                          color: dueStatus.soon ? colors.status.warningInk : colors.text.secondary,
                        },
                      ]}
                    >
                      {dueStatus.countdownText}
                    </Text>
                  </View>
                </View>
              ) : null}

              {bank.bvn.trim() ? (
                <SecretUtilityRow
                  icon={<IdentificationCard size={17} weight="regular" color={colors.icon.default} />}
                  label="BVN / ID"
                  value={bank.bvn}
                  revealed={bvnRevealed}
                  copied={copiedFieldLabel === `${bank.bankName} BVN`}
                  onToggleReveal={() => setBvnRevealed((prev) => !prev)}
                  onCopy={() => triggerCopy(bank.bvn, `${bank.bankName} BVN`)}
                />
              ) : null}

              {bank.notes.trim() ? (
                <View style={[styles.notesBox, { backgroundColor: isLight ? colors.bg.subtle : colors.bg.surface }]}>
                  <Text style={[typography.caption, { color: colors.text.tertiary }]}>Notes</Text>
                  <Text style={[typography.body, { color: colors.text.secondary }]}>
                    {bank.notes}
                  </Text>
                </View>
              ) : null}

              <VaultPhotoSection
                title="Card photos"
                recordTitle={bank.bankName}
                photos={bank.photos ?? []}
                accentColor={swatch.accent}
              />

              <View style={styles.detailFooter}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    if (!confirmDelete) {
                      setConfirmDelete(true);
                      return;
                    }
                    onDelete(bank.id);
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
                    {confirmDelete ? 'Tap again to delete' : 'Delete bank'}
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

interface BankFormSheetProps {
  visible: boolean;
  initialBank: BankRecord | null;
  duplicateFrom?: BankRecord | null;
  onClose: () => void;
  onSave: (draft: BankDraft, existingId: string | null) => void;
}

export function BankFormSheet({
  visible,
  initialBank,
  duplicateFrom = null,
  onClose,
  onSave,
}: BankFormSheetProps) {
  if (!visible) return null;
  return (
    <BankFormSheetInner
      key={initialBank?.id ?? (duplicateFrom ? `dup-${duplicateFrom.id}` : 'new')}
      initialBank={initialBank}
      duplicateFrom={duplicateFrom}
      onClose={onClose}
      onSave={onSave}
    />
  );
}

function BankFormSheetInner({
  initialBank,
  duplicateFrom,
  onClose,
  onSave,
}: Omit<BankFormSheetProps, 'visible'>) {
  const { colors, elevation, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const seed = initialBank ?? duplicateFrom ?? null;

  const [bankName, setBankName] = useState(seed?.bankName ?? '');
  const [accountNumber, setAccountNumber] = useState(seed?.accountNumber ?? '');
  const [accountHolder, setAccountHolder] = useState(seed?.accountHolder ?? '');
  const [label, setLabel] = useState(seed?.label ?? '');
  const [currency, setCurrency] = useState<CurrencyCode>(seed?.currency ?? 'NGN');
  const [tint, setTint] = useState<BankTint>(seed?.tint ?? 'orange');
  const [tintTouched, setTintTouched] = useState(Boolean(seed));

  const [transferPin, setTransferPin] = useState(seed?.transferPin ?? '');
  const [cardNumber, setCardNumber] = useState(seed?.cardNumber ?? '');
  const [cardExpiry, setCardExpiry] = useState(seed?.cardExpiry ?? '');
  const [cvv, setCvv] = useState(seed?.cvv ?? '');
  const [cardPin, setCardPin] = useState(seed?.cardPin ?? '');

  const [dueDayInput, setDueDayInput] = useState(
    seed?.dueDay ? String(seed.dueDay) : '',
  );
  const [bvn, setBvn] = useState(seed?.bvn ?? '');
  const [notes, setNotes] = useState(seed?.notes ?? '');
  const [photos, setPhotos] = useState<VaultPhotoAttachment[]>(seed?.photos ?? []);

  const [showCardAndPins, setShowCardAndPins] = useState(
    Boolean(
      seed?.transferPin ||
      seed?.cardNumber ||
      seed?.cardExpiry ||
      seed?.cvv ||
      seed?.cardPin,
    ),
  );
  const [showScheduleAndNotes, setShowScheduleAndNotes] = useState(
    Boolean(seed?.dueDay || seed?.bvn || seed?.notes),
  );
  const [showPhotos, setShowPhotos] = useState(Boolean(seed?.photos?.length));

  const [bankNameErr, setBankNameErr] = useState<string | null>(null);
  const [accountErr, setAccountErr] = useState<string | null>(null);

  const parsedDueDay = parseDueDay(dueDayInput);
  const duePreview = calculateNextDueDate(parsedDueDay);

  const handleSubmit = () => {
    const check = validateBankDraft({ bankName, accountNumber });
    setBankNameErr(check.bankNameError);
    setAccountErr(check.accountNumberError);
    if (!check.valid) return;

    onSave(
      {
        bankName: bankName.trim(),
        accountNumber: accountNumber.trim(),
        accountHolder: accountHolder.trim(),
        label: label.trim(),
        currency,
        transferPin: transferPin.trim(),
        cardNumber: cardNumber.trim(),
        cardExpiry: cardExpiry.trim(),
        cvv: cvv.trim(),
        cardPin: cardPin.trim(),
        dueDay: parsedDueDay,
        bvn: bvn.trim(),
        notes: notes.trim(),
        photos,
        tint,
        pinned: initialBank ? initialBank.pinned : false,
      },
      initialBank?.id ?? null,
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
                {initialBank ? 'Edit bank' : 'Add bank'}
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
              <View style={styles.swatchRow}>
                {BANK_SWATCHES.map((sw) => {
                  const selected = tint === sw.id;
                  return (
                    <Pressable
                      key={sw.id}
                      accessibilityRole="button"
                      accessibilityLabel={`${sw.label} color`}
                      onPress={() => {
                        setTint(sw.id);
                        setTintTouched(true);
                      }}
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

              <View style={{ gap: spacing[2] }}>
                <Text style={[typography.label, { color: colors.text.secondary }]}>Currency</Text>
                <View style={styles.currencyRow}>
                  {CURRENCY_OPTIONS.map((opt) => {
                    const active = currency === opt.code;
                    return (
                      <Pressable
                        key={opt.code}
                        accessibilityRole="button"
                        onPress={() => setCurrency(opt.code)}
                        style={[
                          styles.currencyPill,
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
                          {opt.code} {opt.symbol}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <VaultInput
                label="Bank name"
                autoCapitalize="words"
                placeholder="e.g. GTBank"
                value={bankName}
                onChangeText={(txt) => {
                  setBankName(txt);
                  if (!tintTouched) {
                    const matched = matchBankBrand(txt);
                    if (matched) setTint(matched.recommendedTint);
                  }
                  if (bankNameErr) setBankNameErr(null);
                }}
                error={bankNameErr}
              />

              <VaultInput
                label="Account number"
                placeholder="10-digit account number"
                keyboardType="number-pad"
                value={accountNumber}
                onChangeText={(txt) => {
                  setAccountNumber(txt);
                  if (accountErr) setAccountErr(null);
                }}
                error={accountErr}
              />

              <VaultInput
                label="Account name"
                autoCapitalize="words"
                placeholder="Full name on account"
                value={accountHolder}
                onChangeText={setAccountHolder}
              />

              <VaultInput
                label="Label (optional)"
                placeholder="e.g. Daily spend"
                value={label}
                onChangeText={setLabel}
              />

              <Pressable
                accessibilityRole="button"
                onPress={() => setShowCardAndPins((prev) => !prev)}
                style={styles.extrasToggle}
              >
                <Text style={[typography.label, { color: colors.text.brand }]}>
                  {showCardAndPins ? 'Hide PIN & card details' : '+ Add PINs, card & CVV'}
                </Text>
              </Pressable>

              {showCardAndPins ? (
                <View style={{ gap: spacing[4] }}>
                  <VaultInput
                    label="Account / Transfer PIN"
                    secret
                    keyboardType="number-pad"
                    placeholder="4-digit PIN"
                    value={transferPin}
                    onChangeText={setTransferPin}
                  />
                  <VaultInput
                    label="Card number"
                    secret
                    keyboardType="number-pad"
                    placeholder="16-digit number"
                    value={cardNumber}
                    onChangeText={setCardNumber}
                  />
                  <VaultInput
                    label="Card expiry (MM/YY)"
                    keyboardType="numbers-and-punctuation"
                    maxLength={5}
                    placeholder="MM/YY"
                    value={cardExpiry}
                    onChangeText={setCardExpiry}
                  />
                  <VaultInput
                    label="CVV"
                    secret
                    keyboardType="number-pad"
                    maxLength={4}
                    placeholder="3-digit CVV"
                    value={cvv}
                    onChangeText={setCvv}
                  />
                  <VaultInput
                    label="Card PIN"
                    secret
                    keyboardType="number-pad"
                    maxLength={6}
                    placeholder="4-digit PIN"
                    value={cardPin}
                    onChangeText={setCardPin}
                  />
                </View>
              ) : null}

              <Pressable
                accessibilityRole="button"
                onPress={() => setShowScheduleAndNotes((prev) => !prev)}
                style={styles.extrasToggle}
              >
                <Text style={[typography.label, { color: colors.text.brand }]}>
                  {showScheduleAndNotes ? 'Hide due date & notes' : '+ Add monthly due date, BVN, or notes'}
                </Text>
              </Pressable>

              {showScheduleAndNotes ? (
                <View style={{ gap: spacing[4] }}>
                  <View style={{ gap: spacing[1] }}>
                    <VaultInput
                      label="Monthly due day (1–31)"
                      keyboardType="number-pad"
                      maxLength={2}
                      placeholder="Day of month (1–31)"
                      value={dueDayInput}
                      onChangeText={setDueDayInput}
                    />
                    {duePreview ? (
                      <Text style={[typography.caption, { color: colors.text.brand }]}>
                        Auto-calculated next due: {duePreview.nextDateText} · {duePreview.countdownText}
                      </Text>
                    ) : null}
                  </View>
                  <VaultInput
                    label="BVN / ID (optional)"
                    secret
                    keyboardType="number-pad"
                    placeholder="11-digit BVN (optional)"
                    value={bvn}
                    onChangeText={setBvn}
                  />
                  <VaultInput
                    label="Notes (optional)"
                    placeholder="Branch, SWIFT code, or notes"
                    value={notes}
                    onChangeText={setNotes}
                  />
                </View>
              ) : null}

              <Pressable
                accessibilityRole="button"
                onPress={() => setShowPhotos((prev) => !prev)}
                style={styles.extrasToggle}
              >
                <Text style={[typography.label, { color: colors.text.brand }]}>
                  {showPhotos
                    ? 'Hide card photos'
                    : `+ Scan or add ATM card photos${photos.length ? ` (${photos.length})` : ''}`}
                </Text>
              </Pressable>

              {showPhotos ? (
                <VaultPhotoField
                  photos={photos}
                  slotLabels={['Front', 'Back']}
                  defaultAspect="card"
                  onChange={setPhotos}
                />
              ) : null}

              <View style={{ paddingTop: spacing[2] }}>
                <VaultButton
                  label={initialBank ? 'Save changes' : 'Save bank'}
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
  accountHeroCard: {
    borderRadius: radius.lg,
    padding: spacing[4],
    gap: spacing[3],
  },
  accountFieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[3],
  },
  heroDivider: {
    height: StyleSheet.hairlineWidth,
    opacity: 0.45,
  },
  heroAccountNum: {
    ...typography.monoSecret,
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: 0.6,
    flexShrink: 1,
  },
  virtualCard: {
    borderRadius: radius.lg,
    padding: spacing[4],
    gap: spacing[3],
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[2],
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  cardHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  expiryPill: {
    borderRadius: radius.full,
    paddingHorizontal: spacing[2],
    paddingVertical: 4,
  },
  cardNumRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  cardSecretsRow: {
    flexDirection: 'row',
    gap: spacing[2],
  },
  secretChip: {
    flex: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  utilityRow: {
    borderRadius: radius.md,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[3],
  },
  utilityLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    flex: 1,
  },
  utilityActions: {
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
  dueBadge: {
    borderRadius: radius.full,
    paddingHorizontal: spacing[3],
    paddingVertical: 5,
  },
  notesBox: {
    borderRadius: radius.md,
    padding: spacing[4],
    gap: spacing[1],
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
  currencyRow: {
    flexDirection: 'row',
    gap: spacing[2],
  },
  currencyPill: {
    flex: 1,
    minHeight: 40,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  extrasToggle: {
    alignSelf: 'flex-start',
    paddingVertical: spacing[1],
  },
});
