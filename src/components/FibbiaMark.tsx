import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/ThemeContext';

interface FibbiaMarkProps {
  presentation?: 'tile' | 'glyph';
  size?: number;
}

export function FibbiaMark({ presentation = 'tile', size = 80 }: FibbiaMarkProps) {
  const { colors } = useTheme();
  const claspW = presentation === 'tile' ? Math.round(size * 0.5) : size;
  const claspH = Math.round(claspW * (28 / 40));

  const svg = (
    <Svg width={claspW} height={claspH} viewBox="0 0 40 28" fill="none">
      <Rect
        x={2}
        y={2}
        width={36}
        height={24}
        rx={6}
        stroke={colors.icon.active}
        strokeWidth={4}
      />
      <Rect x={24} y={12} width={16} height={4} rx={2} fill={colors.icon.active} />
    </Svg>
  );

  if (presentation === 'glyph') {
    return (
      <View
        accessible
        accessibilityLabel="Fibbia clasp emblem"
        style={{ width: claspW, height: claspH, alignItems: 'center', justifyContent: 'center' }}
      >
        {svg}
      </View>
    );
  }

  return (
    <View
      accessible
      accessibilityLabel="Fibbia vault emblem"
      style={[
        styles.tile,
        {
          width: size,
          height: size,
          borderRadius: Math.round(size * 0.25) || radius.xl,
          backgroundColor: colors.bg.surface,
          borderColor: colors.border.default,
        },
      ]}
    >
      {svg}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
