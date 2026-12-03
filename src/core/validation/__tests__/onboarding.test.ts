import { describe, expect, it } from '@jest/globals';
import {
  generateDemoRecoveryWords,
  validateDualPins,
  validatePassphrasePair,
  validateRestoreUnlock,
  validateSinglePin,
  verifySpotCheckWords,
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
});
