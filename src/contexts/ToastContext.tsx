import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { Text, StyleSheet, Animated } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme';

export type ToastType = 'error' | 'success' | 'info';

export interface ToastOptions {
  title?: string;
  type?: ToastType;
  duration?: number;
}

interface ToastState {
  visible: boolean;
  message: string;
  title?: string;
  type: ToastType;
}

interface ToastContextValue {
  showToast: (message: string, options?: ToastOptions) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const TOAST_DURATION_MS = 4000;

export function ToastProvider({ children }: { children: React.ReactNode }): React.ReactElement {
  const [state, setState] = useState<ToastState>({
    visible: false,
    message: '',
    type: 'error',
  });
  const [opacity] = useState(() => new Animated.Value(0));
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  const hideToast = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    Animated.timing(opacity, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => setState((s) => ({ ...s, visible: false })));
  }, [opacity]);

  const showToast = useCallback(
    (message: string, options: ToastOptions = {}) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      const { title, type = 'error', duration = TOAST_DURATION_MS } = options;
      setState({ visible: true, message, title, type });
      opacity.setValue(0);
      Animated.timing(opacity, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }).start();
      timeoutRef.current = setTimeout(hideToast, duration);
    },
    [opacity, hideToast]
  );

  const backgroundColor =
    state.type === 'error'
      ? theme.colors.error
      : state.type === 'success'
        ? theme.colors.success
        : theme.colors.primary;
  const textColor = theme.colors.primaryContrast;

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {state.visible && (
        <Animated.View
          style={[
            styles.toast,
            {
              top: insets.top + 8,
              left: 16 + insets.left,
              right: 16 + insets.right,
              backgroundColor,
              opacity,
            },
          ]}
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
        >
          {state.title ? (
            <Text style={[styles.title, { color: textColor }]} numberOfLines={1}>
              {state.title}
            </Text>
          ) : null}
          <Text style={[styles.message, { color: textColor }]} numberOfLines={3}>
            {state.message}
          </Text>
        </Animated.View>
      )}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return ctx;
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 6,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 2,
  },
  message: {
    fontSize: 14,
    fontWeight: '400',
  },
});
