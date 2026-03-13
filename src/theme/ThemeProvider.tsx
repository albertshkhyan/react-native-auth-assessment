import React, { useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { lightTheme } from './light';
import { darkTheme } from './dark';
import type { Theme, ThemeMode } from './types';

interface ThemeContextValue {
  theme: Theme;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
}

export const ThemeContext = React.createContext<ThemeContextValue | null>(null);

function resolveTheme(
  mode: ThemeMode,
  systemScheme: string | null
): Theme {
  if (mode === 'light') return lightTheme;
  if (mode === 'dark') return darkTheme;
  return systemScheme === 'dark' ? darkTheme : lightTheme;
}

interface ThemeProviderProps {
  children: React.ReactNode;
  defaultMode?: ThemeMode;
}

export function ThemeProvider({
  children,
  defaultMode = 'system',
}: ThemeProviderProps): React.ReactElement {
  const systemScheme = useColorScheme();
  const [themeMode, setThemeMode] = useState<ThemeMode>(defaultMode);

  const value = useMemo<ThemeContextValue>(() => {
    const theme = resolveTheme(themeMode, systemScheme);
    return {
      theme,
      themeMode,
      setThemeMode,
    };
  }, [themeMode, systemScheme]);

  return (
    <ThemeContext.Provider value={value}>
      <StatusBar style={value.theme.isDark ? 'light' : 'dark'} />
      {children}
    </ThemeContext.Provider>
  );
}
