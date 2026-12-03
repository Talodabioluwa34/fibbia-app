import { VaultPhotoAttachment } from './attachments';
import { BankTint, getBankInitials, trailingDigits } from './banks';

export type IdCategory =
  | 'nin'
  | 'bvn'
  | 'drivers_license'
  | 'passport'
  | 'health'
  | 'other';

export interface IdPreset {
  id: IdCategory;
  shortLabel: string;
  defaultTitle: string;
  badge: string;
  defaultTint: BankTint;
  numberPlaceholder: string;
}

const DEFAULT_ID_PRESET: IdPreset = {
  id: 'nin',
  shortLabel: 'NIN',
  defaultTitle: 'NIN',
  badge: 'NIN',
  defaultTint: 'emerald',
  numberPlaceholder: '11-digit NIN',
};

export const ID_PRESETS: IdPreset[] = [
  DEFAULT_ID_PRESET,
  {
    id: 'bvn',
    shortLabel: 'BVN',
    defaultTitle: 'BVN',
    badge: 'BVN',
    defaultTint: 'orange',
    numberPlaceholder: '11-digit BVN',
  },
  {
    id: 'drivers_license',
    shortLabel: 'License',
    defaultTitle: "Driver's License",
    badge: 'DL',
    defaultTint: 'cobalt',
    numberPlaceholder: 'License number',
  },
  {
    id: 'passport',
    shortLabel: 'Passport',
    defaultTitle: 'Passport',
    badge: 'PP',
    defaultTint: 'plum',
    numberPlaceholder: 'Passport number',
  },
  {
    id: 'health',
    shortLabel: 'Health ID',
    defaultTitle: 'Health HMO ID',
    badge: 'HMO',
    defaultTint: 'sand',
    numberPlaceholder: 'Policy / enrollee ID',
  },
  {
    id: 'other',
    shortLabel: 'Other',
    defaultTitle: 'Personal ID',
    badge: 'ID',
    defaultTint: 'slate',
    numberPlaceholder: 'ID number',
  },
];

export function getIdPreset(category: IdCategory): IdPreset {
  return ID_PRESETS.find((p) => p.id === category) ?? DEFAULT_ID_PRESET;
}

export interface IdRecord {
  id: string;
  category: IdCategory;
  title: string;
  fullName: string;
  idNumber: string;
  issuer: string;
  issueDate: string;
  expiryDate: string;
  extraInfo: string;
  photos?: VaultPhotoAttachment[];
  tint: BankTint;
  pinned: boolean;
  updatedAt: number;
}

export type IdDraft = Omit<IdRecord, 'id' | 'updatedAt'>;

export function getIdBadge(record: Pick<IdRecord, 'category' | 'title'>): string {
  if (record.category === 'other') {
    return getBankInitials(record.title);
  }
  return getIdPreset(record.category).badge;
}

export function getIdCaptionTail(idNumber: string): string {
  return trailingDigits(idNumber);
}

export function validateIdDraft(draft: {
  title: string;
  idNumber: string;
}): { valid: boolean; titleError: string | null; idNumberError: string | null } {
  const titleOk = draft.title.trim().length > 0;
  const numberOk = draft.idNumber.trim().length >= 3;

  return {
    valid: titleOk && numberOk,
    titleError: titleOk ? null : 'Enter an ID name.',
    idNumberError: numberOk ? null : 'Enter at least 3 characters.',
  };
}

export function filterAndSortIds(
  records: IdRecord[],
  query: string,
  filter: 'all' | 'pinned',
): IdRecord[] {
  const q = query.trim().toLowerCase();

  return [...records]
    .filter((item) => {
      if (filter === 'pinned' && !item.pinned) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.idNumber.toLowerCase().includes(q) ||
        item.fullName.toLowerCase().includes(q) ||
        item.issuer.toLowerCase().includes(q) ||
        item.extraInfo.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.updatedAt - a.updatedAt;
    });
}
