import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { DishIllustrationSvg, type ShowcaseDishSpec } from './CulinaryIllustrations';
import { useLang } from '../context/LanguageContext';

interface CylinderCarouselProps {
  items: ShowcaseDishSpec[];
  selectedIndex?: number;
  onIndexChange?: (index: number) => void;
}

/**
 * Draggable 3D cylinder carousel. Rotation is written straight to the
 * ring element's style inside rAF (zero React re-renders per frame);
 * momentum + snap-to-card settle, then the active index is reported.
 */
export function CylinderCarousel({ items, selectedIndex, onIndexChange }: CylinderCarouselProps) {
  const { t } = useLang();
  const count = items.length;
  const step = 360 / count;

  const outerRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const angleRef = useRef(0);
  const velocityRef = useRef(0);
  const targetRef = useRef<number | null>(null);
  const draggingRef = useRef(false);
  const draggedRef = useRef(false);
  const lastXRef = useRef(0);
  const lastTRef = useRef(0);
  const rafRef = useRef(0);
  const reportedRef = useRef(-1);
  const [radius, setRadius] = useState(320);

  const activeFromAngle = (angle: number) =>
    ((-Math.round(angle / step)) % count + count) % count;

  const report = () => {
    const idx = activeFromAngle(angleRef.current);
    if (idx !== reportedRef.current) {
      reportedRef.current = idx;
      onIndexChange?.(idx);
    }
  };

  const lastAppliedRef = useRef<number | null>(null);
  const apply = () => {
    if (ringRef.current && lastAppliedRef.current !== angleRef.current) {
      lastAppliedRef.current = angleRef.current;
      ringRef.current.style.transform = `rotateY(${angleRef.current}deg)`;
    }
  };

  const stopLoop = () => {
    if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
  };

  const tick = () => {
    const angle = angleRef.current;
    // Idle: nothing moving (no target, no velocity, not dragging) →
    // stop the loop instead of spinning forever.
    if (
      targetRef.current === null &&
      !draggingRef.current &&
      Math.abs(velocityRef.current) <= 0.02
    ) {
      rafRef.current = 0;
      return;
    }
    if (targetRef.current !== null) {
      const diff = targetRef.current - angle;
      if (Math.abs(diff) < 0.15) {
        angleRef.current = targetRef.current;
        targetRef.current = null;
        velocityRef.current = 0;
        apply();
        report();
        rafRef.current = 0;
        return;
      }
      angleRef.current = angle + diff * 0.16;
    } else if (!draggingRef.current && Math.abs(velocityRef.current) > 0.02) {
      angleRef.current = angle + velocityRef.current * 16;
      velocityRef.current *= 0.94;
      if (Math.abs(velocityRef.current) <= 0.02) {
        targetRef.current = Math.round(angleRef.current / step) * step;
      }
    }
    apply();
    rafRef.current = window.requestAnimationFrame(tick);
  };

  const startLoop = () => {
    if (!rafRef.current) rafRef.current = window.requestAnimationFrame(tick);
  };

  const windTimerRef = useRef(0);
  const goToIndex = (index: number) => {
    const base = -index * step;
    const current = angleRef.current;
    const k = Math.round((current - base) / 360);
    const finalTarget = base + k * 360;
    // Anticipation: brief wind-back opposite the travel direction,
    // then launch to the final pose (principles 02 + 04).
    const dir = finalTarget >= current ? 1 : -1;
    targetRef.current = current - dir * 14;
    velocityRef.current = 0;
    startLoop();
    window.clearTimeout(windTimerRef.current);
    windTimerRef.current = window.setTimeout(() => {
      targetRef.current = finalTarget;
      startLoop();
    }, 150);
  };

  // Measure container → cylinder radius (resize only, never per frame)
  useEffect(() => {
    const el = outerRef.current;
    if (!el) return;
    const update = () => {
      setRadius(Math.max(190, Math.min(430, el.clientWidth * 0.4)));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // External selection (e.g. "Next dish" button)
  const firstSync = useRef(true);
  useEffect(() => {
    if (selectedIndex === undefined) return;
    if (firstSync.current) {
      firstSync.current = false;
      angleRef.current = -selectedIndex * step;
      reportedRef.current = selectedIndex;
      apply();
      return;
    }
    if (selectedIndex !== activeFromAngle(angleRef.current)) goToIndex(selectedIndex);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedIndex]);

  useEffect(() => {
    apply();
    report();
    return () => {
      stopLoop();
      window.clearTimeout(windTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    draggedRef.current = false;
    targetRef.current = null;
    velocityRef.current = 0;
    lastXRef.current = e.clientX;
    lastTRef.current = performance.now();
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - lastXRef.current;
    if (Math.abs(dx) > 2) draggedRef.current = true;
    const now = performance.now();
    const dt = Math.max(8, now - lastTRef.current);
    velocityRef.current = (dx / dt) * 16 * 0.22;
    lastXRef.current = e.clientX;
    lastTRef.current = now;
    angleRef.current += dx * 0.22;
    apply();
  };

  const endDrag = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    startLoop();
  };

  const onCardClick = (index: number) => {
    if (draggedRef.current) {
      draggedRef.current = false;
      return;
    }
    goToIndex(index);
  };

  return (
    <div>
      <div
        ref={outerRef}
        role="region"
        aria-label={t('3D cylinder dish carousel — drag to spin', '৩ডি সিলিন্ডার খাবার ক্যারোউজ — টেনে ঘোরান')}
        className="relative h-[300px] sm:h-[340px] touch-pan-y cursor-grab active:cursor-grabbing select-none"
        style={{ perspective: '1200px' }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        {/* floor glow */}
        <div
          aria-hidden="true"
          className="absolute left-1/2 bottom-6 -translate-x-1/2 h-16 w-[70%] rounded-[50%] bg-[radial-gradient(ellipse,rgba(230,196,123,0.28),transparent_70%)] blur-md pointer-events-none"
        />
        <div
          ref={ringRef}
          className="absolute inset-0"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {items.map((dish, i) => (
            <div
              key={dish.id}
              className="absolute inset-0 flex items-center justify-center pointer-events-none"
              style={{ transformStyle: 'preserve-3d' }}
            >
              <button
                type="button"
                onClick={() => onCardClick(i)}
                aria-label={`${t(dish.title, dish.bnTitle)} — Tk. ${dish.price.toLocaleString()}`}
                className="pointer-events-auto relative block w-[152px] h-[204px] sm:w-[176px] sm:h-[236px] rounded-[22px] overflow-hidden border border-[#E6C47B]/40 text-left focus:outline-none transition-shadow hover:shadow-[0_0_36px_rgba(230,196,123,0.45)]"
                style={{
                  transform: `rotateY(${i * step}deg) translateZ(${radius}px)`,
                  transformStyle: 'preserve-3d',
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  background:
                    'radial-gradient(circle at 50% 22%, #3d1018, #150408 65%, #0a0204)',
                  boxShadow: '0 18px 40px rgba(0,0,0,0.55)',
                }}
              >
                <div className="absolute inset-0 opacity-75">
                  <DishIllustrationSvg id={dish.id} />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-[#1c0409] via-[#1c0409]/35 to-transparent" />
                <span className="absolute top-2.5 left-2.5 text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-[#E6C47B]/90 text-[#160408] font-bold">
                  {dish.cuisine}
                </span>
                <span className="absolute bottom-2.5 left-2.5 right-2.5">
                  <span className="block text-[12px] font-bold text-[#FAF5EB] leading-tight line-clamp-1">
                    {t(dish.title, dish.bnTitle)}
                  </span>
                  <span className="block text-[12px] font-semibold text-[#E6C47B]">
                    Tk. {dish.price.toLocaleString()}
                  </span>
                </span>
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-center gap-3 mt-2">
        <button
          type="button"
          aria-label={t('Previous dish', 'আগের খাবার')}
          onClick={() => goToIndex((activeFromAngle(angleRef.current) - 1 + count) % count)}
          className="inline-flex items-center justify-center w-11 h-11 rounded-full liquid-glass-btn text-[#9A6B1F]"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <span aria-live="polite" className="text-[11px] uppercase tracking-[0.18em] text-[#2B050B]/60 min-w-24 text-center">
          {t('Drag to spin', 'ঘোরাতে টানুন')}
        </span>
        <button
          type="button"
          aria-label={t('Next dish', 'পরের খাবার')}
          onClick={() => goToIndex((activeFromAngle(angleRef.current) + 1) % count)}
          className="inline-flex items-center justify-center w-11 h-11 rounded-full liquid-glass-btn text-[#9A6B1F]"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
