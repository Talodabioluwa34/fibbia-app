export type ColorModePreference = 'dark' | 'light' | 'system';
export type ResolvedThemeMode = 'dark' | 'light';

export const primitives = {
  brand: {
    50: '#FFF3EB',
    300: '#FFB180',
    400: '#FF9A5C',
    500: '#FF8232',
    600: '#E86E1F',
    700: '#B84700',
    950: '#2B1508',
  },
  neutral: {
    0: '#FFFFFF',
    50: '#F7F5F2',
    100: '#EFECE7',
    200: '#DFDBD5',
    300: '#C7C1B8',
    500: '#9A9185',
    600: '#524D46',
    700: '#3F3F46',
    750: '#2A2A2F',
    800: '#18181B',
    900: '#121214',
    950: '#0A0A0B',
  },
  bone: {
    50: '#F6F3EF',
    200: '#CFC8BE',
  },
  ink: {
    light: '#141311',
  },
  status: {
    light: {
      successInk: '#126E42',
      successBg: '#EAF6EF',
      warningInk: '#8A5D00',
      warningBg: '#FDF6DF',
      dangerInk: '#C42B2B',
      dangerBg: '#FDECEC',
      infoInk: '#1E5FA8',
      infoBg: '#EDF4FC',
    },
    dark: {
      successInk: '#34C77B',
      successBg: '#11291D',
      warningInk: '#E3B341',
      warningBg: '#282110',
      dangerInk: '#F47A7A',
      dangerBg: '#2E1618',
      infoInk: '#6AA9F7',
      infoBg: '#132033',
    },
  },
} as const;

export interface SemanticColors {
  bg: {
    canvas: string;
    surface: string;
    surfaceElevated: string;
    subtle: string;
    brand: string;
    brandPressed: string;
    brandSubtle: string;
    scrim: string;
    privacyVeil: string;
  };
  text: {
    primary: string;
    secondary: string;
    tertiary: string;
    placeholder: string;
    onBrand: string;
    brand: string;
    danger: string;
  };
  border: {
    default: string;
    input: string;
    brandEdge: string;
    strong: string;
    focus: string;
  };
  icon: {
    default: string;
    active: string;
  };
  status: {
    successInk: string;
    successBg: string;
    warningInk: string;
    warningBg: string;
    dangerInk: string;
    dangerBg: string;
    infoInk: string;
    infoBg: string;
  };
}

export const darkColors: SemanticColors = {
  bg: {
    canvas: primitives.neutral[950],
    surface: '#131316',
    surfaceElevated: '#1C1C21',
    subtle: '#232329',
    brand: primitives.brand[500],
    brandPressed: primitives.brand[600],
    brandSubtle: primitives.brand[950],
    scrim: 'rgba(0,0,0,0.68)',
    privacyVeil: primitives.neutral[950],
  },
  text: {
    primary: primitives.bone[50],
    secondary: primitives.bone[200],
    tertiary: primitives.neutral[500],
    placeholder: '#63636D',
    onBrand: primitives.neutral[950],
    brand: primitives.brand[500],
    danger: primitives.status.dark.dangerInk,
  },
  border: {
    default: primitives.neutral[750],
    input: '#6B6B75',
    brandEdge: 'transparent',
    strong: primitives.neutral[700],
    focus: primitives.brand[500],
  },
  icon: {
    default: primitives.neutral[500],
    active: primitives.brand[500],
  },
  status: primitives.status.dark,
};

export const lightColors: SemanticColors = {
  bg: {
    canvas: '#F6F4F0',
    surface: primitives.neutral[0],
    surfaceElevated: primitives.neutral[0],
    subtle: '#EDEAE4',
    brand: primitives.brand[500],
    brandPressed: primitives.brand[600],
    brandSubtle: primitives.brand[50],
    scrim: 'rgba(10,10,11,0.45)',
    privacyVeil: primitives.neutral[950],
  },
  text: {
    primary: primitives.ink.light,
    secondary: primitives.neutral[600],
    tertiary: primitives.neutral[600],
    placeholder: '#9E978E',
    onBrand: primitives.neutral[950],
    brand: primitives.brand[700],
    danger: primitives.status.light.dangerInk,
  },
  border: {
    default: primitives.neutral[200],
    input: '#8C857C',
    brandEdge: 'transparent',
    strong: primitives.neutral[300],
    focus: primitives.brand[700],
  },
  icon: {
    default: primitives.neutral[600],
    active: primitives.brand[700],
  },
  status: primitives.status.light,
};

export interface SemanticElevations {
  card: string;
  floating: string;
  fab: string;
  sheet: string;
  tile: string;
}

export const elevations: Record<ResolvedThemeMode, SemanticElevations> = {
  light: {
    card: '0 1px 2px rgba(20, 19, 17, 0.04), 0 8px 20px -6px rgba(20, 19, 17, 0.07)',
    floating: '0 4px 12px -2px rgba(20, 19, 17, 0.06), 0 14px 32px -6px rgba(20, 19, 17, 0.1)',
    fab: '0 6px 16px -2px rgba(232, 110, 31, 0.28), 0 14px 28px -6px rgba(20, 19, 17, 0.16)',
    sheet: '0 -8px 30px -6px rgba(20, 19, 17, 0.12)',
    tile: '0 3px 10px -2px rgba(20, 19, 17, 0.12)',
  },
  dark: {
    card: 'inset 0 1px 0 rgba(255, 255, 255, 0.05), 0 6px 18px -4px rgba(0, 0, 0, 0.45)',
    floating: 'inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 12px 32px -4px rgba(0, 0, 0, 0.6)',
    fab: 'inset 0 1px 0 rgba(255, 255, 255, 0.24), 0 8px 22px -4px rgba(255, 130, 50, 0.34), 0 12px 24px rgba(0, 0, 0, 0.5)',
    sheet: 'inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 -10px 36px rgba(0, 0, 0, 0.65)',
    tile: 'inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 4px 12px rgba(0, 0, 0, 0.4)',
  },
};

export const spacing = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  12: 48,
} as const;

export const sizes = {
  touchMin: 48,
  rowMin: 56,
  input: 48,
  button: 48,
  keypadKey: 64,
  tabBar: 60,
} as const;

export const radius = {
  xs: 6,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const fontFamilies = {
  sansRegular: 'PlusJakartaSans_400Regular',
  sansMedium: 'PlusJakartaSans_500Medium',
  sansSemiBold: 'PlusJakartaSans_600SemiBold',
  sansBold: 'PlusJakartaSans_700Bold',
  monoRegular: 'JetBrainsMono_400Regular',
  monoMedium: 'JetBrainsMono_500Medium',
} as const;

export const typography = {
  wordmark: {
    fontFamily: fontFamilies.sansBold,
    fontSize: 46,
    lineHeight: 52,
    letterSpacing: -1.38,
  },
  display: {
    fontFamily: fontFamilies.sansBold,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.56,
  },
  title: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 20,
    lineHeight: 25,
    letterSpacing: -0.2,
  },
  section: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 16,
    lineHeight: 22,
    letterSpacing: 0,
  },
  body: {
    fontFamily: fontFamilies.sansRegular,
    fontSize: 15,
    lineHeight: 22,
    letterSpacing: 0,
  },
  bodyStrong: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 15,
    lineHeight: 22,
    letterSpacing: 0,
  },
  monoSecret: {
    fontFamily: fontFamilies.monoMedium,
    fontSize: 15,
    lineHeight: 22,
    letterSpacing: 0.3,
    fontVariant: ['tabular-nums'] as ['tabular-nums'],
  },
  label: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0,
  },
  caption: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.12,
  },
} as const;
