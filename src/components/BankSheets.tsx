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
import {
  Check,
  Copy,
  Eye,
  EyeSlash,
  PencilSimple,
  PushPin,
  Trash,
  X,
} from 'phosphor-react-native';
import { ActionPill, VaultButton, VaultInput } from '@/components/ui';
import {
  BANK_SWATCHES,
  BankDraft,
  BankRecord,
  BankTint,
  getBankInitials,
  getBankSwatch,
  validateBankDraft,
} from '@/core/validation/banks';
import { useTheme } from '@/theme/ThemeContext';
import { radius, sizes, spacing, typography } from '@/theme/tokens';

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
  const { colors, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';

  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});
  const [confirmDelete, setConfirmDelete] = useState(false);

  const swatch = getBankSwatch(bank.tint);
  const badgeBg = isLight ? swatch.badgeLightBg : swatch.badgeDarkBg;

  const toggleReveal = (key: string) => {
    setRevealedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const privateFields = [
    { key: 'pin', label: 'PIN', value: bank.pin },
    { key: 'cvv', label: 'CVV', value: bank.cvv },
    { key: 'bvn', label: 'BVN', value: bank.bvn },
  ].filter((item) => item.value.trim().length > 0);

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={[styles.scrim, { backgroundColor: colors.bg.scrim }]} onPress={onClose}>
        <Pressable
          onPress={(e) => e.stopPropagation()}
          style={[styles.detailSheet, { backgroundColor: colors.bg.surfaceElevated }]}
        >
          <View style={styles.grabberWrap}>
            <View style={[styles.grabber, { backgroundColor: colors.border.strong }]} />
          </View>

          <View style={styles.detailTopRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={bank.pinned ? 'Unpin bank' : 'Pin bank'}
              onPress={() => onTogglePin(bank.id)}
              style={[styles.iconCircle, { backgroundColor: colors.bg.subtle }]}
            >
              <PushPin
                size={18}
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
              <X size={18} weight="bold" color={colors.icon.default} />
            </Pressable>
          </View>

          <View style={styles.detailHero}>
            <View style={[styles.heroBadge, { backgroundColor: badgeBg }]}>
              <Text style={[typography.title, { color: swatch.accent }]}>
                {getBankInitials(bank.bankName)}
              </Text>
            </View>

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
                <PencilSimple size={16} weight="regular" color={colors.icon.default} />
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
            <View style={styles.kvRow}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[typography.caption, { color: colors.text.tertiary }]}>
                  Account number
                </Text>
                <Text style={[typography.monoSecret, { color: colors.text.primary }]}>
                  {bank.accountNumber}
                </Text>
              </View>
              <ActionPill
                label="Copy"
                copied={copiedFieldLabel === `${bank.bankName} account`}
                onPress={() => onCopy(bank.accountNumber, `${bank.bankName} account`)}
              />
            </View>

            {bank.accountHolder.trim() ? (
              <View style={styles.kvRow}>
                <Text style={[typography.label, { color: colors.text.tertiary }]}>Account name</Text>
                <Text style={[typography.bodyStrong, { color: colors.text.primary }]}>
                  {bank.accountHolder}
                </Text>
              </View>
            ) : null}

            {bank.cardLast4.trim() ? (
              <View style={styles.kvRow}>
                <Text style={[typography.label, { color: colors.text.tertiary }]}>Card ending</Text>
                <Text style={[typography.monoSecret, { color: colors.text.primary }]}>
                  •••• {bank.cardLast4.trim()}
                </Text>
              </View>
            ) : null}

            {privateFields.length > 0 ? (
              <View style={{ gap: spacing[3], paddingTop: spacing[3] }}>
                <Text style={[typography.caption, { color: colors.text.tertiary }]}>
                  Private details
                </Text>
                {privateFields.map((item) => {
                  const revealed = Boolean(revealedKeys[item.key]);
                  const toastLabel = `${bank.bankName} ${item.label}`;
                  const isCopied = copiedFieldLabel === toastLabel;
                  return (
                    <View key={item.key} style={styles.kvRow}>
                      <View style={{ flex: 1, gap: 2 }}>
                        <Text style={[typography.caption, { color: colors.text.tertiary }]}>
                          {item.label}
                        </Text>
                        <Text style={[typography.monoSecret, { color: colors.text.primary }]}>
                          {revealed ? item.value : '••••••'}
                        </Text>
                      </View>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={revealed ? `Hide ${item.label}` : `Reveal ${item.label}`}
                          onPress={() => toggleReveal(item.key)}
                          style={[styles.miniBtn, { backgroundColor: colors.bg.subtle }]}
                        >
                          {revealed ? (
                            <EyeSlash size={16} weight="regular" color={colors.icon.default} />
                          ) : (
                            <Eye size={16} weight="regular" color={colors.icon.default} />
                          )}
                        </Pressable>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Copy ${item.label}`}
                          onPress={() => onCopy(item.value, toastLabel)}
                          style={[
                            styles.miniBtn,
                            {
                              backgroundColor: isCopied ? colors.status.successBg : colors.bg.subtle,
                            },
                          ]}
                        >
                          {isCopied ? (
                            <Check size={16} weight="bold" color={colors.status.successInk} />
                          ) : (
                            <Copy size={16} weight="regular" color={colors.icon.default} />
                          )}
                        </Pressable>
                      </View>
                    </View>
                  );
                })}
              </View>
            ) : null}

            {bank.notes.trim() ? (
              <View style={{ gap: spacing[1], paddingTop: spacing[2] }}>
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
                <Trash size={16} weight="regular" color={colors.text.danger} />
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
  const [label, setLabel] = useState(initialBank?.label ?? '');
  const [accountHolder, setAccountHolder] = useState(initialBank?.accountHolder ?? '');
  const [pin, setPin] = useState(initialBank?.pin ?? '');
  const [cardLast4, setCardLast4] = useState(initialBank?.cardLast4 ?? '');
  const [cvv, setCvv] = useState(initialBank?.cvv ?? '');
  const [bvn, setBvn] = useState(initialBank?.bvn ?? '');
  const [notes, setNotes] = useState(initialBank?.notes ?? '');
  const [tint, setTint] = useState<BankTint>(initialBank?.tint ?? 'orange');
  const [showExtras, setShowExtras] = useState(
    Boolean(
      initialBank?.pin ||
        initialBank?.cardLast4 ||
        initialBank?.cvv ||
        initialBank?.bvn ||
        initialBank?.notes,
    ),
  );

  const [bankNameErr, setBankNameErr] = useState<string | null>(null);
  const [accountErr, setAccountErr] = useState<string | null>(null);

  const handleSubmit = () => {
    const check = validateBankDraft({ bankName, accountNumber });
    setBankNameErr(check.bankNameError);
    setAccountErr(check.accountNumberError);
    if (!check.valid) return;

    onSave(
      {
        bankName: bankName.trim(),
        accountNumber: accountNumber.trim(),
        label: label.trim(),
        accountHolder: accountHolder.trim(),
        pin: pin.trim(),
        cardLast4: cardLast4.trim(),
        cvv: cvv.trim(),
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
                          backgroundColor: isLight ? sw.badgeLightBg : sw.badgeDarkBg,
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
                label="Label (optional)"
                placeholder="Daily spend, Salary, Business"
                value={label}
                onChangeText={setLabel}
              />

              <VaultInput
                label="Account name (optional)"
                placeholder="Holder name"
                value={accountHolder}
                onChangeText={setAccountHolder}
              />

              <Pressable
                accessibilityRole="button"
                onPress={() => setShowExtras((prev) => !prev)}
                style={styles.extrasToggle}
              >
                <Text style={[typography.label, { color: colors.text.brand }]}>
                  {showExtras ? 'Hide private details' : '+ Add PIN, card, or BVN'}
                </Text>
              </Pressable>

              {showExtras ? (
                <View style={{ gap: spacing[4] }}>
                  <VaultInput
                    label="Card PIN (optional)"
                    secret
                    keyboardType="number-pad"
                    placeholder="4 digits"
                    value={pin}
                    onChangeText={setPin}
                  />
                  <VaultInput
                    label="Card last 4 digits (optional)"
                    keyboardType="number-pad"
                    maxLength={4}
                    placeholder="9132"
                    value={cardLast4}
                    onChangeText={setCardLast4}
                  />
                  <VaultInput
                    label="CVV (optional)"
                    secret
                    keyboardType="number-pad"
                    maxLength={4}
                    placeholder="3 or 4 digits"
                    value={cvv}
                    onChangeText={setCvv}
                  />
                  <VaultInput
                    label="BVN / Tax ID (optional)"
                    secret
                    keyboardType="number-pad"
                    placeholder="Optional ID"
                    value={bvn}
                    onChangeText={setBvn}
                  />
                  <VaultInput
                    label="Notes (optional)"
                    placeholder="Branch, Swift, or limits"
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
    maxHeight: '84%',
  },
  detailTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing[4],
    paddingTop: spacing[2],
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailHero: {
    alignItems: 'center',
    gap: spacing[1],
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[4],
  },
  heroBadge: {
    width: 56,
    height: 56,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing[2],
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
    gap: spacing[4],
  },
  kvRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[3],
  },
  miniBtn: {
    width: 38,
    height: 38,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailFooter: {
    paddingTop: spacing[3],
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
  extrasToggle: {
    alignSelf: 'flex-start',
    paddingVertical: spacing[1],
  },
});
