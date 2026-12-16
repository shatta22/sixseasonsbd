import { useEffect, useRef, useState } from 'react';
import { Sparkle } from 'lucide-react';
import { useLang } from '../context/LanguageContext';

const ITEMS: Array<{ en: string; bn: string }> = [
  { en: 'Imperial Chinese Sizzlers', bn: 'চাইনিজ সিজলার' },
  { en: 'Thai Curries & Tom Yum', bn: 'থাই কারি ও টম ইয়াম' },
  { en: 'Korean Ramen', bn: 'কোরিয়ান রামেন' },
  { en: 'Continental Steaks', bn: 'কন্টিনেন্টাল স্টেক' },
  { en: 'Charcoal Kababs', bn: 'চারকোল কাবাব' },
  { en: 'Juice, Dessert & Coffee Corner', bn: 'জুস, ডেজার্ট ও কফি' },
  { en: '100% Halal · 0% Service Charge', bn: '১০০% হালাল · ০% সার্ভিস চার্জ' },
  { en: 'Family & Kids Play Zone', bn: 'ফ্যামিলি ও কিডস জোন' },
];

/**
 * Bilingual cuisine ticker between hero and showcase sections.
 * CSS-transform animation, paused offscreen / on hover / reduced-motion.
 */
export function CuisineMarquee() {
  const { t } = useLang();
  const ref = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(true);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => setInView(entries[0]?.isIntersecting ?? true),
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const row = (hidden: boolean) => (
    <div
      className="flex shrink-0 items-center gap-10 pr-10"
      aria-hidden={hidden || undefined}
    >
      {ITEMS.map((item) => (
        <span key={item.en} className="flex items-center gap-10 whitespace-nowrap">
          <span className="font-serif text-base sm:text-lg italic text-[#9A6B1F]/85">
            {t(item.en, item.bn)}
          </span>
          <Sparkle className="w-3.5 h-3.5 text-[#9A6B1F]/50 shrink-0" aria-hidden="true" />
        </span>
      ))}
    </div>
  );

  return (
    <div
      ref={ref}
      className="marquee-mask overflow-hidden border-y border-[#E6C47B]/15 py-3.5 bg-[#F7F0E3]/40"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      aria-label={ITEMS.map((i) => t(i.en, i.bn)).join(' · ')}
    >
      <div
        className="marquee-track flex w-max"
        style={{ animationPlayState: inView && !hovered ? 'running' : 'paused' }}
      >
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
