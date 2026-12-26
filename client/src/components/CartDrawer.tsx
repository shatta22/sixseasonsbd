import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Tag, Trash2, X, ArrowRight, Check, MessageCircle, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import type { MenuItem } from '../types';
import { useCart } from '../context/CartContext';
import { useConfig } from '../context/ConfigContext';
import { buildCartWhatsAppMessage, buildWhatsAppUrl } from '../utils/whatsapp';
import { useModalA11y } from '../utils/modalA11y';

export function CartDrawer() {
  const {
    items,
    addItem,
    isDrawerOpen,
    setDrawerOpen,
    updateQuantity,
    updateItemNote,
    removeItem,
    appliedCoupon,
    couponError,
    couponLoading,
    applyCoupon,
    removeCoupon,
    subtotal,
    discountAmount,
    vatAmount,
    totalAmount,
  } = useCart();
  const { config } = useConfig();
  const shouldReduceMotion = useReducedMotion();
  const [couponInput, setCouponInput] = useState('');
  const [upsellPool, setUpsellPool] = useState<MenuItem[]>([]);
  const drawerRef = useRef<HTMLElement | null>(null);
  useModalA11y(drawerRef, isDrawerOpen, () => setDrawerOpen(false));
  const navigate = useNavigate();

  useEffect(() => {
    if (!isDrawerOpen || upsellPool.length > 0) return;
    api
      .getMenu()
      .then((res) => {
        const candidates = res.items.filter(
          (i) =>
            i.is_available !== 0 &&
            /dessert|beverage|juice|coffee|soup|appetizer|salad|wonton/i.test(
              `${i.category} ${i.name}`
            )
        );
        setUpsellPool(candidates.slice(0, 12));
      })
      .catch(() => {});
  }, [isDrawerOpen, upsellPool.length]);

  const upsells = useMemo(() => {
    const inCartIds = new Set(items.map((i) => i.menuItemId));
    return upsellPool.filter((u) => !inCartIds.has(u.id)).slice(0, 3);
  }, [upsellPool, items]);

  const waOrderUrl = buildWhatsAppUrl(
    config.socials.whatsappNumber,
    buildCartWhatsAppMessage({
      restaurantName: config.restaurant.name,
      items,
      subtotal,
      discountAmount,
      vatAmount,
      totalAmount,
      appliedCoupon,
    })
  );

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const ok = await applyCoupon(couponInput.trim());
    if (ok) setCouponInput('');
  };

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 z-50 bg-black/65"
          />
          <motion.aside
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Shopping cart"
            initial={shouldReduceMotion ? { opacity: 0 } : { x: '100%' }}
            animate={shouldReduceMotion ? { opacity: 1 } : { x: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { x: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 360 }}
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md glass-panel border-l border-[#E6C47B]/25 flex flex-col"
          >
            <div className="p-5 border-b border-[#E6C47B]/20 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-[#E6C47B]" />
                <h2 className="font-serif text-2xl font-semibold text-[#FAF5EB]">Your Order</h2>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-2 rounded-xl liquid-glass-btn text-[#FAF5EB]"
                aria-label="Close cart drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-16">
                  <ShoppingBag className="w-12 h-12 text-[#9A6B1F]/40 mb-3" />
                  <p className="font-serif text-xl text-[#2B050B]/90">Your basket is empty</p>
                  <p className="text-sm text-[#2B050B]/60 mt-1 max-w-xs">
                    Browse our Chinese, Thai, Korean, Continental &amp; Coffee menus to add dishes.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      navigate('/menu');
                    }}
                    className="mt-5 px-5 py-2.5 rounded-xl text-sm font-semibold gold-btn"
                  >
                    Explore Menu
                  </button>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.key}
                    className="glass-panel-light rounded-2xl p-3.5 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs text-[#9A6B1F] font-medium">
                          #{String(item.itemNumber).padStart(2, '0')} · {item.portionLabel}
                        </p>
                        <h3 className="text-sm font-semibold text-[#2B050B] leading-snug">
                          {item.name}
                        </h3>
                        <p className="text-xs text-[#2B050B]/65 mt-0.5">
                          Tk. {item.unitPrice.toLocaleString()} each
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <div className="flex items-center gap-1.5 bg-[#F7F0E3]/80 rounded-xl border border-[#E6C47B]/20 px-1.5 py-1">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, item.quantity - 1)}
                            className="p-1 text-[#2B050B]/80 hover:text-[#9A6B1F]"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-6 text-center text-xs font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, item.quantity + 1)}
                            className="p-1 text-[#2B050B]/80 hover:text-[#9A6B1F]"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-[#9A6B1F]">
                            Tk. {(item.unitPrice * item.quantity).toLocaleString()}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeItem(item.key)}
                            className="text-[#2B050B]/45 hover:text-red-400 transition"
                            aria-label="Remove item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>

                    <input
                      type="text"
                      value={item.note || ''}
                      onChange={(e) => updateItemNote(item.key, e.target.value)}
                      placeholder="Kitchen note (e.g. extra spicy, no onions)..."
                      className="w-full px-3 py-2 rounded-xl bg-[#F7F0E3]/75 border border-[#E6C47B]/15 text-base sm:text-xs text-[#2B050B] placeholder:text-[#2B050B]/40 focus:outline-none focus:border-[#E6C47B]/60"
                    />
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="p-5 border-t border-[#E6C47B]/20 bg-[#F7F0E3]/70 space-y-3">
                {/* Complete Your Meal Upsells */}
                {upsells.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-[11px] uppercase tracking-[0.18em] text-[#9A6B1F] font-semibold flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      Complete Your Meal
                    </p>
                    <div className="grid grid-cols-3 gap-1.5">
                      {upsells.map((u) => (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => addItem(u, 'primary')}
                          className="text-left rounded-xl p-2 bg-[#FBF6EC]/90 border border-[#9A6B1F]/20 hover:border-[#9A6B1F]/60 transition flex flex-col justify-between gap-1"
                        >
                          <span className="text-[11px] font-semibold text-[#2B050B] line-clamp-2 leading-tight">
                            {u.name}
                          </span>
                          <span className="inline-flex items-center justify-between text-[10px] font-bold text-[#9A6B1F]">
                            <span>Tk. {Number(u.price_primary).toLocaleString()}</span>
                            <Plus className="w-3 h-3" />
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Coupon Input */}
                {appliedCoupon ? (
                  <div className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-emerald-300 font-semibold">
                      <Check className="w-3.5 h-3.5" />
                      {appliedCoupon.code} applied (-Tk. {discountAmount.toLocaleString()})
                    </span>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="text-[#2B050B]/70 hover:text-red-300 underline"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="space-y-1.5">
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Tag className="w-3.5 h-3.5 text-[#9A6B1F] absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                          placeholder="Promo code (e.g. SIXSEASONS10)"
                          className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#F7F0E3]/90 border border-[#E6C47B]/25 text-base sm:text-xs text-[#2B050B] placeholder:text-[#2B050B]/40 focus:outline-none focus:border-[#E6C47B]"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={couponLoading}
                        className="px-4 py-2 rounded-xl text-xs font-semibold liquid-glass-btn text-[#9A6B1F]"
                      >
                        {couponLoading ? '...' : 'Apply'}
                      </button>
                    </div>
                    {couponError && <p className="text-[11px] text-red-300">{couponError}</p>}
                  </form>
                )}

                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#2B050B]/75">
                    <span>Subtotal</span>
                    <span>Tk. {subtotal.toLocaleString()}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-300">
                      <span>Coupon Discount ({appliedCoupon?.code})</span>
                      <span>-Tk. {discountAmount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#2B050B]/75">
                    <span>Service Charge</span>
                    <span className="text-emerald-300">Tk. 0 (No Service Charge)</span>
                  </div>
                  <div className="flex justify-between text-[#2B050B]/75">
                    <span>VAT (5%)</span>
                    <span>Tk. {vatAmount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-base font-bold text-[#9A6B1F] pt-2 border-t border-[#E6C47B]/15">
                    <span>Total Payable</span>
                    <span>Tk. {totalAmount.toLocaleString()}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    navigate('/order');
                  }}
                  className="w-full py-3 rounded-xl font-semibold text-sm gold-btn flex items-center justify-center gap-2"
                >
                  <span>Proceed to Checkout (Direct / Foodpanda / Pathao)</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <a
                  href={waOrderUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2.5 rounded-xl font-semibold text-xs bg-emerald-600/25 hover:bg-emerald-600/40 border border-emerald-400/40 text-emerald-200 flex items-center justify-center gap-2 transition"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>One-Click Order via WhatsApp ({config.socials.whatsappNumber})</span>
                </a>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
