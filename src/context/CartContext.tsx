import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { CartItem, Product } from '../types';

const CART_STORAGE_KEY = 'shopease_cart_v1';

interface AddResult {
  ok: boolean;
  message: string;
}

interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  grandTotal: number;
  toast: { text: string; tone: 'success' | 'error' } | null;
  clearToast: () => void;
  addToCart: (product: Product, quantity?: number) => AddResult;
  updateQuantity: (productId: string, nextQuantity: number) => AddResult;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  syncStock: (products: Product[]) => void;
  getItemQuantity: (productId: string) => number;
}

const CartContext = createContext<CartContextValue | null>(null);

function readStoredCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is CartItem =>
          item &&
          typeof item.productId === 'string' &&
          typeof item.name === 'string' &&
          Number.isFinite(Number(item.price)) &&
          Number.isInteger(Number(item.quantity)) &&
          Number(item.quantity) >= 1
      )
      .map((item) => ({
        productId: item.productId,
        name: item.name,
        price: Number(item.price),
        image: typeof item.image === 'string' ? item.image : '',
        category: typeof item.category === 'string' ? item.category : 'Essentials',
        stock: Math.max(0, Number(item.stock) || 0),
        quantity: Math.max(1, Number(item.quantity)),
      }));
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => readStoredCart());
  const [toast, setToast] = useState<{ text: string; tone: 'success' | 'error' } | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }, [items]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = useCallback((text: string, tone: 'success' | 'error' = 'success') => {
    setToast({ text, tone });
  }, []);

  const clearToast = useCallback(() => setToast(null), []);

  const addToCart = useCallback(
    (product: Product, quantity = 1): AddResult => {
      const qtyToAdd = Math.max(1, Math.floor(quantity));
      if (product.stock <= 0) {
        const message = `"${product.name}" is currently out of stock.`;
        showToast(message, 'error');
        return { ok: false, message };
      }

      const existing = items.find((i) => i.productId === product.id);
      const currentQty = existing ? existing.quantity : 0;

      if (currentQty + qtyToAdd > product.stock) {
        const remaining = Math.max(0, product.stock - currentQty);
        const message =
          remaining === 0
            ? `Maximum available stock (${product.stock}) already in cart.`
            : `Only ${remaining} more unit${remaining === 1 ? '' : 's'} available for "${product.name}".`;
        showToast(message, 'error');
        return { ok: false, message };
      }

      setItems((prev) => {
        const match = prev.find((i) => i.productId === product.id);
        if (match) {
          return prev.map((i) =>
            i.productId === product.id
              ? {
                  ...i,
                  price: product.price,
                  stock: product.stock,
                  image: product.image,
                  quantity: i.quantity + qtyToAdd,
                }
              : i
          );
        }
        return [
          ...prev,
          {
            productId: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            category: product.category,
            stock: product.stock,
            quantity: qtyToAdd,
          },
        ];
      });

      const message = `Added ${qtyToAdd} × ${product.name} to cart.`;
      showToast(message, 'success');
      return { ok: true, message };
    },
    [items, showToast]
  );

  const updateQuantity = useCallback(
    (productId: string, nextQuantity: number): AddResult => {
      const target = items.find((i) => i.productId === productId);
      if (!target) {
        return { ok: false, message: 'Item not found in cart.' };
      }
      if (nextQuantity < 1) {
        return { ok: false, message: 'Quantity cannot be less than 1.' };
      }
      if (target.stock > 0 && nextQuantity > target.stock) {
        const message = `Only ${target.stock} unit${target.stock === 1 ? '' : 's'} available.`;
        showToast(message, 'error');
        return { ok: false, message };
      }
      setItems((prev) =>
        prev.map((i) =>
          i.productId === productId ? { ...i, quantity: Math.floor(nextQuantity) } : i
        )
      );
      return { ok: true, message: 'Quantity updated.' };
    },
    [items, showToast]
  );

  const removeFromCart = useCallback(
    (productId: string) => {
      const target = items.find((i) => i.productId === productId);
      setItems((prev) => prev.filter((i) => i.productId !== productId));
      if (target) {
        showToast(`Removed ${target.name} from cart.`, 'success');
      }
    },
    [items, showToast]
  );

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const syncStock = useCallback((products: Product[]) => {
    const byId = new Map(products.map((p) => [p.id, p]));
    setItems((prev) =>
      prev.map((item) => {
        const latest = byId.get(item.productId);
        if (!latest) return item;
        const clampedQty =
          latest.stock > 0 ? Math.min(item.quantity, latest.stock) : item.quantity;
        return {
          ...item,
          name: latest.name,
          price: latest.price,
          stock: latest.stock,
          image: latest.image,
          category: latest.category,
          quantity: Math.max(1, clampedQty),
        };
      })
    );
  }, []);

  const getItemQuantity = useCallback(
    (productId: string) => items.find((i) => i.productId === productId)?.quantity || 0,
    [items]
  );

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const grandTotal = useMemo(
    () =>
      Math.round(items.reduce((sum, item) => sum + item.price * item.quantity, 0) * 100) /
      100,
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      totalCount,
      grandTotal,
      toast,
      clearToast,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      syncStock,
      getItemQuantity,
    }),
    [
      items,
      totalCount,
      grandTotal,
      toast,
      clearToast,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      syncStock,
      getItemQuantity,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used inside CartProvider');
  }
  return ctx;
}
