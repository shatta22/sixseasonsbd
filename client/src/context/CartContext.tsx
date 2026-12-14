import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api';
import type { CartItem, CouponInfo, MenuItem } from '../types';
import { useConfig } from './ConfigContext';

interface AddedToastState {
  name: string;
  portionLabel: string;
  quantity: number;
  tick: number;
}

interface CartContextValue {
  items: CartItem[];
  isDrawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  addItem: (
    item: MenuItem,
    portion?: 'primary' | 'secondary',
    quantity?: number,
    openDrawer?: boolean
  ) => void;
  lastAddedToast: AddedToastState | null;
  dismissToast: () => void;
  cartPulseTick: number;
  updateQuantity: (key: string, quantity: number) => void;
  updateItemNote: (key: string, note: string) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  appliedCoupon: CouponInfo | null;
  couponError: string;
  couponLoading: boolean;
  applyCoupon: (code: string) => Promise<boolean>;
  removeCoupon: () => void;
  itemCount: number;
  subtotal: number;
  discountAmount: number;
  serviceCharge: number;
  vatAmount: number;
  totalAmount: number;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = 'six_seasons_cart_v2';
const COUPON_KEY = 'six_seasons_coupon_v1';

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { config } = useConfig();
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [appliedCoupon, setAppliedCoupon] = useState<CouponInfo | null>(() => {
    try {
      const saved = localStorage.getItem(COUPON_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [couponError, setCouponError] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const [lastAddedToast, setLastAddedToast] = useState<AddedToastState | null>(null);
  const [cartPulseTick, setCartPulseTick] = useState(0);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items]);

  useEffect(() => {
    try {
      if (appliedCoupon) {
        localStorage.setItem(COUPON_KEY, JSON.stringify(appliedCoupon));
      } else {
        localStorage.removeItem(COUPON_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, [appliedCoupon]);

  const subtotal = useMemo(
    () => items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0),
    [items]
  );

  // Re-validate applied coupon whenever subtotal changes
  useEffect(() => {
    if (!appliedCoupon) return;
    if (subtotal === 0) {
      setAppliedCoupon(null);
      setCouponError('');
      return;
    }
    api
      .validateCoupon(appliedCoupon.code, subtotal)
      .then((res) => {
        setAppliedCoupon(res.coupon);
        setCouponError('');
      })
      .catch((err) => {
        setCouponError(err instanceof Error ? err.message : 'Coupon no longer valid.');
        setAppliedCoupon(null);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subtotal]);

  const addItem = (
    item: MenuItem,
    portion: 'primary' | 'secondary' = 'primary',
    quantity = 1,
    openDrawer = false
  ) => {
    const useSecondary = portion === 'secondary' && item.price_secondary != null;
    const activePortion = useSecondary ? 'secondary' : 'primary';
    const unitPrice = useSecondary ? Number(item.price_secondary) : Number(item.price_primary);
    const portionLabel = useSecondary
      ? item.label_secondary || 'Half'
      : item.label_primary || 'Full';
    const key = `${item.id}-${activePortion}`;

    setItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, quantity: Math.min(50, i.quantity + quantity) } : i
        );
      }
      return [
        ...prev,
        {
          key,
          menuItemId: item.id,
          itemNumber: item.item_number,
          name: item.name,
          portion: activePortion,
          portionLabel,
          note: '',
          unitPrice,
          quantity,
        },
      ];
    });

    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(14);
      } catch {
        // ignore vibration unsupported errors
      }
    }

    const tick = Date.now();
    setCartPulseTick(tick);
    setLastAddedToast({
      name: item.name,
      portionLabel,
      quantity,
      tick,
    });

    if (openDrawer) {
      setDrawerOpen(true);
    }
  };

  useEffect(() => {
    if (!lastAddedToast) return;
    const id = window.setTimeout(() => setLastAddedToast(null), 3200);
    return () => window.clearTimeout(id);
  }, [lastAddedToast]);

  const dismissToast = () => setLastAddedToast(null);

  const updateQuantity = (key: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i.key !== key));
      return;
    }
    setItems((prev) =>
      prev.map((i) => (i.key === key ? { ...i, quantity: Math.min(50, quantity) } : i))
    );
  };

  const updateItemNote = (key: string, note: string) => {
    setItems((prev) => prev.map((i) => (i.key === key ? { ...i, note } : i)));
  };

  const removeItem = (key: string) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  };

  const clearCart = () => {
    setItems([]);
    setAppliedCoupon(null);
    setCouponError('');
  };

  const applyCoupon = async (code: string) => {
    setCouponError('');
    setCouponLoading(true);
    try {
      const res = await api.validateCoupon(code, subtotal);
      setAppliedCoupon(res.coupon);
      return true;
    } catch (err) {
      setCouponError(err instanceof Error ? err.message : 'Invalid coupon code.');
      return false;
    } finally {
      setCouponLoading(false);
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponError('');
  };

  const totals = useMemo(() => {
    let discountAmount = 0;
    if (appliedCoupon && subtotal >= appliedCoupon.minOrderAmount) {
      if (appliedCoupon.discountType === 'percent') {
        discountAmount = Math.round((subtotal * appliedCoupon.discountValue) / 100);
      } else {
        discountAmount = Math.round(appliedCoupon.discountValue);
      }
      discountAmount = Math.max(0, Math.min(subtotal, discountAmount));
    }
    const discountedSubtotal = Math.max(0, subtotal - discountAmount);
    const serviceCharge = Math.round(discountedSubtotal * (config.restaurant.serviceChargeRate ?? 0));
    const vatAmount = Math.round(discountedSubtotal * (config.restaurant.vatRate ?? 0.05));
    const totalAmount = discountedSubtotal + serviceCharge + vatAmount;
    const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
    return { subtotal, discountAmount, serviceCharge, vatAmount, totalAmount, itemCount };
  }, [items, subtotal, appliedCoupon, config.restaurant.serviceChargeRate, config.restaurant.vatRate]);

  return (
    <CartContext.Provider
      value={{
        items,
        isDrawerOpen,
        setDrawerOpen,
        addItem,
        lastAddedToast,
        dismissToast,
        cartPulseTick,
        updateQuantity,
        updateItemNote,
        removeItem,
        clearCart,
        appliedCoupon,
        couponError,
        couponLoading,
        applyCoupon,
        removeCoupon,
        ...totals,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
