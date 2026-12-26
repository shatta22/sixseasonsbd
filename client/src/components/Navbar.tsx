import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ALargeSmall,
  CalendarCheck,
  Languages,
  Menu,
  ShoppingBag,
  X,
} from 'lucide-react';
import { SixSeasonsLogo } from './SixSeasonsLogo';
import { PwaInstallButton } from './PwaInstallButton';
import { useCart } from '../context/CartContext';
import { useLang } from '../context/LanguageContext';

const NAV_LINKS = [
  { to: '/', en: 'Home', bn: 'হোম' },
  { to: '/menu', en: 'Menu', bn: 'মেনু' },
  { to: '/order', en: 'Order', bn: 'অর্ডার' },
  { to: '/reservations', en: 'Reservations', bn: 'রিজার্ভেশন' },
  { to: '/catering', en: 'Catering', bn: 'ক্যাটারিং' },
  { to: '/membership', en: 'VIP Club', bn: 'ভিআইপি' },
  { to: '/gallery', en: 'Gallery', bn: 'গ্যালারি' },
  { to: '/about', en: 'About', bn: 'আমাদের সম্পর্কে' },
  { to: '/faqs', en: 'FAQs', bn: 'প্রশ্নোত্তর' },
  { to: '/contact', en: 'Reviews', bn: 'রিভিউ' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const FONT_SCALES = ['', '112.5%', '87.5%'] as const;
  const [fontScaleIdx, setFontScaleIdx] = useState(() => {
    try {
      const saved = Number(localStorage.getItem('ss_font_scale') || '0');
      return saved >= 0 && saved <= 2 ? saved : 0;
    } catch {
      return 0;
    }
  });
  useEffect(() => {
    document.documentElement.style.fontSize = FONT_SCALES[fontScaleIdx];
    try {
      localStorage.setItem('ss_font_scale', String(fontScaleIdx));
    } catch {
      // ignore
    }
    return () => {
      document.documentElement.style.fontSize = '';
    };
  }, [fontScaleIdx]);
  const sheenRafRef = useRef(0);
  const sheenEventRef = useRef<{ x: number; y: number; el: HTMLElement } | null>(null);
  const { itemCount, setDrawerOpen, cartPulseTick } = useCart();
  const { lang, toggleLang, t } = useLang();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-3 sm:px-6 pt-2.5 sm:pt-3">
      <div
        onPointerMove={(e) => {
          // Coalesce to one style write per frame (pointermove can fire
          // far faster than the display on high-Hz mice).
          sheenEventRef.current = { x: e.clientX, y: e.clientY, el: e.currentTarget };
          if (!sheenRafRef.current) {
            sheenRafRef.current = window.requestAnimationFrame(() => {
              sheenRafRef.current = 0;
              const pending = sheenEventRef.current;
              if (!pending) return;
              const r = pending.el.getBoundingClientRect();
              pending.el.style.setProperty('--mx', `${(((pending.x - r.left) / r.width) * 100).toFixed(1)}%`);
              pending.el.style.setProperty('--my', `${(((pending.y - r.top) / r.height) * 100).toFixed(1)}%`);
            });
          }
        }}
        className="relative overflow-hidden max-w-[1380px] w-full mx-auto glass-panel rounded-2xl px-3.5 sm:px-5 py-2 flex items-center justify-between gap-3"
      >
        <span className="nav-sheen" aria-hidden="true" />
        <Link to="/" className="shrink-0 whitespace-nowrap" onClick={() => setMobileOpen(false)}>
          <SixSeasonsLogo compact />
        </Link>

        <nav className="hidden xl:flex items-center justify-center gap-0.5 shrink min-w-0">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `relative isolate inline-flex items-center min-h-10 px-2.5 py-1.5 text-[12.5px] font-medium rounded-xl whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'text-[#160408] font-semibold'
                    : 'text-[#FAF5EB]/90 hover:text-[#E6C47B]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="nav-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                      className="absolute inset-0 z-0 rounded-xl bg-gradient-to-r from-[#F5E2AE] via-[#E6C47B] to-[#C99A49] shadow-[inset_0_1px_1px_rgba(255,255,255,0.65)]"
                    />
                  )}
                  <span className="relative z-10">{t(link.en, link.bn)}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                    <button
            type="button"
            onClick={() => setFontScaleIdx((i) => (i + 1) % 3)}
            aria-label={
              fontScaleIdx === 0
                ? 'Increase text size'
                : fontScaleIdx === 1
                  ? 'Decrease text size'
                  : 'Reset text size'
            }
            className="inline-flex items-center justify-center min-w-11 min-h-11 gap-1 px-2.5 py-1.5 rounded-xl liquid-glass-btn text-[#9A6B1F] whitespace-nowrap"
          >
            <ALargeSmall className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="text-[11px] font-bold">
              {fontScaleIdx === 1 ? 'A+' : fontScaleIdx === 2 ? 'A−' : 'A'}
            </span>
          </button>

<button
            type="button"
            onClick={toggleLang}
            aria-label="Switch language between English and Bengali"
            className="inline-flex items-center min-h-11 gap-1 px-3 py-1.5 rounded-xl liquid-glass-btn text-[11px] sm:text-xs font-semibold text-[#9A6B1F] whitespace-nowrap"
          >
            <Languages className="w-3.5 h-3.5 shrink-0" />
            <span>{lang === 'en' ? 'বাং' : 'EN'}</span>
          </button>

          <PwaInstallButton />

          <motion.button
            key={cartPulseTick}
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open order cart"
            initial={cartPulseTick > 0 ? { scale: 1.09 } : false}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 520, damping: 22 }}
            id="ss-cart-btn"
            className="relative inline-flex items-center min-h-11 gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl liquid-glass-btn text-xs sm:text-sm font-medium text-[#2B050B] whitespace-nowrap"
          >
            <ShoppingBag className="w-4 h-4 text-[#9A6B1F]" />
            <span className="hidden sm:inline">{t('Cart', 'কার্ট')}</span>
            {itemCount > 0 && (
              <span key={itemCount} className="ss-pop inline-flex items-center justify-center min-w-5 h-5 px-1.5 text-[11px] font-bold rounded-full bg-[#E6C47B] text-[#160408]">
                {itemCount}
              </span>
            )}
          </motion.button>

          <Link
            to="/reservations"
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold gold-btn whitespace-nowrap"
          >
            <CalendarCheck className="w-4 h-4 shrink-0" />
            <span>{t('Book Table', 'টেবিল বুকিং')}</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="xl:hidden inline-flex items-center justify-center min-w-11 min-h-11 p-2 rounded-xl liquid-glass-btn text-[#2B050B] shrink-0"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.14 }}
            role="navigation"
            aria-label="Mobile Navigation"
            className="xl:hidden max-w-7xl w-full mx-auto mt-2 glass-panel rounded-2xl p-4 shadow-2xl"
          >
            <div className="grid grid-cols-2 gap-2">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `px-3 py-3 rounded-xl text-sm font-medium text-center transition ${
                      isActive
                        ? 'gold-btn font-semibold'
                        : 'liquid-glass-btn text-[#2B050B]/90'
                    }`
                  }
                >
                  <span>{t(link.en, link.bn)}</span>
                </NavLink>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t border-[#E6C47B]/15 flex items-center justify-between text-xs text-[#2B050B]/75">
              <span>{t('Open Daily: 11:00 AM – 11:00 PM', 'প্রতিদিন খোলা: সকাল ১১টা – রাত ১১টা')}</span>
              <span className="text-[#9A6B1F]/80 font-medium">Dhanmondi Level-5</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
