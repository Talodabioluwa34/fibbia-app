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
    0: 'Enter at least 10 characters',
    1: 'Too short · Use 10+ characters',
    2: 'Almost there · Use 10+ characters',
    3: `Good passphrase · ${len} characters`,
    4: `Strong passphrase · ${len} characters`,
  };

  const passphraseError =
    len > 0 && len < 10
      ? 'Use at least 10 characters—four unrelated words work well and are easy to type.'
      : null;

  const confirmError =
    confirm.length > 0 && passphrase !== confirm
      ? "These passphrases don't match. Check both fields."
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
  return RECOVERY_WORDLIST.slice(0, 24);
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
      : `Word #${firstIndexOneBased} doesn't match your Recovery Key. Check your note or paper copy.`;

  const secondError =
    secondInput.trim().toLowerCase() === expectedSecond
      ? null
      : `Word #${secondIndexOneBased} doesn't match your Recovery Key. Check your note or paper copy.`;

  return {
    ok: firstError === null && secondError === null,
    firstError,
    secondError,
  };
}

export function validateDualPins(
  mainPin: string,
  privatePin: string,
): { valid: boolean; samePinWarning: string | null } {
  const mainReady = /^\d{6}$/.test(mainPin);
  const privReady = /^\d{6}$/.test(privatePin);

  if (mainReady && privReady && mainPin === privatePin) {
    return {
      valid: false,
      samePinWarning:
        "This matches your main Vault PIN. Pick a different PIN so someone watching you unlock the app can't open Private Space.",
    };
  }

  return {
    valid: mainReady && privReady,
    samePinWarning: null,
  };
}
