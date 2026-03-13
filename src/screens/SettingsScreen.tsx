import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { authApi } from '../api/auth';
import { useAuthStore } from '../store/authStore';
import { useTheme } from '../theme';
import type { AppStackParamList } from '../navigation/types';

const ICON_SIZE = 22;
const BACK_ICON_SIZE = 24;

type NavigationProp = NativeStackNavigationProp<AppStackParamList, 'Settings'>;

export function SettingsScreen(): React.ReactElement {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const invalidateRefreshTokenForTest = useAuthStore(
    (s) => s.invalidateRefreshTokenForTest
  );
  const invalidateAccessTokenForTest = useAuthStore(
    (s) => s.invalidateAccessTokenForTest
  );

  const handleSimulateAccessTokenExpired = (): void => {
    Alert.alert(
      'Simulate access token expired',
      'This will clear your access token so the app behaves as if it expired. The next API request will get 401 and trigger refresh (you stay logged in if refresh succeeds).',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Simulate',
          style: 'destructive',
          onPress: async () => {
            await invalidateAccessTokenForTest();
            try {
              await authApi.me();
            } catch {}
          },
        },
      ]
    );
  };

  const handleInvalidateAccessToken = (): void => {
    Alert.alert(
      'Invalidate access token',
      'Clear the access token only. The next API request (e.g. pull-to-refresh on Products) will get 401 and trigger refresh.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Invalidate',
          style: 'destructive',
          onPress: async () => {
            await invalidateAccessTokenForTest();
          },
        },
      ]
    );
  };

  const handleTestRefreshToken = (): void => {
    Alert.alert(
      'Test refresh token',
      'This will invalidate your refresh token and log you out so you can test the re-login flow.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Invalidate',
          style: 'destructive',
          onPress: () => {
            invalidateRefreshTokenForTest();
          },
        },
      ]
    );
  };

  return (
    <View
      style={[
        styles.screen,
        {
          backgroundColor: theme.colors.productsScreenBackground,
          paddingTop: insets.top,
        },
      ]}
    >
      <View
        style={[
          styles.header,
          { paddingHorizontal: 16, borderBottomColor: theme.colors.borderSubtle },
        ]}
      >
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          <Ionicons
            name="arrow-back"
            size={BACK_ICON_SIZE}
            color={theme.colors.productTitle}
          />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.colors.productTitle }]}>
          Settings
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.section}>
        <Text
          style={[
            styles.sectionTitle,
            { color: theme.colors.productCategory },
          ]}
        >
          Testing
        </Text>
        <TouchableOpacity
          style={[
            styles.row,
            {
              backgroundColor: theme.colors.productCardBackground,
              borderColor: theme.colors.productCardBorder,
            },
          ]}
          onPress={handleSimulateAccessTokenExpired}
          activeOpacity={0.7}
        >
          <Ionicons
            name="time-outline"
            size={ICON_SIZE}
            color={theme.colors.productPrice}
          />
          <View style={styles.rowTextWrap}>
            <Text
              style={[styles.rowLabel, { color: theme.colors.productTitle }]}
            >
              Simulate access token expired
            </Text>
            <Text
              style={[
                styles.rowDetail,
                { color: theme.colors.productCategory },
              ]}
            >
              Next request will 401 and trigger refresh
            </Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.row,
            styles.rowNotFirst,
            {
              backgroundColor: theme.colors.productCardBackground,
              borderColor: theme.colors.productCardBorder,
            },
          ]}
          onPress={handleInvalidateAccessToken}
          activeOpacity={0.7}
        >
          <Ionicons
            name="key-outline"
            size={ICON_SIZE}
            color={theme.colors.productPrice}
          />
          <View style={styles.rowTextWrap}>
            <Text
              style={[styles.rowLabel, { color: theme.colors.productTitle }]}
            >
              Invalidate access token
            </Text>
            <Text
              style={[
                styles.rowDetail,
                { color: theme.colors.productCategory },
              ]}
            >
              Clear token only; next request triggers refresh
            </Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.row,
            styles.rowNotFirst,
            {
              backgroundColor: theme.colors.productCardBackground,
              borderColor: theme.colors.productCardBorder,
            },
          ]}
          onPress={handleTestRefreshToken}
          activeOpacity={0.7}
        >
          <Ionicons
            name="refresh-outline"
            size={ICON_SIZE}
            color={theme.colors.productPrice}
          />
          <View style={styles.rowTextWrap}>
            <Text
              style={[styles.rowLabel, { color: theme.colors.productTitle }]}
            >
              Test refresh token
            </Text>
            <Text
              style={[
                styles.rowDetail,
                { color: theme.colors.productCategory },
              ]}
            >
              Invalidate and log out
            </Text>
          </View>
        </TouchableOpacity>
      </View>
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
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backButton: {
    padding: 4,
    marginRight: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  headerSpacer: {
    width: BACK_ICON_SIZE + 16,
  },
  section: {
    paddingTop: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    gap: 12,
  },
  rowNotFirst: {
    marginTop: 10,
  },
  rowTextWrap: {
    flex: 1,
  },
  rowLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
  rowDetail: {
    fontSize: 13,
    marginTop: 2,
  },
});
