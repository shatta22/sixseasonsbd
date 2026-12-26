import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ChevronDown,
  MessageCircle,
  Phone,
  Play,
  Search,
  UtensilsCrossed,
} from 'lucide-react';
import { useConfig } from '../context/ConfigContext';
import { useLang } from '../context/LanguageContext';
import { buildWhatsAppUrl } from '../utils/whatsapp';

const SEASON_STAGES = [
  {
    id: 'basanta',
    en: 'BASANTA',
    bn: 'বসন্ত',
    caption: 'Blossoms, celebratory tables & rose-lit evenings',
    micro: 'Concord Lily Heights · Level-5 · 11 AM – 11 PM · 0% Service Charge',
    highlight: 'NY Velvet Cheesecake · Rose Table Dining · Couple Combo A',
    query: 'Combo',
  },
  {
    id: 'grishma',
    en: 'GRISHMA',
    bn: 'গ্রীষ্ম',
    caption: 'Chilled seasonal juices, espresso & parlor delights',
    micro: 'Fresh Juice · Ice Cream Parlor · Coffee Corner',
    highlight: 'Mango Juice · Mint Lemonade · Dirty Matcha',
    query: 'Juice',
  },
  {
    id: 'barsha',
    en: 'BARSHA',
    bn: 'বর্ষা',
    caption: 'Steaming Thai broths & piping-hot cast-iron sizzlers',
    micro: '100% Halal Kitchen · Cooked Fresh to Order',
    highlight: 'Imperial Beef Sizzler · Thai Tom Yum Prawn',
    query: 'Sizzler',
  },
  {
    id: 'sharat',
    en: 'SHARAT',
    bn: 'শরৎ',
    caption: 'Golden afternoons, crispy wonthons & family sharing',
    micro: 'Road-16 (Old-27) · Non-Smoking Family Sanctuary',
    highlight: 'Cashew Nut Salad · Crispy Wonthon · Set Menu C',
    query: 'Salad',
  },
  {
    id: 'hemanta',
    en: 'HEMANTA',
    bn: 'হেমন্ত',
    caption: 'Harvest warmth, Korean ramen & wok-fired noodles',
    micro: 'Dine-In · Pickup · Scheduled Pre-Orders',
    highlight: 'Seoul Spicy Ramen · Korean Fried Chicken · Pad Thai',
    query: 'Korean',
  },
  {
    id: 'sheet',
    en: 'SHEET',
    bn: 'শীত',
    caption: 'Charcoal grills, steaks & candlelit conversations',
    micro: 'Crystal Chandelier Main Hall & Event Floor',
    highlight: 'Charcoal Kabab Platter · Grilled Steak · Artisanal Espresso',
    query: 'Kabab',
  },
];

interface EditorialHexHeroProps {
  onOpenVideo: () => void;
}

