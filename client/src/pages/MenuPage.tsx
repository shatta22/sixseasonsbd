import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Flame,
  MessageCircle,
  Plus,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { api } from '../api';
import type { MenuCategoryCount, MenuItem, MenuPage as MenuPageType } from '../types';
import { useCart } from '../context/CartContext';
import { useConfig } from '../context/ConfigContext';
import { useLang } from '../context/LanguageContext';
import { DishPhotoSlot } from '../components/DishPhotoSlot';
import { MenuTagBadges } from '../components/MenuTagBadges';
import { buildDishWhatsAppMessage, buildWhatsAppUrl } from '../utils/whatsapp';

const INITIAL_BATCH = 30;
const SPICE_FILTERS = ['All', 'No Spice', 'Mild', 'Medium', 'Spicy', 'Extra Spicy'];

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
  const [quickViewItem, setQuickViewItem] = useState<MenuItem | null>(null);
  const { addItem } = useCart();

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
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (activeCategory !== 'All' && item.category !== activeCategory) return false;
      if (activeSpice !== 'All' && item.spice_level !== activeSpice) return false;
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
  }, [items, activeCategory, activeSpice, query]);

  const displayed = useMemo(
    () => filtered.slice(0, visibleLimit),
    [filtered, visibleLimit]
  );

  return (
    <div className="pt-24 sm:pt-28 pb-20 px-3.5 sm:px-6 max-w-7xl mx-auto">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6 mb-6 sm:mb-10">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-[#E6C47B] font-semibold">
            {t('Interactive Digital & Print Menu', 'ইন্টারেক্টিভ ডিজিটাল ও প্রিন্ট মেনু')}
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#FAF5EB] mt-1">
            {config.restaurant.shortName} {t('Complete Menu', 'সম্পূর্ণ মেনু')}
          </h1>
          <p className="text-xs sm:text-base text-[#FAF5EB]/70 mt-1.5 max-w-2xl">
            {t(
              `All ${items.length || 190} authentic 100% Halal dishes with spice levels, serving sizes & photo previews. Prices in Taka · `,
              `আমাদের সবগুলো (${items.length || 190}+) ১০০% হালাল খাবার — ঝাল ও সার্ভিং সাইজ ট্যাগসহ। মূল্য টাকায় · `
            )}
            <strong className="text-[#E6C47B]">
              {t('No Service Charge', 'সার্ভিস চার্জ ফ্রি')}
            </strong>
            .
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setActivePageIndex(0);
            setBookOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-xs sm:text-sm font-semibold gold-btn self-start w-full sm:w-auto"
        >
          <BookOpen className="w-4 h-4" />
          <span>View Menu Card Pictures ({pages.length})</span>
        </button>
      </div>

      {/* Search + Swipeable Category Rail + Spice Filter */}
      <div className="glass-panel rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 mb-6 sm:mb-8 space-y-3 sm:space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[#E6C47B] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search dish name, #number, serving (1:3), or spice..."
            className="w-full pl-10 pr-4 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl bg-[#160408]/80 border border-[#E6C47B]/25 text-base sm:text-sm text-[#FAF5EB] placeholder:text-[#FAF5EB]/45 focus:outline-none focus:border-[#E6C47B]"
          />
        </div>

        <div className="flex md:flex-wrap gap-2 overflow-x-auto no-scrollbar pb-0.5">
          <button
            type="button"
            onClick={() => setActiveCategory('All')}
            className={`px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition ${
              activeCategory === 'All'
                ? 'gold-btn font-semibold'
                : 'liquid-glass-btn text-[#FAF5EB]/85'
            }`}
          >
            All ({items.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.category}
              type="button"
              onClick={() => setActiveCategory(cat.category)}
              className={`px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition ${
                activeCategory === cat.category
                  ? 'gold-btn font-semibold'
                  : 'liquid-glass-btn text-[#FAF5EB]/85'
              }`}
            >
              {cat.category} ({cat.count})
            </button>
          ))}
        </div>

        {/* Spice Level Filter Rail */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1 border-t border-[#E6C47B]/15">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#E6C47B] whitespace-nowrap shrink-0">
            <Flame className="w-3.5 h-3.5" />
            Spice:
          </span>
          {SPICE_FILTERS.map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => setActiveSpice(sp)}
              className={`px-3 py-1 rounded-full text-[11px] font-medium whitespace-nowrap shrink-0 border transition ${
                activeSpice === sp
                  ? 'bg-[#E6C47B] text-[#160408] border-[#E6C47B] font-semibold'
                  : 'bg-[#FAF5EB]/5 text-[#FAF5EB]/75 border-[#E6C47B]/20 hover:border-[#E6C47B]/50'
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
          <p className="font-serif text-2xl text-[#E6C47B]">No matching dishes found</p>
          <p className="text-sm text-[#FAF5EB]/65 mt-1">
            Try clearing your search or switching cuisine/spice filters.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayed.map((item) => {
              const portion = selectedPortions[item.id] || 'primary';
              const hasSecondary = item.price_secondary != null;
              const activePrice =
                portion === 'secondary' && hasSecondary
                  ? Number(item.price_secondary)
                  : Number(item.price_primary);

              return (
                <div
                  key={item.id}
                  style={{ contentVisibility: 'auto', containIntrinsicSize: '360px' }}
                  className="group glass-card-fast rounded-2xl sm:rounded-3xl p-4 sm:p-5 flex flex-col justify-between gap-3.5"
                >
                  <div className="space-y-3">
                    <button
                      type="button"
                      onClick={() => setQuickViewItem(item)}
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
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#E6C47B]">
                          #{String(item.item_number).padStart(2, '0')} · {item.subcategory || item.category}
                        </span>
                        {item.is_featured === 1 && (
                          <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-[#E6C47B]/15 text-[#E6C47B] border border-[#E6C47B]/30 shrink-0">
                            <Sparkles className="w-2.5 h-2.5" />
                            Chef&apos;s Pick
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => setQuickViewItem(item)}
                        className="text-left block w-full"
                      >
                        <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#FAF5EB] leading-snug hover:text-[#E6C47B] transition">
                          {item.name}
                        </h2>
                      </button>

                      <MenuTagBadges
                        isHalal={item.is_halal}
                        spiceLevel={item.spice_level}
                        servingSize={item.serving_size}
                      />

                      {item.description && (
                        <p className="text-xs sm:text-sm text-[#FAF5EB]/70 leading-relaxed line-clamp-2">
                          {item.description}
                        </p>
                      )}

                      {item.unit_note && (
                        <p className="text-[11px] text-[#E6C47B]/85">{item.unit_note}</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2.5 pt-3 border-t border-[#E6C47B]/15">
                    {hasSecondary && (
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedPortions((p) => ({ ...p, [item.id]: 'primary' }))
                          }
                          className={`px-2.5 py-2 rounded-xl text-xs font-medium border transition ${
                            portion === 'primary'
                              ? 'bg-[#E6C47B]/20 border-[#E6C47B] text-[#E6C47B]'
                              : 'liquid-glass-btn text-[#FAF5EB]/75'
                          }`}
                        >
                          {item.label_primary}: Tk. {item.price_primary}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedPortions((p) => ({ ...p, [item.id]: 'secondary' }))
                          }
                          className={`px-2.5 py-2 rounded-xl text-xs font-medium border transition ${
                            portion === 'secondary'
                              ? 'bg-[#E6C47B]/20 border-[#E6C47B] text-[#E6C47B]'
                              : 'liquid-glass-btn text-[#FAF5EB]/75'
                          }`}
                        >
                          {item.label_secondary}: Tk. {item.price_secondary}
                        </button>
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="text-lg font-bold text-[#E6C47B]">
                          Tk. {activePrice.toLocaleString()}
                        </span>
                        {!hasSecondary && (
                          <span className="text-xs text-[#FAF5EB]/55 ml-1.5">
                            ({item.label_primary})
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => addItem(item, portion)}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold gold-btn min-h-[40px]"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{t('Add to Cart', 'কার্টে যোগ করুন')}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {visibleLimit < filtered.length && (
            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => setVisibleLimit((v) => v + 40)}
                className="px-7 py-3.5 rounded-2xl text-sm font-semibold liquid-glass-btn text-[#E6C47B]"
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
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setQuickViewItem(null)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4"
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
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#E6C47B]">
                    #{String(quickViewItem.item_number).padStart(2, '0')} · {quickViewItem.category}
                  </span>
                  <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#FAF5EB] mt-0.5">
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
                <p className="text-sm text-[#FAF5EB]/80 leading-relaxed">
                  {quickViewItem.description}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E6C47B]/20">
                <div>
                  <span className="text-2xl font-bold text-[#E6C47B]">
                    Tk. {quickViewItem.price_primary.toLocaleString()}
                  </span>
                  <span className="text-xs text-[#FAF5EB]/60 ml-1.5">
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
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setBookOpen(false)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4"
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
                  <p className="text-xs uppercase tracking-widest text-[#E6C47B]">
                    Page {activePageIndex + 1} of {pages.length}
                  </p>
                  <h3 className="font-serif text-lg sm:text-2xl font-bold text-[#FAF5EB]">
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

              <div className="relative flex-1 overflow-auto flex items-center justify-center bg-[#120306] rounded-2xl p-2">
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
                          : 'liquid-glass-btn text-[#FAF5EB]/75'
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
