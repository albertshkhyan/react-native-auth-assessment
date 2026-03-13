import { useCallback, useRef, useState, useEffect } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import * as Network from 'expo-network';
import type { NetworkState } from 'expo-network';
import { logger } from '../utils/logger';

export interface UseNetworkStatusResult {
  isOnline: boolean;
  refetchNetworkStatus: () => Promise<void>;
}

function deriveConnected(state: NetworkState): boolean {
  if (state.isConnected != null) return state.isConnected;
  if (state.isInternetReachable != null) return state.isInternetReachable;
  return false;
}

export function useNetworkStatus(): UseNetworkStatusResult {
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const refetchRef = useRef<() => Promise<void>>(async () => {});

  useEffect(() => {
    const handleState = (state: NetworkState): void => {
      const connected = deriveConnected(state);
      setIsOnline((prev) => {
        if (prev !== connected && __DEV__) {
          logger.info(`[NETWORK] isOnline ${prev} -> ${connected}`);
        }
        return connected;
      });
    };

    const refetch = async (): Promise<void> => {
      try {
        const state = await Network.getNetworkStateAsync();
        handleState(state);
      } catch (e) {
        logger.warn('[NETWORK] refetch failed', e);
      }
    };

    refetchRef.current = refetch;

    const onAppStateChange = (nextState: AppStateStatus): void => {
      if (nextState === 'active') refetch();
    };

    let subscription: { remove: () => void } | undefined;
    try {
      subscription = Network.addNetworkStateListener(handleState);
      refetch();
      const appSub = AppState.addEventListener('change', onAppStateChange);
      return () => {
        subscription?.remove();
        appSub.remove();
      };
    } catch (e) {
      logger.error(e);
      return () => subscription?.remove();
    }
  }, []);

  const refetchNetworkStatus = useCallback((): Promise<void> => {
    return refetchRef.current();
  }, []);

  return { isOnline, refetchNetworkStatus };
}
