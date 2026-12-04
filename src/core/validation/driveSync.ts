export interface DriveAccountOption {
  email: string;
  displayName: string;
  hasExistingBackup: boolean;
  existingBackupMeta?: string;
}

export const DEMO_GOOGLE_ACCOUNTS: DriveAccountOption[] = [
  {
    email: 'personal.vault@gmail.com',
    displayName: 'Personal Google Account',
    hasExistingBackup: false,
  },
  {
    email: 'previous.phone@gmail.com',
    displayName: 'Previous Phone Account',
    hasExistingBackup: true,
    existingBackupMeta: 'Encrypted backup · Yesterday, 9:42 PM · 1.4 MB',
  },
];

export type DriveConnectOutcome =
  | 'success'
  | 'canceled'
  | 'offline'
  | 'permissionDenied';

export function validateGoogleEmail(email: string): {
  valid: boolean;
  normalized: string;
  error: string | null;
} {
  const normalized = email.trim().toLowerCase();
  if (!normalized) {
    return { valid: false, normalized, error: 'Enter your Google account email.' };
  }
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(normalized)) {
    return { valid: false, normalized, error: 'Enter a valid email address.' };
  }
  return { valid: true, normalized, error: null };
}

export function formatLastBackupLabel(timestamp: number | null): string {
  if (!timestamp) return 'Not backed up yet';
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return 'Synced just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `Synced ${diffMin}m ago`;
  return `Last synced ${new Date(timestamp).toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  })}`;
}

export function estimateEncryptedBackupSize(counts: {
  banks: number;
  ids: number;
  logins: number;
  privateItems: number;
  includePrivate: boolean;
}): string {
  const coreKb =
    24 + counts.banks * 18 + counts.ids * 28 + counts.logins * 8;
  const privateKb = counts.includePrivate ? counts.privateItems * 320 : 0;
  const totalKb = coreKb + privateKb;
  if (totalKb < 1024) return `${totalKb} KB`;
  return `${(totalKb / 1024).toFixed(1)} MB`;
}
