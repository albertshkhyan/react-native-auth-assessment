import { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useTheme } from '../theme';
import type { Theme } from '../theme';
import { useAuthStore } from '../store/authStore';
import type { BiometricAvailability } from './biometricAuth';

interface BiometricGateProps {
  children: React.ReactNode;
  requiresReauth: boolean;
  isAuthenticating: boolean;
  biometricAvailable: boolean;
  biometricType: BiometricAvailability['biometricType'];
  onAuthenticate: () => Promise<boolean>;
  onUnlock: () => void;
}

const PROMPT_LABEL: Record<string, string> = {
  facial: 'Face ID',
  fingerprint: 'Touch ID',
  iris: 'Iris',
  none: 'Biometric',
};

export function BiometricGate({
  children,
  requiresReauth,
  isAuthenticating,
  biometricAvailable,
  biometricType,
  onAuthenticate,
  onUnlock,
}: BiometricGateProps): React.ReactElement {
  const theme = useTheme();
  const logout = useAuthStore((s) => s.logout);
  const hasTriggered = useRef(false);

  useEffect(() => {
    if (!requiresReauth || !biometricAvailable || hasTriggered.current) return;
    hasTriggered.current = true;
    onAuthenticate();
  }, [requiresReauth, biometricAvailable, onAuthenticate]);

  useEffect(() => {
    if (!requiresReauth) hasTriggered.current = false;
  }, [requiresReauth]);

  const handleLogout = (): void => {
    onUnlock();
    logout();
  };

  if (!requiresReauth) return <>{children}</>;

  const label = PROMPT_LABEL[biometricType] ?? PROMPT_LABEL.none;
  const styles = createStyles(theme);

  return (
    <View style={styles.overlay}>
      <View style={styles.card}>
        {isAuthenticating ? (
          <ActivityIndicator size="large" color={theme.colors.primary} />
        ) : (
          <>
            <Text style={styles.title}>Unlock with {label}</Text>
            <Text style={styles.subtitle}>
              For your security, please authenticate to continue.
            </Text>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() => onAuthenticate()}
              disabled={isAuthenticating}
            >
              <Text style={styles.primaryButtonText}>Try again</Text>
            </TouchableOpacity>
          </>
        )}
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          disabled={isAuthenticating}
        >
          <Text style={styles.logoutButtonText}>Log out</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    overlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: theme.colors.background,
      justifyContent: 'center',
      alignItems: 'center',
      padding: theme.spacing.xl,
      zIndex: 1000,
    },
    card: {
      width: '100%',
      maxWidth: 320,
      backgroundColor: theme.colors.surface,
      borderRadius: theme.borderRadius.lg,
      padding: theme.spacing.xl,
      alignItems: 'center',
      ...theme.shadows.md,
    },
    title: {
      fontSize: theme.typography.fontSizes.xl,
      fontWeight: theme.typography.fontWeights.semibold,
      color: theme.colors.text,
      marginBottom: theme.spacing.sm,
      textAlign: 'center',
    },
    subtitle: {
      fontSize: theme.typography.fontSizes.sm,
      color: theme.colors.textSecondary,
      marginBottom: theme.spacing.xl,
      textAlign: 'center',
    },
    primaryButton: {
      backgroundColor: theme.colors.primary,
      paddingVertical: theme.spacing.md,
      paddingHorizontal: theme.spacing.xl,
      borderRadius: theme.borderRadius.md,
      minHeight: theme.layout.buttonMinHeight,
      justifyContent: 'center',
      width: '100%',
      marginBottom: theme.spacing.md,
    },
    primaryButtonText: {
      color: theme.colors.primaryContrast,
      fontSize: theme.typography.fontSizes.md,
      fontWeight: theme.typography.fontWeights.semibold,
      textAlign: 'center',
    },
    logoutButton: {
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.md,
    },
    logoutButtonText: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSizes.sm,
    },
  });
}
