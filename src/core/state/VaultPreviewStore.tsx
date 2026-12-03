import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import * as Clipboard from 'expo-clipboard';
import { generateDemoRecoveryWords } from '@/core/validation/onboarding';

interface VaultPreviewState {
  hasVault: boolean;
  unlocked: boolean;
  masterPassphrase: string | null;
  vaultPin: string | null;
  privatePin: string | null;
  privateUnlocked: boolean;
  recoveryWords: string[];
  biometricsEnabled: boolean;
  driveConnected: boolean;
  clipboardToast: string | null;
  clipboardSecondsLeft: number;
  setBiometricsEnabled: (enabled: boolean) => void;
  setMasterPassphrase: (passphrase: string | null) => void;
  setVaultPin: (pin: string) => void;
  setPrivatePin: (pin: string) => void;
  setPrivateUnlocked: (unlocked: boolean) => void;
  setDriveConnected: (connected: boolean) => void;
  completeOnboarding: () => void;
  resetDemoOnboarding: () => void;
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
  const [biometricsEnabled, setBiometricsEnabled] = useState(true);
  const [driveConnected, setDriveConnected] = useState(false);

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

  const value = useMemo<VaultPreviewState>(
    () => ({
      hasVault,
      unlocked,
      masterPassphrase,
      vaultPin,
      privatePin,
      privateUnlocked,
      recoveryWords,
      biometricsEnabled,
      driveConnected,
      clipboardToast,
      clipboardSecondsLeft,
      setBiometricsEnabled,
      setMasterPassphrase,
      setVaultPin,
      setPrivatePin,
      setPrivateUnlocked,
      setDriveConnected,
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
        setDriveConnected(false);
      },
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
      biometricsEnabled,
      driveConnected,
      clipboardToast,
      clipboardSecondsLeft,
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
