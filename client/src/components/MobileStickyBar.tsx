import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CalendarCheck, ShoppingBag, UtensilsCrossed } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useLang } from '../context/LanguageContext';

export function MobileStickyBar() {
  const { itemCount, subtotal, setDrawerOpen, cartPulseTick } = useCart();
  const { t } = useLang();
  const { pathname } = useLocation();

  if (
    pathname.startsWith('/admin') ||
    pathname.startsWith('/staff-portal') ||
    pathname.startsWith('/kitchen')
  ) {
    return null;
  }

  return (
    <div className="md:hidden fixed bottom-2.5 left-2.5 right-2.5 z-40 pb-[env(safe-area-inset-bottom)]">
      <div className="glass-panel fixed-glass-blur rounded-2xl p-1.5 grid grid-cols-12 gap-1.5">
        <Link
          to="/menu"
          className={`col-span-4 flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs font-semibold transition-transform active:scale-[0.97] ${
            pathname === '/menu'
              ? 'bg-[#E6C47B]/25 text-[#E6C47B] border border-[#E6C47B]/60'
              : 'liquid-glass-btn text-[#FAF5EB]'
          }`}
        >
          <UtensilsCrossed className="w-3.5 h-3.5 text-[#E6C47B] shrink-0" />
          <span>{t('Menu', 'মেনু')}</span>
        </Link>

        <Link
          to="/reservations"
          className={`col-span-3 flex items-center justify-center gap-1 py-2.5 px-2 rounded-xl text-xs font-semibold transition-transform active:scale-[0.97] ${
            pathname === '/reservations'
              ? 'bg-[#E6C47B]/25 text-[#E6C47B] border border-[#E6C47B]/60'
              : 'liquid-glass-btn text-[#FAF5EB]'
          }`}
        >
          <CalendarCheck className="w-3.5 h-3.5 text-[#E6C47B] shrink-0" />
          <span>{t('Book', 'টেবিল')}</span>
        </Link>

        <motion.button
          key={cartPulseTick}
          type="button"
          onClick={() => setDrawerOpen(true)}
          initial={cartPulseTick > 0 ? { scale: 1.07 } : false}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 520, damping: 24 }}
          className="col-span-5 flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs font-bold gold-btn whitespace-nowrap"
        >
          <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
          <span>
            {t('Cart', 'কার্ট')} ({itemCount})
            {itemCount > 0 ? ` · ৳${subtotal.toLocaleString()}` : ''}
          </span>
        </motion.button>
      </div>
    </div>
  );
}
