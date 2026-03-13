import { apiClient } from './client';
import type { ProductsQuery, ProductsResponse } from '../types/api';

const AUTH_PRODUCTS_PATH = '/auth/products';

const SKELETON_DELAY_MS = 3000;

export const productsApi = {
  async getProducts(params: ProductsQuery = {}): Promise<ProductsResponse> {
    const { data } = await apiClient.get<ProductsResponse>(AUTH_PRODUCTS_PATH, {
      params: {
        limit: params.limit ?? 20,
        skip: params.skip ?? 0,
        delay: SKELETON_DELAY_MS,
      },
    });
    return data;
  },
};
