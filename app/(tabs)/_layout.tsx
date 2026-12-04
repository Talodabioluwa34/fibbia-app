import React, { useEffect } from 'react';
import { Tabs, useRouter } from 'expo-router';
import { Bank, IdentificationCard, Key, LockKey } from 'phosphor-react-native';
import { VaultTabBar } from '@/components/VaultTabBar';
import { useVaultPreview } from '@/core/state/VaultPreviewStore';
import { useTheme } from '@/theme/ThemeContext';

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
      tabBar={(props) => <VaultTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        animation: 'none',
      }}
    >
      <Tabs.Screen
        name="banks"
        options={{
          title: 'Banks',
          tabBarIcon: ({ focused }) => (
            <Bank
              size={21}
              weight={focused ? 'fill' : 'regular'}
              color={focused ? colors.icon.active : colors.text.tertiary}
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
              size={21}
              weight={focused ? 'fill' : 'regular'}
              color={focused ? colors.icon.active : colors.text.tertiary}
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
              size={21}
              weight={focused ? 'fill' : 'regular'}
              color={focused ? colors.icon.active : colors.text.tertiary}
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
              size={21}
              weight={focused ? 'fill' : 'regular'}
              color={focused ? colors.icon.active : colors.text.tertiary}
            />
          ),
        }}
      />
    </Tabs>
  );
}
