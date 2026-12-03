import React, { useEffect } from 'react';
import { Tabs, useRouter } from 'expo-router';
import { Bank, IdentificationCard, Key, LockKey, ShieldCheck } from 'phosphor-react-native';
import { useVaultPreview } from '@/core/state/VaultPreviewStore';
import { useTheme } from '@/theme/ThemeContext';
import { sizes, typography } from '@/theme/tokens';

export default function TabsLayout() {
  const { colors } = useTheme();
  const { hasVault, unlocked } = useVaultPreview();
  const router = useRouter();

  useEffect(() => {
    if (hasVault && !unlocked) {
      router.replace('/lock');
    }
  }, [hasVault, unlocked, router]);

  if (hasVault && !unlocked) {
    return null;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: 'none',
        tabBarStyle: {
          backgroundColor: colors.bg.surface,
          borderTopColor: colors.border.default,
          borderTopWidth: 1,
          minHeight: sizes.tabBar,
        },
        tabBarActiveTintColor: colors.text.brand,
        tabBarInactiveTintColor: colors.text.secondary,
        tabBarLabelStyle: typography.caption,
      }}
    >
      <Tabs.Screen
        name="banks"
        options={{
          title: 'Banks',
          tabBarIcon: ({ focused }) => (
            <Bank
              size={22}
              weight={focused ? 'fill' : 'regular'}
              color={focused ? colors.icon.active : colors.icon.default}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="ids"
        options={{
          title: 'IDs',
          tabBarIcon: ({ focused }) => (
            <IdentificationCard
              size={22}
              weight={focused ? 'fill' : 'regular'}
              color={focused ? colors.icon.active : colors.icon.default}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="logins"
        options={{
          title: 'Logins',
          tabBarIcon: ({ focused }) => (
            <Key
              size={22}
              weight={focused ? 'fill' : 'regular'}
              color={focused ? colors.icon.active : colors.icon.default}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="private"
        options={{
          title: 'Private',
          tabBarIcon: ({ focused }) => (
            <LockKey
              size={22}
              weight={focused ? 'fill' : 'regular'}
              color={focused ? colors.icon.active : colors.icon.default}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ focused }) => (
            <ShieldCheck
              size={22}
              weight={focused ? 'fill' : 'regular'}
              color={focused ? colors.icon.active : colors.icon.default}
            />
          ),
        }}
      />
    </Tabs>
  );
}
