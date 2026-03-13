import { useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Animated,
} from 'react-native';
import { useTheme } from '../theme';

const SKELETON_CARD_COUNT = 5;
const CARD_HEIGHT = 114;
const CARD_PADDING = 17;
const CARD_BORDER_RADIUS = 14;
const CARD_GAP = 16;
const IMAGE_SIZE = 80;
const LIST_PADDING_H = 16;
const SHIMMER_WIDTH = 100;
const SHIMMER_TRAVEL = 450;
const SHIMMER_DURATION_MS = 1400;

export function ProductSkeleton(): React.ReactElement {
  const theme = useTheme();
  const c = theme.colors;
  const shimmerValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerValue, {
          toValue: 1,
          duration: SHIMMER_DURATION_MS,
          useNativeDriver: true,
        }),
        Animated.timing(shimmerValue, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [shimmerValue]);

  const shimmerTranslateX = shimmerValue.interpolate({
    inputRange: [0, 1],
    outputRange: [-SHIMMER_WIDTH, SHIMMER_TRAVEL],
  });

  const shimmerOpacity = theme.isDark ? 0.2 : 0.35;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: c.productsScreenBackground }]}
      contentContainerStyle={[
        styles.scrollContent,
        {
          paddingTop: 16,
          paddingBottom: 24,
          paddingHorizontal: LIST_PADDING_H,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {Array.from({ length: SKELETON_CARD_COUNT }).map((_, i) => (
        <View
          key={i}
          style={[
            styles.card,
            {
              height: CARD_HEIGHT,
              padding: CARD_PADDING,
              borderRadius: CARD_BORDER_RADIUS,
              borderWidth: 1,
              borderColor: c.productCardBorder,
              backgroundColor: c.productCardBackground,
              marginBottom: i < SKELETON_CARD_COUNT - 1 ? CARD_GAP : 0,
            },
          ]}
        >
          <View style={styles.cardInner}>
            <View
              style={[
                styles.thumb,
                {
                  width: IMAGE_SIZE,
                  height: IMAGE_SIZE,
                  borderRadius: 10,
                  backgroundColor: c.skeletonPlaceholder,
                },
              ]}
            />
            <View style={styles.content}>
              <View
                style={[
                  styles.line,
                  styles.titleLine,
                  { backgroundColor: c.skeletonPlaceholder },
                ]}
              />
              <View
                style={[
                  styles.line,
                  styles.categoryLine,
                  { backgroundColor: c.skeletonPlaceholder },
                ]}
              />
              <View
                style={[
                  styles.line,
                  styles.priceLine,
                  { backgroundColor: c.skeletonPlaceholder },
                ]}
              />
            </View>
            <Animated.View
              style={[
                styles.shimmerStrip,
                {
                  width: SHIMMER_WIDTH,
                  backgroundColor: `rgba(255,255,255,${shimmerOpacity})`,
                  transform: [{ translateX: shimmerTranslateX }],
                },
              ]}
            />
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {},
  card: {
    overflow: 'hidden',
  },
  cardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    position: 'relative',
  },
  thumb: {},
  content: {
    flex: 1,
    gap: 8,
    justifyContent: 'center',
  },
  line: {
    height: 12,
    borderRadius: 6,
  },
  titleLine: {
    width: '85%',
  },
  categoryLine: {
    width: '45%',
  },
  priceLine: {
    width: '30%',
  },
  shimmerStrip: {
    position: 'absolute',
    top: 0,
    left: 0,
    height: '100%',
    borderRadius: 4,
  },
});
