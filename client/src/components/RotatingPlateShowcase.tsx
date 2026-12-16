import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { UtensilsCrossed, Pause, Play } from 'lucide-react';
import { DISH_SHOWCASE_DATA, DishIllustrationSvg } from './CulinaryIllustrations';
import { useLang } from '../context/LanguageContext';

export function RotatingPlateShowcase() {
  const { t } = useLang();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const sectionRef = useRef<HTMLElement | null>(null);

  // Stop the (compositor) spin entirely when the section is offscreen —
  // rotating shadowed elements still cost paint on low-end GPUs.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => setInView(entries[0]?.isIntersecting ?? true),
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const spinPaused = paused || !inView;
  const selected = DISH_SHOWCASE_DATA[selectedIndex];

  return (
    <section ref={sectionRef} className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="glass-panel rounded-3xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center overflow-hidden">
        {/* Continuously Rotating 6-Dish Porcelain & Gold Platter */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center">
          <div className="relative w-72 h-72 sm:w-96 sm:h-96 flex items-center justify-center">
            {/* Outer Gold Platter Ring */}
            <div
              className="absolute inset-2 rounded-full border-2 border-[#E6C47B]/45 bg-gradient-to-br from-[#2f0811] via-[#180408] to-[#29070e] shadow-[0_24px_64px_rgba(0,0,0,0.7),inset_0_0_40px_rgba(230,196,123,0.12)]"
              aria-hidden="true"
            />
            <div
              className="absolute inset-7 rounded-full border border-dashed border-[#E6C47B]/25"
              aria-hidden="true"
            />

            {/* Center Emblem */}
            <div className="relative z-10 w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-[#190408] border-2 border-[#E6C47B]/60 flex flex-col items-center justify-center text-center shadow-[0_0_28px_rgba(230,196,123,0.22)]">
              <span className="font-serif text-2xl sm:text-3xl font-bold text-[#E6C47B] leading-none">
                6
              </span>
              <span className="text-[9px] uppercase tracking-[0.22em] text-[#FAF5EB]/85 mt-1">
                Seasons
              </span>
            </div>

            {/* Revolving 6-Dish Wheel */}
            <div
              className={`absolute inset-0 plate-wheel-spin ${spinPaused ? 'is-paused' : ''}`}
            >
              {DISH_SHOWCASE_DATA.map((dish, idx) => {
                const angle = idx * 60;
                const active = idx === selectedIndex;
                return (
                  <div
                    key={dish.id}
                    style={{ ['--dish-deg' as string]: `${angle}deg` }}
                    className="plate-orbit-slot"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedIndex(idx)}
                      aria-label={`Inspect ${dish.title}`}
                      className={`plate-dish-counterspin ${spinPaused ? 'is-paused' : ''} w-20 h-20 sm:w-24 sm:h-24 rounded-full p-1.5 border transition-transform duration-150 ease-out active:scale-95 ${
                        active
                          ? 'bg-[#E6C47B]/25 border-[#E6C47B] scale-110 shadow-[0_0_26px_rgba(230,196,123,0.45)]'
                          : 'bg-[#190408]/90 border-[#E6C47B]/30 hover:border-[#E6C47B]'
                      }`}
                    >
                      <div
                        className="w-full h-full"
                        style={{ transform: `rotate(${-angle}deg)` }}
                      >
                        <DishIllustrationSvg id={dish.id} />
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="mt-4 inline-flex items-center gap-1.5 min-h-11 px-4 py-2 rounded-full text-xs font-semibold liquid-glass-btn text-[#9A6B1F]"
          >
            {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            <span>
              {paused
                ? t('Resume Plate Rotation', 'প্লেট ঘোরানো চালু করুন')
                : t('Pause Rotation', 'ঘোরানো থামান')}
            </span>
          </button>
        </div>

        {/* Selected Dish Editorial Details */}
        <div className="lg:col-span-6 space-y-5">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-[#9A6B1F] font-semibold">
              {t('Six Seasons Tasting Platter', 'সিক্স সিজনস সিগনেচার প্ল্যাটার')}
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl font-bold text-[#2B050B] mt-1">
              {t('Six Signature Dishes in Motion', 'আমাদের ৬টি সেরা খাবারের ভিজ্যুয়াল শোকেস')}
            </h2>
          </div>

          <div className="glass-card-fast rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 shrink-0">
                <DishIllustrationSvg id={selected.id} />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] uppercase tracking-wider text-[#9A6B1F] font-semibold">
                  {selected.cuisine} · {selected.serving}
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#2B050B]">
                  {t(selected.title, selected.bnTitle)}
                </h3>
                <p className="text-base font-bold text-[#9A6B1F] mt-0.5">
                  Tk. {selected.price.toLocaleString()}
                </p>
              </div>
            </div>

            <p className="text-sm text-[#2B050B]/78 leading-relaxed">{selected.tagline}</p>

            <div className="flex flex-wrap gap-2 pt-1">
              {DISH_SHOWCASE_DATA.map((d, idx) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                    idx === selectedIndex
                      ? 'gold-btn'
                      : 'liquid-glass-btn text-[#2B050B]/80'
                  }`}
                >
                  <span>{d.title.split(' ')[0]}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to={`/menu?q=${encodeURIComponent(selected.menuSearch)}`}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-semibold gold-btn"
            >
              <UtensilsCrossed className="w-4 h-4" />
              <span>{t(`Order ${selected.title}`, `${selected.bnTitle} অর্ডার করুন`)}</span>
            </Link>
            <Link
              to="/menu"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-semibold liquid-glass-btn text-[#2B050B]"
            >
              <span>{t('Browse All 190 Dishes', '১৯০+ সম্পূর্ণ মেনু দেখুন')}</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
