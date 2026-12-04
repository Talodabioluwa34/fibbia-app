import { describe, expect, it } from '@jest/globals';
import {
  filterAndSortLogins,
  formatBackupCodesText,
  generateStrongPassword,
  getLoginBadge,
  LoginRecord,
  parseBackupCodesText,
  validateLoginDraft,
} from '../logins';

const SAMPLE_LOGINS: LoginRecord[] = [
  {
    id: 'l1',
    preset: 'instagram',
    platform: 'Instagram',
    handle: '@jordanokafor',
    emailOrPhone: 'jordan@example.com',
    password: 'Strong!Password92',
    twoFaType: 'totp',
    backupCodes: [
      { id: 'c1', code: '4821-9012', used: false },
      { id: 'c2', code: '7719-3304', used: true },
    ],
    notes: 'Creator account',
    tint: 'plum',
    pinned: true,
    updatedAt: 1000,
  },
  {
    id: 'l2',
    preset: 'github',
    platform: 'GitHub',
    handle: 'jordan-dev',
    emailOrPhone: 'dev@fibbia.app',
    password: 'Dev!Key2026#91',
    twoFaType: 'totp',
    backupCodes: [],
    notes: '',
    tint: 'cobalt',
    pinned: false,
    updatedAt: 2000,
  },
];

describe('Fibbia logins domain helpers', () => {
  it('resolves badges and validates required login fields', () => {
    expect(getLoginBadge({ preset: 'instagram', platform: 'Instagram' })).toBe('IG');
    expect(getLoginBadge({ preset: 'other', platform: 'Notion Docs' })).toBe('ND');

    const bad = validateLoginDraft({
      platform: ' ',
      handle: '',
      emailOrPhone: '',
      password: '',
    });
    expect(bad.valid).toBe(false);
    expect(bad.platformError).toBe('Enter a platform name.');
    expect(bad.identifierError).toBe('Enter a handle, email, or phone.');
    expect(bad.passwordError).toBe('Enter or generate a password.');

    const ok = validateLoginDraft({
      platform: 'X',
      handle: '@jordanokafor',
      emailOrPhone: '',
      password: 'x9#Password12',
    });
    expect(ok.valid).toBe(true);
  });

  it('parses backup codes cleanly and preserves used state on edit', () => {
    const parsed = parseBackupCodesText('4821-9012\n7719-3304, 9981-0021', SAMPLE_LOGINS[0]?.backupCodes);
    expect(parsed.map((c) => c.code)).toEqual(['4821-9012', '7719-3304', '9981-0021']);
    expect(parsed[0]?.used).toBe(false);
    expect(parsed[1]?.used).toBe(true);
    expect(parsed[2]?.used).toBe(false);
    expect(formatBackupCodesText(parsed)).toBe('4821-9012\n7719-3304\n9981-0021');
  });

  it('generates strong passwords with mixed character sets', () => {
    const pw = generateStrongPassword(16, true);
    expect(pw).toHaveLength(16);
    expect(/[a-z]/.test(pw)).toBe(true);
    expect(/[A-Z]/.test(pw)).toBe(true);
    expect(/[0-9]/.test(pw)).toBe(true);
    expect(/[!@#$%&*_\-?]/.test(pw)).toBe(true);

    const noSym = generateStrongPassword(12, false);
    expect(noSym).toHaveLength(12);
    expect(/^[A-Za-z0-9]+$/.test(noSym)).toBe(true);
  });

  it('sorts pinned first and searches across handle, email, and notes', () => {
    const sorted = filterAndSortLogins(SAMPLE_LOGINS, '', 'all');
    expect(sorted.map((l) => l.id)).toEqual(['l1', 'l2']);

    const search = filterAndSortLogins(SAMPLE_LOGINS, 'fibbia', 'all');
    expect(search.map((l) => l.id)).toEqual(['l2']);

    const pinned = filterAndSortLogins(SAMPLE_LOGINS, '', 'pinned');
    expect(pinned.map((l) => l.id)).toEqual(['l1']);
  });
});
