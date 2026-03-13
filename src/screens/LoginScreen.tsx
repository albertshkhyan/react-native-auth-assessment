import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAuthStore } from '../store/authStore';
import { getApiErrorMessage } from '../utils/getApiErrorMessage';
import { useToast } from '../contexts/ToastContext';
import { useTheme } from '../theme';
import type { Theme } from '../theme';
import type { AuthStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props): React.ReactElement {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const styles = createStyles(theme);
  const { showToast } = useToast();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const login = useAuthStore((s) => s.login);

  const handleLogin = async (): Promise<void> => {
    if (!username.trim() || !password) {
      setError('Username and password are required');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await login(username.trim(), password);
    } catch (e) {
      const message = getApiErrorMessage(e);
      setError(message);
      showToast(message, { title: 'Login failed', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: 32 + insets.top,
            paddingBottom: 32 + insets.bottom,
            paddingLeft: 24 + insets.left,
            paddingRight: 24 + insets.right,
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>SecureShop</Text>
          <Text style={styles.tagline}>Sign in to your account</Text>
          <Text style={styles.demoHint}>
            Demo: username emilys, password emilyspass
          </Text>
        </View>
        <View style={styles.form}>
          <Text style={styles.label}>Username</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your username"
            placeholderTextColor={theme.colors.placeholder}
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            autoCorrect={false}
            editable={!loading}
          />
          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your password"
            placeholderTextColor={theme.colors.placeholder}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            editable={!loading}
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <View style={styles.buttonLoading}>
                <ActivityIndicator
                  size="small"
                  color={theme.colors.primaryContrast}
                  style={styles.buttonSpinner}
                />
                <Text style={styles.buttonText}>Signing in...</Text>
              </View>
            ) : (
              <Text style={styles.buttonText}>Login</Text>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.linkWrap}
            onPress={() => navigation.navigate('Register')}
            disabled={loading}
          >
            <Text style={styles.linkText}>Create an account</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function createStyles(theme: Theme) {
  const c = theme.colors;
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: c.authScreenBackground,
    },
    scrollContent: {
      flexGrow: 1,
      justifyContent: 'center',
    },
    header: {
      alignItems: 'center',
      marginBottom: 32,
    },
    title: {
      fontSize: 28,
      fontWeight: '700',
      color: c.authTitle,
      marginBottom: 8,
    },
    tagline: {
      fontSize: 16,
      fontWeight: '400',
      color: c.authTagline,
    },
    demoHint: {
      marginTop: 12,
      fontSize: 13,
      fontWeight: '400',
      color: c.authTagline,
      textAlign: 'center',
      opacity: 0.9,
    },
    form: {
      gap: 10,
    },
    label: {
      fontSize: 14,
      fontWeight: '500',
      color: c.authLabel,
      marginBottom: 2,
    },
    input: {
      borderWidth: 1,
      borderColor: c.authInputBorder,
      borderRadius: 10,
      paddingHorizontal: 16,
      paddingVertical: 14,
      fontSize: 16,
      backgroundColor: c.authInputBackground,
    },
    error: {
      color: c.error,
      fontSize: 14,
    },
    button: {
      backgroundColor: c.authButtonPrimary,
      paddingVertical: 14,
      borderRadius: 10,
      alignItems: 'center',
      marginTop: 8,
    },
    buttonDisabled: {
      opacity: 0.8,
    },
    buttonLoading: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
    },
    buttonSpinner: {
      marginRight: 10,
    },
    buttonText: {
      color: c.primaryContrast,
      fontSize: 16,
      fontWeight: '700',
    },
    linkWrap: {
      alignItems: 'center',
      paddingVertical: 16,
    },
    linkText: {
      color: c.authLink,
      fontSize: 15,
      fontWeight: '400',
    },
  });
}
