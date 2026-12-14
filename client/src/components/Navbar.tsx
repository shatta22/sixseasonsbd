import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, ShoppingBag, X, CalendarCheck, Languages } from 'lucide-react';
import { SixSeasonsLogo } from './SixSeasonsLogo';
import { useCart } from '../context/CartContext';
import { useLang } from '../context/LanguageContext';

const NAV_LINKS = [
  { to: '/', en: 'Home', bn: 'হোম' },
  { to: '/menu', en: 'Menu', bn: 'মেনু' },
  { to: '/order', en: 'Order Online', bn: 'অর্ডার' },
  { to: '/reservations', en: 'Reservations', bn: 'রিজার্ভেশন' },
  { to: '/gallery', en: 'Gallery', bn: 'গ্যালারি' },
  { to: '/about', en: 'About', bn: 'আমাদের সম্পর্কে' },
  { to: '/faqs', en: 'FAQs', bn: 'প্রশ্নোত্তর' },
  { to: '/contact', en: 'Reviews', bn: 'রিভিউ' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { itemCount, setDrawerOpen, cartPulseTick } = useCart();
  const { lang, toggleLang, t } = useLang();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-3 sm:px-6 pt-2.5 sm:pt-3">
      <div className="max-w-7xl w-full mx-auto glass-panel rounded-2xl px-3.5 sm:px-5 py-2 sm:py-2.5 flex items-center justify-between gap-2 sm:gap-3 min-w-0">
        <Link to="/" className="min-w-0 shrink" onClick={() => setMobileOpen(false)}>
          <SixSeasonsLogo />
        </Link>

        <nav className="hidden xl:flex items-center gap-0.5">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `relative isolate px-2.5 py-1.5 text-[13px] font-medium rounded-xl whitespace-nowrap transition-colors ${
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
            onClick={toggleLang}
            aria-label="Switch language between English and Bengali"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl liquid-glass-btn text-[11px] sm:text-xs font-semibold text-[#E6C47B] whitespace-nowrap"
          >
            <Languages className="w-3.5 h-3.5 shrink-0" />
            <span>{lang === 'en' ? 'বাং' : 'EN'}</span>
          </button>

          <motion.button
            key={cartPulseTick}
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open order cart"
            initial={cartPulseTick > 0 ? { scale: 1.09 } : false}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 520, damping: 22 }}
            className="relative inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl liquid-glass-btn text-xs sm:text-sm font-medium text-[#FAF5EB] whitespace-nowrap"
          >
            <ShoppingBag className="w-4 h-4 text-[#E6C47B]" />
            <span className="hidden sm:inline">{t('Cart', 'কার্ট')}</span>
            {itemCount > 0 && (
              <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 text-[11px] font-bold rounded-full bg-[#E6C47B] text-[#160408]">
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
            className="xl:hidden p-2 rounded-xl liquid-glass-btn text-[#FAF5EB] shrink-0"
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
                        : 'liquid-glass-btn text-[#FAF5EB]/90'
                    }`
                  }
                >
                  <span>{t(link.en, link.bn)}</span>
                </NavLink>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t border-[#E6C47B]/15 flex items-center justify-between text-xs text-[#FAF5EB]/75">
              <span>{t('Open Daily: 11:00 AM – 11:00 PM', 'প্রতিদিন খোলা: সকাল ১১টা – রাত ১১টা')}</span>
              <span className="text-[#E6C47B]/80 font-medium">Dhanmondi Level-5</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
