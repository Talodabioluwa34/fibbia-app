import { describe, expect, test } from '@jest/globals';
import {
  parseRestoreBackupFile,
  validateRestorePinPair,
} from '../backupRestore';

describe('parseRestoreBackupFile', () => {
  test('rejects unsupported extensions and empty files', () => {
    const wrongExt = parseRestoreBackupFile('passport.pdf', '%PDF-1.4');
    expect(wrongExt.ok).toBe(false);

    const empty = parseRestoreBackupFile('backup.fibbia', '   ');
    expect(empty.ok).toBe(false);
  });

  test('accepts .fibbia encrypted archives and requires unlock credentials', () => {
    const res = parseRestoreBackupFile('fibbia-vault.fibbia', 'ENCv1:abc123');
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.format).toBe('fibbia-encrypted');
      expect(res.requiresCredentials).toBe(true);
    }
  });

  test('hydrates Fibbia personal data JSON export and rejects unrelated JSON', () => {
    const badJson = parseRestoreBackupFile('config.json', '{"foo":"bar"}');
    expect(badJson.ok).toBe(false);

    const goodJson = parseRestoreBackupFile(
      'fibbia-personal-data.json',
      JSON.stringify({
        app: 'Fibbia Vault',
        profile: { name: 'Jordan' },
        banks: [{ id: 'b1', bankName: 'GTBank', accountNumber: '0123456789' }],
        ids: [],
        logins: [{ id: 'l1', service: 'GitHub' }],
        privateSpace: { folders: [], files: [] },
      }),
    );
    expect(goodJson.ok).toBe(true);
    if (goodJson.ok) {
      expect(goodJson.format).toBe('json-export');
      expect(goodJson.requiresCredentials).toBe(false);
      expect(goodJson.data?.profileName).toBe('Jordan');
      expect(goodJson.data?.banks).toHaveLength(1);
      expect(goodJson.data?.logins).toHaveLength(1);
      expect(goodJson.summaryText).toContain('1 bank');
      expect(goodJson.summaryText).toContain('1 login');
    }
  });
});

describe('validateRestorePinPair', () => {
  test('checks 6-digit match', () => {
    expect(validateRestorePinPair('123456', '654321').valid).toBe(false);
    expect(validateRestorePinPair('123456', '123456')).toEqual({
      valid: true,
      error: null,
    });
  });
});
