import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import * as Clipboard from 'expo-clipboard';
import { BankDraft, BankRecord } from '@/core/validation/banks';
import { IdDraft, IdRecord } from '@/core/validation/ids';
import { LoginDraft, LoginRecord } from '@/core/validation/logins';
import {
  PrivateFolder,
  PrivateFolderDraft,
  PrivateItem,
  PrivateItemDraft,
} from '@/core/validation/privateFiles';
import { RestoredVaultData } from '@/core/validation/backupRestore';
import { generateDemoRecoveryWords } from '@/core/validation/onboarding';

const INITIAL_BANKS: BankRecord[] = [
  {
    id: 'bank-gtb-1',
    bankName: 'GTBank',
    label: 'Daily spend',
    currency: 'NGN',
    accountNumber: '0123456789',
    accountHolder: 'Jordan Okafor',
    transferPin: '4820',
    cardNumber: '5399831249109132',
    cardExpiry: '09/28',
    cvv: '412',
    cardPin: '8841',
    dueDay: 12,
    bvn: '',
    notes: '',
    tint: 'orange',
    pinned: true,
    updatedAt: 1,
  },
];

const INITIAL_IDS: IdRecord[] = [
  {
    id: 'id-nin-1',
    category: 'nin',
    title: 'NIN',
    fullName: 'Jordan Okafor',
    idNumber: '48291038472',
    issuer: 'NIMC',
    issueDate: '',
    expiryDate: '',
    extraInfo: '',
    tint: 'emerald',
    pinned: true,
    updatedAt: 2,
  },
  {
    id: 'id-dl-2',
    category: 'drivers_license',
    title: "Driver's License",
    fullName: 'Jordan Okafor',
    idNumber: 'FKJ-84210-AA9',
    issuer: 'FRSC Lagos',
    issueDate: '08/23',
    expiryDate: '08/28',
    extraInfo: 'Blood group: O+',
    tint: 'cobalt',
    pinned: false,
    updatedAt: 1,
  },
];

export type FolderViewMode = 'grid' | 'list';

interface VaultPreviewState {
  hasVault: boolean;
  unlocked: boolean;
  masterPassphrase: string | null;
  vaultPin: string | null;
  privatePin: string | null;
  privateUnlocked: boolean;
  recoveryWords: string[];
  profileName: string;
  profileAvatarUri: string | null;
  biometricsEnabled: boolean;
  hapticsEnabled: boolean;
  driveConnected: boolean;
  driveAccountEmail: string | null;
  driveLastBackupAt: number | null;
  driveIncludePrivate: boolean;
  legalAcceptedAt: number | null;
  viewMode: FolderViewMode;
  banks: BankRecord[];
  ids: IdRecord[];
  logins: LoginRecord[];
  privateFolders: PrivateFolder[];
  privateItems: PrivateItem[];
  clipboardToast: string | null;
  clipboardSecondsLeft: number;
  setProfile: (next: { name: string; avatarUri: string | null }) => void;
  setBiometricsEnabled: (enabled: boolean) => void;
  setHapticsEnabled: (enabled: boolean) => void;
  setMasterPassphrase: (passphrase: string | null) => void;
  setVaultPin: (pin: string) => void;
  setPrivatePin: (pin: string) => void;
  setPrivateUnlocked: (unlocked: boolean) => void;
  setDriveConnected: (connected: boolean) => void;
  setDriveIncludePrivate: (include: boolean) => void;
  connectGoogleDrive: (email: string) => void;
  triggerDriveBackup: () => void;
  disconnectGoogleDrive: () => void;
  acceptLegalPolicies: () => void;
  setViewMode: (mode: FolderViewMode) => void;
  addBank: (draft: BankDraft) => void;
  updateBank: (id: string, draft: BankDraft) => void;
  deleteBank: (id: string) => void;
  togglePinBank: (id: string) => void;
  addId: (draft: IdDraft) => void;
  updateId: (id: string, draft: IdDraft) => void;
  deleteId: (id: string) => void;
  togglePinId: (id: string) => void;
  addLogin: (draft: LoginDraft) => void;
  updateLogin: (id: string, draft: LoginDraft) => void;
  deleteLogin: (id: string) => void;
  togglePinLogin: (id: string) => void;
  toggleBackupCodeUsed: (loginId: string, codeId: string) => void;
  addPrivateFolder: (draft: PrivateFolderDraft) => PrivateFolder;
  updatePrivateFolder: (id: string, draft: PrivateFolderDraft) => void;
  deletePrivateFolder: (id: string) => void;
  togglePinPrivateFolder: (id: string) => void;
  addPrivateItems: (drafts: PrivateItemDraft[]) => PrivateItem[];
  updatePrivateItem: (id: string, draft: PrivateItemDraft) => void;
  deletePrivateItem: (id: string) => void;
  togglePinPrivateItem: (id: string) => void;
  movePrivateItemToFolder: (itemId: string, folderId: string | null) => void;
  clearSampleItems: () => void;
  restoreSampleItems: () => void;
  applyRestoredVaultData: (data: RestoredVaultData) => void;
  completeOnboarding: () => void;
  resetDemoOnboarding: () => void;
  deleteVaultAndWipeData: () => void;
  lockVault: () => void;
  unlockVault: () => void;
  copySensitiveWithAutoClear: (value: string, label: string) => Promise<void>;
  clearClipboardNow: () => Promise<void>;
}

