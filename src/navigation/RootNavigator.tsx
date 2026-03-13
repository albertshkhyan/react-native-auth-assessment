import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuthStore } from '../store/authStore';
import { SplashScreen } from '../components/SplashScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { RegisterScreen } from '../screens/RegisterScreen';
import { ProductsScreen } from '../screens/ProductsScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { BiometricGate, useBiometricReauth } from '../biometric';
import type { AuthStackParamList, AppStackParamList } from './types';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const AppStack = createNativeStackNavigator<AppStackParamList>();

function ProtectedAppStack(): React.ReactElement {
  const {
    requiresReauth,
    isAuthenticating,
    biometricAvailable,
    biometricType,
    authenticate,
    unlock,
  } = useBiometricReauth(true);

  return (
    <BiometricGate
      requiresReauth={requiresReauth}
      isAuthenticating={isAuthenticating}
      biometricAvailable={biometricAvailable}
      biometricType={biometricType}
      onAuthenticate={authenticate}
      onUnlock={unlock}
    >
      <AppStack.Navigator screenOptions={{ headerShown: false }}>
        <AppStack.Screen name="Products" component={ProductsScreen} />
        <AppStack.Screen name="Settings" component={SettingsScreen} />
      </AppStack.Navigator>
    </BiometricGate>
  );
}

export function RootNavigator(): React.ReactElement {
  const { user, isHydrated } = useAuthStore();

  if (!isHydrated) {
    return <SplashScreen />;
  }

  if (!user) {
    return (
      <AuthStack.Navigator screenOptions={{ headerShown: false }}>
        <AuthStack.Screen name="Login" component={LoginScreen} />
        <AuthStack.Screen name="Register" component={RegisterScreen} />
      </AuthStack.Navigator>
    );
  }

  return <ProtectedAppStack />;
}
