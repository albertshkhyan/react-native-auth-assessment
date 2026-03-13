import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ProductsResponse } from '../types/api';
import { logger } from '../utils/logger';

const CACHE_KEY = 'products_cache';

export async function getCachedProducts(): Promise<ProductsResponse | null> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as ProductsResponse;
    if (!data?.products || !Array.isArray(data.products)) return null;
    return data;
  } catch (e) {
    logger.error(e);
    return null;
  }
}

export async function setCachedProducts(data: ProductsResponse): Promise<void> {
  try {
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch (e) {
    logger.error(e);
  }
}
