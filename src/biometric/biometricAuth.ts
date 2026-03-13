import * as LocalAuthentication from 'expo-local-authentication';
import { logger } from '../utils/logger';
import { BIOMETRIC_PROMPT_MESSAGE } from './constants';

export interface BiometricAvailability {
  available: boolean;
  biometricType: 'fingerprint' | 'facial' | 'iris' | 'none';
}

export async function getBiometricAvailability(): Promise<BiometricAvailability> {
  const [hasHardware, isEnrolled, types] = await Promise.all([
    LocalAuthentication.hasHardwareAsync(),
    LocalAuthentication.isEnrolledAsync(),
    LocalAuthentication.supportedAuthenticationTypesAsync(),
  ]);
  const available = hasHardware && isEnrolled;
  const biometricType =
    types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)
      ? 'facial'
      : types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)
        ? 'fingerprint'
        : types.includes(LocalAuthentication.AuthenticationType.IRIS)
          ? 'iris'
          : 'none';
  return { available, biometricType };
}

export async function authenticateWithBiometric(): Promise<boolean> {
  const { available } = await getBiometricAvailability();
  if (!available) return false;
  try {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: BIOMETRIC_PROMPT_MESSAGE,
      fallbackLabel: 'Use passcode',
    });
    return result.success;
  } catch (e) {
    logger.error(e);
    return false;
  }
}
