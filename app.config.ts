import { ConfigContext, ExpoConfig } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Fibbia',
  slug: 'fibbia',
  scheme: 'fibbia',
  version: '0.1.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'automatic',
  backgroundColor: '#0A0A0B',
  ios: {
    bundleIdentifier: 'com.fibbia.vault',
    supportsTablet: false,
    infoPlist: {
      NSFaceIDUsageDescription:
        'Fibbia uses Face ID for quick daily access to your main vault.',
    },
  },
  android: {
    package: 'com.fibbia.vault',
    allowBackup: false,
    predictiveBackGestureEnabled: false,
    adaptiveIcon: {
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
      backgroundColor: '#0A0A0B',
    },
  },
  web: {
    favicon: './assets/favicon.png',
  },
  plugins: [
    'expo-router',
    'expo-dev-client',
    'expo-font',
    [
      'expo-splash-screen',
      {
        image: './assets/splash-icon.png',
        imageWidth: 80,
        backgroundColor: '#0A0A0B',
        dark: {
          image: './assets/splash-icon.png',
          backgroundColor: '#0A0A0B',
        },
      },
    ],
    [
      'expo-local-authentication',
      {
        faceIDPermission:
          'Allow Fibbia to use biometrics for quick access to your main vault.',
      },
    ],
    [
      'expo-camera',
      {
        cameraPermission:
          'Allow Fibbia to scan your payment cards and personal IDs securely on-device.',
      },
    ],
    [
      'expo-image-picker',
      {
        photosPermission:
          'Allow Fibbia to import card or ID photos from your library for scanning and cropping.',
      },
    ],
    'expo-sharing',
    [
      'expo-audio',
      {
        microphonePermission:
          'Allow Fibbia to record private voice memos encrypted inside your Private Space.',
      },
    ],
    'expo-video',
    'expo-secure-store',
  ],
  experiments: {
    typedRoutes: true,
  },
});
