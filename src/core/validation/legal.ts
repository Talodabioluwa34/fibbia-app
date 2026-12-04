import { BankRecord } from './banks';
import { IdRecord } from './ids';
import { LoginRecord } from './logins';
import {
  validateDualPins,
  validatePassphrasePair,
  validateSinglePin,
} from './onboarding';
import { PrivateFolder, PrivateItem } from './privateFiles';

export const APP_NAME = 'Fibbia Vault';
export const APP_CREATOR = 'Talodabi Studios';
export const LEGAL_EFFECTIVE_DATE = 'December 4, 2026';
export const PRIVACY_POLICY_VERSION = '1.0 (Dec 2026)';
export const LICENSE_VERSION = '1.0 (Proprietary)';

export interface LegalSection {
  title: string;
  body: string;
}

export const PRIVACY_POLICY_SECTIONS: LegalSection[] = [
  {
    title: '1. Zero-Account, On-Device Storage',
    body: 'Fibbia Vault is built by Talodabi Studios with an offline-first architecture. Your bank records, ID documents, logins, backup codes, recovery phrases, voice memos, scripts, and private files stay stored locally on your device. Fibbia does not run user accounts, ad trackers, behavioral analytics, or central password servers.',
  },
  {
    title: '2. Master Key, PINs & Private Space Isolation',
    body: 'Your Master Passphrase, 6-digit Login PIN, and separate 6-digit Private Space PIN protect access on your device. Private Space locks automatically when you switch tabs or lock your vault. Screenshot blocking stays active by default inside the app, and sensitive copied values auto-clear from the clipboard.',
  },
  {
    title: '3. Biometrics & Optional Google Drive Backup',
    body: 'Hardware biometrics (Fingerprint / Face ID) never leave your device OS keystore. If you turn on Google Drive Backup, Fibbia prepares only an encrypted vault snapshot locked by your master passphrase — Talodabi Studios cannot read or reset your backed-up data.',
  },
  {
    title: '4. Microphone, Camera & File Permissions',
    body: 'Camera, photo library, microphone, and file-picker permissions are used exclusively when you choose to scan cards/IDs, capture private photos or videos, record private voice memos, or import/export files.',
  },
  {
    title: '5. Your Control: Export & Deletion',
    body: 'You can export your stored vault records at any time from Settings → Download Personal Information, and you can permanently wipe all local vault data at any time from Settings → Delete Vault & Wipe Data.',
  },
];

export const LICENSE_SECTIONS: LegalSection[] = [
  {
    title: '1. Proprietary Software — All Rights Reserved',
    body: 'Fibbia Vault, including its interface, design system, source code, branding, assets, and documentation, is proprietary software owned exclusively by Talodabi Studios. This software is NOT open source. All rights not expressly granted in this License are reserved by Talodabi Studios.',
  },
  {
    title: '2. Limited Personal License Grant',
    body: 'Subject to your compliance with this License and acceptance of our Privacy Policy, Talodabi Studios grants you a limited, non-exclusive, non-transferable, revocable license to install and use Fibbia Vault on devices you own or control for lawful personal vault storage.',
  },
  {
    title: '3. Restrictions',
    body: 'You may not copy, modify, redistribute, publish, sublicense, sell, rent, reverse engineer, decompile, disassemble, or extract source code from Fibbia Vault, nor remove copyright or proprietary notices attributed to Talodabi Studios.',
  },
  {
    title: '4. User Responsibility for Credentials & Backups',
    body: 'Because Talodabi Studios operates zero-knowledge local storage with no remote password reset, you are solely responsible for safeguarding your Master Passphrase, 12-word Recovery Key, Login PIN, and Private Space PIN. Lost credentials cannot be recovered by Talodabi Studios.',
  },
  {
    title: '5. Disclaimer & Limitation of Liability',
    body: 'Fibbia Vault is provided "AS IS" without warranties of any kind to the maximum extent permitted by law. Keep independent offline backups of critical documents and recovery words. Talodabi Studios is not liable for data loss caused by lost passphrases, device failure, OS resets, or unencrypted third-party exports.',
  },
];

export function buildAppPolicyShareMessage(appVersion: string): string {
  return [
    `${APP_NAME} v${appVersion} — Built by ${APP_CREATOR}`,
    '',
    'Zero-account, on-device vault for Banks, IDs, Logins, and Private Media & Files.',
    '',
    `• Privacy Policy (${PRIVACY_POLICY_VERSION}): Zero Fibbia servers, zero ad tracking, screenshot blocking on, local-first storage & optional encrypted backup.`,
    `• Software License (${LICENSE_VERSION}): Proprietary software by ${APP_CREATOR}. All rights reserved (not open source).`,
  ].join('\n');
}

export interface PinChangeInput {
  expectedCurrentPin: string | null;
  currentPinInput: string;
  newPin: string;
  confirmNewPin: string;
  otherPin: string | null;
  otherPinLabel: string;
}

