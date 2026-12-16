import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useSpring } from 'framer-motion';
import { CalendarCheck, UtensilsCrossed } from 'lucide-react';
import {
  DISH_SHOWCASE_DATA,
  DishIllustrationSvg,
  GarnishIllustrationSvg,
  type ShowcaseDishSpec,
} from './CulinaryIllustrations';
import { useLang } from '../context/LanguageContext';

const HERO_DISHES = DISH_SHOWCASE_DATA.slice(0, 4);

const GARNISH_LAYOUT = [
  { top: '6%', left: '8%', size: 52, depth: 32 },
  { top: '14%', right: '6%', size: 58, depth: -24 },
  { bottom: '18%', left: '4%', size: 48, depth: 26 },
  { bottom: '12%', right: '10%', size: 54, depth: -30 },
  { top: '46%', left: '2%', size: 42, depth: 20 },
  { top: '42%', right: '3%', size: 46, depth: -22 },
];

export function HeroCulinaryStage3D({
  onThemeChange,
}: {
  onThemeChange?: (theme: ShowcaseDishSpec['theme']) => void;
}) {
  const { t } = useLang();
  const shouldReduceMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [displayedIndex, setDisplayedIndex] = useState(0);
  const [isSwitching, setIsSwitching] = useState(false);
  const [garnishPhase, setGarnishPhase] = useState<'idle' | 'implode' | 'explode'>('idle');
  const [spinDeg, setSpinDeg] = useState(0);

  const springCfg = { stiffness: 160, damping: 20, mass: 0.7 };
  const tiltX = useSpring(0, springCfg);
  const tiltY = useSpring(0, springCfg);
  const garnishOffsetX = useSpring(0, springCfg);
  const garnishOffsetY = useSpring(0, springCfg);

  const [repelOffsets, setRepelOffsets] = useState<Array<{ x: number; y: number }>>(() =>
    GARNISH_LAYOUT.map(() => ({ x: 0, y: 0 }))
  );

  const activeDish = HERO_DISHES[activeIndex];
  const displayedDish = HERO_DISHES[displayedIndex];

  useEffect(() => {
    onThemeChange?.(activeDish.theme);
  }, [activeDish, onThemeChange]);

  const handleSelectDish = (idx: number) => {
    if (idx === activeIndex || isSwitching) return;
    setActiveIndex(idx);
    if (shouldReduceMotion) {
      setDisplayedIndex(idx);
      return;
    }

    setIsSwitching(true);
    setGarnishPhase('implode');
    setSpinDeg((d) => d + 180);

    const t1 = window.setTimeout(() => {
      setDisplayedIndex(idx);
      setSpinDeg((d) => d + 180);
      setGarnishPhase('explode');
    }, 280);
    const t2 = window.setTimeout(() => {
      setGarnishPhase('idle');
      setIsSwitching(false);
    }, 760);

    timeoutRefs.current.push(t1, t2);
  };

  useEffect(() => {
    const refs = timeoutRefs.current;
    return () => {
      refs.forEach((id) => window.clearTimeout(id));
      refs.length = 0;
    };
  }, []);

  const finePointerRef = useRef(
    typeof window !== 'undefined' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches
  );
  const rectCacheRef = useRef<{ rect: DOMRect; at: number } | null>(null);
  const timeoutRefs = useRef<Array<number>>([]);
  const repelAtRef = useRef(0);
  const repelPointRef = useRef({ x: -999, y: -999 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || !stageRef.current || !finePointerRef.current) {
      return;
    }

    // getBoundingClientRect forces layout read — cache it for 250ms
    // (scroll shifts are caught by the TTL; tilt is forgiving).
    const nowMs = performance.now();
    const cached = rectCacheRef.current;
    const rect =
      cached && nowMs - cached.at < 250
        ? cached.rect
        : (() => {
            const r = stageRef.current.getBoundingClientRect();
            rectCacheRef.current = { rect: r, at: nowMs };
            return r;
          })();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;

    tiltY.set(nx * 18);
    tiltX.set(-ny * 14);
    garnishOffsetX.set(nx * 28);
    garnishOffsetY.set(ny * 24);

    // Repel garnishes — throttled: setState at most ~12x/sec and only
    // after real pointer travel (was re-rendering the whole stage per move).
    if (
      nowMs - repelAtRef.current < 80 ||
      Math.hypot(e.clientX - repelPointRef.current.x, e.clientY - repelPointRef.current.y) < 6
    ) {
      return;
    }
    repelAtRef.current = nowMs;
    repelPointRef.current = { x: e.clientX, y: e.clientY };
    const nextRepel = GARNISH_LAYOUT.map((g) => {
      const gx = g.left ? (parseFloat(g.left) / 100) * rect.width : rect.width * (1 - parseFloat(g.right || '10') / 100);
      const gy = g.top ? (parseFloat(g.top) / 100) * rect.height : rect.height * (1 - parseFloat(g.bottom || '10') / 100);
      const dx = e.clientX - rect.left - gx;
      const dy = e.clientY - rect.top - gy;
      const dist = Math.hypot(dx, dy);
      const radius = 160;
      if (dist > 0 && dist < radius) {
        const force = (radius - dist) / radius;
        return {
          x: -(dx / dist) * force * 34,
          y: -(dy / dist) * force * 34,
        };
      }
      return { x: 0, y: 0 };
    });
    setRepelOffsets(nextRepel);
  };

  const handlePointerLeave = () => {
    tiltX.set(0);
    tiltY.set(0);
    garnishOffsetX.set(0);
    garnishOffsetY.set(0);
    setRepelOffsets(GARNISH_LAYOUT.map(() => ({ x: 0, y: 0 })));
  };

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative glass-panel rounded-3xl p-5 sm:p-7 overflow-hidden select-none"
    >
      {/* Interactive Dish Header */}
      <div className="relative z-20 flex items-center justify-between gap-3 border-b border-[#E6C47B]/20 pb-3.5">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#E6C47B] font-semibold">
            {displayedDish.cuisine}
          </p>
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#FAF5EB]">
            {t(displayedDish.title, displayedDish.bnTitle)}
          </h2>
        </div>
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#E6C47B]/15 text-[#E6C47B] border border-[#E6C47B]/35 shrink-0">
          Tk. {displayedDish.price.toLocaleString()}
        </span>
      </div>

      {/* 3D Cursor-Reactive Platter + Repelling Garnishes */}
      <div className="relative h-64 sm:h-72 my-3 flex items-center justify-center perspective-stage">
        {/* Floating Garnishes with Parallax & Cursor Repulsion */}
        {GARNISH_LAYOUT.map((slot, i) => {
          const kind = displayedDish.garnishes[i % displayedDish.garnishes.length];
          const repel = repelOffsets[i] || { x: 0, y: 0 };

          let transformValue = `translate3d(${repel.x}px, ${repel.y}px, 0)`;
          let opacityVal = 0.92;
          if (garnishPhase === 'implode') {
            transformValue = 'translate3d(0px, 0px, 0) scale(0.2)';
            opacityVal = 0;
          } else if (garnishPhase === 'explode') {
            transformValue = `translate3d(${repel.x * 1.3}px, ${repel.y * 1.3}px, 0) scale(1.06)`;
            opacityVal = 1;
          }

          return (
            <motion.div
              key={`${slot.top || slot.bottom}-${i}`}
              aria-hidden="true"
              style={{
                position: 'absolute',
                top: slot.top,
                bottom: slot.bottom,
                left: slot.left,
                right: slot.right,
                width: slot.size,
                height: slot.size,
                x: slot.depth > 0 ? garnishOffsetX : undefined,
                y: slot.depth > 0 ? garnishOffsetY : undefined,
              }}
              className="pointer-events-none z-20"
            >
              <div
                className="w-full h-full drop-shadow-[0_10px_16px_rgba(0,0,0,0.45)] transition-[transform,opacity] duration-300 ease-out"
                style={{
                  transform: transformValue,
                  opacity: opacityVal,
                }}
              >
                <GarnishIllustrationSvg kind={kind} />
              </div>
            </motion.div>
          );
        })}

        {/* Center 3D Porcelain & Gold Dish Plate */}
        <motion.div
          style={
            shouldReduceMotion
              ? undefined
              : {
                  transformPerspective: 1000,
                  rotateX: tiltX,
                  rotateY: tiltY,
                }
          }
          className="relative z-10 w-52 h-52 sm:w-60 sm:h-60"
        >
          <div
            className="w-full h-full rounded-full transition-transform duration-500 ease-out"
            style={{
              transform: `rotateY(${spinDeg}deg)`,
            }}
          >
            <DishIllustrationSvg
              id={displayedDish.id}
              className="w-full h-full drop-shadow-[0_22px_38px_rgba(0,0,0,0.65)]"
            />
          </div>
        </motion.div>
      </div>

      <p className="relative z-20 text-xs text-[#FAF5EB]/75 text-center max-w-md mx-auto mb-4 min-h-[2.2rem]">
        {displayedDish.tagline}
      </p>

      {/* Interactive Dish / Flavor Switcher Cards — Round & Maroon */}
      <div className="relative z-20 grid grid-cols-4 gap-2.5 mb-4">
        {HERO_DISHES.map((dish, idx) => {
          const active = idx === activeIndex;
          return (
            <button
              key={dish.id}
              type="button"
              onClick={() => handleSelectDish(idx)}
              className={`group rounded-full aspect-square p-2 border flex flex-col items-center justify-center text-center transition-[transform,border-color,background-color] duration-150 ease-out active:scale-[0.97] ${
                active
                  ? 'bg-[#5a1220] border-[#E6C47B] shadow-[0_8px_22px_rgba(230,196,123,0.28)] scale-[1.03]'
                  : 'bg-[#320810]/95 border-[#E6C47B]/25 hover:border-[#E6C47B]/65 hover:bg-[#440b17]'
              }`}
            >
              <div className="w-9 h-9 sm:w-10 sm:h-10 mx-auto mb-0.5 transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:scale-105">
                <DishIllustrationSvg id={dish.id} />
              </div>
              <p className="text-[10px] font-semibold text-[#FAF5EB] truncate max-w-full px-1">
                {dish.title.split(' ')[0]}
              </p>
              <p className="text-[9px] font-medium text-[#E6C47B]">৳{dish.price}</p>
            </button>
          );
        })}
      </div>

      {/* Footer Actions */}
      <div className="relative z-20 flex items-center justify-between gap-2 pt-3 border-t border-[#E6C47B]/15">
        <Link
          to={`/menu?q=${encodeURIComponent(displayedDish.menuSearch)}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E6C47B] hover:underline"
        >
          <UtensilsCrossed className="w-3.5 h-3.5" />
          <span>{t('Order This Dish', 'এই খাবারটি অর্ডার করুন')}</span>
        </Link>
        <Link
          to="/reservations"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FAF5EB]/85 hover:text-[#E6C47B]"
        >
          <CalendarCheck className="w-3.5 h-3.5 text-[#E6C47B]" />
          <span>{t('Reserve Table', 'টেবিল বুকিং')}</span>
        </Link>
      </div>
    </div>
  );
}
