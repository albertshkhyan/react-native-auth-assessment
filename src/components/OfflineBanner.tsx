import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme';

interface OfflineBannerProps {
  message?: string;
}

const DEFAULT_MESSAGE = 'You\'re offline. Showing cached content.';
const ICON_SIZE = 18;

export function OfflineBanner({
  message = DEFAULT_MESSAGE,
}: OfflineBannerProps): React.ReactElement {
  const theme = useTheme();
  const styles = createStyles(theme);

  return (
    <View style={styles.banner}>
      <Ionicons
        name="cloud-offline-outline"
        size={ICON_SIZE}
        color={theme.colors.text}
      />
      <Text style={styles.text} numberOfLines={2}>
        {message}
      </Text>
    </View>
  );
}

function createStyles(theme: ReturnType<typeof useTheme>) {
  return StyleSheet.create({
    banner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.sm,
      backgroundColor: theme.colors.warning,
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.md,
    },
    text: {
      color: theme.colors.text,
      fontSize: theme.typography.fontSizes.sm,
      fontWeight: theme.typography.fontWeights.medium,
      textAlign: 'center',
    },
  });
}
