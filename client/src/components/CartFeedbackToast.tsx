import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, ShoppingBag, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useLang } from '../context/LanguageContext';

export function CartFeedbackToast() {
  const { lastAddedToast, dismissToast, setDrawerOpen, itemCount, totalAmount } = useCart();
  const { t } = useLang();

  return (
    <AnimatePresence>
      {lastAddedToast && (
        <motion.div
          key={lastAddedToast.tick}
          initial={{ opacity: 0, y: 18, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.96 }}
          transition={{ type: 'spring', duration: 0.35, bounce: 0.18 }}
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 left-3 right-3 sm:left-auto sm:right-6 sm:w-96 z-50 glass-panel rounded-2xl p-3.5 shadow-[0_18px_45px_rgba(0,0,0,0.6)] border border-[#E6C47B]/45"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div key={lastAddedToast.tick} className="ss-pop w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-400/35 flex items-center justify-center text-emerald-300 shrink-0">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#FAF5EB] truncate">
                  {lastAddedToast.name}
                </p>
                <p className="text-[11px] text-[#E6C47B]">
                  {lastAddedToast.quantity}x ({lastAddedToast.portionLabel}) ·{' '}
                  {t('Total', 'মোট')}: Tk. {totalAmount.toLocaleString()}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  dismissToast();
                  setDrawerOpen(true);
                }}
                className="inline-flex items-center min-h-11 gap-1 px-3.5 py-1.5 rounded-xl text-[11px] font-bold gold-btn"
              >
                <ShoppingBag className="w-3 h-3" />
                <span>{t(`View (${itemCount})`, `কার্ট (${itemCount})`)}</span>
              </button>
              <button
                type="button"
                onClick={dismissToast}
                aria-label="Dismiss notification"
                className="inline-flex items-center justify-center min-w-11 min-h-11 -mr-2 -my-2 rounded-xl text-[#FAF5EB]/55 hover:text-[#FAF5EB]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
