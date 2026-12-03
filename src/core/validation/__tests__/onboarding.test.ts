import { describe, expect, it } from '@jest/globals';
import {
  generateDemoRecoveryWords,
  PIN_COOLDOWN_SECONDS,
  validateDualPins,
  validatePassphrasePair,
  validateRestoreUnlock,
  validateSinglePin,
  verifyLockPassphrase,
  verifySpotCheckWords,
  verifyVaultPinAttempt,
} from '../onboarding';

describe('Fibbia onboarding domain guards', () => {
  it('enforces minimum 10-character passphrase and matching confirm field', () => {
    const shortRes = validatePassphrasePair('abc123', 'abc123');
    expect(shortRes.valid).toBe(false);
    expect(shortRes.passphraseError).toBe('Use at least 10 characters.');

    const mismatchRes = validatePassphrasePair('harbor-velvet-canyon', 'wrong-phrase');
    expect(mismatchRes.valid).toBe(false);
    expect(mismatchRes.confirmError).toBe("Passphrases don't match.");

    const okRes = validatePassphrasePair('harbor-velvet-canyon', 'harbor-velvet-canyon');
    expect(okRes.valid).toBe(true);
    expect(okRes.strengthSegments).toBe(4);
    expect(okRes.passphraseError).toBeNull();
    expect(okRes.confirmError).toBeNull();
  });

  it('validates 12-word recovery key spot-check words #4 and #10', () => {
    const words = generateDemoRecoveryWords();
    expect(words).toHaveLength(12);

    const fail = verifySpotCheckWords(words, 4, 'canion', 10, 'anchor');
    expect(fail.ok).toBe(false);
    expect(fail.firstError).toBe("Word 4 doesn't match your key.");
    expect(fail.secondError).toBeNull();

    const pass = verifySpotCheckWords(words, 4, 'Canyon ', 10, ' anchor');
    expect(pass.ok).toBe(true);
    expect(pass.firstError).toBeNull();
    expect(pass.secondError).toBeNull();
  });

  it('validates 6-digit single PIN and rejects identical Private Space PIN', () => {
    expect(validateSinglePin('12345')).toBe(false);
    expect(validateSinglePin('482910')).toBe(true);

    const same = validateDualPins('482910', '482910');
    expect(same.valid).toBe(false);
    expect(same.samePinWarning).toBe('Use a different PIN for Private Space.');

    const distinct = validateDualPins('482910', '910482');
    expect(distinct.valid).toBe(true);
    expect(distinct.samePinWarning).toBeNull();
  });

  it('validates restore unlock via passphrase or 12-word recovery key', () => {
    const shortPass = validateRestoreUnlock('passphrase', 'short');
    expect(shortPass.valid).toBe(false);
    expect(shortPass.error).toBe('Use at least 10 characters.');

    const okPass = validateRestoreUnlock('passphrase', 'harbor-velvet-canyon');
    expect(okPass.valid).toBe(true);
    expect(okPass.error).toBeNull();

    const wrongCount = validateRestoreUnlock('recoveryKey', 'harbor velvet copper');
    expect(wrongCount.valid).toBe(false);
    expect(wrongCount.normalizedWords).toHaveLength(3);
    expect(wrongCount.error).toBe('Enter all 12 recovery words separated by spaces.');

    const nonAlpha = validateRestoreUnlock(
      'recoveryKey',
      'harbor velvet copper canyon ribbon beacon matrix quartz silver anchor forest 123',
    );
    expect(nonAlpha.valid).toBe(false);
    expect(nonAlpha.error).toBe('Recovery words should contain letters only.');

    const demo12 = generateDemoRecoveryWords().join('  ').toUpperCase();
    const okWords = validateRestoreUnlock('recoveryKey', `  ${demo12}\n`);
    expect(okWords.valid).toBe(true);
    expect(okWords.normalizedWords).toHaveLength(12);
    expect(okWords.error).toBeNull();
  });

  it('tracks failed PIN attempts, cooldown, and passphrase unlock escape', () => {
    const firstFail = verifyVaultPinAttempt('482910', '111111', 0);
    expect(firstFail.unlocked).toBe(false);
    expect(firstFail.nextFailedCount).toBe(1);
    expect(firstFail.cooldownSeconds).toBe(0);
    expect(firstFail.error).toBe('Wrong PIN');

    const fifthFail = verifyVaultPinAttempt('482910', '111111', 4);
    expect(fifthFail.unlocked).toBe(false);
    expect(fifthFail.nextFailedCount).toBe(0);
    expect(fifthFail.cooldownSeconds).toBe(PIN_COOLDOWN_SECONDS);

    const okPin = verifyVaultPinAttempt('482910', '482910', 3);
    expect(okPin.unlocked).toBe(true);
    expect(okPin.nextFailedCount).toBe(0);
    expect(okPin.error).toBeNull();

    const wrongPass = verifyLockPassphrase('harbor-velvet-canyon', 'wrong-phrase');
    expect(wrongPass.valid).toBe(false);
    expect(wrongPass.error).toBe("Passphrase doesn't match.");

    const okPass = verifyLockPassphrase('harbor-velvet-canyon', 'harbor-velvet-canyon');
    expect(okPass.valid).toBe(true);
    expect(okPass.error).toBeNull();
  });
});
