import React, { useEffect, useState } from 'react';
import { AppState, StyleSheet, Text, View } from 'react-native';
import { LockSimple } from 'phosphor-react-native';
import { useTheme } from '@/theme/ThemeContext';
import { radius, spacing, typography } from '@/theme/tokens';

/**
 * Mounts in 0ms with zero fade animation whenever the OS transitions to
 * inactive/background so OS app-switcher snapshots never leak plaintext UI.
 */
export function PrivacyVeil({ forceVisible = false }: { forceVisible?: boolean }) {
  const { colors } = useTheme();
  const [appState, setAppState] = useState<string>(AppState.currentState ?? 'active');

  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState) => {
      setAppState(nextState ?? 'active');
    });
    return () => sub.remove();
  }, []);

  const visible = forceVisible || appState !== 'active';
  if (!visible) return null;

  return (
    <View
      pointerEvents="auto"
      accessibilityViewIsModal
      accessibilityLabel="Fibbia locked. App preview hidden while inactive."
      style={[
        styles.overlay,
        { backgroundColor: colors.bg.privacyVeil },
      ]}
    >
      <View
        style={[
          styles.emblemBox,
          {
            backgroundColor: colors.bg.surface,
            borderColor: colors.border.default,
          },
        ]}
      >
        <LockSimple size={32} weight="fill" color={colors.icon.active} />
      </View>
      <Text style={[typography.section, { color: colors.text.primary, marginTop: spacing[4] }]}>
        Fibbia Locked
      </Text>
      <Text style={[typography.label, { color: colors.text.secondary, marginTop: spacing[1] }]}>
        App preview hidden while inactive
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 9999,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing[6],
  },
  emblemBox: {
    width: 72,
    height: 72,
    borderRadius: radius.xl,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
