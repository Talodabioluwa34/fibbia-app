import { VaultPhotoAttachment } from './attachments';

export type BankTint = 'orange' | 'cobalt' | 'emerald' | 'slate' | 'plum' | 'sand';
export type CurrencyCode = 'NGN' | 'USD' | 'GBP' | 'EUR';

export interface CurrencyOption {
  code: CurrencyCode;
  symbol: string;
  display: string;
}

export const CURRENCY_OPTIONS: CurrencyOption[] = [
  { code: 'NGN', symbol: '₦', display: 'NGN (₦)' },
  { code: 'USD', symbol: '$', display: 'USD ($)' },
  { code: 'GBP', symbol: '£', display: 'GBP (£)' },
  { code: 'EUR', symbol: '€', display: 'EUR (€)' },
];

export function getCurrencyDisplay(code: CurrencyCode): string {
  return CURRENCY_OPTIONS.find((c) => c.code === code)?.display ?? 'NGN (₦)';
}

export interface BankSwatch {
  id: BankTint;
  label: string;
  accent: string;
  badgeLightBg: string;
  badgeDarkBg: string;
  folderLightBack: string;
  folderLightFront: string;
  folderDarkBack: string;
  folderDarkFront: string;
}

const DEFAULT_SWATCH: BankSwatch = {
  id: 'orange',
  label: 'Terracotta',
  accent: '#E86E1F',
  badgeLightBg: '#FFFFFF',
  badgeDarkBg: '#2F1A0D',
  folderLightBack: '#F5DFC9',
  folderLightFront: '#FCECE0',
  folderDarkBack: '#26170E',
  folderDarkFront: '#321D11',
};

export const BANK_SWATCHES: BankSwatch[] = [
  DEFAULT_SWATCH,
  {
    id: 'cobalt',
    label: 'Cobalt',
    accent: '#2B6CB0',
    badgeLightBg: '#FFFFFF',
    badgeDarkBg: '#162742',
    folderLightBack: '#CBE0F7',
    folderLightFront: '#DFEBFD',
    folderDarkBack: '#131D2D',
    folderDarkFront: '#19263B',
  },
  {
    id: 'emerald',
    label: 'Emerald',
    accent: '#15804D',
    badgeLightBg: '#FFFFFF',
    badgeDarkBg: '#133122',
    folderLightBack: '#CAEBD7',
    folderLightFront: '#DEF4E7',
    folderDarkBack: '#12221A',
    folderDarkFront: '#172D22',
  },
  {
    id: 'slate',
    label: 'Slate',
    accent: '#5A6270',
    badgeLightBg: '#FFFFFF',
    badgeDarkBg: '#25272E',
    folderLightBack: '#E2E4E9',
    folderLightFront: '#EFF0F3',
    folderDarkBack: '#191B20',
    folderDarkFront: '#22242B',
  },
  {
    id: 'plum',
    label: 'Plum',
    accent: '#7C4DFF',
    badgeLightBg: '#FFFFFF',
    badgeDarkBg: '#2A1F46',
    folderLightBack: '#E0D6FB',
    folderLightFront: '#ECE6FD',
    folderDarkBack: '#1D162E',
    folderDarkFront: '#261D3D',
  },
  {
    id: 'sand',
    label: 'Sand',
    accent: '#A17420',
    badgeLightBg: '#FFFFFF',
    badgeDarkBg: '#322612',
    folderLightBack: '#EFE0BC',
    folderLightFront: '#F7ECD4',
    folderDarkBack: '#211A0F',
    folderDarkFront: '#2C2314',
  },
];

export function getBankSwatch(tint: BankTint): BankSwatch {
  return BANK_SWATCHES.find((s) => s.id === tint) ?? DEFAULT_SWATCH;
}

export type BankBrandId =
  | 'gtbank'
  | 'fcmb'
  | 'fidelity'
  | 'firstbank'
  | 'cowrywise'
  | 'alat';

export interface BankBrandMatch {
  id: BankBrandId;
  recommendedTint: BankTint;
}

const BANK_BRAND_PATTERNS: {
  id: BankBrandId;
  recommendedTint: BankTint;
  patterns: RegExp[];
}[] = [
  {
    id: 'gtbank',
    recommendedTint: 'orange',
    patterns: [/\bgtbank\b/i, /\bgtb\b/i, /\bgt\s*co\b/i, /guaranty\s*trust/i],
  },
  {
    id: 'fcmb',
    recommendedTint: 'plum',
    patterns: [/\bfcmb\b/i, /first\s*city\s*monument/i],
  },
  {
    id: 'fidelity',
    recommendedTint: 'emerald',
    patterns: [/\bfidelity\b/i],
  },
  {
    id: 'firstbank',
    recommendedTint: 'cobalt',
    patterns: [/first\s*bank/i, /\bfbn\b/i, /firstbank/i],
  },
  {
    id: 'cowrywise',
    recommendedTint: 'cobalt',
    patterns: [/cowrywise/i, /\bcowry\b/i],
  },
  {
    id: 'alat',
    recommendedTint: 'orange',
    patterns: [/\balat\b/i, /\bwema\b/i],
  },
];

