import { View, Text, Image, StyleSheet, Pressable, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useItemActionsStore } from '../store/itemActionsStore';
import { useTheme } from '../theme';
import type { Theme } from '../theme';
import type { Product } from '../types/api';

const ICON_SIZE = 22;

const CARD_PADDING = 17;
const CARD_BORDER_RADIUS = 14;
const IMAGE_SIZE = 80;
const IMAGE_BORDER_RADIUS = 10;
const CARD_GAP = 16;

interface ProductListItemProps {
  product: Product;
}

export function ProductListItem({ product }: ProductListItemProps): React.ReactElement {
  const theme = useTheme();
  const styles = createStyles(theme);
  const isLiked = useItemActionsStore((s) => s.isLiked(product.id));
  const isBookmarked = useItemActionsStore((s) => s.isBookmarked(product.id));
  const isLikePending = useItemActionsStore((s) => s.isLikePending(product.id));
  const isBookmarkPending = useItemActionsStore((s) => s.isBookmarkPending(product.id));
  const toggleLike = useItemActionsStore((s) => s.toggleLike);
  const toggleBookmark = useItemActionsStore((s) => s.toggleBookmark);

  const likeDisabled = isLikePending;
  const bookmarkDisabled = isBookmarkPending;
  const c = theme.colors;

  return (
    <View style={styles.card}>
      <Image source={{ uri: product.thumbnail }} style={styles.thumb} />
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {product.title}
        </Text>
        <Text style={styles.category} numberOfLines={1}>
          {product.category}
        </Text>
        <Text style={styles.price}>${product.price.toFixed(2)}</Text>
      </View>
      <View style={styles.actions}>
        <Pressable
          onPress={() => toggleLike(product.id)}
          disabled={likeDisabled}
          style={({ pressed }) => [
            styles.actionBtn,
            (pressed || likeDisabled) && styles.actionBtnDisabled,
          ]}
          accessibilityLabel={isLiked ? 'Unlike' : 'Like'}
          accessibilityState={{ disabled: likeDisabled }}
        >
          <Ionicons
            name={isLiked ? 'heart' : 'heart-outline'}
            size={ICON_SIZE}
            color={isLiked ? '#DC2626' : c.productCategory}
          />
        </Pressable>
        <Pressable
          onPress={() => toggleBookmark(product.id)}
          disabled={bookmarkDisabled}
          style={({ pressed }) => [
            styles.actionBtn,
            (pressed || bookmarkDisabled) && styles.actionBtnDisabled,
          ]}
          accessibilityLabel={isBookmarked ? 'Remove bookmark' : 'Bookmark'}
          accessibilityState={{ disabled: bookmarkDisabled }}
        >
          <Ionicons
            name={isBookmarked ? 'bookmark' : 'bookmark-outline'}
            size={ICON_SIZE}
            color={isBookmarked ? c.productPrice : c.productCategory}
          />
        </Pressable>
      </View>
    </View>
  );
}

function createStyles(theme: Theme) {
  const c = theme.colors;
  const shadow = theme.shadows.sm;
  return StyleSheet.create({
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: CARD_PADDING,
      borderRadius: CARD_BORDER_RADIUS,
      borderWidth: 1,
      borderColor: c.productCardBorder,
      backgroundColor: c.productCardBackground,
      gap: CARD_GAP,
      ...(Platform.OS === 'ios'
        ? {
            shadowColor: shadow.shadowColor,
            shadowOffset: shadow.shadowOffset,
            shadowOpacity: shadow.shadowOpacity,
            shadowRadius: shadow.shadowRadius,
          }
        : { elevation: shadow.elevation }),
    },
    thumb: {
      width: IMAGE_SIZE,
      height: IMAGE_SIZE,
      borderRadius: IMAGE_BORDER_RADIUS,
      backgroundColor: c.skeletonPlaceholder,
    },
    content: {
      flex: 1,
      minWidth: 0,
      gap: 4,
    },
    title: {
      fontSize: 16,
      fontWeight: '700',
      color: c.productTitle,
    },
    category: {
      fontSize: 13,
      fontWeight: '400',
      color: c.productCategory,
    },
    price: {
      fontSize: 15,
      fontWeight: '700',
      color: c.productPrice,
    },
    actions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    actionBtn: {
      padding: 8,
      minWidth: 44,
      minHeight: 44,
      justifyContent: 'center',
      alignItems: 'center',
    },
    actionBtnDisabled: {
      opacity: 0.5,
    },
  });
}
