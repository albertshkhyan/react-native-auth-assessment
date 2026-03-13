import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

const SPLASH_LOGO = require('../../assets/splash-logo.png');

const COLORS = {
  background: '#D6D6FC',
  backgroundBottom: '#F5F5FF',
  title: '#333333',
  tagline: '#666666',
} as const;

export function SplashScreen(): React.ReactElement {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Image
          source={SPLASH_LOGO}
          style={styles.logo}
          resizeMode="contain"
          accessibilityLabel="SecureShop logo"
        />
        <Text style={styles.title}>SecureShop</Text>
        <Text style={styles.tagline}>Shop with confidence</Text>
      </View>
      <ActivityIndicator
        size="small"
        color={COLORS.tagline}
        style={styles.loader}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 120,
    height: 120,
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.title,
    marginBottom: 8,
  },
  tagline: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.tagline,
  },
  loader: {
    position: 'absolute',
    bottom: 48,
  },
});
