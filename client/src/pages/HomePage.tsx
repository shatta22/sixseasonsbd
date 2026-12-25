import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  CalendarCheck,
  ChefHat,
  Coffee,
  Play,
  ShieldCheck,
  Star,
  UtensilsCrossed,
  X,
  Plus,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Instagram,
} from 'lucide-react';
import { api } from '../api';
import type { GalleryItem, MenuItem, ReviewItem } from '../types';
import { useCart } from '../context/CartContext';
import { useConfig } from '../context/ConfigContext';
import { ScrollPortalSection } from '../components/ScrollPortalSection';
import { RotatingPlateShowcase } from '../components/RotatingPlateShowcase';
import { useLang } from '../context/LanguageContext';
import { Tilt3DCard } from '../components/Tilt3DCard';
import { DishPhotoSlot } from '../components/DishPhotoSlot';
import { MenuTagBadges } from '../components/MenuTagBadges';
import { DISH_SHOWCASE_DATA, type ShowcaseDishSpec } from '../components/CulinaryIllustrations';
import { DiningHighlightBadges } from '../components/CustomDiningBadges';
import { BengalSeasonsSection } from '../components/BengalSeasonsSection';
import { ProductFlip3D } from '../components/ProductFlip3D';
import { CylinderCarousel } from '../components/CylinderCarousel';
import { HeroCulinaryStage3D } from '../components/HeroCulinaryStage3D';
import { Reveal } from '../components/Reveal';
import ShinyText from '../components/reactbits/ShinyText/ShinyText';
import GradientText from '../components/reactbits/GradientText/GradientText';
import { CuisineMarquee } from '../components/CuisineMarquee';
import { useModalA11y } from '../utils/modalA11y';
import { isPerfCapable } from '../fx/EffectsCanvas';

const MotionReviewCard = lazy(() => import('../components/MotionReviewCard').then((m) => ({ default: m.MotionReviewCard })));

function showcaseToMenuItem(dish: ShowcaseDishSpec, index: number): MenuItem {
  return {
    id: -1000 - index,
    item_number: 0,
    name: dish.title,
    category: dish.cuisine,
    subcategory: dish.cuisine,
    description: dish.tagline,
    price_primary: dish.price,
    label_primary: dish.serving,
    price_secondary: null,
    label_secondary: null,
    unit_note: '',
    image_url: '',
    is_halal: 1,
    spice_level: 'No Spice',
    serving_size: dish.serving,
    is_featured: 1,
    is_available: 1,
  };
}


function resolveShowcaseMenuItem(
  dish: ShowcaseDishSpec,
  index: number,
  featured: MenuItem[]
): MenuItem {
  if (featured.length > 0) {
    const titleLower = dish.title.toLowerCase();
    const match =
      featured.find((m) => m.name.toLowerCase().includes(titleLower)) ||
      featured.find((m) =>
        titleLower.split(/\s+/).some((w) => w.length > 3 && m.name.toLowerCase().includes(w))
      );
    if (match) return match;
    return featured[index % featured.length];
  }
  return showcaseToMenuItem(dish, index);
}

