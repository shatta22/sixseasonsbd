import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CloudRain, Flame, Flower2, Leaf, Snowflake, Sun } from 'lucide-react';
import { useLang } from '../context/LanguageContext';

const SEASONS = [
  {
    id: 'grishma',
    en: 'Grishma',
    bn: 'গ্রীষ্ম',
    label: 'Summer Coolers & Parlor',
    icon: Sun,
    color: 'from-amber-500/20 to-[#440b17]/90',
    desc: 'Beat the Dhaka heat with our Fresh Juice, Ice Cream Parlor, Mint Lemon Coolers, and chilled Cold Coffee creations.',
    menuQuery: 'Juice',
    highlight: 'Fresh Mango Juice · Mint Lemonade · Velvet Ice Cream',
  },
  {
    id: 'barsha',
    en: 'Barsha',
    bn: 'বর্ষা',
    label: 'Monsoon Soups & Sizzlers',
    icon: CloudRain,
    color: 'from-emerald-500/20 to-[#440b17]/90',
    desc: 'Rainy evenings call for steaming bowls of Thai Tom Yum Prawn soup and piping-hot cast-iron Beef & Chicken Sizzlers.',
    menuQuery: 'Sizzler',
    highlight: 'Thai Tom Yum · Imperial Beef Sizzler · Hot & Sour Soup',
  },
  {
    id: 'sharat',
    en: 'Sharat',
    bn: 'শরৎ',
    label: 'Autumn Sharing & Combos',
    icon: Leaf,
    color: 'from-sky-400/20 to-[#440b17]/90',
    desc: 'Crisp golden skies and unhurried family evenings—perfect for Crispy Wonthons, Cashew Nut Salads, and Couple Combos.',
    menuQuery: 'Combo',
    highlight: 'Couple Combo A (#150) · Cashew Salad · Crispy Wonthon',
  },
  {
    id: 'hemanta',
    en: 'Hemanta',
    bn: 'হেমন্ত',
    label: 'Late Autumn Wok & Ramen',
    icon: Flame,
    color: 'from-orange-500/20 to-[#440b17]/90',
    desc: 'Harvest-season comfort featuring Korean Spicy Ramen, Crispy Korean Fried Chicken, and wok-tossed Thai noodles.',
    menuQuery: 'Korean',
    highlight: 'Seoul Spicy Ramen · Korean Fried Chicken · Pad Thai',
  },
  {
    id: 'sheet',
    en: 'Sheet',
    bn: 'শীত',
    label: 'Winter Grill & Espresso',
    icon: Snowflake,
    color: 'from-indigo-400/20 to-[#440b17]/90',
    desc: 'Cozy winter nights under our crystal chandeliers with charcoal-grilled Kababs, Continental steaks, and artisanal espresso.',
    menuQuery: 'Kabab',
    highlight: 'Charcoal Kabab Platter · Grilled Steak · Dirty Matcha',
  },
  {
    id: 'basanta',
    en: 'Basanta',
    bn: 'বসন্ত',
    label: 'Spring Celebrations & Desserts',
    icon: Flower2,
    color: 'from-pink-400/20 to-[#440b17]/90',
    desc: 'Festive gatherings, rose-dressed window tables, NY Velvet Cheesecake, and full family platters with zero service charge.',
    menuQuery: 'Dessert',
    highlight: 'Velvet NY Cheesecake · Set Menu C · Rose Table Dining',
  },
];

export function BengalSeasonsSection() {
  const { t } = useLang();
  const [activeId, setActiveId] = useState(SEASONS[1].id);
  const current = SEASONS.find((s) => s.id === activeId) || SEASONS[0];
  const ActiveIcon = current.icon;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="text-center max-w-2xl mx-auto mb-8">
        <p className="text-xs uppercase tracking-[0.25em] text-[#E6C47B] font-semibold">
          {t('Inspired by Bengal', 'বাংলার ছয় ঋতু')}
        </p>
        <h2 className="font-serif text-3xl sm:text-5xl font-bold text-[#FAF5EB] mt-2">
          {t('The Six Seasons Experience', 'ছয় ঋতুর স্বাদ ও আতিথেয়তা')}
        </h2>
        <p className="text-xs sm:text-sm text-[#FAF5EB]/70 mt-2">
          {t(
            'Tap a Bengali season to explore dishes crafted for every mood in Dhaka.',
            'যেকোনো ঋতুতে ক্লিক করে পছন্দের খাবার দেখুন।'
          )}
        </p>
      </div>

      <div className="glass-panel rounded-3xl p-5 sm:p-8 space-y-6">
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
          {SEASONS.map((s) => {
            const Icon = s.icon;
            const active = s.id === activeId;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveId(s.id)}
                className={`rounded-2xl p-3 border text-center transition flex flex-col items-center gap-1.5 ${
                  active
                    ? 'gold-btn'
                    : 'liquid-glass-btn text-[#FAF5EB]/85'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="font-serif text-sm font-bold leading-none">
                  {t(s.en, s.bn)}
                </span>
                <span className="text-[10px] opacity-80 leading-tight hidden sm:block">
                  {s.bn}
                </span>
              </button>
            );
          })}
        </div>

        <div
          className={`rounded-2xl p-6 sm:p-8 border border-[#E6C47B]/25 bg-gradient-to-br ${current.color} flex flex-col md:flex-row md:items-center justify-between gap-6`}
        >
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#E6C47B] font-semibold">
              <ActiveIcon className="w-4 h-4" />
              <span>
                {current.en} ({current.bn}) · {current.label}
              </span>
            </div>
            <p className="text-sm sm:text-base text-[#FAF5EB]/90 leading-relaxed">
              {current.desc}
            </p>
            <p className="text-xs font-semibold text-[#E6C47B]">{current.highlight}</p>
          </div>
          <Link
            to={`/menu?q=${encodeURIComponent(current.menuQuery)}`}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-xs sm:text-sm font-semibold gold-btn shrink-0"
          >
            <span>Explore {current.en} Picks</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