const VaultPreviewContext = createContext<VaultPreviewState | null>(null);

export function VaultPreviewProvider({ children }: { children: React.ReactNode }) {
  const [hasVault, setHasVault] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [masterPassphrase, setMasterPassphrase] = useState<string | null>(null);
  const [vaultPin, setVaultPin] = useState<string | null>(null);
  const [privatePin, setPrivatePin] = useState<string | null>(null);
  const [privateUnlocked, setPrivateUnlocked] = useState(false);
  const [recoveryWords] = useState<string[]>(() => generateDemoRecoveryWords());
  const [profileName, setProfileName] = useState('Personal Vault');
  const [profileAvatarUri, setProfileAvatarUri] = useState<string | null>(null);
  const [biometricsEnabled, setBiometricsEnabled] = useState(true);
  const [hapticsEnabled, setHapticsEnabled] = useState(true);
  const [driveConnected, setDriveConnected] = useState(false);
  const [driveAccountEmail, setDriveAccountEmail] = useState<string | null>(null);
  const [driveLastBackupAt, setDriveLastBackupAt] = useState<number | null>(null);
  const [driveIncludePrivate, setDriveIncludePrivate] = useState(false);
  const [legalAcceptedAt, setLegalAcceptedAt] = useState<number | null>(null);
  const [banks, setBanks] = useState<BankRecord[]>(INITIAL_BANKS);
  const [ids, setIds] = useState<IdRecord[]>(INITIAL_IDS);
  const [logins, setLogins] = useState<LoginRecord[]>([]);
  const [privateFolders, setPrivateFolders] = useState<PrivateFolder[]>([]);
  const [privateItems, setPrivateItems] = useState<PrivateItem[]>([]);
  const [viewMode, setViewMode] = useState<FolderViewMode>('grid');

  const [clipboardToast, setClipboardToast] = useState<string | null>(null);
  const [clipboardSecondsLeft, setClipboardSecondsLeft] = useState(0);
  const lastCopiedValueRef = useRef<string | null>(null);

  const clearClipboardNow = useCallback(async () => {
    try {
      const current = await Clipboard.getStringAsync();
      if (!lastCopiedValueRef.current || current === lastCopiedValueRef.current) {
        await Clipboard.setStringAsync('');
      }
    } catch {
      // Ignore clipboard access errors cleanly in preview environment
    } finally {
      lastCopiedValueRef.current = null;
      setClipboardToast(null);
      setClipboardSecondsLeft(0);
    }
  }, []);

  const copySensitiveWithAutoClear = useCallback(async (value: string, label: string) => {
    lastCopiedValueRef.current = value;
    await Clipboard.setStringAsync(value);
    setClipboardToast(`${label} copied`);
    setClipboardSecondsLeft(30);
  }, []);

  useEffect(() => {
    if (clipboardSecondsLeft <= 0) return;
    const timer = setInterval(() => {
      setClipboardSecondsLeft((prev) => {
        if (prev <= 1) {
          void clearClipboardNow();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [clipboardSecondsLeft, clearClipboardNow]);

  const addBank = useCallback((draft: BankDraft) => {
    const id = `bank-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setBanks((prev) => [{ ...draft, id, updatedAt: Date.now() }, ...prev]);
  }, []);

  const updateBank = useCallback((id: string, draft: BankDraft) => {
    setBanks((prev) =>
      prev.map((item) => (item.id === id ? { ...draft, id, updatedAt: Date.now() } : item)),
    );
  }, []);

  const deleteBank = useCallback((id: string) => {
    setBanks((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const togglePinBank = useCallback((id: string) => {
    setBanks((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, pinned: !item.pinned, updatedAt: Date.now() } : item,
      ),
    );
  }, []);

  const addId = useCallback((draft: IdDraft) => {
    const id = `id-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setIds((prev) => [{ ...draft, id, updatedAt: Date.now() }, ...prev]);
  }, []);

  const updateId = useCallback((id: string, draft: IdDraft) => {
    setIds((prev) =>
      prev.map((item) => (item.id === id ? { ...draft, id, updatedAt: Date.now() } : item)),
    );
  }, []);

  const deleteId = useCallback((id: string) => {
    setIds((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const togglePinId = useCallback((id: string) => {
    setIds((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, pinned: !item.pinned, updatedAt: Date.now() } : item,
      ),
    );
  }, []);

  const addLogin = useCallback((draft: LoginDraft) => {
    const id = `login-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setLogins((prev) => [{ ...draft, id, updatedAt: Date.now() }, ...prev]);
  }, []);

  const updateLogin = useCallback((id: string, draft: LoginDraft) => {
    setLogins((prev) =>
      prev.map((item) => (item.id === id ? { ...draft, id, updatedAt: Date.now() } : item)),
    );
  }, []);

  const deleteLogin = useCallback((id: string) => {
    setLogins((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const togglePinLogin = useCallback((id: string) => {
    setLogins((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, pinned: !item.pinned, updatedAt: Date.now() } : item,
      ),
    );
  }, []);

  const toggleBackupCodeUsed = useCallback((loginId: string, codeId: string) => {
    setLogins((prev) =>
      prev.map((item) => {
        if (item.id !== loginId) return item;
        return {
          ...item,
          updatedAt: Date.now(),
          backupCodes: item.backupCodes.map((code) =>
            code.id === codeId ? { ...code, used: !code.used } : code,
          ),
        };
      }),
    );
  }, []);

  const addPrivateFolder = useCallback((draft: PrivateFolderDraft): PrivateFolder => {
    const now = Date.now();
    const created: PrivateFolder = {
      ...draft,
      name: draft.name.trim() || 'Untitled folder',
      id: `pfolder-${now}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: now,
      updatedAt: now,
    };
    setPrivateFolders((prev) => [created, ...prev]);
    return created;
  }, []);

  const updatePrivateFolder = useCallback((id: string, draft: PrivateFolderDraft) => {
    const now = Date.now();
    setPrivateFolders((prev) =>
      prev.map((folder) =>
        folder.id === id
          ? {
              ...folder,
              ...draft,
              name: draft.name.trim() || folder.name,
              updatedAt: now,
            }
          : folder,
      ),
    );
  }, []);

  const deletePrivateFolder = useCallback((id: string) => {
    const now = Date.now();
    setPrivateFolders((prev) => prev.filter((folder) => folder.id !== id));
    setPrivateItems((prev) =>
      prev.map((item) =>
        item.folderId === id ? { ...item, folderId: null, updatedAt: now } : item,
      ),
    );
  }, []);

  const togglePinPrivateFolder = useCallback((id: string) => {
    const now = Date.now();
    setPrivateFolders((prev) =>
      prev.map((folder) =>
        folder.id === id ? { ...folder, pinned: !folder.pinned, updatedAt: now } : folder,
      ),
    );
  }, []);

  const addPrivateItems = useCallback((drafts: PrivateItemDraft[]): PrivateItem[] => {
    const now = Date.now();
    const created = drafts.map((draft, index) => ({
      ...draft,
      id: `pitem-${now}-${index}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: now + index,
      updatedAt: now + index,
    }));
    setPrivateItems((prev) => [...created, ...prev]);
    return created;
  }, []);

  const updatePrivateItem = useCallback((id: string, draft: PrivateItemDraft) => {
    const now = Date.now();
    setPrivateItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, ...draft, id, updatedAt: now } : item,
      ),
    );
  }, []);

  const deletePrivateItem = useCallback((id: string) => {
    setPrivateItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const togglePinPrivateItem = useCallback((id: string) => {
    const now = Date.now();
    setPrivateItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, pinned: !item.pinned, updatedAt: now } : item,
      ),
    );
  }, []);

  const movePrivateItemToFolder = useCallback((itemId: string, folderId: string | null) => {
    const now = Date.now();
    setPrivateItems((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, folderId, updatedAt: now } : item,
      ),
    );
  }, []);

  const clearSampleItems = useCallback(() => {
    setBanks([]);
    setIds([]);
    setLogins([]);
    setPrivateFolders([]);
    setPrivateItems([]);
  }, []);

  const restoreSampleItems = useCallback(() => {
    setBanks(INITIAL_BANKS);
    setIds(INITIAL_IDS);
  }, []);

  const setProfile = useCallback((next: { name: string; avatarUri: string | null }) => {
    setProfileName(next.name.trim() || 'Personal Vault');
    setProfileAvatarUri(next.avatarUri);
  }, []);

  const acceptLegalPolicies = useCallback(() => {
    setLegalAcceptedAt((prev) => prev ?? Date.now());
  }, []);

  const connectGoogleDrive = useCallback((email: string) => {
    setDriveConnected(true);
    setDriveAccountEmail(email.trim().toLowerCase() || 'personal.vault@gmail.com');
    setDriveLastBackupAt(Date.now());
  }, []);

  const triggerDriveBackup = useCallback(() => {
    setDriveLastBackupAt(Date.now());
  }, []);

  const disconnectGoogleDrive = useCallback(() => {
    setDriveConnected(false);
    setDriveAccountEmail(null);
    setDriveLastBackupAt(null);
  }, []);

  const applyRestoredVaultData = useCallback((data: RestoredVaultData) => {
    setProfileName(data.profileName.trim() || 'Personal Vault');
    setBanks(data.banks);
    setIds(data.ids);
    setLogins(data.logins);
    setPrivateFolders(data.privateFolders);
    setPrivateItems(data.privateItems);
  }, []);

  const deleteVaultAndWipeData = useCallback(() => {
    void clearClipboardNow();
    setHasVault(false);
    setUnlocked(false);
    setMasterPassphrase(null);
    setVaultPin(null);
    setPrivatePin(null);
    setPrivateUnlocked(false);
    setProfileName('Personal Vault');
    setProfileAvatarUri(null);
    setBiometricsEnabled(true);
    setHapticsEnabled(true);
    setDriveConnected(false);
    setDriveAccountEmail(null);
    setDriveLastBackupAt(null);
    setDriveIncludePrivate(false);
    setLegalAcceptedAt(null);
    setViewMode('grid');
    setBanks([]);
    setIds([]);
    setLogins([]);
    setPrivateFolders([]);
    setPrivateItems([]);
  }, [clearClipboardNow]);

  const value = useMemo<VaultPreviewState>(
    () => ({
      hasVault,
      unlocked,
      masterPassphrase,
      vaultPin,
      privatePin,
      privateUnlocked,
      recoveryWords,
      profileName,
      profileAvatarUri,
      biometricsEnabled,
      hapticsEnabled,
      driveConnected,
      driveAccountEmail,
      driveLastBackupAt,
      driveIncludePrivate,
      legalAcceptedAt,
      viewMode,
      banks,
      ids,
      logins,
      privateFolders,
      privateItems,
      clipboardToast,
      clipboardSecondsLeft,
      setProfile,
      setBiometricsEnabled,
      setHapticsEnabled,
      setMasterPassphrase,
      setVaultPin,
      setPrivatePin,
      setPrivateUnlocked,
      setDriveConnected,
      setDriveIncludePrivate,
      connectGoogleDrive,
      triggerDriveBackup,
      disconnectGoogleDrive,
      acceptLegalPolicies,
      setViewMode,
      addBank,
      updateBank,
      deleteBank,
      togglePinBank,
      addId,
      updateId,
      deleteId,
      togglePinId,
      addLogin,
      updateLogin,
      deleteLogin,
      togglePinLogin,
      toggleBackupCodeUsed,
      addPrivateFolder,
      updatePrivateFolder,
      deletePrivateFolder,
      togglePinPrivateFolder,
      addPrivateItems,
      updatePrivateItem,
      deletePrivateItem,
      togglePinPrivateItem,
      movePrivateItemToFolder,
      clearSampleItems,
      restoreSampleItems,
      applyRestoredVaultData,
      completeOnboarding: () => {
        setHasVault(true);
        setUnlocked(true);
      },
      resetDemoOnboarding: () => {
        setHasVault(false);
        setUnlocked(false);
        setMasterPassphrase(null);
        setVaultPin(null);
        setPrivatePin(null);
        setPrivateUnlocked(false);
        setProfileName('Personal Vault');
        setProfileAvatarUri(null);
        setHapticsEnabled(true);
        setDriveConnected(false);
        setDriveAccountEmail(null);
        setDriveLastBackupAt(null);
        setDriveIncludePrivate(false);
        setLegalAcceptedAt(null);
        setViewMode('grid');
        setBanks(INITIAL_BANKS);
        setIds(INITIAL_IDS);
        setLogins([]);
        setPrivateFolders([]);
        setPrivateItems([]);
      },
      deleteVaultAndWipeData,
      lockVault: () => {
        void clearClipboardNow();
        setPrivateUnlocked(false);
        setUnlocked(false);
      },
      unlockVault: () => setUnlocked(true),
      copySensitiveWithAutoClear,
      clearClipboardNow,
    }),
    [
      hasVault,
      unlocked,
      masterPassphrase,
      vaultPin,
      privatePin,
      privateUnlocked,
      recoveryWords,
      profileName,
      profileAvatarUri,
      biometricsEnabled,
      hapticsEnabled,
      driveConnected,
      driveAccountEmail,
      driveLastBackupAt,
      driveIncludePrivate,
      legalAcceptedAt,
      viewMode,
      banks,
      ids,
      logins,
      privateFolders,
      privateItems,
      clipboardToast,
      clipboardSecondsLeft,
      addBank,
      updateBank,
      deleteBank,
      togglePinBank,
      addId,
      updateId,
      deleteId,
      togglePinId,
      addLogin,
      updateLogin,
      deleteLogin,
      togglePinLogin,
      toggleBackupCodeUsed,
      addPrivateFolder,
      updatePrivateFolder,
      deletePrivateFolder,
      togglePinPrivateFolder,
      addPrivateItems,
      updatePrivateItem,
      deletePrivateItem,
      togglePinPrivateItem,
      movePrivateItemToFolder,
      clearSampleItems,
      restoreSampleItems,
      applyRestoredVaultData,
      setProfile,
      acceptLegalPolicies,
      connectGoogleDrive,
      triggerDriveBackup,
      disconnectGoogleDrive,
      deleteVaultAndWipeData,
      clearClipboardNow,
      copySensitiveWithAutoClear,
    ],
  );

  return <VaultPreviewContext.Provider value={value}>{children}</VaultPreviewContext.Provider>;
}

export function useVaultPreview(): VaultPreviewState {
  const ctx = useContext(VaultPreviewContext);
  if (!ctx) {
    throw new Error('useVaultPreview must be used inside VaultPreviewProvider');
  }
  return ctx;
}
