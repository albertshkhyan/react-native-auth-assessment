import { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { productsApi } from '../api/products';
import type { AppStackParamList } from '../navigation/types';
import { ProductListItem } from '../components/ProductListItem';
import { ProductSkeleton } from '../components/ProductSkeleton';
import { OfflineBanner } from '../components/OfflineBanner';
import { LogoutButton } from '../components/LogoutButton';
import { getCachedProducts, setCachedProducts } from '../cache/productsCache';
import { useNetworkStatus } from '../network/useNetworkStatus';
import { isNetworkError } from '../utils/isNetworkError';
import { logger } from '../utils/logger';
import { useTheme } from '../theme';
import type { Product } from '../types/api';

const LIST_GAP = 16;
const LIST_PADDING_H = 16;

const PAGE_SIZE = 20;
const SETTINGS_ICON_SIZE = 22;

type FetchStatus = 'idle' | 'loading' | 'success' | 'error';

type ProductsNavigationProp = NativeStackNavigationProp<
  AppStackParamList,
  'Products'
>;

export function ProductsScreen(): React.ReactElement {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const navigation = useNavigation<ProductsNavigationProp>();
  const { isOnline, refetchNetworkStatus } = useNetworkStatus();
  const [items, setItems] = useState<Product[]>([]);
  const [skip, setSkip] = useState(0);
  const [total, setTotal] = useState(0);
  const [status, setStatus] = useState<FetchStatus>('idle');
  const [loadingMore, setLoadingMore] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const applyCachedData = useCallback(
    (data: { products: Product[]; total: number; skip: number; limit: number }) => {
      setItems(data.products);
      setTotal(data.total);
      setSkip(data.skip + data.products.length);
      setStatus('success');
      setErrorMessage(null);
    },
    []
  );

  const loadFromCache = useCallback(async (): Promise<boolean> => {
    const cached = await getCachedProducts();
    if (cached) {
      applyCachedData(cached);
      return true;
    }
    return false;
  }, [applyCachedData]);

  const loadPage = useCallback(
    async (offset: number, append: boolean, isRefresh = false) => {
      if (append) {
        setLoadingMore(true);
      } else if (offset === 0) {
        setStatus('loading');
      }
      setErrorMessage(null);
      try {
        const res = await productsApi.getProducts({
          limit: PAGE_SIZE,
          skip: offset,
        });
        setItems((prev) =>
          append ? [...prev, ...res.products] : res.products
        );
        setTotal(res.total);
        setSkip(offset + res.products.length);
        setStatus('success');
        if (offset === 0) {
          await setCachedProducts(res);
        }
      } catch (e) {
        logger.apiError('fetch products', e);
        if (isNetworkError(e)) {
          const fromCache = await loadFromCache();
          if (fromCache) {
            if (isRefresh) setRefreshing(false);
            setLoadingMore(false);
            return;
          }
        }
        const msg =
          e && typeof e === 'object' && 'response' in e
            ? (e as { response?: { status?: number } }).response?.status === 401
              ? 'Session expired. Please log in again.'
              : (e as { message?: string }).message ?? 'Failed to load products'
            : 'Failed to load products';
        setErrorMessage(msg);
        setStatus('error');
      } finally {
        setLoadingMore(false);
        if (isRefresh) setRefreshing(false);
      }
    },
    [loadFromCache]
  );

  const initialLoad = useCallback(async () => {
    if (!isOnline) {
      setStatus('loading');
      const fromCache = await loadFromCache();
      if (!fromCache) {
        setStatus('error');
        setErrorMessage('You\'re offline. No cached data available.');
      }
      return;
    }
    loadPage(0, false);
  }, [isOnline, loadPage, loadFromCache]);

  const loadMore = useCallback(() => {
    if (loadingMore || status !== 'success' || items.length >= total) return;
    if (!isOnline) return;
    loadPage(skip, true);
  }, [loadingMore, status, items.length, total, skip, loadPage, isOnline]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    setSkip(0);
    await refetchNetworkStatus();
    loadPage(0, false, true);
  }, [loadPage, refetchNetworkStatus]);

  useEffect(() => {
    initialLoad();
  }, [initialLoad]);

  if (status === 'error') {
    return (
      <View
        style={[
          styles.screen,
          styles.centered,
          {
            backgroundColor: theme.colors.productsScreenBackground,
            paddingTop: insets.top,
          },
        ]}
      >
        <Text style={styles.errorText}>{errorMessage}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={initialLoad}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const listContent =
    status === 'loading' ? (
      <ProductSkeleton />
    ) : (
      <FlatList
        data={items}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <ProductListItem product={item} />}
        ItemSeparatorComponent={() => <View style={{ height: LIST_GAP }} />}
        contentContainerStyle={[
          styles.listContent,
          items.length === 0 && styles.emptyList,
        ]}
        ListHeaderComponent={
          !isOnline && items.length > 0 ? <OfflineBanner /> : null
        }
        ListEmptyComponent={
          status === 'success' ? (
            <View style={styles.centered}>
              <Text style={styles.emptyText}>No products</Text>
            </View>
          ) : null
        }
        onEndReached={loadMore}
        onEndReachedThreshold={0.3}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListFooterComponent={
          loadingMore ? (
            <View style={styles.footer}>
              <ActivityIndicator size="small" />
            </View>
          ) : null
        }
      />
    );

  return (
    <View
      style={[
        styles.screen,
        { backgroundColor: theme.colors.productsScreenBackground },
      ]}
    >
      <View
        style={[
          styles.header,
          { paddingTop: insets.top + 16, paddingHorizontal: LIST_PADDING_H },
        ]}
      >
        <Text
          style={[
            styles.headerTitle,
            { color: theme.colors.productTitle },
          ]}
        >
          Products
        </Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            onPress={() => navigation.navigate('Settings')}
            style={styles.settingsButton}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons
              name="settings-outline"
              size={SETTINGS_ICON_SIZE}
              color={theme.colors.productTitle}
            />
          </TouchableOpacity>
          <LogoutButton />
        </View>
      </View>
      <View style={styles.listWrap}>{listContent}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingsButton: {
    padding: 4,
  },
  listWrap: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: LIST_PADDING_H,
    paddingTop: 0,
    paddingBottom: 24,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  errorText: {
    fontSize: 16,
    color: '#c00',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#007AFF',
    borderRadius: 8,
  },
  retryText: { color: '#fff', fontWeight: '600' },
  emptyText: { fontSize: 16, color: '#666' },
  emptyList: { flexGrow: 1 },
  footer: { padding: 16, alignItems: 'center' },
});
