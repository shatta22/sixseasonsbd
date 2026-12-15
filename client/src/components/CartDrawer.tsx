import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Tag, Trash2, X, ArrowRight, Check, MessageCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useConfig } from '../context/ConfigContext';
import { buildCartWhatsAppMessage, buildWhatsAppUrl } from '../utils/whatsapp';
import { useModalA11y } from '../utils/modalA11y';

export function CartDrawer() {
  const {
    items,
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
  const [couponInput, setCouponInput] = useState('');
  const drawerRef = useRef<HTMLElement | null>(null);
  useModalA11y(drawerRef, isDrawerOpen, () => setDrawerOpen(false));
  const navigate = useNavigate();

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
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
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
                  <ShoppingBag className="w-12 h-12 text-[#E6C47B]/40 mb-3" />
                  <p className="font-serif text-xl text-[#FAF5EB]/90">Your basket is empty</p>
                  <p className="text-sm text-[#FAF5EB]/60 mt-1 max-w-xs">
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
                        <p className="text-xs text-[#E6C47B] font-medium">
                          #{String(item.itemNumber).padStart(2, '0')} · {item.portionLabel}
                        </p>
                        <h3 className="text-sm font-semibold text-[#FAF5EB] leading-snug">
                          {item.name}
                        </h3>
                        <p className="text-xs text-[#FAF5EB]/65 mt-0.5">
                          Tk. {item.unitPrice.toLocaleString()} each
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <div className="flex items-center gap-1.5 bg-[#160408]/80 rounded-xl border border-[#E6C47B]/20 px-1.5 py-1">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, item.quantity - 1)}
                            className="p-1 text-[#FAF5EB]/80 hover:text-[#E6C47B]"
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
                            className="p-1 text-[#FAF5EB]/80 hover:text-[#E6C47B]"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-[#E6C47B]">
                            Tk. {(item.unitPrice * item.quantity).toLocaleString()}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeItem(item.key)}
                            className="text-[#FAF5EB]/45 hover:text-red-400 transition"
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
                      className="w-full px-3 py-2 rounded-xl bg-[#160408]/75 border border-[#E6C47B]/15 text-base sm:text-xs text-[#FAF5EB] placeholder:text-[#FAF5EB]/40 focus:outline-none focus:border-[#E6C47B]/60"
                    />
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="p-5 border-t border-[#E6C47B]/20 bg-[#160408]/70 space-y-3">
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
                      className="text-[#FAF5EB]/70 hover:text-red-300 underline"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="space-y-1.5">
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Tag className="w-3.5 h-3.5 text-[#E6C47B] absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                          placeholder="Promo code (e.g. SIXSEASONS10)"
                          className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#160408]/90 border border-[#E6C47B]/25 text-base sm:text-xs text-[#FAF5EB] placeholder:text-[#FAF5EB]/40 focus:outline-none focus:border-[#E6C47B]"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={couponLoading}
                        className="px-4 py-2 rounded-xl text-xs font-semibold liquid-glass-btn text-[#E6C47B]"
                      >
                        {couponLoading ? '...' : 'Apply'}
                      </button>
                    </div>
                    {couponError && <p className="text-[11px] text-red-300">{couponError}</p>}
                  </form>
                )}

                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#FAF5EB]/75">
                    <span>Subtotal</span>
                    <span>Tk. {subtotal.toLocaleString()}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-300">
                      <span>Coupon Discount ({appliedCoupon?.code})</span>
                      <span>-Tk. {discountAmount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#FAF5EB]/75">
                    <span>Service Charge</span>
                    <span className="text-emerald-300">Tk. 0 (No Service Charge)</span>
                  </div>
                  <div className="flex justify-between text-[#FAF5EB]/75">
                    <span>VAT (5%)</span>
                    <span>Tk. {vatAmount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-base font-bold text-[#E6C47B] pt-2 border-t border-[#E6C47B]/15">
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
