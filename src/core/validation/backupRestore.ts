import { BankRecord } from './banks';
import { IdRecord } from './ids';
import { LoginRecord } from './logins';
import { validateSinglePin } from './onboarding';
import { PrivateFolder, PrivateItem } from './privateFiles';

export interface RestoredVaultData {
  profileName: string;
  banks: BankRecord[];
  ids: IdRecord[];
  logins: LoginRecord[];
  privateFolders: PrivateFolder[];
  privateItems: PrivateItem[];
  summaryText: string;
}

export type ParseBackupFileResult =
  | {
      ok: true;
      format: 'json-export' | 'fibbia-encrypted';
      requiresCredentials: boolean;
      data: RestoredVaultData | null;
      summaryText: string;
    }
  | {
      ok: false;
      error: string;
    };

function formatRestoreCounts(
  banks: number,
  ids: number,
  logins: number,
  privateFiles: number,
): string {
  const parts: string[] = [];
  if (banks > 0) parts.push(`${banks} ${banks === 1 ? 'bank' : 'banks'}`);
  if (ids > 0) parts.push(`${ids} ${ids === 1 ? 'ID' : 'IDs'}`);
  if (logins > 0) parts.push(`${logins} ${logins === 1 ? 'login' : 'logins'}`);
  if (privateFiles > 0) {
    parts.push(`${privateFiles} private ${privateFiles === 1 ? 'file' : 'files'}`);
  }
  return parts.length > 0 ? parts.join(' · ') : 'Empty vault snapshot';
}

export function parseRestoreBackupFile(
  filename: string,
  rawText: string,
): ParseBackupFileResult {
  const cleanName = filename.trim().toLowerCase();
  const isFibbia = cleanName.endsWith('.fibbia');
  const isJson = cleanName.endsWith('.json');

  if (!isFibbia && !isJson) {
    return {
      ok: false,
      error: 'Unsupported file. Select a .fibbia vault backup or Fibbia .json export.',
    };
  }

  if (!rawText.trim()) {
    return {
      ok: false,
      error: 'This backup file is empty or unreadable.',
    };
  }

  if (isFibbia) {
    return {
      ok: true,
      format: 'fibbia-encrypted',
      requiresCredentials: true,
      data: null,
      summaryText: 'Encrypted .fibbia vault archive',
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return {
      ok: false,
      error: 'Could not read backup JSON. The file may be corrupted.',
    };
  }

  if (!parsed || typeof parsed !== 'object') {
    return {
      ok: false,
      error: 'Not a valid Fibbia vault export.',
    };
  }

  const record = parsed as Record<string, unknown>;
  const hasFibbiaSignature =
    record.app === 'Fibbia Vault' ||
    Array.isArray(record.banks) ||
    Array.isArray(record.ids) ||
    Array.isArray(record.logins) ||
    (record.privateSpace !== undefined && typeof record.privateSpace === 'object');

  if (!hasFibbiaSignature) {
    return {
      ok: false,
      error: 'This JSON file does not match Fibbia Vault backup format.',
    };
  }

  const banks = Array.isArray(record.banks) ? (record.banks as BankRecord[]) : [];
  const ids = Array.isArray(record.ids) ? (record.ids as IdRecord[]) : [];
  const logins = Array.isArray(record.logins) ? (record.logins as LoginRecord[]) : [];
  const privateSpace =
    record.privateSpace && typeof record.privateSpace === 'object'
      ? (record.privateSpace as Record<string, unknown>)
      : {};
  const privateFolders = Array.isArray(privateSpace.folders)
    ? (privateSpace.folders as PrivateFolder[])
    : [];
  const privateItems = Array.isArray(privateSpace.files)
    ? (privateSpace.files as PrivateItem[])
    : [];

  const profile =
    record.profile && typeof record.profile === 'object'
      ? (record.profile as Record<string, unknown>)
      : {};
  const profileName =
    typeof profile.name === 'string' && profile.name.trim()
      ? profile.name.trim()
      : 'Personal Vault';

  const summaryText = formatRestoreCounts(
    banks.length,
    ids.length,
    logins.length,
    privateItems.length,
  );

  return {
    ok: true,
    format: 'json-export',
    requiresCredentials: false,
    data: {
      profileName,
      banks,
      ids,
      logins,
      privateFolders,
      privateItems,
      summaryText,
    },
    summaryText,
  };
}

export function validateRestorePinPair(
  pin: string,
  confirmPin: string,
): { valid: boolean; error: string | null } {
  if (!validateSinglePin(pin)) {
    return { valid: false, error: 'Enter a 6-digit PIN first.' };
  }
  if (confirmPin.length === 0) {
    return { valid: false, error: null };
  }
  if (confirmPin.length < 6) {
    return { valid: false, error: 'Re-enter all 6 digits to confirm.' };
  }
  if (pin !== confirmPin) {
    return { valid: false, error: "PINs don't match. Try again." };
  }
  return { valid: true, error: null };
}