export interface PinChangeValidationResult {
  valid: boolean;
  currentError: string | null;
  newPinError: string | null;
  confirmError: string | null;
}

export function validatePinChange({
  expectedCurrentPin,
  currentPinInput,
  newPin,
  confirmNewPin,
  otherPin,
  otherPinLabel,
}: PinChangeInput): PinChangeValidationResult {
  let currentError: string | null = null;
  if (expectedCurrentPin) {
    if (!validateSinglePin(currentPinInput)) {
      currentError = 'Enter your current 6-digit PIN.';
    } else if (currentPinInput !== expectedCurrentPin) {
      currentError = 'Current PIN does not match.';
    }
  }

  let newPinError: string | null = null;
  if (!validateSinglePin(newPin)) {
    newPinError = 'Enter a new 6-digit PIN.';
  } else if (expectedCurrentPin && newPin === expectedCurrentPin) {
    newPinError = 'Choose a new PIN different from your current one.';
  } else if (otherPin) {
    const dual = validateDualPins(newPin, otherPin);
    if (!dual.valid) {
      newPinError = `Must differ from your ${otherPinLabel}.`;
    }
  }

  const confirmError =
    confirmNewPin.length > 0 && newPin !== confirmNewPin
      ? "New PINs don't match."
      : newPin.length === 6 && confirmNewPin.length < 6
        ? 'Re-enter the 6-digit PIN to confirm.'
        : null;

  return {
    valid:
      currentError === null &&
      newPinError === null &&
      validateSinglePin(newPin) &&
      newPin === confirmNewPin,
    currentError,
    newPinError,
    confirmError,
  };
}

export interface PassphraseChangeInput {
  expectedCurrentPassphrase: string | null;
  currentInput: string;
  nextPassphrase: string;
  confirmPassphrase: string;
}

export interface PassphraseChangeResult {
  valid: boolean;
  currentError: string | null;
  nextError: string | null;
  confirmError: string | null;
  strengthSegments: 0 | 1 | 2 | 3 | 4;
  strengthLabel: string;
}

export function validatePassphraseChange({
  expectedCurrentPassphrase,
  currentInput,
  nextPassphrase,
  confirmPassphrase,
}: PassphraseChangeInput): PassphraseChangeResult {
  let currentError: string | null = null;
  if (expectedCurrentPassphrase) {
    if (!currentInput.trim()) {
      currentError = 'Enter your current master passphrase.';
    } else if (currentInput !== expectedCurrentPassphrase) {
      currentError = 'Current passphrase does not match.';
    }
  }

  const pair = validatePassphrasePair(nextPassphrase, confirmPassphrase);
  let nextError = pair.passphraseError;
  if (
    !nextError &&
    expectedCurrentPassphrase &&
    nextPassphrase === expectedCurrentPassphrase
  ) {
    nextError = 'Choose a new passphrase different from your current one.';
  }

  return {
    valid: currentError === null && nextError === null && pair.valid,
    currentError,
    nextError,
    confirmError: pair.confirmError,
    strengthSegments: pair.strengthSegments,
    strengthLabel: pair.strengthLabel,
  };
}

export interface VaultExportInput {
  appVersion: string;
  profileName: string;
  driveConnected: boolean;
  biometricsEnabled: boolean;
  legalAcceptedAt: number | null;
  banks: BankRecord[];
  ids: IdRecord[];
  logins: LoginRecord[];
  privateFolders: PrivateFolder[];
  privateItems: PrivateItem[];
}

export function buildVaultExportPayload(input: VaultExportInput) {
  return {
    exportedAt: new Date().toISOString(),
    app: APP_NAME,
    version: input.appVersion,
    developer: APP_CREATOR,
    privacyPolicyVersion: PRIVACY_POLICY_VERSION,
    licenseVersion: LICENSE_VERSION,
    legalAcceptedAt: input.legalAcceptedAt
      ? new Date(input.legalAcceptedAt).toISOString()
      : null,
    profile: {
      name: input.profileName,
      driveBackupEnabled: input.driveConnected,
      biometricsEnabled: input.biometricsEnabled,
    },
    summary: {
      banks: input.banks.length,
      ids: input.ids.length,
      logins: input.logins.length,
      privateFolders: input.privateFolders.length,
      privateFiles: input.privateItems.length,
    },
    banks: input.banks.map(({ photos, ...rest }) => ({
      ...rest,
      photoCount: photos?.length ?? 0,
    })),
    ids: input.ids.map(({ photos, ...rest }) => ({
      ...rest,
      photoCount: photos?.length ?? 0,
    })),
    logins: input.logins,
    privateSpace: {
      folders: input.privateFolders,
      files: input.privateItems.map(({ textContent, ...rest }) => ({
        ...rest,
        hasInlineText: Boolean(textContent),
        textContent,
      })),
    },
  };
}
