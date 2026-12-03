export type BankTint = 'orange' | 'cobalt' | 'emerald' | 'slate' | 'plum' | 'sand';

export interface BankSwatch {
  id: BankTint;
  label: string;
  accent: string;
  badgeLightBg: string;
  badgeDarkBg: string;
  cardLightBg: string;
  cardDarkBg: string;
}

const DEFAULT_SWATCH: BankSwatch = {
  id: 'orange',
  label: 'Terracotta',
  accent: '#E86E1F',
  badgeLightBg: '#FFF1E6',
  badgeDarkBg: '#2F190B',
  cardLightBg: '#FFF8F2',
  cardDarkBg: '#19130F',
};

export const BANK_SWATCHES: BankSwatch[] = [
  DEFAULT_SWATCH,
  {
    id: 'cobalt',
    label: 'Cobalt',
    accent: '#2B6CB0',
    badgeLightBg: '#EAF2FC',
    badgeDarkBg: '#122033',
    cardLightBg: '#F4F8FE',
    cardDarkBg: '#11161F',
  },
  {
    id: 'emerald',
    label: 'Emerald',
    accent: '#15804D',
    badgeLightBg: '#E9F7EF',
    badgeDarkBg: '#10291D',
    cardLightBg: '#F3FBF6',
    cardDarkBg: '#101A15',
  },
  {
    id: 'slate',
    label: 'Slate',
    accent: '#5A6270',
    badgeLightBg: '#EEF0F4',
    badgeDarkBg: '#1E2025',
    cardLightBg: '#F6F7F9',
    cardDarkBg: '#15161A',
  },
  {
    id: 'plum',
    label: 'Plum',
    accent: '#7C4DFF',
    badgeLightBg: '#F2ECFF',
    badgeDarkBg: '#211836',
    cardLightBg: '#F8F4FF',
    cardDarkBg: '#171320',
  },
  {
    id: 'sand',
    label: 'Sand',
    accent: '#A17420',
    badgeLightBg: '#FAF3E1',
    badgeDarkBg: '#29200F',
    cardLightBg: '#FCF9F0',
    cardDarkBg: '#18150F',
  },
];

export function getBankSwatch(tint: BankTint): BankSwatch {
  return BANK_SWATCHES.find((s) => s.id === tint) ?? DEFAULT_SWATCH;
}

export interface BankRecord {
  id: string;
  bankName: string;
  label: string;
  accountNumber: string;
  accountHolder: string;
  pin: string;
  cardLast4: string;
  cvv: string;
  bvn: string;
  notes: string;
  tint: BankTint;
  pinned: boolean;
  updatedAt: number;
}

export type BankDraft = Omit<BankRecord, 'id' | 'updatedAt'>;

export function getBankInitials(bankName: string): string {
  const [first, second] = bankName
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!first) return 'BK';
  if (!second) {
    return first.slice(0, 2).toUpperCase();
  }
  return `${first.charAt(0)}${second.charAt(0)}`.toUpperCase();
}

export function maskTrailingDigits(value: string): string {
  const clean = value.trim();
  if (clean.length <= 4) return clean;
  return `•••• ${clean.slice(-4)}`;
}

export function validateBankDraft(draft: {
  bankName: string;
  accountNumber: string;
}): { valid: boolean; bankNameError: string | null; accountNumberError: string | null } {
  const nameValid = draft.bankName.trim().length > 0;
  const digitsOnly = draft.accountNumber.replace(/[\s-]/g, '');
  const accountValid = digitsOnly.length >= 4;

  return {
    valid: nameValid && accountValid,
    bankNameError: nameValid ? null : 'Enter a bank name.',
    accountNumberError: accountValid ? null : 'Enter at least 4 characters.',
  };
}

export function filterAndSortBanks(
  banks: BankRecord[],
  query: string,
  filter: 'all' | 'pinned',
): BankRecord[] {
  const q = query.trim().toLowerCase();

  return [...banks]
    .filter((b) => {
      if (filter === 'pinned' && !b.pinned) return false;
      if (!q) return true;
      return (
        b.bankName.toLowerCase().includes(q) ||
        b.label.toLowerCase().includes(q) ||
        b.accountNumber.toLowerCase().includes(q) ||
        b.accountHolder.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.updatedAt - a.updatedAt;
    });
}
