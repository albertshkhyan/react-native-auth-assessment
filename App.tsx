import { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAuthStore, initAuthClient } from './src/store/authStore';
import { RootNavigator } from './src/navigation/RootNavigator';
import { ThemeProvider } from './src/theme';
import { ToastProvider } from './src/contexts/ToastContext';

export default function App(): React.ReactElement {
  const hydrate = useAuthStore((s) => s.hydrate);

  useEffect(() => {
    initAuthClient();
    hydrate();
  }, [hydrate]);

  return (
    <SafeAreaProvider>
      <ThemeProvider defaultMode="system">
        <ToastProvider>
          <NavigationContainer>
            <RootNavigator />
          </NavigationContainer>
        </ToastProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
