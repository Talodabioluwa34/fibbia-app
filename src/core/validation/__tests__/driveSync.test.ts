import { describe, expect, test } from '@jest/globals';
import {
  estimateEncryptedBackupSize,
  formatLastBackupLabel,
  validateGoogleEmail,
} from '../driveSync';

describe('validateGoogleEmail', () => {
  test('accepts valid normalized email and rejects invalid addresses', () => {
    expect(validateGoogleEmail('')).toEqual({
      valid: false,
      normalized: '',
      error: 'Enter your Google account email.',
    });
    expect(validateGoogleEmail('not-an-email').valid).toBe(false);
    expect(validateGoogleEmail('  User@Gmail.com ')).toEqual({
      valid: true,
      normalized: 'user@gmail.com',
      error: null,
    });
  });
});

describe('formatLastBackupLabel & estimateEncryptedBackupSize', () => {
  test('formats timestamps and backup size estimates accurately', () => {
    expect(formatLastBackupLabel(null)).toBe('Not backed up yet');
    expect(formatLastBackupLabel(Date.now() - 10_000)).toBe('Synced just now');

    const withoutPrivate = estimateEncryptedBackupSize({
      banks: 2,
      ids: 1,
      logins: 3,
      privateItems: 4,
      includePrivate: false,
    });
    expect(withoutPrivate).toBe('112 KB');

    const withPrivate = estimateEncryptedBackupSize({
      banks: 2,
      ids: 1,
      logins: 3,
      privateItems: 4,
      includePrivate: true,
    });
    expect(withPrivate).toBe('1.4 MB');
  });
});
