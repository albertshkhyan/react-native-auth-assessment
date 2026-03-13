import * as SecureStore from 'expo-secure-store';

const KEY_ACCESS_TOKEN = 'secure_storage_access_token';
const KEY_REFRESH_TOKEN = 'secure_storage_refresh_token';

export const secureStorage = {
  async getAccessToken(): Promise<string | null> {
    return SecureStore.getItemAsync(KEY_ACCESS_TOKEN);
  },

  async getRefreshToken(): Promise<string | null> {
    return SecureStore.getItemAsync(KEY_REFRESH_TOKEN);
  },

  async setTokens(accessToken: string, refreshToken: string): Promise<void> {
    await Promise.all([
      SecureStore.setItemAsync(KEY_ACCESS_TOKEN, accessToken),
      SecureStore.setItemAsync(KEY_REFRESH_TOKEN, refreshToken),
    ]);
  },

  async clearTokens(): Promise<void> {
    await Promise.all([
      SecureStore.deleteItemAsync(KEY_ACCESS_TOKEN),
      SecureStore.deleteItemAsync(KEY_REFRESH_TOKEN),
    ]);
  },
};
