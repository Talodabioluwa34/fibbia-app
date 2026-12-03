import React, { createContext, useContext, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import {
  ColorModePreference,
  ResolvedThemeMode,
  SemanticColors,
  SemanticElevations,
  darkColors,
  elevations,
  lightColors,
} from './tokens';

interface ThemeContextValue {
  preference: ColorModePreference;
  resolvedMode: ResolvedThemeMode;
  colors: SemanticColors;
  elevation: SemanticElevations;
  setPreference: (pref: ColorModePreference) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [preference, setPreference] = useState<ColorModePreference>('dark');

  const resolvedMode: ResolvedThemeMode =
    preference === 'system' ? (systemScheme === 'light' ? 'light' : 'dark') : preference;

  const value = useMemo<ThemeContextValue>(
    () => ({
      preference,
      resolvedMode,
      colors: resolvedMode === 'light' ? lightColors : darkColors,
      elevation: elevations[resolvedMode],
      setPreference,
    }),
    [preference, resolvedMode],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }
  return ctx;
}
