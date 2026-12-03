import { BankTint, getBankInitials } from './banks';

export type LoginPresetId = 'instagram' | 'x' | 'gmail' | 'tiktok' | 'github' | 'other';
export type TwoFaType = 'none' | 'totp' | 'sms' | 'email';

export interface LoginPreset {
  id: LoginPresetId;
  label: string;
  badge: string;
  defaultTint: BankTint;
  handlePlaceholder: string;
}

const DEFAULT_LOGIN_PRESET: LoginPreset = {
  id: 'instagram',
  label: 'Instagram',
  badge: 'IG',
  defaultTint: 'plum',
  handlePlaceholder: '@talodabi',
};

export const LOGIN_PRESETS: LoginPreset[] = [
  DEFAULT_LOGIN_PRESET,
  {
    id: 'x',
    label: 'X',
    badge: 'X',
    defaultTint: 'slate',
    handlePlaceholder: '@talodabi',
  },
  {
    id: 'gmail',
    label: 'Gmail',
    badge: 'GM',
    defaultTint: 'orange',
    handlePlaceholder: 'you@gmail.com',
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    badge: 'TT',
    defaultTint: 'emerald',
    handlePlaceholder: '@talodabi',
  },
  {
    id: 'github',
    label: 'GitHub',
    badge: 'GH',
    defaultTint: 'cobalt',
    handlePlaceholder: 'Talodabioluwa34',
  },
  {
    id: 'other',
    label: 'Other',
    badge: 'LG',
    defaultTint: 'sand',
    handlePlaceholder: '@handle or username',
  },
];

export const TWO_FA_OPTIONS: { id: TwoFaType; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'totp', label: 'Auth app' },
  { id: 'sms', label: 'SMS' },
  { id: 'email', label: 'Email' },
];

export function getLoginPreset(id: LoginPresetId): LoginPreset {
  return LOGIN_PRESETS.find((p) => p.id === id) ?? DEFAULT_LOGIN_PRESET;
}

export function getTwoFaLabel(type: TwoFaType): string {
  return TWO_FA_OPTIONS.find((t) => t.id === type)?.label ?? 'None';
}

export interface BackupCodeItem {
  id: string;
  code: string;
  used: boolean;
}

export interface LoginRecord {
  id: string;
  preset: LoginPresetId;
  platform: string;
  handle: string;
  emailOrPhone: string;
  password: string;
  twoFaType: TwoFaType;
  backupCodes: BackupCodeItem[];
  notes: string;
  tint: BankTint;
  pinned: boolean;
  updatedAt: number;
}

export type LoginDraft = Omit<LoginRecord, 'id' | 'updatedAt'>;

export function getLoginBadge(record: Pick<LoginRecord, 'preset' | 'platform'>): string {
  if (record.preset === 'other') {
    return getBankInitials(record.platform);
  }
  return getLoginPreset(record.preset).badge;
}

export function getLoginPrimaryIdentifier(
  record: Pick<LoginRecord, 'handle' | 'emailOrPhone'>,
): string {
  if (record.handle.trim()) return record.handle.trim();
  return record.emailOrPhone.trim();
}

export function validateLoginDraft(draft: {
  platform: string;
  handle: string;
  emailOrPhone: string;
  password: string;
}): {
  valid: boolean;
  platformError: string | null;
  identifierError: string | null;
  passwordError: string | null;
} {
  const hasPlatform = draft.platform.trim().length > 0;
  const hasIdentifier =
    draft.handle.trim().length > 0 || draft.emailOrPhone.trim().length > 0;
  const hasPassword = draft.password.length > 0;

  return {
    valid: hasPlatform && hasIdentifier && hasPassword,
    platformError: hasPlatform ? null : 'Enter a platform name.',
    identifierError: hasIdentifier ? null : 'Enter a handle, email, or phone.',
    passwordError: hasPassword ? null : 'Enter or generate a password.',
  };
}

export function parseBackupCodesText(
  raw: string,
  existing: BackupCodeItem[] = [],
): BackupCodeItem[] {
  const existingUsedByCode = new Map<string, boolean>();
  for (const item of existing) {
    existingUsedByCode.set(item.code, item.used);
  }

  return raw
    .split(/[\n,]+/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((code, index) => ({
      id: `code-${index}-${code}`,
      code,
      used: existingUsedByCode.get(code) ?? false,
    }));
}

export function formatBackupCodesText(codes: BackupCodeItem[]): string {
  return codes.map((c) => c.code).join('\n');
}

const LOWER = 'abcdefghijkmnopqrstuvwxyz';
const UPPER = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const DIGITS = '23456789';
const SYMBOLS = '!@#$%&*_-?';

function randomInt(maxExclusive: number): number {
  const cryptoObj = (globalThis as { crypto?: { getRandomValues?: (arr: Uint32Array) => void } }).crypto;
  if (cryptoObj && typeof cryptoObj.getRandomValues === 'function') {
    const buf = new Uint32Array(1);
    cryptoObj.getRandomValues(buf);
    return (buf[0] ?? 0) % maxExclusive;
  }
  return Math.floor(Math.random() * maxExclusive);
}

export function generateStrongPassword(length = 16, includeSymbols = true): string {
  const safeLength = Math.max(10, Math.min(32, length));
  const pools = includeSymbols ? [LOWER, UPPER, DIGITS, SYMBOLS] : [LOWER, UPPER, DIGITS];
  const fullPool = pools.join('');

  const chars: string[] = pools.map((pool) => pool.charAt(randomInt(pool.length)));
  while (chars.length < safeLength) {
    chars.push(fullPool.charAt(randomInt(fullPool.length)));
  }

  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    const tmp = chars[i] ?? '';
    chars[i] = chars[j] ?? '';
    chars[j] = tmp;
  }

  return chars.join('');
}

export function filterAndSortLogins(
  logins: LoginRecord[],
  query: string,
  filter: 'all' | 'pinned',
): LoginRecord[] {
  const q = query.trim().toLowerCase();

  return [...logins]
    .filter((item) => {
      if (filter === 'pinned' && !item.pinned) return false;
      if (!q) return true;
      return (
        item.platform.toLowerCase().includes(q) ||
        item.handle.toLowerCase().includes(q) ||
        item.emailOrPhone.toLowerCase().includes(q) ||
        item.notes.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.updatedAt - a.updatedAt;
    });
}
