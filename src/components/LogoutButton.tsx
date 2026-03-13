import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../store/authStore';
import { useTheme } from '../theme';

const LOGOUT_ICON_SIZE = 20;

export function LogoutButton(): React.ReactElement {
  const logout = useAuthStore((s) => s.logout);
  const theme = useTheme();
  const color = theme.colors.productPrice;

  return (
    <TouchableOpacity onPress={() => logout()} style={styles.button}>
      <Ionicons name="log-out-outline" size={LOGOUT_ICON_SIZE} color={color} />
      <Text style={[styles.text, { color }]}>Logout</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  text: { fontSize: 16, fontWeight: '500' },
});