function CylinderCarouselSection({ featured }: { featured: MenuItem[] }) {
  const { t } = useLang();
  const { addItem } = useCart();
  const [selected, setSelected] = useState(0);
  const dish = DISH_SHOWCASE_DATA[selected % DISH_SHOWCASE_DATA.length];

  return (
    <section id="signature-dishes" className="scroll-mt-24 max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
        <p className="text-xs uppercase tracking-[0.25em] text-[#9A6B1F] font-semibold">
          {t('Interactive Showcase', 'ইন্টার্যাক্টিভ শোকেস')}
        </p>
        <h2 className="font-serif text-3xl sm:text-5xl font-bold text-[#2B050B] mt-2">
          {t('Drag the Ring. Taste the Season.', 'রিং টেনে খুঁজুন')}
        </h2>
        <p className="text-sm sm:text-base text-[#2B050B]/70 mt-2">
          {t(
            'Grab the platter and spin it — the dish in front stops with a smooth snap.',
            'প্লেটটি ধরে ঘোরান — সামনের খাবারটি মসৃণভাবে থামবে।'
          )}
        </p>
      </div>

      <div className="glass-panel rounded-3xl p-4 sm:p-8 overflow-hidden relative">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(230,196,123,0.20),transparent_60%)] pointer-events-none" />
        {/* Editorial corner ornaments */}
        <svg aria-hidden="true" viewBox="0 0 40 40" className="pointer-events-none absolute top-3 left-3 w-7 h-7 text-[#9A6B1F]/35">
          <path d="M2 24V2h22" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="8" cy="8" r="1.8" fill="currentColor" />
        </svg>
        <svg aria-hidden="true" viewBox="0 0 40 40" className="pointer-events-none absolute top-3 right-3 w-7 h-7 text-[#9A6B1F]/35">
          <path d="M38 24V2H16" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="32" cy="8" r="1.8" fill="currentColor" />
        </svg>
        <CylinderCarousel
          items={DISH_SHOWCASE_DATA}
          selectedIndex={selected}
          onIndexChange={setSelected}
        />

        <div className="relative mt-2 flex flex-col lg:flex-row items-center gap-5 lg:gap-8">
          <div className="flex-1 text-center lg:text-left space-y-2">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#9A6B1F] font-semibold">
              {dish.cuisine} · {dish.serving}
            </p>
            <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#2B050B]">
              {t(dish.title, dish.bnTitle)}
            </h3>
            <p className="text-sm text-[#2B050B]/75 leading-relaxed">{dish.tagline}</p>
            <p className="text-lg font-bold text-[#9A6B1F]">Tk. {dish.price.toLocaleString()}</p>
          </div>
          <button
            type="button"
            onClick={() => addItem(resolveShowcaseMenuItem(dish, selected, featured), 'primary')}
            className="inline-flex items-center gap-2 px-5 min-h-11 rounded-2xl text-sm font-semibold gold-btn shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            {t('Add to Order', 'অর্ডারে যোগ করুন')}
          </button>
        </div>
      </div>
    </section>
  );
}

