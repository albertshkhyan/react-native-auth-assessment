import { useState, useEffect, useCallback } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import {
  recordBackground,
  shouldRequireReauth,
  clearBackgroundTimestamp,
} from './backgroundTracker';
import {
  getBiometricAvailability,
  authenticateWithBiometric,
  type BiometricAvailability,
} from './biometricAuth';

export interface UseBiometricReauthResult {
  requiresReauth: boolean;
  isAuthenticating: boolean;
  biometricAvailable: boolean;
  biometricType: BiometricAvailability['biometricType'];
  authenticate: () => Promise<boolean>;
  unlock: () => void;
}

export function useBiometricReauth(isAuthenticated: boolean): UseBiometricReauthResult {
  const [requiresReauth, setRequiresReauth] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [availability, setAvailability] = useState<BiometricAvailability>({
    available: false,
    biometricType: 'none',
  });

  useEffect(() => {
    getBiometricAvailability().then(setAvailability);
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;

    const handleAppStateChange = (nextState: AppStateStatus): void => {
      if (nextState === 'background') {
        recordBackground();
      }
      if (nextState === 'active') {
        if (shouldRequireReauth() && availability.available) {
          setRequiresReauth(true);
        }
        clearBackgroundTimestamp();
      }
    };

    const subscription = AppState.addEventListener(
      'change',
      handleAppStateChange
    );
    return () => subscription.remove();
  }, [isAuthenticated, availability.available]);

  const authenticate = useCallback(async (): Promise<boolean> => {
    setIsAuthenticating(true);
    try {
      const success = await authenticateWithBiometric();
      if (success) setRequiresReauth(false);
      return success;
    } finally {
      setIsAuthenticating(false);
    }
  }, []);

  const unlock = useCallback(() => {
    setRequiresReauth(false);
  }, []);

  return {
    requiresReauth,
    isAuthenticating,
    biometricAvailable: availability.available,
    biometricType: availability.biometricType,
    authenticate,
    unlock,
  };
}
