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
  Buildings,
  CalendarBlank,
  Check,
  Copy,
  Note,
  Trash,
} from 'phosphor-react-native';
import { ActionPill, VaultButton, VaultInput } from '@/components/ui';
import { VaultDetailModalShell } from '@/components/VaultDetailModalShell';
import { VaultPhotoField, VaultPhotoSection } from '@/components/VaultPhotoAttachments';
import { VaultPhotoAttachment } from '@/core/validation/attachments';
import {
  BANK_SWATCHES,
  BankTint,
  calculateCardExpiryStatus,
  getBankSwatch,
} from '@/core/validation/banks';
import {
  getIdBadge,
  getIdPreset,
  ID_PRESETS,
  IdCategory,
  IdDraft,
  IdRecord,
  validateIdDraft,
} from '@/core/validation/ids';
import { useTheme } from '@/theme/ThemeContext';
import { radius, sizes, spacing, typography } from '@/theme/tokens';

interface IdDetailSheetProps {
  record: IdRecord | null;
  copiedFieldLabel: string | null;
  onClose: () => void;
  onEdit: (record: IdRecord) => void;
  onDelete: (id: string) => void;
  onTogglePin: (id: string) => void;
  onCopy: (value: string, label: string) => void;
}

export function IdDetailSheet({
  record,
  copiedFieldLabel,
  onClose,
  onEdit,
  onDelete,
  onTogglePin,
  onCopy,
}: IdDetailSheetProps) {
  if (!record) return null;
  return (
    <IdDetailSheetInner
      key={record.id}
      record={record}
      copiedFieldLabel={copiedFieldLabel}
      onClose={onClose}
      onEdit={onEdit}
      onDelete={onDelete}
      onTogglePin={onTogglePin}
      onCopy={onCopy}
    />
  );
}

