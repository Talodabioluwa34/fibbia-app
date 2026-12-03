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
  Bank,
  Bell,
  CalendarBlank,
  Check,
  Coins,
  Copy,
  CreditCard,
  Eye,
  EyeSlash,
  IdentificationCard,
  Key,
  LockSimple,
  PencilSimple,
  PushPin,
  Shield,
  Trash,
  User,
  X,
} from 'phosphor-react-native';
import { BankFolderArtwork } from '@/components/BankFolderCard';
import { VaultButton, VaultInput } from '@/components/ui';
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
  parseDueDay,
  validateBankDraft,
} from '@/core/validation/banks';
import { useTheme } from '@/theme/ThemeContext';
import { radius, sizes, spacing, typography } from '@/theme/tokens';

interface DetailSpecRowProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  mono?: boolean;
  secret?: boolean;
  revealed?: boolean;
  copied?: boolean;
  valueColor?: string;
  onToggleReveal?: () => void;
  onCopy?: () => void;
  showDivider?: boolean;
}

function DetailSpecRow({
  icon,
  label,
  value,
  mono = false,
  secret = false,
  revealed = false,
  copied = false,
  valueColor,
  onToggleReveal,
  onCopy,
  showDivider = true,
}: DetailSpecRowProps) {
  const { colors } = useTheme();
  const displayValue = secret && !revealed ? '••••••' : value;

  return (
    <View
      style={[
        styles.specRowWrap,
        showDivider && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border.default },
      ]}
    >
      <View style={styles.specLeft}>
        {icon}
        <Text style={[typography.label, { color: colors.text.secondary }]}>{label}</Text>
      </View>

      <View style={styles.specRight}>
        <Pressable
          accessibilityRole={onCopy ? 'button' : undefined}
          disabled={!onCopy}
          onPress={onCopy}
          hitSlop={6}
          style={styles.specValueHit}
        >
          <Text
            numberOfLines={1}
            style={[
              mono ? typography.monoSecret : typography.bodyStrong,
              {
                color: copied ? colors.status.successInk : valueColor ?? colors.text.primary,
                textAlign: 'right',
              },
            ]}
          >
            {displayValue}
          </Text>
          {onCopy ? (
            copied ? (
              <Check size={14} weight="bold" color={colors.status.successInk} />
            ) : (
              <Copy size={14} weight="regular" color={colors.text.tertiary} />
            )
          ) : null}
        </Pressable>

        {onToggleReveal ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={revealed ? `Hide ${label}` : `Reveal ${label}`}
            hitSlop={8}
            onPress={onToggleReveal}
            style={[styles.eyeBtn, { backgroundColor: colors.bg.subtle }]}
          >
            {revealed ? (
              <EyeSlash size={15} weight="regular" color={colors.icon.default} />
            ) : (
              <Eye size={15} weight="regular" color={colors.icon.default} />
            )}
          </Pressable>
        ) : null}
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
  const { colors } = useTheme();
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});
  const [confirmDelete, setConfirmDelete] = useState(false);

  const swatch = getBankSwatch(bank.tint);
  const expiryStatus = calculateCardExpiryStatus(bank.cardExpiry);
  const dueStatus = calculateNextDueDate(bank.dueDay);

  const toggleReveal = (key: string) => {
    setRevealedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const triggerCopy = (value: string, label: string) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onCopy(value, label);
  };

  const cardDigits = bank.cardNumber.replace(/\D/g, '');
  const cardRevealed = Boolean(revealedKeys.cardNumber);

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={[styles.scrim, { backgroundColor: colors.bg.scrim }]} onPress={onClose}>
        <Pressable
          onPress={(e) => e.stopPropagation()}
          style={[styles.detailSheet, { backgroundColor: colors.bg.surfaceElevated }]}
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

            <View style={styles.peekingFolderAnchor} pointerEvents="none">
              <BankFolderArtwork bank={bank} variant="hero" />
            </View>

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

            {bank.label.trim() ? (
              <Text style={[typography.label, { color: colors.text.secondary }]}>
                {bank.label}
              </Text>
            ) : null}
          </View>

          <ScrollView
            style={styles.detailScroll}
            contentContainerStyle={styles.detailRows}
            showsVerticalScrollIndicator={false}
          >
            <DetailSpecRow
              icon={<Bank size={17} weight="regular" color={colors.icon.default} />}
              label="Account number"
              value={bank.accountNumber}
              mono
              copied={copiedFieldLabel === `${bank.bankName} account`}
              onCopy={() => triggerCopy(bank.accountNumber, `${bank.bankName} account`)}
            />

            {bank.accountHolder.trim() ? (
              <DetailSpecRow
                icon={<User size={17} weight="regular" color={colors.icon.default} />}
                label="Account name"
                value={bank.accountHolder}
                copied={copiedFieldLabel === `${bank.bankName} name`}
                onCopy={() => triggerCopy(bank.accountHolder, `${bank.bankName} name`)}
              />
            ) : null}

            <DetailSpecRow
              icon={<Coins size={17} weight="regular" color={colors.icon.default} />}
              label="Currency"
              value={getCurrencyDisplay(bank.currency)}
            />

            {bank.transferPin.trim() ? (
              <DetailSpecRow
                icon={<Key size={17} weight="regular" color={colors.icon.default} />}
                label="Transfer PIN"
                value={bank.transferPin}
                mono
                secret
                revealed={Boolean(revealedKeys.transferPin)}
                copied={copiedFieldLabel === `${bank.bankName} transfer PIN`}
                onToggleReveal={() => toggleReveal('transferPin')}
                onCopy={() => triggerCopy(bank.transferPin, `${bank.bankName} transfer PIN`)}
              />
            ) : null}

            {cardDigits ? (
              <DetailSpecRow
                icon={<CreditCard size={17} weight="regular" color={colors.icon.default} />}
                label="Card number"
                value={formatCardNumberDisplay(cardDigits, cardRevealed)}
                mono
                revealed={cardRevealed}
                copied={copiedFieldLabel === `${bank.bankName} card`}
                onToggleReveal={() => toggleReveal('cardNumber')}
                onCopy={() => triggerCopy(cardDigits, `${bank.bankName} card`)}
              />
            ) : null}

            {bank.cardExpiry.trim() ? (
              <DetailSpecRow
                icon={<CalendarBlank size={17} weight="regular" color={colors.icon.default} />}
                label="Card expiry"
                value={
                  expiryStatus
                    ? `${bank.cardExpiry.trim()} · ${expiryStatus.statusText}`
                    : bank.cardExpiry.trim()
                }
                valueColor={expiryStatus?.urgent ? colors.status.warningInk : undefined}
                copied={copiedFieldLabel === `${bank.bankName} expiry`}
                onCopy={() => triggerCopy(bank.cardExpiry.trim(), `${bank.bankName} expiry`)}
              />
            ) : null}

            {bank.cvv.trim() ? (
              <DetailSpecRow
                icon={<Shield size={17} weight="regular" color={colors.icon.default} />}
                label="CVV"
                value={bank.cvv}
                mono
                secret
                revealed={Boolean(revealedKeys.cvv)}
                copied={copiedFieldLabel === `${bank.bankName} CVV`}
                onToggleReveal={() => toggleReveal('cvv')}
                onCopy={() => triggerCopy(bank.cvv, `${bank.bankName} CVV`)}
              />
            ) : null}

            {bank.cardPin.trim() ? (
              <DetailSpecRow
                icon={<LockSimple size={17} weight="regular" color={colors.icon.default} />}
                label="Card PIN"
                value={bank.cardPin}
                mono
                secret
                revealed={Boolean(revealedKeys.cardPin)}
                copied={copiedFieldLabel === `${bank.bankName} card PIN`}
                onToggleReveal={() => toggleReveal('cardPin')}
                onCopy={() => triggerCopy(bank.cardPin, `${bank.bankName} card PIN`)}
              />
            ) : null}

            {dueStatus ? (
              <DetailSpecRow
                icon={<Bell size={17} weight="regular" color={colors.icon.default} />}
                label="Monthly due"
                value={`${dueStatus.nextDateText} · ${dueStatus.countdownText}`}
                valueColor={dueStatus.soon ? colors.status.warningInk : undefined}
                showDivider={Boolean(bank.bvn.trim() || bank.notes.trim())}
              />
            ) : null}

            {bank.bvn.trim() ? (
              <DetailSpecRow
                icon={<IdentificationCard size={17} weight="regular" color={colors.icon.default} />}
                label="BVN / ID"
                value={bank.bvn}
                mono
                secret
                revealed={Boolean(revealedKeys.bvn)}
                copied={copiedFieldLabel === `${bank.bankName} BVN`}
                onToggleReveal={() => toggleReveal('bvn')}
                onCopy={() => triggerCopy(bank.bvn, `${bank.bankName} BVN`)}
                showDivider={Boolean(bank.notes.trim())}
              />
            ) : null}

            {bank.notes.trim() ? (
              <View style={{ gap: spacing[1], paddingTop: spacing[3] }}>
                <Text style={[typography.caption, { color: colors.text.tertiary }]}>Notes</Text>
                <Text style={[typography.body, { color: colors.text.secondary }]}>
                  {bank.notes}
                </Text>
              </View>
            ) : null}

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
      </Pressable>
    </Modal>
  );
}

