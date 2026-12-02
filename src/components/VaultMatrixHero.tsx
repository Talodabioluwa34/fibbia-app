import React, { useEffect, useMemo } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';

const COLS = 11;
const ROWS = 7;
const BAND_COUNT = 6;

type TileRole = 'ambient' | 'clasp' | 'prong';

const KEYED_CLASP_TILES = new Set([
  '1,3', '1,4', '1,5', '1,6', '1,7',
  '5,3', '5,4', '5,5', '5,6', '5,7',
  '2,2', '3,2', '4,2',
  '2,8', '4,8',
]);

const PRONG_TILES = new Set(['3,6', '3,7', '3,8']);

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
  return Math.max(0.24, Math.min(1, 1.0 - dist * 0.56));
}

export function VaultMatrixHero() {
  const { colors, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';

  const bandValues = useMemo(
    () => Array.from({ length: BAND_COUNT }, () => new Animated.Value(0)),
    [],
  );
  const prongPulse = useMemo(() => new Animated.Value(0), []);

  useEffect(() => {
    let active = true;
    const timeouts: ReturnType<typeof setTimeout>[] = [];
    const loops: Animated.CompositeAnimation[] = [];

    const runAnimations = async () => {
      const reduced = await AccessibilityInfo.isReduceMotionEnabled().catch(() => false);
      if (!active) return;

      if (reduced) {
        bandValues.forEach((v) => v.setValue(0.45));
        prongPulse.setValue(1);
        return;
      }

      bandValues.forEach((val, idx) => {
        const loop = Animated.loop(
          Animated.sequence([
            Animated.timing(val, {
              toValue: 1,
              duration: 900,
              easing: Easing.inOut(Easing.sin),
              useNativeDriver: true,
            }),
            Animated.timing(val, {
              toValue: 0,
              duration: 900,
              easing: Easing.inOut(Easing.sin),
              useNativeDriver: true,
            }),
          ]),
        );
        loops.push(loop);
        const t = setTimeout(() => {
          if (active) loop.start();
        }, idx * 210);
        timeouts.push(t);
      });

      const pLoop = Animated.loop(
        Animated.sequence([
          Animated.timing(prongPulse, {
            toValue: 1,
            duration: 1100,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(prongPulse, {
            toValue: 0,
            duration: 1100,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ]),
      );
      loops.push(pLoop);
      pLoop.start();
    };

    void runAnimations();

    return () => {
      active = false;
      timeouts.forEach((t) => clearTimeout(t));
      loops.forEach((l) => l.stop());
    };
  }, [bandValues, prongPulse]);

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
            const band = (r + c) % BAND_COUNT;
            const waveVal = bandValues[band]!;
            const ambientWeight = getAmbientWeight(r, c);

            if (role === 'prong') {
              const opacity = prongPulse.interpolate({
                inputRange: [0, 1],
                outputRange: [0.62, 1],
              });
              const scale = prongPulse.interpolate({
                inputRange: [0, 1],
                outputRange: [0.91, 1.05],
              });

              return (
                <Animated.View
                  key={c}
                  style={[
                    styles.cell,
                    {
                      backgroundColor: colors.icon.active,
                      opacity,
                      transform: [{ scale }],
                    },
                  ]}
                />
              );
            }

            if (role === 'clasp') {
              const opacity = waveVal.interpolate({
                inputRange: [0, 1],
                outputRange: [isLight ? 0.78 : 0.76, 1],
              });
              const scale = waveVal.interpolate({
                inputRange: [0, 1],
                outputRange: [0.95, 1.02],
              });

              return (
                <Animated.View
                  key={c}
                  style={[
                    styles.cell,
                    {
                      backgroundColor: colors.text.primary,
                      opacity,
                      transform: [{ scale }],
                    },
                  ]}
                />
              );
            }

            const opacity = waveVal.interpolate({
              inputRange: [0, 1],
              outputRange: [ambientWeight * 0.16, ambientWeight * 0.88],
            });
            const scale = waveVal.interpolate({
              inputRange: [0, 1],
              outputRange: [0.84, 1],
            });

            return (
              <Animated.View
                key={c}
                style={[
                  styles.cell,
                  {
                    backgroundColor: colors.border.strong,
                    opacity,
                    transform: [{ scale }],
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
