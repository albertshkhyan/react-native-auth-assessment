import { useContext } from 'react';
import { ThemeContext } from './ThemeProvider';
import type { Theme, ThemeMode } from './types';

export function useTheme(): Theme {
  const context = useContext(ThemeContext);
  if (context === null) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context.theme;
}

export function useThemeMode(): {
  theme: Theme;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
} {
  const context = useContext(ThemeContext);
  if (context === null) {
    throw new Error('useThemeMode must be used within a ThemeProvider');
  }
  return {
    theme: context.theme,
    themeMode: context.themeMode,
    setThemeMode: context.setThemeMode,
  };
}
