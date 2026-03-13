import { create } from 'zustand';
import { itemActionsApi } from '../api/itemActions';
import { logger } from '../utils/logger';

type BoolMap = Record<number, boolean>;

interface ItemActionsState {
  liked: BoolMap;
  bookmarked: BoolMap;
  pendingLike: BoolMap;
  pendingBookmark: BoolMap;
  toggleLike: (productId: number) => Promise<void>;
  toggleBookmark: (productId: number) => Promise<void>;
  isLiked: (productId: number) => boolean;
  isBookmarked: (productId: number) => boolean;
  isLikePending: (productId: number) => boolean;
  isBookmarkPending: (productId: number) => boolean;
}

export const useItemActionsStore = create<ItemActionsState>((set, get) => ({
  liked: {},
  bookmarked: {},
  pendingLike: {},
  pendingBookmark: {},

  isLiked: (productId) => Boolean(get().liked[productId]),
  isBookmarked: (productId) => Boolean(get().bookmarked[productId]),
  isLikePending: (productId) => Boolean(get().pendingLike[productId]),
  isBookmarkPending: (productId) => Boolean(get().pendingBookmark[productId]),

  toggleLike: async (productId) => {
    const { liked, pendingLike } = get();
    if (pendingLike[productId]) return;
    const previous = Boolean(liked[productId]);
    const next = !previous;
    set({
      liked: { ...liked, [productId]: next },
      pendingLike: { ...pendingLike, [productId]: true },
    });
    try {
      if (next) {
        await itemActionsApi.like(productId);
      } else {
        await itemActionsApi.unlike(productId);
      }
    } catch (e) {
      logger.apiError('item action like', e);
      set((state) => ({
        liked: { ...state.liked, [productId]: previous },
      }));
    } finally {
      set((state) => {
        const nextPending = { ...state.pendingLike };
        delete nextPending[productId];
        return { pendingLike: nextPending };
      });
    }
  },

  toggleBookmark: async (productId) => {
    const { bookmarked, pendingBookmark } = get();
    if (pendingBookmark[productId]) return;
    const previous = Boolean(bookmarked[productId]);
    const next = !previous;
    set({
      bookmarked: { ...bookmarked, [productId]: next },
      pendingBookmark: { ...pendingBookmark, [productId]: true },
    });
    try {
      if (next) {
        await itemActionsApi.bookmark(productId);
      } else {
        await itemActionsApi.unbookmark(productId);
      }
    } catch (e) {
      logger.apiError('item action bookmark', e);
      set((state) => ({
        bookmarked: { ...state.bookmarked, [productId]: previous },
      }));
    } finally {
      set((state) => {
        const nextPending = { ...state.pendingBookmark };
        delete nextPending[productId];
        return { pendingBookmark: nextPending };
      });
    }
  },
}));
