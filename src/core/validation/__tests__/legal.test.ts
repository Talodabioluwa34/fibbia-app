import { describe, expect, test } from '@jest/globals';
import {
  APP_CREATOR,
  buildAppPolicyShareMessage,
  buildVaultExportPayload,
  validatePassphraseChange,
  validatePinChange,
} from '../legal';

describe('validatePinChange', () => {
  test('rejects wrong current PIN, identical PIN, or colliding other PIN', () => {
    const wrongCurrent = validatePinChange({
      expectedCurrentPin: '112233',
      currentPinInput: '000000',
      newPin: '445566',
      confirmNewPin: '445566',
      otherPin: '778899',
      otherPinLabel: 'Private Space PIN',
    });
    expect(wrongCurrent.valid).toBe(false);
    expect(wrongCurrent.currentError).toContain('does not match');

    const collision = validatePinChange({
      expectedCurrentPin: '112233',
      currentPinInput: '112233',
      newPin: '778899',
      confirmNewPin: '778899',
      otherPin: '778899',
      otherPinLabel: 'Private Space PIN',
    });
    expect(collision.valid).toBe(false);
    expect(collision.newPinError).toContain('Private Space PIN');

    const ok = validatePinChange({
      expectedCurrentPin: '112233',
      currentPinInput: '112233',
      newPin: '445566',
      confirmNewPin: '445566',
      otherPin: '778899',
      otherPinLabel: 'Private Space PIN',
    });
    expect(ok.valid).toBe(true);
    expect(ok.currentError).toBeNull();
    expect(ok.newPinError).toBeNull();
    expect(ok.confirmError).toBeNull();
  });

  test('allows first-time setup when expectedCurrentPin is null', () => {
    const firstSetup = validatePinChange({
      expectedCurrentPin: null,
      currentPinInput: '',
      newPin: '654321',
      confirmNewPin: '654321',
      otherPin: '123456',
      otherPinLabel: 'Login PIN',
    });
    expect(firstSetup.valid).toBe(true);
  });
});

describe('validatePassphraseChange', () => {
  test('enforces current check, minimum strength, and distinctness', () => {
    const samePass = validatePassphraseChange({
      expectedCurrentPassphrase: 'correct-horse-battery',
      currentInput: 'correct-horse-battery',
      nextPassphrase: 'correct-horse-battery',
      confirmPassphrase: 'correct-horse-battery',
    });
    expect(samePass.valid).toBe(false);
    expect(samePass.nextError).toContain('different');

    const valid = validatePassphraseChange({
      expectedCurrentPassphrase: 'correct-horse-battery',
      currentInput: 'correct-horse-battery',
      nextPassphrase: 'velvet-harbor-beacon-9',
      confirmPassphrase: 'velvet-harbor-beacon-9',
    });
    expect(valid.valid).toBe(true);
  });
});

describe('buildAppPolicyShareMessage & buildVaultExportPayload', () => {
  test('credits Talodabi Studios and proprietary non-open-source license', () => {
    const text = buildAppPolicyShareMessage('0.1.0');
    expect(text).toContain(APP_CREATOR);
    expect(text).toContain('0.1.0');
    expect(text).toContain('not open source');
  });

  test('builds structured personal data export summary', () => {
    const payload = buildVaultExportPayload({
      appVersion: '0.1.0',
      profileName: 'Jordan',
      driveConnected: false,
      biometricsEnabled: true,
      legalAcceptedAt: 1700000000000,
      banks: [],
      ids: [],
      logins: [],
      privateFolders: [],
      privateItems: [],
    });
    expect(payload.developer).toBe('Talodabi Studios');
    expect(payload.profile.name).toBe('Jordan');
    expect(payload.legalAcceptedAt).toBeTruthy();
  });
});