function IdDetailSheetInner({
  record,
  copiedFieldLabel,
  onClose,
  onEdit,
  onDelete,
  onTogglePin,
  onCopy,
}: Omit<IdDetailSheetProps, 'record'> & { record: IdRecord }) {
  const { colors, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const [confirmDelete, setConfirmDelete] = useState(false);

  const swatch = getBankSwatch(record.tint);
  const badge = getIdBadge(record);
  const expiryStatus = calculateCardExpiryStatus(record.expiryDate);

  const triggerCopy = (value: string, label: string) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onCopy(value, label);
  };

  const fullHintParts: string[] = [];
  if (record.expiryDate.trim()) {
    fullHintParts.push(`Exp ${record.expiryDate.trim()}`);
  }
  if (record.photos?.length) {
    fullHintParts.push(`${record.photos.length} ${record.photos.length === 1 ? 'photo' : 'photos'}`);
  }
  if (record.issueDate.trim() || record.extraInfo.trim()) {
    fullHintParts.push('More');
  }

  return (
    <VaultDetailModalShell
      title={record.title}
      subtitle={record.issuer.trim() || undefined}
      artwork={{
        bankName: record.title,
        tint: record.tint,
        pinned: record.pinned,
        badgeText: badge,
      }}
      accentColor={swatch.accent}
      pinned={record.pinned}
      pinLabel={record.pinned ? 'Unpin ID' : 'Pin ID'}
      editLabel={`Edit ${record.title}`}
      fullDetailsHint={fullHintParts.join(' · ') || undefined}
      onClose={onClose}
      onEdit={() => onEdit(record)}
      onTogglePin={() => onTogglePin(record.id)}
      renderContent={(mode) => {
        const rowBg =
          mode === 'full' ? colors.bg.surface : isLight ? colors.bg.subtle : colors.bg.surface;

        return (
          <>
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
                    ID number
                  </Text>
                  <Text style={[styles.heroIdNum, { color: colors.text.primary }]}>
                    {record.idNumber}
                  </Text>
                </View>
                <ActionPill
                  label="Copy"
                  copied={copiedFieldLabel === `${record.title} number`}
                  onPress={() => triggerCopy(record.idNumber, `${record.title} number`)}
                />
              </View>

              <View style={[styles.heroDivider, { backgroundColor: colors.border.default }]} />

              <View style={styles.heroFieldRow}>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={[typography.caption, { color: colors.text.secondary }]}>
                    Full name
                  </Text>
                  {record.fullName.trim() ? (
                    <Text
                      numberOfLines={2}
                      style={[typography.bodyStrong, { color: colors.text.primary, flexShrink: 1 }]}
                    >
                      {record.fullName}
                    </Text>
                  ) : (
                    <Pressable accessibilityRole="button" onPress={() => onEdit(record)}>
                      <Text style={[typography.label, { color: colors.text.brand }]}>
                        Add full name
                      </Text>
                    </Pressable>
                  )}
                </View>
                {record.fullName.trim() ? (
                  <ActionPill
                    label="Copy"
                    copied={copiedFieldLabel === `${record.title} name`}
                    onPress={() => triggerCopy(record.fullName, `${record.title} name`)}
                  />
                ) : null}
              </View>
            </View>

            {mode === 'full' ? (
              <>
                {record.expiryDate.trim() ? (
                  <View style={[styles.infoRow, { backgroundColor: rowBg }]}>
                    <View style={styles.infoLeft}>
                      <CalendarBlank
                        size={17}
                        weight="regular"
                        color={expiryStatus?.urgent ? colors.status.warningInk : colors.icon.default}
                      />
                      <View style={{ gap: 1 }}>
                        <Text style={[typography.caption, { color: colors.text.tertiary }]}>
                          Expiry date
                        </Text>
                        <Text style={[typography.bodyStrong, { color: colors.text.primary }]}>
                          {record.expiryDate.trim()}
                        </Text>
                      </View>
                    </View>
                    {expiryStatus ? (
                      <View
                        style={[
                          styles.statusPill,
                          {
                            backgroundColor: expiryStatus.urgent
                              ? colors.status.warningBg
                              : colors.bg.subtle,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            typography.caption,
                            {
                              color: expiryStatus.urgent
                                ? colors.status.warningInk
                                : colors.text.secondary,
                            },
                          ]}
                        >
                          {expiryStatus.statusText}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                ) : null}

                {record.issueDate.trim() ? (
                  <View style={[styles.infoRow, { backgroundColor: rowBg }]}>
                    <View style={styles.infoLeft}>
                      <CalendarBlank size={17} weight="regular" color={colors.icon.default} />
                      <View style={{ gap: 1 }}>
                        <Text style={[typography.caption, { color: colors.text.tertiary }]}>
                          Issued
                        </Text>
                        <Text style={[typography.bodyStrong, { color: colors.text.primary }]}>
                          {record.issueDate.trim()}
                        </Text>
                      </View>
                    </View>
                  </View>
                ) : null}

                {record.issuer.trim() ? (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => triggerCopy(record.issuer, `${record.title} issuer`)}
                    style={[styles.infoRow, { backgroundColor: rowBg }]}
                  >
                    <View style={styles.infoLeft}>
                      <Buildings size={17} weight="regular" color={colors.icon.default} />
                      <View style={{ gap: 1, flex: 1 }}>
                        <Text style={[typography.caption, { color: colors.text.tertiary }]}>
                          Issuer
                        </Text>
                        <Text numberOfLines={2} style={[typography.bodyStrong, { color: colors.text.primary }]}>
                          {record.issuer}
                        </Text>
                      </View>
                    </View>
                    <Copy size={15} weight="regular" color={colors.text.tertiary} />
                  </Pressable>
                ) : null}

                {record.extraInfo.trim() ? (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => triggerCopy(record.extraInfo, `${record.title} details`)}
                    style={[styles.infoRow, { backgroundColor: rowBg }]}
                  >
                    <View style={styles.infoLeft}>
                      <Note size={17} weight="regular" color={colors.icon.default} />
                      <View style={{ gap: 1, flex: 1 }}>
                        <Text style={[typography.caption, { color: colors.text.tertiary }]}>
                          Extra details
                        </Text>
                        <Text style={[typography.body, { color: colors.text.primary }]}>
                          {record.extraInfo}
                        </Text>
                      </View>
                    </View>
                    <Copy size={15} weight="regular" color={colors.text.tertiary} />
                  </Pressable>
                ) : null}

                <VaultPhotoSection
                  title="ID photos"
                  recordTitle={record.title}
                  photos={record.photos ?? []}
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
                      {confirmDelete ? 'Tap again to delete' : 'Delete ID'}
                    </Text>
                  </Pressable>
                </View>
              </>
            ) : null}
          </>
        );
      }}
    />
  );
}

interface IdFormSheetProps {
  visible: boolean;
  initialRecord: IdRecord | null;
  duplicateFrom?: IdRecord | null;
  onClose: () => void;
  onSave: (draft: IdDraft, existingId: string | null) => void;
}

export function IdFormSheet({
  visible,
  initialRecord,
  duplicateFrom = null,
  onClose,
  onSave,
}: IdFormSheetProps) {
  if (!visible) return null;
  return (
    <IdFormSheetInner
      key={initialRecord?.id ?? (duplicateFrom ? `dup-${duplicateFrom.id}` : 'new')}
      initialRecord={initialRecord}
      duplicateFrom={duplicateFrom}
      onClose={onClose}
      onSave={onSave}
    />
  );
}

function IdFormSheetInner({
  initialRecord,
  duplicateFrom,
  onClose,
  onSave,
}: Omit<IdFormSheetProps, 'visible'>) {
  const { colors, elevation, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const seed = initialRecord ?? duplicateFrom ?? null;

  const [category, setCategory] = useState<IdCategory>(seed?.category ?? 'nin');
  const [title, setTitle] = useState(seed?.title ?? 'NIN');
  const [idNumber, setIdNumber] = useState(seed?.idNumber ?? '');
  const [fullName, setFullName] = useState(seed?.fullName ?? '');
  const [issuer, setIssuer] = useState(seed?.issuer ?? '');
  const [issueDate, setIssueDate] = useState(seed?.issueDate ?? '');
  const [expiryDate, setExpiryDate] = useState(seed?.expiryDate ?? '');
  const [extraInfo, setExtraInfo] = useState(seed?.extraInfo ?? '');
  const [photos, setPhotos] = useState<VaultPhotoAttachment[]>(seed?.photos ?? []);
  const [tint, setTint] = useState<BankTint>(seed?.tint ?? 'emerald');

  const [showMore, setShowMore] = useState(
    Boolean(
      seed?.issuer ||
        seed?.issueDate ||
        seed?.expiryDate ||
        seed?.extraInfo,
    ),
  );
  const [showPhotos, setShowPhotos] = useState(Boolean(seed?.photos?.length));

  const [titleErr, setTitleErr] = useState<string | null>(null);
  const [numberErr, setNumberErr] = useState<string | null>(null);

  const preset = getIdPreset(category);
  const expiryPreview = calculateCardExpiryStatus(expiryDate);

  const handleSelectPreset = (nextCat: IdCategory) => {
    const nextPreset = getIdPreset(nextCat);
    setCategory(nextCat);
    if (!initialRecord) {
      setTitle(nextPreset.defaultTitle);
      setTint(nextPreset.defaultTint);
    }
  };

  const handleSubmit = () => {
    const check = validateIdDraft({ title, idNumber });
    setTitleErr(check.titleError);
    setNumberErr(check.idNumberError);
    if (!check.valid) return;

    onSave(
      {
        category,
        title: title.trim(),
        idNumber: idNumber.trim(),
        fullName: fullName.trim(),
        issuer: issuer.trim(),
        issueDate: issueDate.trim(),
        expiryDate: expiryDate.trim(),
        extraInfo: extraInfo.trim(),
        photos,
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
                {initialRecord ? 'Edit ID' : 'Add ID'}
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
                {ID_PRESETS.map((item) => {
                  const active = category === item.id;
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
                        {item.shortLabel}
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
                label="ID name"
                autoCapitalize="words"
                placeholder={`e.g. ${preset.defaultTitle}`}
                value={title}
                onChangeText={(txt) => {
                  setTitle(txt);
                  if (titleErr) setTitleErr(null);
                }}
                error={titleErr}
              />

              <VaultInput
                label="ID number"
                autoCapitalize="characters"
                autoCorrect={false}
                placeholder={preset.numberPlaceholder}
                value={idNumber}
                onChangeText={(txt) => {
                  setIdNumber(txt);
                  if (numberErr) setNumberErr(null);
                }}
                error={numberErr}
              />

              <VaultInput
                label="Full name on ID"
                autoCapitalize="words"
                placeholder="Full legal name"
                value={fullName}
                onChangeText={setFullName}
              />

              <Pressable
                accessibilityRole="button"
                onPress={() => setShowMore((prev) => !prev)}
                style={styles.extrasToggle}
              >
                <Text style={[typography.label, { color: colors.text.brand }]}>
                  {showMore ? 'Hide expiry & issuer' : '+ Add expiry date, issuer & details'}
                </Text>
              </Pressable>

              {showMore ? (
                <View style={{ gap: spacing[4] }}>
                  <View style={{ gap: spacing[1] }}>
                    <VaultInput
                      label="Expiry date (MM/YY)"
                      keyboardType="numbers-and-punctuation"
                      maxLength={5}
                      placeholder="MM/YY"
                      value={expiryDate}
                      onChangeText={setExpiryDate}
                    />
                    {expiryPreview ? (
                      <Text
                        style={[
                          typography.caption,
                          {
                            color: expiryPreview.urgent
                              ? colors.status.warningInk
                              : colors.text.brand,
                          },
                        ]}
                      >
                        {expiryPreview.statusText}
                      </Text>
                    ) : null}
                  </View>

                  <VaultInput
                    label="Issued date (optional)"
                    keyboardType="numbers-and-punctuation"
                    maxLength={5}
                    placeholder="MM/YY"
                    value={issueDate}
                    onChangeText={setIssueDate}
                  />

                  <VaultInput
                    label="Issuer / Organization (optional)"
                    autoCapitalize="words"
                    placeholder="e.g. NIMC, FRSC"
                    value={issuer}
                    onChangeText={setIssuer}
                  />

                  <VaultInput
                    label="Extra details / Notes (optional)"
                    placeholder="Plan, blood group, or notes"
                    value={extraInfo}
                    onChangeText={setExtraInfo}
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
                    ? 'Hide ID photos'
                    : `+ Scan or add ID photos${photos.length ? ` (${photos.length})` : ''}`}
                </Text>
              </Pressable>

              {showPhotos ? (
                <VaultPhotoField
                  photos={photos}
                  slotLabels={['Front', 'Back', 'Document']}
                  defaultAspect={category === 'passport' ? 'passport' : 'card'}
                  onChange={setPhotos}
                />
              ) : null}

              <View style={{ paddingTop: spacing[2] }}>
                <VaultButton
                  label={initialRecord ? 'Save changes' : 'Save ID'}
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
  heroIdNum: {
    ...typography.monoSecret,
    fontSize: 19,
    lineHeight: 25,
    letterSpacing: 0.5,
    flexShrink: 1,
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
  statusPill: {
    borderRadius: radius.full,
    paddingHorizontal: spacing[3],
    paddingVertical: 5,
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
  extrasToggle: {
    alignSelf: 'flex-start',
    paddingVertical: spacing[1],
  },
});