export function EditorialHexHero({ onOpenVideo }: EditorialHexHeroProps) {
  const { config } = useConfig();
  const { t } = useLang();
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();

  const [seasonIdx, setSeasonIdx] = useState(0);
  const [dishQuery, setDishQuery] = useState('');

  const season = SEASON_STAGES[seasonIdx % SEASON_STAGES.length];
  const hotline = config.restaurant.hotlines[0] || '+88 01348 285961';
  const hotlineDigits = hotline.replace(/[^0-9+]/g, '');
  const waUrl = buildWhatsAppUrl(
    config.socials.whatsappNumber,
    `Hello ${config.restaurant.name}! I would like to view the menu or reserve a table.`
  );

  const handleDishSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = dishQuery.trim();
    if (!q) {
      navigate('/menu');
      return;
    }
    navigate(`/menu?q=${encodeURIComponent(q)}`);
  };

  return (
    <>
      <section
        id="top"
        className="editorial-hex-hero flex flex-col justify-between pt-[82px] sm:pt-[90px] pb-12 px-4 sm:px-6"
        aria-label="Six Seasons Editorial Showcase"
      >
        {/* Clean Static Cream Editorial Layout (Zero Janky Mask Animations) */}
        <div className="max-w-5xl w-full mx-auto flex-1 flex flex-col items-center justify-center text-center gap-4 sm:gap-5 py-4 sm:py-6">
          {/* Quick subtle utility row */}
          <div className="w-full max-w-3xl flex items-center justify-between text-[11px] uppercase tracking-[0.2em] border-b border-[#B88735]/30 pb-3">
            <a
              href={`tel:${hotlineDigits}`}
              className="inline-flex items-center gap-1.5 font-semibold hover:opacity-75 transition-opacity"
              style={{ color: '#2B050B' }}
            >
              <Phone className="w-3.5 h-3.5 text-[#9A6B1F]" />
              <span className="hidden sm:inline">{hotline}</span>
              <span className="sm:hidden">Call</span>
            </a>

            <button
              type="button"
              onClick={() => setSeasonIdx((i) => (i + 1) % SEASON_STAGES.length)}
              className="inline-flex items-center gap-1.5 font-bold hover:opacity-75 transition-opacity"
              style={{ color: '#9A6B1F' }}
            >
              <span>
                {season.en} · {season.bn}
              </span>
              <ArrowRight className="w-3 h-3" />
            </button>

            <button
              type="button"
              onClick={onOpenVideo}
              className="inline-flex items-center gap-1 font-semibold hover:opacity-75 transition-opacity"
              style={{ color: '#2B050B' }}
            >
              <Play className="w-3 h-3 fill-[#9A6B1F] text-[#9A6B1F]" />
              <span>{t('Tour', 'ট্যুর')}</span>
            </button>
          </div>

          {/* Editorial SIX / Framed Hexagon Photo / SEASONS (compositor-only smooth entrance) */}
          <div className="space-y-3 sm:space-y-4 w-full flex flex-col items-center">
            <motion.h1
              initial={shouldReduceMotion ? false : { opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="font-serif text-5xl sm:text-7xl lg:text-[5.5rem] font-bold tracking-[0.26em] leading-none"
              style={{ color: '#2B050B' }}
            >
              SIX
            </motion.h1>

            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.85, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-[220px] h-[252px] sm:w-[270px] sm:h-[310px] flex items-center justify-center group"
            >
              {/* Outer hairline brass hexagon */}
              <svg
                viewBox="0 0 260 300"
                className="absolute inset-0 w-full h-full pointer-events-none"
                aria-hidden="true"
              >
                <polygon
                  points="130,4 252,74 252,226 130,296 8,226 8,74"
                  fill="none"
                  stroke="#B88735"
                  strokeWidth="1.5"
                  strokeOpacity="0.7"
                />
              </svg>

              {/* Static, crisp clipped dish photograph */}
              <div
                className="w-[90%] h-[90%] overflow-hidden shadow-[0_20px_48px_rgba(43,5,11,0.22)] transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                style={{
                  clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
                  WebkitClipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
                }}
              >
                <img
                  src={config.media.heroCardImg1 || config.media.heroBgImage}
                  alt="Six Seasons Restaurant Signature Dining"
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
              </div>
            </motion.div>

            <motion.p
              initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="font-serif text-4xl sm:text-6xl lg:text-[4.6rem] font-bold tracking-[0.22em] leading-none"
              style={{ color: '#2B050B' }}
            >
              SEASONS
            </motion.p>
          </div>

          {/* Caption & Micro-line (smooth crossfade on NEXT SEASON) */}
          <div className="space-y-1.5 max-w-lg min-h-[76px] flex flex-col justify-center">
            <p className="font-bn text-sm sm:text-base font-semibold" style={{ color: '#9A6B1F' }}>
              {config.restaurant.bengaliName || 'সিক্স সিজনস'}
            </p>
            <AnimatePresence mode="wait">
              <motion.div
                key={season.id}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.28, ease: 'easeOut' }}
                className="space-y-1"
              >
                <p className="font-serif italic text-base sm:text-xl" style={{ color: 'rgba(43,5,11,0.82)' }}>
                  {season.caption}
                </p>
                <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.16em]" style={{ color: 'rgba(43,5,11,0.65)' }}>
                  {season.micro}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Primary CTAs & Dish Lookup */}
          <div className="w-full flex flex-col items-center gap-3 pt-1">
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <Link
                to="/menu"
                className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full text-xs sm:text-sm font-bold tracking-[0.18em] uppercase transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.97]"
                style={{
                  backgroundColor: '#2B050B',
                  color: '#FAF5EB',
                  border: '1px solid #B88735',
                  boxShadow: '0 10px 24px rgba(43, 5, 11, 0.24)',
                }}
              >
                <UtensilsCrossed className="w-3.5 h-3.5 text-[#E6C47B]" />
                <span>{t('View the Menu', 'মেনু দেখুন')}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#E6C47B]" />
              </Link>
              <button
                type="button"
                onClick={() => setSeasonIdx((i) => (i + 1) % SEASON_STAGES.length)}
                className="inline-flex items-center gap-1.5 px-5 py-3 rounded-full text-xs font-bold tracking-[0.14em] uppercase border transition-colors hover:bg-[#2B050B]/5"
                style={{ borderColor: '#B88735', color: '#2B050B' }}
              >
                <span>Next Season</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#9A6B1F]" />
              </button>
            </div>

            <form
              onSubmit={handleDishSearch}
              className="w-full max-w-xs flex items-center gap-2 rounded-full px-4 py-2 border"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.85)',
                borderColor: 'rgba(154, 107, 31, 0.35)',
              }}
            >
              <Search className="w-3.5 h-3.5 shrink-0" style={{ color: '#9A6B1F' }} />
              <input
                type="text"
                value={dishQuery}
                onChange={(e) => setDishQuery(e.target.value)}
                placeholder="Find a dish by number (e.g. 14)"
                aria-label="Find a dish by number"
                className="flex-1 bg-transparent text-xs outline-none placeholder:text-[#2B050B]/50"
                style={{ color: '#2B050B' }}
              />
              <button
                type="submit"
                className="text-[11px] font-bold uppercase tracking-wider px-1.5"
                style={{ color: '#9A6B1F' }}
              >
                Go
              </button>
            </form>

            {/* Compact mobile quick actions */}
            <div className="flex sm:hidden items-center justify-center gap-2 pt-0.5">
              <Link
                to="/menu"
                className="px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider border"
                style={{ borderColor: 'rgba(43,5,11,0.28)', color: '#2B050B' }}
              >
                Menu
              </Link>
              <a
                href={`tel:${hotlineDigits}`}
                className="px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider border"
                style={{ borderColor: 'rgba(43,5,11,0.28)', color: '#2B050B' }}
              >
                Call
              </a>
              <a
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider border"
                style={{ borderColor: 'rgba(16,120,74,0.45)', color: '#0d6e43' }}
              >
                <MessageCircle className="w-3 h-3" />
                WhatsApp
              </a>
            </div>
          </div>

          <a
            href="#welcome-editorial"
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] pt-2 hover:opacity-75 transition-opacity"
            style={{ color: '#9A6B1F' }}
          >
            <span>Explore</span>
            <ChevronDown className="w-3.5 h-3.5" />
          </a>
        </div>
      </section>

      {/* CREAM WELCOME EDITORIAL SECTION + DUAL SIDE-BY-SIDE MEDIA CARDS */}
      <section
        id="welcome-editorial"
        className="editorial-welcome-section py-16 sm:py-20 px-4 sm:px-6 border-t border-[#B88735]/20"
      >
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <p
              className="text-xs uppercase tracking-[0.3em] font-semibold"
              style={{ color: '#9A6B1F' }}
            >
              Welcome
            </p>
            <h2
              className="font-serif text-3xl sm:text-5xl font-bold leading-[1.15]"
              style={{ color: 'var(--hex-ink)' }}
            >
              Multi-cuisine fine dining at Concord Lilly Heights, Old Dhanmondi 27, named for the six seasons of Bengal.
            </h2>
            <p
              className="text-sm sm:text-base leading-relaxed"
              style={{ color: 'var(--hex-ink-muted)' }}
            >
              Savor 190+ 100% Halal dishes—piping-hot Chinese sizzlers, Thai soups, Korean ramen, Continental grills, charcoal kababs, and our Fresh Juice, Ice Cream &amp; Coffee Corner—inside a serene non-smoking family hall with zero service charge.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            <Link
              to="/gallery"
              className="group block rounded-3xl overflow-hidden border border-[#B88735]/35 bg-white/85 shadow-[0_18px_40px_rgba(43,5,11,0.10)]"
            >
              <div className="aspect-[16/10] overflow-hidden">
                <img
                  src={config.media.heroBgImage}
                  alt="Six Seasons Main Dining Hall with Crystal Chandeliers"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
              </div>
              <div className="p-5 sm:p-6 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.2em] font-semibold" style={{ color: '#9A6B1F' }}>
                    Main Dining Hall
                  </p>
                  <h3 className="font-serif text-2xl font-bold" style={{ color: 'var(--hex-ink)' }}>
                    Crystal Chandeliers &amp; Arched Alcoves
                  </h3>
                </div>
                <ArrowRight className="w-5 h-5 shrink-0" style={{ color: '#9A6B1F' }} />
              </div>
            </Link>

            <Link
              to="/catering"
              className="group block rounded-3xl overflow-hidden border border-[#B88735]/35 bg-white/85 shadow-[0_18px_40px_rgba(43,5,11,0.10)]"
            >
              <div className="aspect-[16/10] overflow-hidden">
                <img
                  src={config.media.heroCardImg2 || config.media.heroCardImg1}
                  alt="Dedicated Event Floor and Signature Catering Spread"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
              </div>
              <div className="p-5 sm:p-6 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.2em] font-semibold" style={{ color: '#9A6B1F' }}>
                    Dedicated Event Floor
                  </p>
                  <h3 className="font-serif text-2xl font-bold" style={{ color: 'var(--hex-ink)' }}>
                    Birthdays, Weddings &amp; Corporate Events
                  </h3>
                </div>
                <ArrowRight className="w-5 h-5 shrink-0" style={{ color: '#9A6B1F' }} />
              </div>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
