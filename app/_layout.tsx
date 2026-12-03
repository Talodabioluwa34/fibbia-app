import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import * as ScreenCapture from 'expo-screen-capture';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from '@expo-google-fonts/plus-jakarta-sans';
import {
  JetBrainsMono_400Regular,
  JetBrainsMono_500Medium,
} from '@expo-google-fonts/jetbrains-mono';
import { ThemeProvider, useTheme } from '@/theme/ThemeContext';
import { VaultPreviewProvider, useVaultPreview } from '@/core/state/VaultPreviewStore';
import { PrivacyVeil } from '@/components/PrivacyVeil';
import { CopyToast } from '@/components/ui';
import { spacing } from '@/theme/tokens';

void SplashScreen.preventAutoHideAsync().catch(() => {});

function RootShell() {
  const { resolvedMode, colors } = useTheme();
  const { clipboardToast, clipboardSecondsLeft, clearClipboardNow } = useVaultPreview();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    void ScreenCapture.preventScreenCaptureAsync().catch(() => {});
    return () => {
      void ScreenCapture.allowScreenCaptureAsync().catch(() => {});
    };
  }, []);

  return (
    <View style={[styles.root, { backgroundColor: colors.bg.canvas }]}>
      <StatusBar style={resolvedMode === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg.canvas },
          animation: 'fade',
        }}
      />
      {clipboardToast ? (
        <View
          pointerEvents="box-none"
          style={[
            styles.toastAnchor,
            { bottom: Math.max(insets.bottom, spacing[4]) + 72 },
          ]}
        >
          <CopyToast
            message={clipboardToast}
            secondsLeft={clipboardSecondsLeft}
            onClearNow={() => void clearClipboardNow()}
          />
        </View>
      ) : null}
      <PrivacyVeil />
    </View>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    JetBrainsMono_400Regular,
    JetBrainsMono_500Medium,
  });

  useEffect(() => {
    if (fontsLoaded) {
      void SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <VaultPreviewProvider>
          <RootShell />
        </VaultPreviewProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  toastAnchor: {
    position: 'absolute',
    left: spacing[4],
    right: spacing[4],
    alignItems: 'flex-start',
  },
});
