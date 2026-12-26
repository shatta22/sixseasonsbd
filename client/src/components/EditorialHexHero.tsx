import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ChevronDown,
  MessageCircle,
  Phone,
  Play,
  RotateCcw,
  Search,
  UtensilsCrossed,
} from 'lucide-react';
import { useConfig } from '../context/ConfigContext';
import { useLang } from '../context/LanguageContext';
import { buildWhatsAppUrl } from '../utils/whatsapp';

type HeroState = 'intro' | 'expanding' | 'menu-stage';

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

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const [heroState, setHeroState] = useState<HeroState>(reducedMotion ? 'menu-stage' : 'intro');
  const [seasonIdx, setSeasonIdx] = useState(0);
  const [dishQuery, setDishQuery] = useState('');
  const timerRef = useRef<number | null>(null);
  const triggeredRef = useRef(reducedMotion);

  const season = SEASON_STAGES[seasonIdx % SEASON_STAGES.length];
  const hotline = config.restaurant.hotlines[0] || '+88 01348 285961';
  const hotlineDigits = hotline.replace(/[^0-9+]/g, '');
  const waUrl = buildWhatsAppUrl(
    config.socials.whatsappNumber,
    `Hello ${config.restaurant.name}! I would like to view the menu or reserve a table.`
  );

  const triggerReveal = () => {
    if (triggeredRef.current) return;
    triggeredRef.current = true;
    if (reducedMotion) {
      setHeroState('menu-stage');
      return;
    }
    setHeroState('expanding');
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setHeroState('menu-stage');
    }, 1550);
  };

  const replayIntro = () => {
    if (reducedMotion) return;
    if (timerRef.current) window.clearTimeout(timerRef.current);
    triggeredRef.current = false;
    setHeroState('intro');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  // Optional scroll-threshold trigger while still in intro state
  useEffect(() => {
    if (heroState !== 'intro' || reducedMotion) return;
    const onScroll = () => {
      if (window.scrollY > 90) {
        triggerReveal();
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [heroState, reducedMotion]);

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
        data-hero-state={heroState}
        className="editorial-hex-hero flex flex-col justify-between pt-[76px] sm:pt-[84px]"
        aria-label="Six Seasons Editorial Showcase"
      >
        {/* Expanding Hexagon Portal (Dish Photo -> Dark Burgundy Bokeh) */}
        <div className="editorial-hex-portal" aria-hidden="true">
          <div
            className="editorial-hex-dish-layer"
            style={{
              backgroundImage: `url('${config.media.heroCardImg1 || config.media.heroBgImage}')`,
            }}
          />
          <div className="editorial-hex-bokeh-layer" />
        </div>

        {/* Morphing Editorial Sub-Header Bar */}
        <div className="relative z-30 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-3">
          <div className="editorial-hex-bar rounded-full border px-4 sm:px-6 py-2 flex items-center justify-between gap-3">
            <a
              href={`tel:${hotlineDigits}`}
              className="inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap"
              aria-label={`Call ${hotline}`}
              style={{ color: 'inherit' }}
            >
              <Phone className="w-3.5 h-3.5 text-[#C99A49]" />
              <span className="hidden sm:inline">{hotline}</span>
            </a>

            <div className="flex items-center justify-center">
              {heroState === 'intro' ? (
                <svg
                  viewBox="0 0 40 44"
                  className="w-7 h-7"
                  aria-label="Six Seasons Crest"
                >
                  <polygon
                    points="20,2 37,12 37,32 20,42 3,32 3,12"
                    fill="#2B050B"
                    stroke="#C99A49"
                    strokeWidth="2"
                  />
                  <text
                    x="20"
                    y="27.5"
                    textAnchor="middle"
                    fill="#E6C47B"
                    fontFamily="Cormorant Garamond, Georgia, serif"
                    fontWeight="700"
                    fontSize="19"
                  >
                    6
                  </text>
                </svg>
              ) : (
                <span
                  className="font-serif text-sm sm:text-base font-bold tracking-[0.22em] uppercase"
                  style={{ color: '#E6C47B' }}
                >
                  Six Seasons
                </span>
              )}
            </div>

            {heroState === 'menu-stage' ? (
              <button
                type="button"
                onClick={replayIntro}
                className="inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap opacity-85 hover:opacity-100"
                style={{ color: 'inherit' }}
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#E6C47B]" />
                <span className="hidden sm:inline">Replay</span>
              </button>
            ) : (
              <Link
                to="/menu"
                className="inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap"
                style={{ color: 'inherit' }}
              >
                <UtensilsCrossed className="w-3.5 h-3.5 text-[#C99A49]" />
                <span>{t('Menu', 'মেনু')}</span>
              </Link>
            )}
          </div>
        </div>

        {/* INTRO STATE: Cream Editorial Frame (SIX / Hexagon / SEASONS) */}
        <div className="editorial-hex-intro-frame relative z-20 flex-1 flex flex-col items-center justify-between px-4 sm:px-6 py-4 sm:py-6 text-center pointer-events-none">
          <div className="mt-1 sm:mt-3">
            <h1
              className="font-serif text-5xl sm:text-7xl lg:text-[5.5rem] font-bold tracking-[0.24em] leading-none"
              style={{ color: 'var(--hex-ink)' }}
            >
              SIX
            </h1>
          </div>

          {/* Hairline Outer Brass Hexagon Framing the Portal */}
          <div className="relative h-[260px] sm:h-[310px] w-full flex items-center justify-center">
            <svg
              viewBox="0 0 260 300"
              className="h-full w-auto max-w-[290px]"
              aria-hidden="true"
            >
              <polygon
                points="130,6 250,75 250,225 130,294 10,225 10,75"
                fill="none"
                stroke="#B88735"
                strokeWidth="1.25"
                strokeOpacity="0.65"
              />
              <polygon
                points="130,15 242,80 242,220 130,285 18,220 18,80"
                fill="none"
                stroke="#B88735"
                strokeWidth="0.6"
                strokeOpacity="0.35"
              />
            </svg>
          </div>

          <div className="space-y-2.5 sm:space-y-3 pointer-events-auto max-w-lg w-full mx-auto">
            <p
              className="font-serif text-4xl sm:text-6xl lg:text-[4.6rem] font-bold tracking-[0.22em] leading-none"
              style={{ color: 'var(--hex-ink)' }}
            >
              SEASONS
            </p>
            <p className="font-bn text-sm sm:text-base font-semibold" style={{ color: '#9A6B1F' }}>
              {config.restaurant.bengaliName || 'সিক্স সিজনস'}
            </p>
            <p
              className="text-[11px] uppercase tracking-[0.28em] font-semibold"
              style={{ color: 'var(--hex-ink)' }}
            >
              {season.en} · {season.bn}
            </p>
            <p
              className="font-serif italic text-base sm:text-lg"
              style={{ color: 'var(--hex-ink-muted)' }}
            >
              {season.caption}
            </p>
            <p
              className="text-[10px] sm:text-[11px] uppercase tracking-[0.16em]"
              style={{ color: 'var(--hex-ink-muted)' }}
            >
              {season.micro}
            </p>

            {/* Primary CTA (triggers Expanding Hexagon Reveal) */}
            <div className="pt-2 flex flex-col items-center gap-2.5">
              <button
                type="button"
                onClick={triggerReveal}
                className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full text-xs sm:text-sm font-bold tracking-[0.18em] uppercase transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.97]"
                style={{
                  backgroundColor: '#2B050B',
                  color: '#FAF5EB',
                  border: '1px solid #B88735',
                  boxShadow: '0 10px 26px rgba(43, 5, 11, 0.28)',
                }}
              >
                <span>{t('View the Menu', 'মেনু দেখুন')}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#E6C47B]" />
              </button>

              {/* Dish lookup bar */}
              <form
                onSubmit={handleDishSearch}
                className="w-full max-w-xs flex items-center gap-1.5 rounded-full px-3.5 py-1.5 border"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.72)',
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
                  className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5"
                  style={{ color: '#9A6B1F' }}
                >
                  Go
                </button>
              </form>

              {/* Quick intro mobile action strip (MENU, CALL, WHATSAPP) */}
              <div className="flex sm:hidden items-center justify-center gap-2 pt-1">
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
          </div>
        </div>

        {/* POST-TRANSITION DARK BURGUNDY STAGE (#menu-stage) */}
        <div
          id="menu-stage"
          className="editorial-hex-stage-content absolute inset-0 z-20 flex flex-col items-center justify-center px-4 sm:px-6 text-center pt-20 pb-12"
        >
          <div className="max-w-3xl mx-auto space-y-5">
            <p className="text-[11px] sm:text-xs uppercase tracking-[0.28em] font-semibold text-[#E6C47B]">
              {season.en} · {season.bn} — {season.micro}
            </p>
            <h2 className="font-serif text-5xl sm:text-7xl lg:text-8xl font-bold text-[#FAF5EB] leading-[1.02]">
              One table.
            </h2>
            <p className="font-serif italic text-lg sm:text-2xl text-[#E6C47B]/90">
              {season.caption}
            </p>
            <p className="text-xs sm:text-sm text-[#FAF5EB]/75 max-w-xl mx-auto">
              {season.highlight}
            </p>

            {/* Brass/Gold inverted CTAs */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                to={`/menu?q=${encodeURIComponent(season.query)}`}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-bold tracking-[0.14em] uppercase gold-btn"
              >
                <span>{t('View the Menu', 'মেনু দেখুন')}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={() => setSeasonIdx((i) => (i + 1) % SEASON_STAGES.length)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-xs sm:text-sm font-semibold tracking-[0.14em] uppercase liquid-glass-btn text-[#E6C47B]"
              >
                <span>Next Season</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onOpenVideo}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-xs sm:text-sm font-medium liquid-glass-btn text-[#FAF5EB]"
              >
                <Play className="w-3.5 h-3.5 fill-[#E6C47B] text-[#E6C47B]" />
                <span>{t('Venue Tour', 'ট্যুর দেখুন')}</span>
              </button>
            </div>

            {/* Revealed Dish Lookup inside Dark Burgundy Stage */}
            <form
              onSubmit={handleDishSearch}
              className="w-full max-w-sm mx-auto flex items-center gap-2 rounded-full px-4 py-2 bg-[#1e0309]/80 border border-[#E6C47B]/35"
            >
              <Search className="w-4 h-4 text-[#E6C47B] shrink-0" />
              <input
                type="text"
                value={dishQuery}
                onChange={(e) => setDishQuery(e.target.value)}
                placeholder="Find a dish by number (e.g. #01–#190)"
                aria-label="Find a dish by number"
                className="flex-1 bg-transparent text-xs sm:text-sm text-[#FAF5EB] outline-none placeholder:text-[#FAF5EB]/50"
              />
              <button
                type="submit"
                className="text-xs font-bold uppercase tracking-wider text-[#E6C47B]"
              >
                Find
              </button>
            </form>
          </div>

          <a
            href="#welcome-editorial"
            className="absolute bottom-6 left-1/2 -translate-x-1/2 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] uppercase text-[#E6C47B]/90 hover:text-[#E6C47B]"
          >
            <span>Welcome</span>
            <ChevronDown className="w-4 h-4" />
          </a>
        </div>
      </section>

      {/* CREAM WELCOME EDITORIAL SECTION + DUAL SIDE-BY-SIDE MEDIA CARDS */}
      <section
        id="welcome-editorial"
        className="editorial-welcome-section py-16 sm:py-24 px-4 sm:px-6"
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
              className="group block rounded-3xl overflow-hidden border border-[#B88735]/35 bg-white/80 shadow-[0_18px_40px_rgba(43,5,11,0.12)]"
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
              className="group block rounded-3xl overflow-hidden border border-[#B88735]/35 bg-white/80 shadow-[0_18px_40px_rgba(43,5,11,0.12)]"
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
