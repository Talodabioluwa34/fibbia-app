import React, { useEffect, useMemo } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';

const COLS = 11;
const ROWS = 7;

type TileRole = 'ambient' | 'clasp' | 'prong';

const KEYED_CLASP_TILES = new Set([
  // Top & bottom rounded clasp rails (cols 3..7, rows 1 & 5)
  '1,3', '1,4', '1,5', '1,6', '1,7',
  '5,3', '5,4', '5,5', '5,6', '5,7',
  // Side walls (cols 2 & 8, rows 2..4)
  '2,2', '3,2', '4,2',
  '2,8', '3,8', '4,8',
]);

const PRONG_TILES = new Set([
  // Centered right locking prong (row 3, cols 6..8)
  '3,6', '3,7', '3,8',
]);

function getTileRole(r: number, c: number): TileRole {
  const key = `${r},${c}`;
  if (PRONG_TILES.has(key)) return 'prong';
  if (KEYED_CLASP_TILES.has(key)) return 'clasp';
  return 'ambient';
}

function getAmbientWeight(r: number, c: number): number {
  const cr = (ROWS - 1) / 2;
  const cc = (COLS - 1) / 2;
  const dx = (c - cc) / (COLS / 2);
  const dy = (r - cr) / (ROWS / 2);
  const dist = Math.sqrt(dx * dx + dy * dy);
  return Math.max(0.06, Math.min(0.65, 0.7 - dist * 0.56));
}

export function VaultMatrixHero() {
  const { colors, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';

  const waveValues = useMemo(
    () => Array.from({ length: 4 }, () => new Animated.Value(0)),
    [],
  );
  const revealAnim = useMemo(() => new Animated.Value(0), []);

  useEffect(() => {
    let mounted = true;
    const loops: Animated.CompositeAnimation[] = [];

    const startMotion = async () => {
      const reduced = await AccessibilityInfo.isReduceMotionEnabled().catch(() => false);
      if (!mounted) return;

      if (reduced) {
        revealAnim.setValue(1);
        waveValues.forEach((v) => v.setValue(0.35));
        return;
      }

      Animated.timing(revealAnim, {
        toValue: 1,
        duration: 460,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();

      waveValues.forEach((val, idx) => {
        const anim = Animated.loop(
          Animated.sequence([
            Animated.delay(idx * 340),
            Animated.timing(val, {
              toValue: 1,
              duration: 1500,
              easing: Easing.inOut(Easing.sin),
              useNativeDriver: true,
            }),
            Animated.timing(val, {
              toValue: 0,
              duration: 1500,
              easing: Easing.inOut(Easing.sin),
              useNativeDriver: true,
            }),
          ]),
        );
        loops.push(anim);
        anim.start();
      });
    };

    void startMotion();

    return () => {
      mounted = false;
      loops.forEach((l) => l.stop());
    };
  }, [revealAnim, waveValues]);

  return (
    <View
      accessible
      accessibilityLabel="Fibbia cryptographic tile matrix"
      style={styles.grid}
    >
      {Array.from({ length: ROWS }, (_, r) => (
        <View key={r} style={styles.row}>
          {Array.from({ length: COLS }, (_, c) => {
            const role = getTileRole(r, c);
            const band = (r + c) % 4;
            const ambientBase = getAmbientWeight(r, c);

            if (role === 'prong') {
              return (
                <Animated.View
                  key={c}
                  style={[
                    styles.cell,
                    {
                      backgroundColor: colors.icon.active,
                      opacity: revealAnim,
                    },
                  ]}
                />
              );
            }

            if (role === 'clasp') {
              return (
                <Animated.View
                  key={c}
                  style={[
                    styles.cell,
                    {
                      backgroundColor: colors.text.primary,
                      opacity: revealAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.15, isLight ? 0.92 : 0.95],
                      }),
                    },
                  ]}
                />
              );
            }

            const waveOpacity = waveValues[band]!.interpolate({
              inputRange: [0, 1],
              outputRange: [ambientBase * 0.42, ambientBase * 0.95],
            });

            return (
              <Animated.View
                key={c}
                style={[
                  styles.cell,
                  {
                    backgroundColor: isLight ? colors.border.strong : colors.border.default,
                    opacity: waveOpacity,
                  },
                ]}
              />
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  row: {
    flexDirection: 'row',
    gap: 7,
  },
  cell: {
    width: 21,
    height: 21,
    borderRadius: 6,
  },
});