export function HomePage() {
  const { config } = useConfig();
  const { t } = useLang();
  const [featured, setFeatured] = useState<MenuItem[]>([]);
  const [comboSpotlight, setComboSpotlight] = useState<MenuItem[]>([]);
  const [featuredLoading, setFeaturedLoading] = useState(true);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [igItems, setIgItems] = useState<GalleryItem[]>([]);
  const [videoOpen, setVideoOpen] = useState(false);
  const videoModalRef = useRef<HTMLDivElement | null>(null);
  useModalA11y(videoModalRef, videoOpen, () => setVideoOpen(false));
  const [perfCapable] = useState(isPerfCapable);
  const [mobileViewport, setMobileViewport] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches
  );
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = () => setMobileViewport(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // GSAP hero entrance — expanding media reveal synced with the splash
  // hand-off, then staggered copy/CTAs/chips and the 3D stage settle in.
  // Pending states live in CSS (.hero-pending) so there's no flash before
  // the GSAP chunk arrives; a watchdog strips them if GSAP never loads.
  // transform/clip-path/opacity only — compositor-fast on mobile too.
  useEffect(() => {
    const section = document.querySelector<HTMLElement>('[data-hero-section]');
    if (!section) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      section.classList.remove('hero-pending');
      return;
    }

    let cancelled = false;
    let revealed = false;
    let killTimeline: (() => void) | undefined;
    let fallbackTimer = 0;
    let watchdogTimer = 0;
    let onSplashDone: (() => void) | undefined;

    const stripPending = () => {
      revealed = true;
      section.classList.remove('hero-pending');
    };

    const start = () => {
      if (cancelled) return;
      window.clearTimeout(fallbackTimer);
      import('gsap')
        .then(({ gsap }) => {
          if (cancelled || revealed) return;
          const media = section.querySelector('[data-hero-media]');
          const tint = section.querySelector('[data-hero-tint]');
          const items = section.querySelectorAll('[data-hero-stagger]');
          const stage = section.querySelector('[data-hero-stage]');
          const cue = section.querySelector('[data-hero-cue]');
          // Drop pending in the same task as the timeline's first writes —
          // no paint happens in between, so no flash of final-state hero.
          stripPending();
          const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
          killTimeline = () => tl.kill();
          if (media) {
            tl.fromTo(
              media,
              { clipPath: 'inset(11% 6% 11% 6% round 36px)' },
              {
                clipPath: 'inset(0% 0% 0% 0% round 0px)',
                duration: 1.6,
                ease: 'power4.inOut',
                clearProps: 'clipPath',
              },
              0
            );
          }
          if (tint) {
            tl.fromTo(
              tint,
              { opacity: 0 },
              { opacity: 1, duration: 1.2, clearProps: 'opacity' },
              0.15
            );
          }
          if (items.length > 0) {
            tl.fromTo(
              items,
              { y: 30, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.9,
                stagger: 0.09,
                clearProps: 'transform,opacity',
              },
              0.45
            );
          }
          if (stage) {
            tl.fromTo(
              stage,
              { y: 36, scale: 0.94, opacity: 0 },
              {
                y: 0,
                scale: 1,
                opacity: 1,
                duration: 1.15,
                clearProps: 'transform,opacity',
              },
              0.6
            );
          }
          if (cue) {
            tl.fromTo(
              cue,
              { y: 10, opacity: 0, xPercent: -50 },
              {
                y: 0,
                opacity: 1,
                xPercent: -50,
                duration: 0.7,
                clearProps: 'transform,opacity',
              },
              1.25
            );
          }
        })
        .catch(() => stripPending());
    };

    // Splash visible right now? Wait for its hand-off event; otherwise
    // (repeat visit in this session) reveal immediately.
    const splashPresent = document.querySelector('.splash-overlay') !== null;
    if (!splashPresent) {
      start();
    } else {
      onSplashDone = () => start();
      window.addEventListener('ss:splash-done', onSplashDone, { once: true });
      fallbackTimer = window.setTimeout(() => {
        if (onSplashDone) window.removeEventListener('ss:splash-done', onSplashDone);
        start();
      }, 1900);
    }
    // Last resort: hero content must appear even if the GSAP chunk stalls.
    watchdogTimer = window.setTimeout(() => {
      if (!revealed) stripPending();
    }, 3000);

    return () => {
      cancelled = true;
      window.clearTimeout(fallbackTimer);
      window.clearTimeout(watchdogTimer);
      if (onSplashDone) window.removeEventListener('ss:splash-done', onSplashDone);
      killTimeline?.();
    };
  }, []);
  const { addItem } = useCart();

  useEffect(() => {
    setFeaturedLoading(true);
    api
      .getMenu({ featured: true })
      .then((d) => setFeatured(d.items.slice(0, 6)))
      .catch(() => {})
      .finally(() => setFeaturedLoading(false));
    api
      .getMenu()
      .then((d) => {
        const combos = d.items.filter((m) =>
          /couple combo|set menu/i.test(`${m.name} ${m.category}`)
        );
        setComboSpotlight(combos.slice(0, 3));
      })
      .catch(() => {});
    api.getReviews().then((d) => setReviews(d.reviews.slice(0, 3))).catch(() => {});
    api
      .getGallery()
      .then((d) => setIgItems(d.items.slice(0, 10)))
      .catch(() => {});
  }, []);

  // Mobile reviews carousel (desktop keeps the static 3-card row)
  const [reviewIndex, setReviewIndex] = useState(0);
  const [reviewPaused, setReviewPaused] = useState(false);
  const reviewResumeRef = useRef(0);
  const pauseReviews = () => {
    setReviewPaused(true);
    window.clearTimeout(reviewResumeRef.current);
    reviewResumeRef.current = window.setTimeout(() => setReviewPaused(false), 8000);
  };
  useEffect(() => {
    if (reviewPaused || reviews.length < 2 || !mobileViewport) return;
    const timer = window.setInterval(
      () => setReviewIndex((i) => (i + 1) % reviews.length),
      5000
    );
    return () => window.clearInterval(timer);
  }, [reviewPaused, reviews.length, mobileViewport]);

  const highlights = [
    {
      icon: UtensilsCrossed,
      title: 'Multi-Cuisine Mastery',
      desc: 'Authentic Chinese sizzling platters, Thai curries, Korean ramen, Continental steaks & charcoal kababs.',
    },
    {
      icon: Coffee,
      title: 'Juice, Dessert & Coffee Corner',
      desc: 'Specialty espresso, Dirty Matcha, fresh seasonal juices, Velvet NY Cheesecake & Ice Cream Parlor.',
    },
    {
      icon: ShieldCheck,
      title: 'Family & Kids Friendly',
      desc: '100% non-smoking family environment with a dedicated kids play zone and zero service charge.',
    },
    {
      icon: ChefHat,
      title: 'Catering & Corporate Events',
      desc: 'Full outside catering, corporate lunches, and tailored opening-day style buffet spreads.',
    },
  ];

  const renderReviewCard = (rev: ReviewItem) => (
    <div className="glass-card-fast rounded-3xl p-5 sm:p-6 space-y-4 h-full">
      <div className="flex items-center justify-between">
        <div className="flex gap-1 text-[#9A6B1F]">
          {Array.from({ length: rev.rating }).map((_, i) => (
            <Star key={i} className="w-4 h-4 fill-[#E6C47B]" aria-hidden="true" />
          ))}
        </div>
        <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#FAF5EB]/5 text-[#2B050B]/70 border border-[#E6C47B]/20">
          {rev.visit_type}
        </span>
      </div>
      <p className="text-sm text-[#2B050B]/85 leading-relaxed italic">
        &ldquo;{rev.comment}&rdquo;
      </p>
      {rev.admin_reply && (
        <div className="rounded-xl p-2.5 bg-[#E6C47B]/10 border border-[#E6C47B]/25 text-xs text-[#2B050B]/80">
          <span className="font-semibold text-[#9A6B1F]">Six Seasons Reply: </span>
          {rev.admin_reply}
        </div>
      )}
      <p className="text-sm font-semibold text-[#9A6B1F]">— {rev.customer_name}</p>
    </div>
  );

  return (
    <div className="relative overflow-hidden">
      {/* Hero Section */}
      <section
        data-hero-section
        className="hero-pending relative min-h-[86vh] sm:min-h-[92vh] flex items-center pt-24 sm:pt-28 pb-12 sm:pb-16 px-4 sm:px-6"
      >
        <div
          data-hero-media
          className="absolute inset-0 scale-[1.07]"
          aria-hidden="true"
        >
          <div
            className="hero-pushin absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url('${config.media.heroBgImage}')` }}
          />
          <div className="hero-sheen" />
        </div>
        <div
          data-hero-tint
          className="absolute inset-0 transition-[background] duration-1000 ease-out"
          style={{
            background:
              'linear-gradient(100deg, rgba(19,2,6,0.95) 0%, rgba(19,2,6,0.84) 44%, rgba(68,11,23,0.48) 100%)',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-7 space-y-5 sm:space-y-6">
            <p data-hero-stagger className="text-[11px] sm:text-xs uppercase tracking-[0.22em] text-[#9A6B1F] font-semibold">
              {config.restaurant.heroBadge}
            </p>

            <h1 data-hero-stagger className="font-serif text-[2.35rem] sm:text-6xl lg:text-7xl font-bold leading-[1.06] tracking-tight text-[#FAF5EB]">
              {config.restaurant.heroTitle}{' '}
              {perfCapable ? (
                <ShinyText
                  text={config.restaurant.heroHighlight}
                  className="font-semibold"
                />
              ) : (
                <span className="font-semibold text-[#E6C47B]">
                  {config.restaurant.heroHighlight}
                </span>
              )}{' '}
              {config.restaurant.heroSuffix}
            </h1>

            <p data-hero-stagger className="text-sm sm:text-lg text-[#2B050B]/82 max-w-2xl leading-relaxed">
              {config.restaurant.heroDescription}
            </p>

            <div data-hero-stagger className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3.5 pt-1">
              <Link
                to="/order"
                className="inline-flex items-center justify-center gap-2 px-4 sm:px-6 py-3.5 rounded-2xl text-sm sm:text-base font-semibold gold-btn"
              >
                <span>{t('Order Online', 'অনলাইনে অর্ডার')}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/menu"
                className="inline-flex items-center justify-center gap-2 px-4 sm:px-6 py-3.5 rounded-2xl text-sm sm:text-base font-semibold liquid-glass-btn text-[#2B050B]"
              >
                <span>{t('Explore Menu', 'সম্পূর্ণ মেনু')}</span>
              </Link>
              <button
                type="button"
                onClick={() => setVideoOpen(true)}
                className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-2 px-5 py-3 sm:py-3.5 rounded-2xl text-sm font-medium text-[#9A6B1F] liquid-glass-btn"
              >
                <Play className="w-4 h-4 fill-[#E6C47B]" />
                <span>{t('Watch Venue Tour', 'রেস্টুরেন্ট ট্যুর দেখুন')}</span>
              </button>
            </div>

            <div data-hero-stagger className="pt-1">
              <DiningHighlightBadges />
            </div>
          </div>

        {/* Illustrated 3D hero stage with cinematic spotlight ring */}
        <div className="lg:col-span-5 relative perspective-stage hero-float">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -m-4 flex items-center justify-center"
          >
            <div className="w-[300px] h-[300px] sm:w-[390px] sm:h-[390px] rounded-full bg-[radial-gradient(circle,rgba(230,196,123,0.28)_0%,rgba(154,107,31,0.08)_48%,transparent_72%)]" />
            <svg
              viewBox="0 0 200 200"
              className="hero-orbit-ring absolute w-[320px] h-[320px] sm:w-[410px] sm:h-[410px] text-[#9A6B1F]/25"
            >
              <circle
                cx="100"
                cy="100"
                r="94"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.7"
                strokeDasharray="4 6"
              />
              <circle
                cx="100"
                cy="100"
                r="82"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.4"
              />
            </svg>
          </div>
          <div data-hero-stage className="relative z-10">
            <HeroCulinaryStage3D />
          </div>
        </div>
        </div>

        <a
          href="#signature-dishes"
          data-hero-cue
          aria-label="Scroll to signature dishes"
          className="scroll-cue absolute bottom-5 left-1/2 -translate-x-1/2 z-10 hidden sm:flex w-11 h-11 items-center justify-center rounded-full liquid-glass-btn text-[#9A6B1F]"
        >
          <ChevronDown className="w-5 h-5" aria-hidden="true" />
        </a>
      </section>

      {/* Our Story */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 items-center">
          <div className="space-y-4">
            <p className="text-xs uppercase tracking-[0.25em] text-[#9A6B1F] font-semibold">
              Our Story
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl font-bold text-[#2B050B]">
              A Family Kitchen in the Heart of Dhanmondi
            </h2>
            <p className="text-[#2B050B]/80 leading-relaxed">
              Six Seasons is a family-run restaurant built on a simple idea: cook
              fresh, season with care, and treat guests like neighbors. From our
              Level-5 home in Concord Lily Heights, we bring Chinese aromatics,
              South Indian spice, and Bengali comfort together in one room —
              whatever the occasion, whatever the hunger.
            </p>
            <p className="text-[#2B050B]/80 leading-relaxed">
              The menu stays purposeful so every plate can be cooked to order:
              char-seared sizzlers, hand-folded wonthons, Thai &amp; Korean broths,
              and sauces simmered in-house. Managed by{' '}
              <strong className="text-[#9A6B1F]">{config.restaurant.managingDirector}</strong>{' '}
              under Restaurant &amp; Hospitality Management, we welcome families
              daily with 100% Halal ingredients, a Kids Play Zone, and zero service charge.
            </p>
            <div className="pt-1 flex flex-wrap gap-3">
              <Link
                to="/journal"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#9A6B1F] hover:underline"
              >
                <span>Read our Culinary Journal &amp; Dining Guides</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2B050B]/80 hover:text-[#9A6B1F]"
              >
                <span>Meet Our Team</span>
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {[
              ['Multi-cuisine', 'Chinese, Indian, Bengali & more'],
              ['Open daily', '11:00 AM – 11:00 PM'],
              ['Level-5 venue', 'Concord Lily Heights, Dhanmondi'],
              ['Halal kitchen', 'Prepared with halal ingredients'],
            ].map(([k, v]) => (
              <div
                key={k}
                className="glass-panel-light rounded-2xl p-4 border border-[#9A6B1F]/20"
              >
                <p className="text-[11px] uppercase tracking-[0.18em] font-semibold text-[#9A6B1F]">
                  {k}
                </p>
                <p className="mt-1 text-sm text-[#2B050B]/85">{v}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CuisineMarquee />

      {/* Scroll-Emerging Portal: Continuously Rotating 6-Dish Platter Showcase */}
      <ScrollPortalSection>
        <RotatingPlateShowcase />
      </ScrollPortalSection>

      {/* Cylinder Carousel: freely draggable 3D dish ring */}
      <CylinderCarouselSection featured={featured} />

      {/* Six Seasons of Bengal Interactive Storyteller */}
      <BengalSeasonsSection />

      {/* Couple Combos & Set Menus Spotlight */}
      {comboSpotlight.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-8">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-[#E6C47B] font-semibold">
                Couple Combos &amp; Set Menus
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#FAF5EB] mt-1">
                Curated Sets for Two &amp; Family Tables
              </h2>
            </div>
            <Link
              to="/catering"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#E6C47B] hover:underline self-start sm:self-auto"
            >
              <span>Event &amp; Catering Packages</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {comboSpotlight.map((combo) => (
              <div
                key={combo.id}
                className="glass-card-fast rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] uppercase tracking-wider font-semibold px-2.5 py-0.5 rounded-full bg-[#E6C47B]/15 text-[#E6C47B] border border-[#E6C47B]/30">
                      #{String(combo.item_number).padStart(2, '0')} · {combo.serving_size}
                    </span>
                    <span className="font-serif text-lg font-bold text-[#E6C47B]">
                      Tk. {Number(combo.price_primary).toLocaleString()}
                    </span>
                  </div>
                  <h3 className="font-serif text-2xl font-bold text-[#FAF5EB]">{combo.name}</h3>
                  <p className="text-xs sm:text-sm text-[#FAF5EB]/75 leading-relaxed">
                    {combo.description}
                  </p>
                </div>
                <div className="flex items-center gap-2 pt-3 border-t border-[#E6C47B]/15">
                  <button
                    type="button"
                    onClick={() => addItem(combo, 'primary')}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold gold-btn"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Combo
                  </button>
                  <Link
                    to="/reservations"
                    className="inline-flex items-center justify-center px-3.5 py-2.5 rounded-xl text-xs font-semibold liquid-glass-btn text-[#FAF5EB]"
                  >
                    Rose Table
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Experience Pillars */}
      <section className="pattern-tile max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
        <Reveal className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <p className="text-xs uppercase tracking-[0.25em] text-[#9A6B1F] font-semibold">
            Why Dine With Us
          </p>
          <h2 className="font-serif text-3xl sm:text-5xl font-bold text-[#FAF5EB] mt-2">
            {perfCapable ? (
              <GradientText
                colors={['#E6C47B', '#F5E2AE', '#C99A49']}
                className="font-semibold"
              >
                Crafted for Families, Food Lovers &amp; Celebrations
              </GradientText>
            ) : (
              'Crafted for Families, Food Lovers & Celebrations'
            )}
          </h2>
          <div className="ornament-divider" aria-hidden="true"><span /></div>
        </Reveal>

        <div className="gsap-stagger grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
          {highlights.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="border-t border-[#E6C47B]/20 pt-5 flex items-start gap-4 group"
              >
                <div className="w-11 h-11 rounded-2xl bg-[#E6C47B]/12 border border-[#E6C47B]/28 flex items-center justify-center text-[#9A6B1F] shrink-0 transition-transform duration-150 ease-out group-hover:scale-105">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#2B050B] mb-1">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#2B050B]/72 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Signature Dishes */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-[#9A6B1F] font-semibold">
              Chef's Recommendations
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl font-bold text-[#2B050B] mt-1">
              Signature Dishes &amp; Combos
            </h2>
          </div>
          <Link
            to="/menu"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#9A6B1F] hover:underline self-start sm:self-auto"
          >
            <span>See all 190 dishes</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </Reveal>

        <div className="gsap-stagger grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {featuredLoading
            ? Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="skeleton-shimmer rounded-3xl p-6 h-80" />
              ))
            : featured.map((item) => (
            <Tilt3DCard key={item.id} intensity={5} className="rounded-3xl">
              <div className="group glass-card-fast rounded-3xl p-5 sm:p-6 h-full flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <DishPhotoSlot
                    imageUrl={item.image_url}
                    alt={item.name}
                    category={item.category}
                    className="h-36"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#E6C47B]/12 text-[#9A6B1F] border border-[#E6C47B]/25">
                      {item.category}
                    </span>
                    <span className="text-xs text-[#2B050B]/50">
                      #{String(item.item_number).padStart(2, '0')}
                    </span>
                  </div>
                  <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#2B050B]">
                    {item.name}
                  </h3>
                  <MenuTagBadges
                    isHalal={item.is_halal}
                    spiceLevel={item.spice_level}
                    servingSize={item.serving_size}
                  />
                  <p className="text-xs sm:text-sm text-[#2B050B]/70 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="pt-3.5 border-t border-[#E6C47B]/15 flex items-center justify-between">
                  <div>
                    <span className="text-lg sm:text-xl font-bold text-[#9A6B1F]">
                      Tk. {item.price_primary.toLocaleString()}
                    </span>
                    <span className="text-xs text-[#2B050B]/60 ml-1.5">
                      ({item.label_primary})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => addItem(item, 'primary')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold gold-btn"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </div>
              </div>
            </Tilt3DCard>
          ))}
        </div>
      </section>

      {/* Signature dish 3D flip showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="glass-panel rounded-3xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs uppercase tracking-[0.25em] text-[#9A6B1F] font-semibold">
              {t('Signature Dishes', 'সিগনেচার খাবার')}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#2B050B]">
              {t('Flip the Dish. Taste the Story.', 'খাবারটি ঘোরান')}
            </h2>
            <p className="text-sm text-[#2B050B]/75 leading-relaxed">
              {t(
                'Tap the card to flip our imperial beef sizzler — glossy garlic-pepper glaze, charred chilies and that cast-iron sizzle, served with zero service charge.',
                'কার্ডে ট্যাপ করে ঘুরিয়ে দেখুন ইম্পেরিয়াল বিফ সিজলার — ঝালমশলার গ্লেজ আর ধোঁয়া ওঠা কাস্ট-আয়রন সিজল, সার্ভিস চার্জ ছাড়াই।'
              )}
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <Link
                to="/reservations"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold gold-btn"
              >
                <CalendarCheck className="w-4 h-4" aria-hidden="true" />
                <span>{t('Book Family Table', 'টেবিল বুক করুন')}</span>
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold liquid-glass-btn text-[#2B050B]"
              >
                <span>{t('Venue & Map', 'লোকেশন ও ম্যাপ')}</span>
              </Link>
            </div>
          </div>
          <div className="lg:col-span-7 flex justify-center lg:justify-end">
            <div className="w-full max-w-md">
              <ProductFlip3D
                dish={DISH_SHOWCASE_DATA[0]}
                onAdd={() => addItem(showcaseToMenuItem(DISH_SHOWCASE_DATA[0], 0), 'primary')}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Opening Day Glimpse */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <Reveal className="glass-panel rounded-3xl p-5 sm:p-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 sm:mb-8">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-[#9A6B1F] font-semibold">
                Our Venue
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#2B050B] mt-1">
                Opening Day &amp; Venue Atmosphere
              </h2>
            </div>
            <Link
              to="/gallery"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold liquid-glass-btn self-start"
            >
              <span>Explore Full Gallery</span>
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              { src: '/media/gallery/099A9250.jpg', label: 'Main Dining Hall' },
              { src: '/media/gallery/099A9251.jpg', label: 'Dessert & Coffee Corner' },
              { src: '/media/gallery/099A9476.jpg', label: 'Opening Day Service' },
              { src: '/media/gallery/099A9631.jpg', label: 'Chefs & Leadership' },
            ].map((photo) => (
              <Link
                key={photo.src}
                to="/gallery"
                className="group relative rounded-2xl overflow-hidden aspect-[4/3] border border-[#E6C47B]/20 bg-[#160408]"
              >
                <img
                  src={photo.src}
                  alt={photo.label}
                  width={1600}
                  height={1200}
                  loading="lazy"
                  decoding="async"
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 50vw"
                  srcSet={`${photo.src.replace(/\.jpg$/, '-640w.jpg')} 640w, ${photo.src.replace(/\.jpg$/, '-1000w.jpg')} 1000w, ${photo.src} 1600w`}
                  className="gsap-parallax-img w-full h-full object-cover scale-[1.15]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-3">
                  <span className="text-xs sm:text-sm font-medium text-[#FAF5EB]">
                    {photo.label}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </Reveal>
      </section>

      {/* Guest Reviews */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-10 sm:space-y-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-[#9A6B1F] font-semibold">
              Guest Voices
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#2B050B] mt-1">
              Recent Reviews From Dhanmondi Diners
            </h2>
            <div className="ornament-divider left" aria-hidden="true"><span /></div>
          </div>
          <Link
            to="/contact#review-box"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold gold-btn self-start sm:self-auto"
          >
            <span>Leave Your Review</span>
          </Link>
        </div>

        {/* Desktop: static 3-up row */}
        {!mobileViewport && (
        <div className="hidden md:grid grid-cols-3 gap-5">
          {reviews.map((rev) => (
            <Tilt3DCard key={rev.id} intensity={4} className="rounded-3xl">
              {renderReviewCard(rev)}
            </Tilt3DCard>
          ))}
        </div>
        )}

        {/* Mobile: auto-rotating single card (pauses on interaction) */}
        {mobileViewport && reviews.length > 0 && (
          <div
            className="md:hidden"
            role="region"
            aria-label="Guest reviews"
            onPointerEnter={() => setReviewPaused(true)}
            onPointerLeave={() => setReviewPaused(false)}
            onFocus={() => setReviewPaused(true)}
            onBlur={() => setReviewPaused(false)}
            onTouchStart={pauseReviews}
          >
            <Suspense
              fallback={renderReviewCard(reviews[reviewIndex % reviews.length])}
            >
              <MotionReviewCard
                cardKey={reviews[reviewIndex % reviews.length].id}
              >
                {renderReviewCard(reviews[reviewIndex % reviews.length])}
              </MotionReviewCard>
            </Suspense>
            <div className="flex items-center justify-between mt-4">
              <button
                type="button"
                aria-label="Previous review"
                onClick={() => {
                  pauseReviews();
                  setReviewIndex(
                    (i) => (i - 1 + reviews.length) % reviews.length
                  );
                }}
                className="inline-flex items-center justify-center w-11 h-11 rounded-full liquid-glass-btn text-[#9A6B1F]"
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>
              <div className="flex items-center gap-2">
                {reviews.map((rev, i) => (
                  <button
                    key={rev.id}
                    type="button"
                    aria-label={`Show review ${i + 1} by ${rev.customer_name}`}
                    aria-current={i === reviewIndex}
                    onClick={() => {
                      pauseReviews();
                      setReviewIndex(i);
                    }}
                    className={`h-11 inline-flex items-center justify-center px-1`}
                  >
                    <span
                      className={`block rounded-full transition-all ${
                        i === reviewIndex
                          ? 'w-6 h-2.5 bg-[#E6C47B]'
                          : 'w-2.5 h-2.5 bg-[#FAF5EB]/30'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <button
                type="button"
                aria-label="Next review"
                onClick={() => {
                  pauseReviews();
                  setReviewIndex((i) => (i + 1) % reviews.length);
                }}
                className="inline-flex items-center justify-center w-11 h-11 rounded-full liquid-glass-btn text-[#9A6B1F]"
              >
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

      </section>

      {/* Instagram wall (latest gallery photos) */}
      {igItems.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-14 sm:pb-20" aria-label="From Instagram">
          <div className="flex items-end justify-between gap-4 mb-5">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-[#9A6B1F] font-semibold flex items-center gap-1.5">
                <Instagram className="w-3.5 h-3.5" aria-hidden="true" />
                From Instagram
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#2B050B] mt-1">
                Fresh From Our Kitchen
              </h2>
            </div>
            {config.socials.instagramUrl ? (
              <a
                href={config.socials.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 min-h-11 px-4 rounded-xl text-xs font-semibold liquid-glass-btn text-[#9A6B1F] shrink-0"
              >
                <Instagram className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Follow us</span>
              </a>
            ) : (
              <Link
                to="/gallery"
                className="inline-flex items-center min-h-11 px-4 rounded-xl text-xs font-semibold liquid-glass-btn text-[#9A6B1F] shrink-0"
              >
                View gallery
              </Link>
            )}
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2 snap-x no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
            {igItems.map((item) => (
              <Link
                key={item.id}
                to="/gallery"
                className="group relative shrink-0 w-44 h-44 sm:w-56 sm:h-56 rounded-2xl overflow-hidden border border-[#E6C47B]/20 snap-start"
                aria-label={`${item.title} — view in gallery`}
              >
                <img
                  src={item.image_url}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent flex items-end p-3">
                  <span className="text-xs font-medium text-[#FAF5EB] line-clamp-1">
                    {item.title}
                  </span>
                </span>
                <span className="dish-shine" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Walkthrough Video Modal */}
      <AnimatePresence>
        {videoOpen && (
          <motion.div
            ref={videoModalRef}
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
            onClick={() => setVideoOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.94 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.94 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel rounded-3xl p-4 sm:p-6 max-w-4xl w-full space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#9A6B1F]">
                  Six Seasons Restaurant — Venue Walkthrough
                </h3>
                <button
                  type="button"
                  onClick={() => setVideoOpen(false)}
                  aria-label="Close modal"
                  className="p-2 rounded-xl liquid-glass-btn"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <video
                src={config.media.walkthroughVideoUrl}
                controls
                autoPlay
                className="w-full max-h-[72vh] rounded-2xl bg-black"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