interface BankFormSheetProps {
  visible: boolean;
  initialBank: BankRecord | null;
  onClose: () => void;
  onSave: (draft: BankDraft, existingId: string | null) => void;
}

export function BankFormSheet({
  visible,
  initialBank,
  onClose,
  onSave,
}: BankFormSheetProps) {
  if (!visible) return null;
  return (
    <BankFormSheetInner
      key={initialBank?.id ?? 'new'}
      initialBank={initialBank}
      onClose={onClose}
      onSave={onSave}
    />
  );
}

function BankFormSheetInner({
  initialBank,
  onClose,
  onSave,
}: Omit<BankFormSheetProps, 'visible'>) {
  const { colors, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';

  const [bankName, setBankName] = useState(initialBank?.bankName ?? '');
  const [accountNumber, setAccountNumber] = useState(initialBank?.accountNumber ?? '');
  const [accountHolder, setAccountHolder] = useState(initialBank?.accountHolder ?? '');
  const [label, setLabel] = useState(initialBank?.label ?? '');
  const [currency, setCurrency] = useState<CurrencyCode>(initialBank?.currency ?? 'NGN');
  const [tint, setTint] = useState<BankTint>(initialBank?.tint ?? 'orange');

  const [transferPin, setTransferPin] = useState(initialBank?.transferPin ?? '');
  const [cardNumber, setCardNumber] = useState(initialBank?.cardNumber ?? '');
  const [cardExpiry, setCardExpiry] = useState(initialBank?.cardExpiry ?? '');
  const [cvv, setCvv] = useState(initialBank?.cvv ?? '');
  const [cardPin, setCardPin] = useState(initialBank?.cardPin ?? '');

  const [dueDayInput, setDueDayInput] = useState(
    initialBank?.dueDay ? String(initialBank.dueDay) : '',
  );
  const [bvn, setBvn] = useState(initialBank?.bvn ?? '');
  const [notes, setNotes] = useState(initialBank?.notes ?? '');

  const [showCardAndPins, setShowCardAndPins] = useState(
    Boolean(
      initialBank?.transferPin ||
        initialBank?.cardNumber ||
        initialBank?.cardExpiry ||
        initialBank?.cvv ||
        initialBank?.cardPin,
    ),
  );
  const [showScheduleAndNotes, setShowScheduleAndNotes] = useState(
    Boolean(initialBank?.dueDay || initialBank?.bvn || initialBank?.notes),
  );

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
          <View style={[styles.formSheet, { backgroundColor: colors.bg.surfaceElevated }]}>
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
                            backgroundColor: active ? colors.bg.brand : colors.bg.surface,
                            borderColor: active ? colors.border.brandEdge : colors.border.default,
                            borderWidth: isLight ? 1 : 0,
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
                placeholder="GTBank"
                value={bankName}
                onChangeText={(txt) => {
                  setBankName(txt);
                  if (bankNameErr) setBankNameErr(null);
                }}
                error={bankNameErr}
              />

              <VaultInput
                label="Account number"
                placeholder="0123456789"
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
                placeholder="Holder name"
                value={accountHolder}
                onChangeText={setAccountHolder}
              />

              <VaultInput
                label="Label (optional)"
                placeholder="Daily spend, Salary, USD account"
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
                    placeholder="4 digits"
                    value={transferPin}
                    onChangeText={setTransferPin}
                  />
                  <VaultInput
                    label="Card number"
                    secret
                    keyboardType="number-pad"
                    placeholder="16-digit card number"
                    value={cardNumber}
                    onChangeText={setCardNumber}
                  />
                  <VaultInput
                    label="Card expiry (MM/YY)"
                    keyboardType="numbers-and-punctuation"
                    maxLength={5}
                    placeholder="09/28"
                    value={cardExpiry}
                    onChangeText={setCardExpiry}
                  />
                  <VaultInput
                    label="CVV"
                    secret
                    keyboardType="number-pad"
                    maxLength={4}
                    placeholder="3 or 4 digits"
                    value={cvv}
                    onChangeText={setCvv}
                  />
                  <VaultInput
                    label="Card PIN"
                    secret
                    keyboardType="number-pad"
                    maxLength={6}
                    placeholder="ATM / POS PIN"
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
                      placeholder="e.g. 12"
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
                    placeholder="Optional ID"
                    value={bvn}
                    onChangeText={setBvn}
                  />
                  <VaultInput
                    label="Notes (optional)"
                    placeholder="Swift code, branch, or reminders"
                    value={notes}
                    onChangeText={setNotes}
                  />
                </View>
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
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    maxHeight: '86%',
    overflow: 'visible',
  },
  detailTopControls: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
    minHeight: 72,
    overflow: 'visible',
  },
  peekingFolderAnchor: {
    marginTop: -62,
    alignItems: 'center',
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
    paddingTop: spacing[1],
    paddingBottom: spacing[3],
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
  detailRows: {
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[6],
  },
  specRowWrap: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[3],
    paddingVertical: spacing[2],
  },
  specLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  specRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    flexShrink: 1,
  },
  specValueHit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 1,
    paddingVertical: 4,
  },
  eyeBtn: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailFooter: {
    paddingTop: spacing[5],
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
