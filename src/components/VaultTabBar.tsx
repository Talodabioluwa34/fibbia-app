import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Tabs } from 'expo-router';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, radius, spacing } from '@/theme/tokens';

type VaultTabBarProps = Parameters<NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>>[0];

export function VaultTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets,
}: VaultTabBarProps) {
  const { colors, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';

  return (
    <View
      style={[
        styles.outerDock,
        {
          backgroundColor: colors.bg.canvas,
          paddingBottom: Math.max(insets.bottom, spacing[3]),
        },
      ]}
    >
      <View
        style={[
          styles.capsule,
          {
            backgroundColor: colors.bg.surface,
            borderColor: colors.border.default,
            borderWidth: isLight ? 1 : 0,
            shadowOpacity: isLight ? 0.08 : 0.35,
          },
        ]}
      >
        {state.routes.map((route, index) => {
          const descriptor = descriptors[route.key];
          if (!descriptor) return null;
          const { options } = descriptor;
          const isFocused = state.index === index;

          const label =
            typeof options.tabBarLabel === 'string'
              ? options.tabBarLabel
              : options.title ?? route.name;

          const onPress = () => {
            const event = emitter.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              void Haptics.selectionAsync().catch(() => {});
              navigateToTab(route.key);
            }
          };

          const onLongPress = () => {
            emitter.emit({
              type: 'tabLongPress',
              target: route.key,
            });
          };

          const activePillBg = isLight ? colors.bg.subtle : 'rgba(255,255,255,0.08)';
          const labelColor = isFocused ? colors.text.primary : colors.text.tertiary;

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
              onPress={onPress}
              onLongPress={onLongPress}
              style={({ pressed }) => [
                styles.tabSlot,
                {
                  backgroundColor: isFocused ? activePillBg : 'transparent',
                  transform: [{ scale: pressed ? 0.95 : 1 }],
                },
              ]}
            >
              {options.tabBarIcon
                ? options.tabBarIcon({
                    focused: isFocused,
                    color: isFocused ? colors.icon.active : colors.text.tertiary,
                    size: 21,
                  })
                : null}
              <Text
                numberOfLines={1}
                style={[
                  styles.tabLabel,
                  {
                    color: labelColor,
                    fontFamily: isFocused ? fontFamilies.sansSemiBold : fontFamilies.sansMedium,
                  },
                ]}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerDock: {
    paddingHorizontal: spacing[4],
    paddingTop: spacing[2],
  },
  capsule: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 28,
    padding: 5,
    gap: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 18,
    elevation: 6,
  },
  tabSlot: {
    flex: 1,
    minHeight: 52,
    borderRadius: radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 6,
  },
  tabLabel: {
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.1,
  },
});
