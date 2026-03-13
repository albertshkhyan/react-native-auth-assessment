import type {
  ThemeBorderRadius,
  ThemeLayout,
  ThemeShadows,
  ThemeSpacing,
  ThemeTypography,
} from './types';

export const spacing: ThemeSpacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const borderRadius: ThemeBorderRadius = {
  none: 0,
  xs: 2,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
};

export const typography: ThemeTypography = {
  fontSizes: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
  },
  lineHeights: {
    tight: 1.2,
    normal: 1.4,
    relaxed: 1.5,
    loose: 1.75,
  },
  fontWeights: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
};

export const layout: ThemeLayout = {
  screenPaddingHorizontal: 24,
  screenPaddingVertical: 24,
  contentMaxWidth: 480,
  inputMinHeight: 48,
  buttonMinHeight: 48,
};

export function createShadows(
  shadowColor: string,
  opts?: { smOpacity?: number; mdOpacity?: number; lgOpacity?: number }
): ThemeShadows {
  const {
    smOpacity = 0.08,
    mdOpacity = 0.12,
    lgOpacity = 0.16,
  } = opts ?? {};
  return {
    none: {
      shadowColor: 'transparent',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0,
      shadowRadius: 0,
      elevation: 0,
    },
    sm: {
      shadowColor,
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: smOpacity,
      shadowRadius: 2,
      elevation: 2,
    },
    md: {
      shadowColor,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: mdOpacity,
      shadowRadius: 4,
      elevation: 4,
    },
    lg: {
      shadowColor,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: lgOpacity,
      shadowRadius: 8,
      elevation: 8,
    },
  };
}
