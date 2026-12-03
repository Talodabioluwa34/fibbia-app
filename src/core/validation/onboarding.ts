export interface PassphraseValidationResult {
  valid: boolean;
  strengthSegments: 0 | 1 | 2 | 3 | 4;
  strengthLabel: string;
  passphraseError: string | null;
  confirmError: string | null;
}

export const RECOVERY_WORDLIST = [
  'harbor', 'velvet', 'copper', 'canyon', 'ribbon', 'beacon',
  'matrix', 'quartz', 'silver', 'anchor', 'forest', 'marble',
  'ticket', 'ember', 'summit', 'linen', 'socket', 'cobalt',
  'prism', 'candle', 'border', 'radius', 'filter', 'timber',
  'signal', 'vault', 'ledger', 'cipher', 'pebble', 'lantern',
  'cedar', 'basalt', 'summon', 'planet', 'verge', 'atlas',
] as const;

export function validatePassphrasePair(
  passphrase: string,
  confirm: string,
): PassphraseValidationResult {
  const len = passphrase.trim().length;
  let strengthSegments: 0 | 1 | 2 | 3 | 4 = 0;
  if (len > 0 && len < 6) strengthSegments = 1;
  else if (len >= 6 && len < 10) strengthSegments = 2;
  else if (len >= 10 && len < 16) strengthSegments = 3;
  else if (len >= 16) strengthSegments = 4;

  const labels: Record<0 | 1 | 2 | 3 | 4, string> = {
    0: 'At least 10 characters',
    1: 'Use at least 10 characters',
    2: 'Use at least 10 characters',
    3: `${len} characters`,
    4: `${len} characters`,
  };

  const passphraseError =
    len > 0 && len < 10 ? 'Use at least 10 characters.' : null;

  const confirmError =
    confirm.length > 0 && passphrase !== confirm
      ? "Passphrases don't match."
      : null;

  return {
    valid: len >= 10 && passphrase === confirm,
    strengthSegments,
    strengthLabel: labels[strengthSegments],
    passphraseError,
    confirmError,
  };
}

export function generateDemoRecoveryWords(): string[] {
  return RECOVERY_WORDLIST.slice(0, 12);
}

export function verifySpotCheckWords(
  words: string[],
  firstIndexOneBased: number,
  firstInput: string,
  secondIndexOneBased: number,
  secondInput: string,
): { ok: boolean; firstError: string | null; secondError: string | null } {
  const expectedFirst = words[firstIndexOneBased - 1]?.toLowerCase() ?? '';
  const expectedSecond = words[secondIndexOneBased - 1]?.toLowerCase() ?? '';

  const firstError =
    firstInput.trim().toLowerCase() === expectedFirst
      ? null
      : `Word ${firstIndexOneBased} doesn't match your key.`;

  const secondError =
    secondInput.trim().toLowerCase() === expectedSecond
      ? null
      : `Word ${secondIndexOneBased} doesn't match your key.`;

  return {
    ok: firstError === null && secondError === null,
    firstError,
    secondError,
  };
}

export function validateSinglePin(pin: string): boolean {
  return /^\d{6}$/.test(pin);
}

export function validateDualPins(
  mainPin: string,
  privatePin: string,
): { valid: boolean; samePinWarning: string | null } {
  const mainReady = validateSinglePin(mainPin);
  const privReady = validateSinglePin(privatePin);

  if (mainReady && privReady && mainPin === privatePin) {
    return {
      valid: false,
      samePinWarning: 'Use a different PIN for Private Space.',
    };
  }

  return {
    valid: mainReady && privReady,
    samePinWarning: null,
  };
}

export type RestoreUnlockMode = 'passphrase' | 'recoveryKey';

export interface RestoreUnlockResult {
  valid: boolean;
  normalizedWords: string[];
  error: string | null;
}

export function parseRecoveryWordsInput(input: string): string[] {
  return input
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
}

export function validateRestoreUnlock(
  mode: RestoreUnlockMode,
  input: string,
): RestoreUnlockResult {
  if (mode === 'passphrase') {
    const valid = input.trim().length >= 10;
    return {
      valid,
      normalizedWords: [],
      error: valid ? null : 'Use at least 10 characters.',
    };
  }

  const normalizedWords = parseRecoveryWordsInput(input);
  if (normalizedWords.length !== 12) {
    return {
      valid: false,
      normalizedWords,
      error: 'Enter all 12 recovery words separated by spaces.',
    };
  }

  if (normalizedWords.some((word) => !/^[a-z]+$/.test(word))) {
    return {
      valid: false,
      normalizedWords,
      error: 'Recovery words should contain letters only.',
    };
  }

  return {
    valid: true,
    normalizedWords,
    error: null,
  };
}
