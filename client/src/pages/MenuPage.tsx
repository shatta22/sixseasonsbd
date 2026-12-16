import { memo, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Beef,
  BookOpen,
  CakeSlice,
  ChevronLeft,
  ChevronRight,
  Citrus,
  Coffee,
  Croissant,
  CupSoda,
  Drumstick,
  Fish,
  Flame,
  Heart,
  History,
  LayoutGrid,
  MessageCircle,
  Pizza,
  Plus,
  Printer,
  Sandwich,
  Search,
  Soup,
  Sparkles,
  UtensilsCrossed,
  Wheat,
  X,
  type LucideIcon,
} from 'lucide-react';

function categoryIcon(cat: string): LucideIcon {
  const c = cat.toLowerCase();
  if (c === 'all') return LayoutGrid;
  if (c.includes('sizzl')) return Flame;
  if (c.includes('kabab') || c.includes('kebab')) return Drumstick;
  if (c.includes('beef') || c.includes('steak')) return Beef;
  if (c.includes('chicken')) return Drumstick;
  if (c.includes('fish') || c.includes('seafood') || c.includes('prawn')) return Fish;
  if (c.includes('pizza')) return Pizza;
  if (c.includes('ramen') || c.includes('soup') || c.includes('tom yum')) return Soup;
  if (c.includes('thai')) return Citrus;
  if (c.includes('pasta') || c.includes('noodle')) return Wheat;
  if (c.includes('dessert') || c.includes('cake') || c.includes('ice cream')) return CakeSlice;
  if (c.includes('coffee')) return Coffee;
  if (c.includes('juice') || c.includes('drink') || c.includes('mocktail') || c.includes('shake')) return CupSoda;
  if (c.includes('sandwich') || c.includes('burger')) return Sandwich;
  if (c.includes('bread') || c.includes('bakery')) return Croissant;
  if (c.includes('chinese')) return UtensilsCrossed;
  return UtensilsCrossed;
}
import { api } from '../api';
import { useModalA11y } from '../utils/modalA11y';
import type { MenuCategoryCount, MenuItem, MenuPage as MenuPageType } from '../types';
import { useCart } from '../context/CartContext';
import { useConfig } from '../context/ConfigContext';
import { useLang } from '../context/LanguageContext';
import { DishPhotoSlot } from '../components/DishPhotoSlot';
import { MenuTagBadges } from '../components/MenuTagBadges';
import { ComboPlatterBuilder } from '../components/ComboPlatterBuilder';
import { printMenuPdf } from '../utils/printReceipt';
import { buildDishWhatsAppMessage, buildWhatsAppUrl } from '../utils/whatsapp';

const INITIAL_BATCH = 30;
const SPICE_FILTERS = ['All', 'No Spice', 'Mild', 'Medium', 'Spicy', 'Extra Spicy'];