export function matchBankBrand(bankName: string): BankBrandMatch | null {
  const normalized = bankName.trim();
  if (!normalized) return null;

  for (const entry of BANK_BRAND_PATTERNS) {
    if (entry.patterns.some((re) => re.test(normalized))) {
      return { id: entry.id, recommendedTint: entry.recommendedTint };
    }
  }
  return null;
}

export interface BankRecord {
  id: string;
  bankName: string;
  label: string;
  currency: CurrencyCode;
  accountNumber: string;
  accountHolder: string;
  transferPin: string;
  cardNumber: string;
  cardExpiry: string;
  cvv: string;
  cardPin: string;
  dueDay: number | null;
  bvn: string;
  notes: string;
  photos?: VaultPhotoAttachment[];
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

export function trailingDigits(value: string): string {
  const clean = value.replace(/\s+/g, '');
  if (clean.length <= 4) return clean;
  return clean.slice(-4);
}

export function formatCardNumberDisplay(cardNumber: string, revealed: boolean): string {
  const digits = cardNumber.replace(/\D/g, '');
  if (!digits) return '';
  if (!revealed) {
    return `•••• •••• •••• ${digits.slice(-4)}`;
  }
  return digits.replace(/(.{4})/g, '$1 ').trim();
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
        b.accountHolder.toLowerCase().includes(q) ||
        b.currency.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.updatedAt - a.updatedAt;
    });
}

export function calculateCardExpiryStatus(
  expiry: string,
  now: Date = new Date(),
): { valid: boolean; statusText: string; urgent: boolean } | null {
  const match = expiry.trim().match(/^(\d{1,2})\s*\/\s*(\d{2,4})$/);
  if (!match) return null;

  const month = Number(match[1]);
  const rawYear = Number(match[2]);
  if (month < 1 || month > 12) return null;

  const year = rawYear < 100 ? 2000 + rawYear : rawYear;
  const expiryEnd = new Date(year, month, 0, 23, 59, 59, 999);
  const diffMs = expiryEnd.getTime() - now.getTime();
  const daysLeft = Math.ceil(diffMs / 86_400_000);

  if (daysLeft < 0) {
    return { valid: false, statusText: 'Expired', urgent: true };
  }
  if (daysLeft <= 60) {
    return { valid: true, statusText: `Expires in ${daysLeft}d`, urgent: true };
  }

  const totalMonths = (year - now.getFullYear()) * 12 + (month - (now.getMonth() + 1));
  if (totalMonths >= 12) {
    const yrs = Math.floor(totalMonths / 12);
    const rem = totalMonths % 12;
    return {
      valid: true,
      statusText: rem > 0 ? `${yrs}y ${rem}m left` : `${yrs}y left`,
      urgent: false,
    };
  }
  return {
    valid: true,
    statusText: `${Math.max(1, totalMonths)}m left`,
    urgent: false,
  };
}

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

export function parseDueDay(raw: string): number | null {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return null;
  const n = Number(digits);
  if (n < 1 || n > 31) return null;
  return n;
}

export function calculateNextDueDate(
  dueDay: number | null,
  now: Date = new Date(),
): { nextDateText: string; countdownText: string; soon: boolean } | null {
  if (dueDay === null || dueDay < 1 || dueDay > 31) return null;

  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const daysInThisMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const clampedThisMonth = Math.min(dueDay, daysInThisMonth);

  let target = new Date(now.getFullYear(), now.getMonth(), clampedThisMonth);
  if (target.getTime() < todayStart.getTime()) {
    const nextMonthYear = now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();
    const nextMonthIdx = (now.getMonth() + 1) % 12;
    const daysInNextMonth = new Date(nextMonthYear, nextMonthIdx + 1, 0).getDate();
    target = new Date(nextMonthYear, nextMonthIdx, Math.min(dueDay, daysInNextMonth));
  }

  const diffDays = Math.round((target.getTime() - todayStart.getTime()) / 86_400_000);
  const monthLabel = SHORT_MONTHS[target.getMonth()] ?? '';
  const nextDateText = `${monthLabel} ${target.getDate()}`;
  const countdownText =
    diffDays === 0 ? 'Due today' : diffDays === 1 ? 'Tomorrow' : `In ${diffDays} days`;

  return {
    nextDateText,
    countdownText,
    soon: diffDays <= 3,
  };
}
