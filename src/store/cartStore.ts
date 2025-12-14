/**
 * Cart and Wishlist Store
 * Manages cart and wishlist state with persistence
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import apiClient from '../services/apiClient';

// Types
interface CourseInfo {
  id: number;
  title: string;
  slug: string;
  thumbnail_url?: string;
  instructor_name?: string;
  price: number;
  sale_price?: number;
  average_rating: number;
  total_reviews: number;
  level: string;
  duration_hours?: number;
}

interface CartItem {
  id: number;
  course_id?: number;
  bundle_id?: number;
  course?: CourseInfo;
  original_price: number;
  discounted_price?: number;
  added_at: string;
}

interface Cart {
  id: number;
  items: CartItem[];
  subtotal: number;
  discount_amount: number;
  total: number;
  item_count: number;
  coupon_code?: string;
}

interface WishlistItem {
  id: number;
  course_id: number;
  course: CourseInfo;
  added_at: string;
}

interface CartState {
  // State
  cart: Cart | null;
  wishlist: WishlistItem[];
  loading: boolean;
  error: string | null;
  
  // Cart actions
  fetchCart: () => Promise<void>;
  addToCart: (courseId: number) => Promise<{ success: boolean; error?: string }>;
  removeFromCart: (itemId: number) => Promise<void>;
  clearCart: () => Promise<void>;
  applyCoupon: (code: string) => Promise<{ success: boolean; error?: string }>;
  removeCoupon: () => Promise<void>;
  
  // Wishlist actions
  fetchWishlist: () => Promise<void>;
  addToWishlist: (courseId: number) => Promise<{ success: boolean; error?: string }>;
  removeFromWishlist: (courseId: number) => Promise<void>;
  moveToCart: (courseId: number) => Promise<void>;
  moveAllToCart: () => Promise<void>;
  
  // Utility
  isInCart: (courseId: number) => boolean;
  isInWishlist: (courseId: number) => boolean;
  getCartCount: () => number;
  getWishlistCount: () => number;
  clearError: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      // Initial state
      cart: null,
      wishlist: [],
      loading: false,
      error: null,

      // Cart actions
      fetchCart: async () => {
        try {
          set({ loading: true, error: null });
          const response = await apiClient.get('/cart');
          const data = response.data || response;
          
          // Handle the new cart response structure
          if (data.id && data.id > 0) {
            set({ 
              cart: {
                id: data.id,
                items: data.items || [],
                subtotal: data.subtotal || 0,
                discount_amount: data.discount_total || 0,
                total: data.total || 0,
                item_count: data.item_count || 0,
                coupon_code: data.coupon_code
              },
              loading: false 
            });
          } else {
            // Empty cart
            set({ cart: null, loading: false });
          }
        } catch (error) {
          console.error('Failed to fetch cart:', error);
          set({ loading: false, cart: null });
        }
      },

      addToCart: async (courseId: number) => {
        try {
          set({ loading: true, error: null });
          const response = await apiClient.post('/cart/add', { course_id: courseId });
          const data = response.data || response;
          
          if (data.cart) {
            set({ 
              cart: {
                id: data.cart.id,
                items: data.cart.items || [],
                subtotal: data.cart.subtotal || 0,
                discount_amount: data.cart.discount_amount || 0,
                total: data.cart.total || 0,
                item_count: data.cart.item_count || 0,
                coupon_code: data.cart.coupon_code
              },
              loading: false 
            });
          }
          
          // Re-fetch to get full cart data
          await get().fetchCart();
          return { success: true };
        } catch (error: unknown) {
          const err = error as { response?: { data?: { detail?: string } } };
          const errorMsg = err?.response?.data?.detail || 'Failed to add to cart';
          set({ loading: false, error: errorMsg });
          return { success: false, error: errorMsg };
        }
      },

      removeFromCart: async (itemId: number) => {
        try {
          set({ loading: true, error: null });
          await apiClient.delete(`/cart/item/${itemId}`);
          await get().fetchCart();
        } catch (error) {
          console.error('Failed to remove from cart:', error);
          set({ loading: false });
        }
      },

      clearCart: async () => {
        try {
          set({ loading: true, error: null });
          await apiClient.delete('/cart');
          set({ cart: null, loading: false });
        } catch (error) {
          console.error('Failed to clear cart:', error);
          set({ loading: false });
        }
      },

      applyCoupon: async (code: string) => {
        try {
          set({ loading: true, error: null });
          const response = await apiClient.post('/cart/coupon', { code });
          const data = response.data || response;
          
          if (data.cart) {
            await get().fetchCart();
          }
          
          return { success: true };
        } catch (error: unknown) {
          const err = error as { response?: { data?: { detail?: string } } };
          const errorMsg = err?.response?.data?.detail || 'Invalid coupon code';
          set({ loading: false, error: errorMsg });
          return { success: false, error: errorMsg };
        }
      },

      removeCoupon: async () => {
        try {
          set({ loading: true, error: null });
          await apiClient.delete('/cart/coupon');
          await get().fetchCart();
        } catch (error) {
          console.error('Failed to remove coupon:', error);
          set({ loading: false });
        }
      },

      // Wishlist actions
      fetchWishlist: async () => {
        try {
          set({ loading: true, error: null });
          const response = await apiClient.get('/wishlist');
          const data = response.data || response;
          set({ wishlist: data.items || [], loading: false });
        } catch (error) {
          console.error('Failed to fetch wishlist:', error);
          set({ loading: false, wishlist: [] });
        }
      },

      addToWishlist: async (courseId: number) => {
        try {
          set({ loading: true, error: null });
          await apiClient.post(`/wishlist/add/${courseId}`);
          await get().fetchWishlist();
          return { success: true };
        } catch (error: unknown) {
          const err = error as { response?: { data?: { detail?: string } } };
          const errorMsg = err?.response?.data?.detail || 'Failed to add to wishlist';
          set({ loading: false, error: errorMsg });
          return { success: false, error: errorMsg };
        }
      },

      removeFromWishlist: async (courseId: number) => {
        try {
          set({ loading: true, error: null });
          await apiClient.delete(`/wishlist/${courseId}`);
          await get().fetchWishlist();
        } catch (error) {
          console.error('Failed to remove from wishlist:', error);
          set({ loading: false });
        }
      },

      moveToCart: async (courseId: number) => {
        try {
          set({ loading: true, error: null });
          await apiClient.post(`/wishlist/move-to-cart/${courseId}`);
          await Promise.all([get().fetchCart(), get().fetchWishlist()]);
        } catch (error) {
          console.error('Failed to move to cart:', error);
          set({ loading: false });
        }
      },

      moveAllToCart: async () => {
        try {
          set({ loading: true, error: null });
          await apiClient.post('/wishlist/move-all-to-cart');
          await Promise.all([get().fetchCart(), get().fetchWishlist()]);
        } catch (error) {
          console.error('Failed to move all to cart:', error);
          set({ loading: false });
        }
      },

      // Utility functions
      isInCart: (courseId: number) => {
        const { cart } = get();
        return cart?.items?.some(item => item.course_id === courseId) || false;
      },

      isInWishlist: (courseId: number) => {
        const { wishlist } = get();
        return wishlist.some(item => item.course_id === courseId);
      },

      getCartCount: () => {
        const { cart } = get();
        return cart?.item_count || cart?.items?.length || 0;
      },

      getWishlistCount: () => {
        const { wishlist } = get();
        return wishlist.length;
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'cart-wishlist-storage',
      partialize: (state) => ({
        // Only persist counts for badge display, fetch fresh data on mount
        cartCount: state.cart?.item_count || 0,
        wishlistCount: state.wishlist.length,
      }),
    }
  )
);

export default useCartStore;
