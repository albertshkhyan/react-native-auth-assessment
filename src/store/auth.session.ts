import * as SecureStore from 'expo-secure-store';

const KEY_ACCESS_TOKEN = 'secure_storage_access_token';
const KEY_REFRESH_TOKEN = 'secure_storage_refresh_token';

export interface StoredTokens {
  accessToken: string | null;
  refreshToken: string | null;
}

export async function getStoredTokens(): Promise<StoredTokens> {
  const [accessToken, refreshToken] = await Promise.all([
    SecureStore.getItemAsync(KEY_ACCESS_TOKEN),
    SecureStore.getItemAsync(KEY_REFRESH_TOKEN),
  ]);
  return { accessToken, refreshToken };
}

export async function setStoredTokens(
  accessToken: string,
  refreshToken: string
): Promise<void> {
  await Promise.all([
    SecureStore.setItemAsync(KEY_ACCESS_TOKEN, accessToken),
    SecureStore.setItemAsync(KEY_REFRESH_TOKEN, refreshToken),
  ]);
}

export async function clearStoredTokens(): Promise<void> {
  await Promise.all([
    SecureStore.deleteItemAsync(KEY_ACCESS_TOKEN),
    SecureStore.deleteItemAsync(KEY_REFRESH_TOKEN),
  ]);
}

export async function clearStoredAccessToken(): Promise<void> {
  await SecureStore.deleteItemAsync(KEY_ACCESS_TOKEN);
}
