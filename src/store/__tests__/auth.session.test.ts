import * as SecureStore from 'expo-secure-store';
import {
  getStoredTokens,
  setStoredTokens,
  clearStoredTokens,
} from '../auth.session';

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

describe('auth.session', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (SecureStore.getItemAsync as jest.Mock).mockResolvedValue(null);
    (SecureStore.setItemAsync as jest.Mock).mockResolvedValue(undefined);
    (SecureStore.deleteItemAsync as jest.Mock).mockResolvedValue(undefined);
  });

  describe('getStoredTokens', () => {
    it('returns both tokens when present', async () => {
      (SecureStore.getItemAsync as jest.Mock)
        .mockImplementation((key: string) =>
          Promise.resolve(
            key.includes('access') ? 'access-token' : 'refresh-token'
          )
        );
      const result = await getStoredTokens();
      expect(result).toEqual({
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
      });
      expect(SecureStore.getItemAsync).toHaveBeenCalledTimes(2);
    });

    it('returns null tokens when storage is empty', async () => {
      (SecureStore.getItemAsync as jest.Mock).mockResolvedValue(null);
      const result = await getStoredTokens();
      expect(result).toEqual({
        accessToken: null,
        refreshToken: null,
      });
    });
  });

  describe('setStoredTokens', () => {
    it('persists access and refresh token to secure storage', async () => {
      await setStoredTokens('new-access', 'new-refresh');
      expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
        'secure_storage_access_token',
        'new-access'
      );
      expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
        'secure_storage_refresh_token',
        'new-refresh'
      );
      expect(SecureStore.setItemAsync).toHaveBeenCalledTimes(2);
    });
  });

  describe('clearStoredTokens', () => {
    it('removes both tokens from secure storage', async () => {
      await clearStoredTokens();
      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith(
        'secure_storage_access_token'
      );
      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith(
        'secure_storage_refresh_token'
      );
      expect(SecureStore.deleteItemAsync).toHaveBeenCalledTimes(2);
    });
  });
});