const MenuCard = memo(function MenuCard({
  item,
  portion,
  addLabel,
  isFavorite,
  onPortionChange,
  onQuickView,
  onAdd,
  onToggleFavorite,
}: {
  item: MenuItem;
  portion: 'primary' | 'secondary';
  addLabel: string;
  isFavorite: boolean;
  onPortionChange: (id: number, portion: 'primary' | 'secondary') => void;
  onQuickView: (item: MenuItem) => void;
  onAdd: (item: MenuItem, portion: 'primary' | 'secondary') => void;
  onToggleFavorite: (id: number) => void;
}) {
  const hasSecondary = item.price_secondary != null;
  const activePrice =
    portion === 'secondary' && hasSecondary
      ? Number(item.price_secondary)
      : Number(item.price_primary);

  return (
    <div
      style={{ contentVisibility: 'auto', containIntrinsicSize: '360px' }}
      className="relative group glass-card-fast rounded-2xl sm:rounded-3xl p-4 sm:p-5 flex flex-col justify-between gap-3.5"
    >
      <button
        type="button"
        onClick={() => onToggleFavorite(item.id)}
        aria-pressed={isFavorite}
        aria-label={
          isFavorite ? `Remove ${item.name} from favorites` : `Save ${item.name} to favorites`
        }
        className={`absolute top-2.5 right-2.5 z-10 inline-flex items-center justify-center min-w-11 min-h-11 rounded-full border backdrop-blur-sm transition active:scale-90 ${
          isFavorite
            ? 'bg-red-500/25 border-red-400/50 text-red-300'
            : 'bg-[#F7F0E3]/70 border-[#E6C47B]/30 text-[#2B050B]/75 hover:text-red-300'
        }`}
      >
        <Heart className={`w-5 h-5 ${isFavorite ? 'fill-red-400 text-red-300' : ''}`} aria-hidden="true" />
      </button>
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => onQuickView(item)}
          className="block w-full text-left focus:outline-none"
          aria-label={`Inspect ${item.name}`}
        >
          <DishPhotoSlot
            imageUrl={item.image_url}
            alt={item.name}
            category={item.subcategory || item.category}
            className="h-40 sm:h-44"
          />
        </button>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9A6B1F]">
              #{String(item.item_number).padStart(2, '0')} · {item.subcategory || item.category}
            </span>
            {item.is_featured === 1 && (
              <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-[#E6C47B]/15 text-[#9A6B1F] border border-[#E6C47B]/30 shrink-0">
                <Sparkles className="w-2.5 h-2.5" />
                Chef&apos;s Pick
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onQuickView(item)}
            className="text-left block w-full"
          >
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#2B050B] leading-snug hover:text-[#9A6B1F] transition">
              {item.name}
            </h2>
          </button>

          <MenuTagBadges
            isHalal={item.is_halal}
            spiceLevel={item.spice_level}
            servingSize={item.serving_size}
          />

          {item.description && (
            <p className="text-xs sm:text-sm text-[#2B050B]/70 leading-relaxed line-clamp-2">
              {item.description}
            </p>
          )}

          {item.unit_note && (
            <p className="text-[11px] text-[#9A6B1F]/85">{item.unit_note}</p>
          )}
        </div>
      </div>

      <div className="space-y-2.5 pt-3 border-t border-[#E6C47B]/15">
        {hasSecondary && (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onPortionChange(item.id, 'primary')}
              className={`px-2.5 py-2 rounded-xl text-xs font-medium border transition ${
                portion === 'primary'
                  ? 'bg-[#E6C47B]/20 border-[#E6C47B] text-[#9A6B1F]'
                  : 'liquid-glass-btn text-[#2B050B]/75'
              }`}
            >
              {item.label_primary}: Tk. {item.price_primary}
            </button>
            <button
              type="button"
              onClick={() => onPortionChange(item.id, 'secondary')}
              className={`px-2.5 py-2 rounded-xl text-xs font-medium border transition ${
                portion === 'secondary'
                  ? 'bg-[#E6C47B]/20 border-[#E6C47B] text-[#9A6B1F]'
                  : 'liquid-glass-btn text-[#2B050B]/75'
              }`}
            >
              {item.label_secondary}: Tk. {item.price_secondary}
            </button>
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          <div>
            <span key={activePrice} className="price-tick text-lg font-bold text-[#9A6B1F]">
              Tk. {activePrice.toLocaleString()}
            </span>
            {!hasSecondary && (
              <span className="text-xs text-[#2B050B]/55 ml-1.5">
                ({item.label_primary})
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onAdd(item, portion)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold gold-btn min-h-[40px]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{addLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
});

export function MenuPage() {
  const { config } = useConfig();
  const { t } = useLang();
  const [searchParams] = useSearchParams();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<MenuCategoryCount[]>([]);
  const [pages, setPages] = useState<MenuPageType[]>([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [activeSpice, setActiveSpice] = useState('All');
  const [query, setQuery] = useState(() => searchParams.get('q') || '');
  const [visibleLimit, setVisibleLimit] = useState(INITIAL_BATCH);
  const [loading, setLoading] = useState(true);
  const [bookOpen, setBookOpen] = useState(false);
  const [activePageIndex, setActivePageIndex] = useState(0);
  const [selectedPortions, setSelectedPortions] = useState<Record<number, 'primary' | 'secondary'>>({});
  const [favorites, setFavorites] = useState<number[]>(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem('ss_favorites') || '[]');
      return Array.isArray(parsed) ? parsed.filter((n) => typeof n === 'number') : [];
    } catch {
      return [];
    }
  });
  const [recentIds, setRecentIds] = useState<number[]>(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem('ss_recent') || '[]');
      return Array.isArray(parsed) ? parsed.filter((n) => typeof n === 'number') : [];
    } catch {
      return [];
    }
  });
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'name'>('featured');
  const [chefOnly, setChefOnly] = useState(false);
  const handleToggleFavorite = useCallback((id: number) => {
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id];
      try {
        localStorage.setItem('ss_favorites', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);
  const favoritesSet = useMemo(() => new Set(favorites), [favorites]);
  const recentSet = useMemo(() => new Set(recentIds), [recentIds]);
  const [quickViewItem, setQuickViewItem] = useState<MenuItem | null>(null);
  const { addItem } = useCart();
  const handlePortionChange = useCallback(
    (id: number, portion: 'primary' | 'secondary') =>
      setSelectedPortions((p) => ({ ...p, [id]: portion })),
    []
  );
  const handleQuickView = useCallback((item: MenuItem) => {
    setQuickViewItem(item);
    setRecentIds((prev) => {
      const next = [item.id, ...prev.filter((id) => id !== item.id)].slice(0, 12);
      try {
        localStorage.setItem('ss_recent', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);
  const handleAdd = useCallback(
    (item: MenuItem, portion: 'primary' | 'secondary') => addItem(item, portion),
    [addItem]
  );
  // Deferred filter values: chips/search stay instant while React
  // schedules the (heavier) grid re-render in the background.
  const quickViewRef = useRef<HTMLDivElement | null>(null);
  const bookRef = useRef<HTMLDivElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);
  useModalA11y(quickViewRef, quickViewItem !== null, () => setQuickViewItem(null));
  useModalA11y(bookRef, bookOpen, () => setBookOpen(false));

  // Press "/" anywhere (outside a field) to jump to dish search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
      e.preventDefault();
      searchRef.current?.focus();
      searchRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const deferredCategory = useDeferredValue(activeCategory);
  const deferredSpice = useDeferredValue(activeSpice);
  const deferredQuery = useDeferredValue(query);

  useEffect(() => {
    setLoading(true);
    Promise.all([api.getMenu(), api.getMenuPages()])
      .then(([menuData, pageData]) => {
        setItems(menuData.items);
        setCategories(menuData.categories);
        setPages(pageData.pages);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    setVisibleLimit(INITIAL_BATCH);
  }, [activeCategory, activeSpice, query]);

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    const filteredItems = items.filter((item) => {
      if (deferredCategory === '__fav') {
        if (!favoritesSet.has(item.id)) return false;
      } else if (deferredCategory === '__recent') {
        if (!recentSet.has(item.id)) return false;
      } else if (deferredCategory !== 'All' && item.category !== deferredCategory) {
        return false;
      }
      if (chefOnly && item.is_featured !== 1) return false;
      if (deferredSpice !== 'All' && item.spice_level !== deferredSpice) return false;
      if (q) {
        return (
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.subcategory.toLowerCase().includes(q) ||
          item.serving_size.toLowerCase().includes(q) ||
          item.spice_level.toLowerCase().includes(q) ||
          String(item.item_number).includes(q)
        );
      }
      return true;
    });
    const sorted = [...filteredItems];
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.price_primary - b.price_primary);
    else if (sortBy === 'price-desc') sorted.sort((a, b) => b.price_primary - a.price_primary);
    else if (sortBy === 'name') sorted.sort((a, b) => a.name.localeCompare(b.name));
    return sorted;
  }, [items, deferredCategory, deferredSpice, deferredQuery, favoritesSet, recentSet, chefOnly, sortBy]);

  const displayed = useMemo(
    () => filtered.slice(0, visibleLimit),
    [filtered, visibleLimit]
  );

  return (
    <div className="pt-24 sm:pt-28 pb-20 px-3.5 sm:px-6 max-w-7xl mx-auto">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6 mb-6 sm:mb-10">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-[#9A6B1F] font-semibold">
            {t('Interactive Digital & Print Menu', 'ইন্টারেক্টিভ ডিজিটাল ও প্রিন্ট মেনু')}
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#2B050B] mt-1">
            {config.restaurant.shortName} {t('Complete Menu', 'সম্পূর্ণ মেনু')}
          </h1>
          <p className="text-xs sm:text-base text-[#2B050B]/70 mt-1.5 max-w-2xl">
            {t(
              `All ${items.length || 190} authentic 100% Halal dishes with spice levels, serving sizes & photo previews. Prices in Taka · `,
              `আমাদের সবগুলো (${items.length || 190}+) ১০০% হালাল খাবার — ঝাল ও সার্ভিং সাইজ ট্যাগসহ। মূল্য টাকায় · `
            )}
            <strong className="text-[#9A6B1F]">
              {t('No Service Charge', 'সার্ভিস চার্জ ফ্রি')}
            </strong>
            .
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 self-start w-full lg:w-auto">
          <button
            type="button"
            onClick={() => printMenuPdf(items, config.restaurant)}
            disabled={items.length === 0}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-xs sm:text-sm font-semibold liquid-glass-btn text-[#9A6B1F] w-full sm:w-auto disabled:opacity-50"
          >
            <Printer className="w-4 h-4" />
            <span>Print / Save PDF Menu</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActivePageIndex(0);
              setBookOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-xs sm:text-sm font-semibold gold-btn w-full sm:w-auto"
          >
            <BookOpen className="w-4 h-4" />
            <span>View Menu Card Pictures ({pages.length})</span>
          </button>
        </div>
      </div>

      {/* Interactive 3-Step Combo / Platter Builder */}
      {items.length > 0 && (
        <div className="mb-6 sm:mb-8">
          <ComboPlatterBuilder items={items} />
        </div>
      )}

      {/* Search + Swipeable Category Rail + Spice Filter */}
      <div className="glass-panel sticky top-[4.5rem] sm:top-20 z-30 rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 mb-6 sm:mb-8 space-y-3 sm:space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[#9A6B1F] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            ref={searchRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search dish name, #number, serving (1:3), or spice..."
            className="w-full pl-10 pr-4 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-base sm:text-sm text-[#2B050B] placeholder:text-[#2B050B]/45 focus:outline-none focus:border-[#E6C47B]"
          />
        </div>

        <div className="flex md:flex-wrap gap-2 overflow-x-auto no-scrollbar pb-0.5">
          <button
            type="button"
            onClick={() => setActiveCategory('All')}
            aria-pressed={activeCategory === 'All'}
            className={`relative isolate inline-flex items-center min-h-11 px-4 py-2.5 rounded-xl text-xs sm:text-sm whitespace-nowrap shrink-0 transition-colors ${
              activeCategory === 'All'
                ? 'text-[#160408] font-semibold'
                : 'liquid-glass-btn text-[#2B050B]/85 font-medium'
            }`}
          >
            {activeCategory === 'All' && (
              <motion.span
                layoutId="menu-cat-pill"
                transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                className="absolute inset-0 z-0 rounded-xl bg-gradient-to-r from-[#F5E2AE] via-[#E6C47B] to-[#C99A49] shadow-[inset_0_1px_1px_rgba(255,255,255,0.65)]"
              />
            )}
            <LayoutGrid className="relative z-10 w-4 h-4 mr-1.5 shrink-0" aria-hidden="true" />
            <span className="relative z-10">All ({items.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveCategory('__fav')}
            aria-pressed={activeCategory === '__fav'}
            className={`relative isolate inline-flex items-center min-h-11 px-4 py-2.5 rounded-xl text-xs sm:text-sm whitespace-nowrap shrink-0 transition-colors ${
              activeCategory === '__fav'
                ? 'text-[#160408] font-semibold'
                : 'liquid-glass-btn text-[#2B050B]/85 font-medium'
            }`}
          >
            {activeCategory === '__fav' && (
              <motion.span
                layoutId="menu-cat-pill"
                transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                className="absolute inset-0 z-0 rounded-xl bg-gradient-to-r from-[#F5E2AE] via-[#E6C47B] to-[#C99A49] shadow-[inset_0_1px_1px_rgba(255,255,255,0.65)]"
              />
            )}
            <Heart className={`relative z-10 w-4 h-4 mr-1.5 shrink-0 ${activeCategory === '__fav' ? 'fill-[#160408]' : 'text-red-300'}`} aria-hidden="true" />
            <span className="relative z-10">Favorites ({favorites.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveCategory('__recent')}
            aria-pressed={activeCategory === '__recent'}
            className={`relative isolate inline-flex items-center min-h-11 px-4 py-2.5 rounded-xl text-xs sm:text-sm whitespace-nowrap shrink-0 transition-colors ${
              activeCategory === '__recent'
                ? 'text-[#160408] font-semibold'
                : 'liquid-glass-btn text-[#2B050B]/85 font-medium'
            }`}
          >
            {activeCategory === '__recent' && (
              <motion.span
                layoutId="menu-cat-pill"
                transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                className="absolute inset-0 z-0 rounded-xl bg-gradient-to-r from-[#F5E2AE] via-[#E6C47B] to-[#C99A49] shadow-[inset_0_1px_1px_rgba(255,255,255,0.65)]"
              />
            )}
            <History className="relative z-10 w-4 h-4 mr-1.5 shrink-0" aria-hidden="true" />
            <span className="relative z-10">Recent ({recentIds.length})</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat.category}
              type="button"
              onClick={() => setActiveCategory(cat.category)}
              aria-pressed={activeCategory === cat.category}
              className={`relative isolate inline-flex items-center min-h-11 px-4 py-2.5 rounded-xl text-xs sm:text-sm whitespace-nowrap shrink-0 transition-colors ${
                activeCategory === cat.category
                  ? 'text-[#160408] font-semibold'
                  : 'liquid-glass-btn text-[#2B050B]/85 font-medium'
              }`}
            >
              {activeCategory === cat.category && (
                <motion.span
                  layoutId="menu-cat-pill"
                  transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                  className="absolute inset-0 z-0 rounded-xl bg-gradient-to-r from-[#F5E2AE] via-[#E6C47B] to-[#C99A49] shadow-[inset_0_1px_1px_rgba(255,255,255,0.65)]"
                />
              )}
              {(() => {
                const CatIcon = categoryIcon(cat.category);
                return (
                  <CatIcon
                    className="relative z-10 w-4 h-4 mr-1.5 shrink-0"
                    aria-hidden="true"
                  />
                );
              })()}
              <span className="relative z-10">
                {cat.category} ({cat.count})
              </span>
            </button>
          ))}
        </div>

        {/* Spice Level Filter Rail */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1 border-t border-[#E6C47B]/15">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#9A6B1F] whitespace-nowrap shrink-0">
            <Flame className="w-3.5 h-3.5" />
            Spice:
          </span>
          {SPICE_FILTERS.map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => setActiveSpice(sp)}
              aria-pressed={activeSpice === sp}
              className={`inline-flex items-center min-h-9 px-3.5 py-2 rounded-full text-[11px] font-medium whitespace-nowrap shrink-0 border transition ${
                activeSpice === sp
                  ? 'bg-[#E6C47B] text-[#160408] border-[#E6C47B] font-semibold'
                  : 'bg-[#FAF5EB]/5 text-[#2B050B]/75 border-[#E6C47B]/20 hover:border-[#E6C47B]/50'
              }`}
            >
              {sp}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Digital Menu Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="skeleton-shimmer rounded-3xl p-6 h-80 space-y-4">
              <div className="h-36 rounded-2xl bg-[#FAF5EB]/5" />
              <div className="h-4 w-28 rounded-full bg-[#E6C47B]/10" />
              <div className="h-6 w-3/4 rounded-xl bg-[#FAF5EB]/10" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-panel rounded-3xl p-10 text-center">
          <p className="font-serif text-2xl text-[#9A6B1F]">No matching dishes found</p>
          <p className="text-sm text-[#2B050B]/65 mt-1">
            Try clearing your search or switching cuisine/spice filters.
          </p>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="menu-sort">Sort dishes</label>
            <select
              id="menu-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="min-h-11 px-3.5 py-2 rounded-xl bg-[#F7F0E3]/85 border border-[#E6C47B]/25 text-xs sm:text-sm text-[#2B050B] focus:outline-none focus:border-[#E6C47B]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name">Name A–Z</option>
            </select>
            <button
              type="button"
              onClick={() => setChefOnly((v) => !v)}
              aria-pressed={chefOnly}
              className={`inline-flex items-center gap-1.5 min-h-11 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border transition ${
                chefOnly
                  ? 'bg-[#E6C47B]/20 border-[#E6C47B] text-[#9A6B1F]'
                  : 'liquid-glass-btn text-[#2B050B]/80'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              Chef&apos;s Pick only
            </button>
            {deferredCategory === '__fav' && favorites.length === 0 && (
              <span className="text-xs text-[#2B050B]/65">
                Tap the heart on any dish to save it here.
              </span>
            )}
            {deferredCategory === '__recent' && recentIds.length === 0 && (
              <span className="text-xs text-[#2B050B]/65">
                Dishes you open will appear here.
              </span>
            )}
          </div>

          <div
            key={`${deferredCategory}|${deferredSpice}|${deferredQuery}`}
            className="ss-grid-in grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {displayed.map((item) => (
              <MenuCard
                key={item.id}
                item={item}
                portion={selectedPortions[item.id] || 'primary'}
                addLabel={t('Add to Cart', 'কার্টে যোগ করুন')}
                isFavorite={favoritesSet.has(item.id)}
                onToggleFavorite={handleToggleFavorite}
                onPortionChange={handlePortionChange}
                onQuickView={handleQuickView}
                onAdd={handleAdd}
              />
            ))}
          </div>

          {visibleLimit < filtered.length && (
            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => setVisibleLimit((v) => v + 40)}
                className="px-7 py-3.5 rounded-2xl text-sm font-semibold liquid-glass-btn text-[#9A6B1F]"
              >
                Show More Dishes ({filtered.length - visibleLimit} remaining)
              </button>
            </div>
          )}
        </>
      )}

      {/* Interactive Dish Quick-View Modal */}
      <AnimatePresence>
        {quickViewItem && (
          <motion.div
            ref={quickViewRef}
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setQuickViewItem(null)}
            className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3 sm:p-4"
          >
            <motion.div
              initial={{ scale: 0.94 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.94 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel rounded-3xl p-5 sm:p-6 max-w-lg w-full space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#9A6B1F]">
                    #{String(quickViewItem.item_number).padStart(2, '0')} · {quickViewItem.category}
                  </span>
                  <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#2B050B] mt-0.5">
                    {quickViewItem.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setQuickViewItem(null)}
                  aria-label="Close dish preview"
                  className="p-2 rounded-xl liquid-glass-btn shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <DishPhotoSlot
                imageUrl={quickViewItem.image_url}
                alt={quickViewItem.name}
                category={quickViewItem.subcategory || quickViewItem.category}
                className="h-52 sm:h-60"
              />

              <MenuTagBadges
                isHalal={quickViewItem.is_halal}
                spiceLevel={quickViewItem.spice_level}
                servingSize={quickViewItem.serving_size}
              />

              {quickViewItem.description && (
                <p className="text-sm text-[#2B050B]/80 leading-relaxed">
                  {quickViewItem.description}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E6C47B]/20">
                <div>
                  <span className="text-2xl font-bold text-[#9A6B1F]">
                    Tk. {quickViewItem.price_primary.toLocaleString()}
                  </span>
                  <span className="text-xs text-[#2B050B]/60 ml-1.5">
                    ({quickViewItem.label_primary})
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={buildWhatsAppUrl(
                      config.socials.whatsappNumber,
                      buildDishWhatsAppMessage(
                        config.restaurant.name,
                        quickViewItem,
                        quickViewItem.label_primary,
                        quickViewItem.price_primary
                      )
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-emerald-600/25 hover:bg-emerald-600/40 border border-emerald-400/40 text-emerald-200"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      addItem(quickViewItem, selectedPortions[quickViewItem.id] || 'primary');
                      setQuickViewItem(null);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold gold-btn"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add to Cart</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Original Menu Card Scans Modal */}
      <AnimatePresence>
        {bookOpen && pages.length > 0 && (
          <motion.div
            ref={bookRef}
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setBookOpen(false)}
            className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3 sm:p-4"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel rounded-3xl p-4 sm:p-6 max-w-4xl w-full max-h-[92vh] flex flex-col gap-4"
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-widest text-[#9A6B1F]">
                    Page {activePageIndex + 1} of {pages.length}
                  </p>
                  <h3 className="font-serif text-lg sm:text-2xl font-bold text-[#2B050B]">
                    {pages[activePageIndex]?.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setBookOpen(false)}
                  aria-label="Close modal"
                  className="p-2 rounded-xl liquid-glass-btn"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="relative flex-1 overflow-auto flex items-center justify-center bg-[#EFE4D0] rounded-2xl p-2">
                <img
                  src={pages[activePageIndex]?.image_url}
                  alt={pages[activePageIndex]?.title}
                  className="max-h-[65vh] w-auto rounded-xl object-contain"
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setActivePageIndex((i) => (i - 1 + pages.length) % pages.length)
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm liquid-glass-btn"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>
                <div className="hidden sm:flex gap-1.5 overflow-x-auto max-w-md py-1">
                  {pages.map((p, idx) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setActivePageIndex(idx)}
                      className={`w-7 h-7 rounded-lg text-xs font-semibold shrink-0 transition ${
                        idx === activePageIndex
                          ? 'gold-btn'
                          : 'liquid-glass-btn text-[#2B050B]/75'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setActivePageIndex((i) => (i + 1) % pages.length)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm gold-btn font-semibold"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
