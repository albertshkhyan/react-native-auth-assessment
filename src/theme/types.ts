export type ThemeMode = 'light' | 'dark' | 'system';

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceElevated: string;
  primary: string;
  primaryContrast: string;
  text: string;
  textSecondary: string;
  border: string;
  borderSubtle: string;
  error: string;
  errorContrast: string;
  success: string;
  warning: string;
  link: string;
  placeholder: string;
  authScreenBackground: string;
  authTitle: string;
  authTagline: string;
  authLabel: string;
  authInputBorder: string;
  authInputBackground: string;
  authButtonPrimary: string;
  authButtonSecondary: string;
  authLink: string;
  authFooterText: string;
  productsScreenBackground: string;
  productCardBackground: string;
  productCardBorder: string;
  productTitle: string;
  productCategory: string;
  productPrice: string;
  skeletonPlaceholder: string;
}

export interface ThemeSpacing {
  xxs: number;
  xs: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
  xxl: number;
}

export interface ThemeBorderRadius {
  none: number;
  xs: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
  full: number;
}

export interface ThemeTypography {
  fontSizes: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
  };
  lineHeights: {
    tight: number;
    normal: number;
    relaxed: number;
    loose: number;
  };
  fontWeights: {
    regular: '400';
    medium: '500';
    semibold: '600';
    bold: '700';
  };
}

export interface ThemeShadow {
  shadowColor: string;
  shadowOffset: { width: number; height: number };
  shadowOpacity: number;
  shadowRadius: number;
  elevation: number;
}

export interface ThemeShadows {
  none: ThemeShadow;
  sm: ThemeShadow;
  md: ThemeShadow;
  lg: ThemeShadow;
}

export interface ThemeLayout {
  screenPaddingHorizontal: number;
  screenPaddingVertical: number;
  contentMaxWidth: number;
  inputMinHeight: number;
  buttonMinHeight: number;
}

export interface Theme {
  colors: ThemeColors;
  spacing: ThemeSpacing;
  borderRadius: ThemeBorderRadius;
  typography: ThemeTypography;
  shadows: ThemeShadows;
  layout: ThemeLayout;
  isDark: boolean;
}
