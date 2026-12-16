import { useState } from 'react';
import { Plus, RotateCw, Sparkles } from 'lucide-react';
import { DishIllustrationSvg, type ShowcaseDishSpec } from './CulinaryIllustrations';
import { useLang } from '../context/LanguageContext';

interface ProductFlip3DProps {
  dish: ShowcaseDishSpec;
  onAdd?: () => void;
  className?: string;
}

/**
 * 3D product flip card — front shows the dish, back flips in with
 * details + add-to-order. Pure CSS 3D (compositor-friendly), tap/click
 * or keyboard to flip. No nested-button markup.
 */
export function ProductFlip3D({ dish, onAdd, className = '' }: ProductFlip3DProps) {
  const { t } = useLang();
  const [flipped, setFlipped] = useState(false);
  const [leaning, setLeaning] = useState(false);
  const title = t(dish.title, dish.bnTitle);

  return (
    <div
      className={`[perspective:1400px] ${className}`}
      onMouseEnter={() => setLeaning(true)}
      onMouseLeave={() => setLeaning(false)}
    >
      <div
        className="relative w-full aspect-[16/10] [transform-style:preserve-3d]"
        style={{
          transform: flipped ? 'rotateY(180deg)' : leaning ? 'rotateY(-9deg)' : 'rotateY(0deg)',
          transition: flipped
            ? 'transform 700ms cubic-bezier(0.22,1,0.36,1)'
            : 'transform 260ms cubic-bezier(0.22,1,0.36,1)',
        }}
      >
        {/* Front */}
        <button
          type="button"
          onClick={() => setFlipped(true)}
          aria-expanded={flipped}
          aria-label={`${title} — ${t('flip to see details', 'বিবরণ দেখতে ঘোরান')}`}
          tabIndex={flipped ? -1 : 0}
          className="absolute inset-0 rounded-3xl overflow-hidden border border-[#E6C47B]/45 text-left focus:outline-none [backface-visibility:hidden] [-webkit-backface-visibility:hidden] shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
          style={{
            background:
              'radial-gradient(circle at 30% 15%, #3d1018, #150408 60%, #0a0204)',
          }}
        >
          <span className="absolute inset-0 opacity-80" aria-hidden="true">
            <DishIllustrationSvg id={dish.id} />
          </span>
          <span className="absolute inset-0 bg-gradient-to-t from-[#EFE4D0] via-transparent to-transparent" aria-hidden="true" />
          <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#E6C47B] text-[#160408]">
            <Sparkles className="w-3 h-3" aria-hidden="true" />
            {dish.cuisine}
          </span>
          <span className="absolute top-3 right-3 w-9 h-9 rounded-full grid place-items-center border border-[#E6C47B]/40 text-[#9A6B1F] bg-[#F7F0E3]/60" aria-hidden="true">
            <RotateCw className="w-3.5 h-3.5" />
          </span>
          <span className="absolute bottom-3 left-4 right-4">
            <span className="block font-serif text-xl sm:text-2xl font-bold text-[#2B050B] leading-tight">
              {title}
            </span>
            <span className="flex items-end justify-between gap-2 mt-1">
              <span className="text-sm font-bold text-[#9A6B1F]">
                Tk. {dish.price.toLocaleString()}
              </span>
              <span className="text-[10px] uppercase tracking-[0.18em] text-[#2B050B]/65">
                {t('Tap to flip', 'ঘোরাতে ট্যাপ করুন')}
              </span>
            </span>
          </span>
        </button>

        {/* Back */}
        <div
          className="absolute inset-0 rounded-3xl overflow-hidden border border-[#F2DC9B]/55 [backface-visibility:hidden] [-webkit-backface-visibility:hidden] shadow-[0_24px_60px_rgba(0,0,0,0.7)]"
          style={{
            transform: 'rotateY(180deg)',
            background:
              'linear-gradient(160deg, rgba(84,20,34,0.92), rgba(22,5,9,0.96) 55%, rgba(46,10,19,0.94))',
          }}
          aria-hidden={!flipped}
        >
          <span className="absolute inset-0 opacity-25" aria-hidden="true">
            <DishIllustrationSvg id={dish.id} />
          </span>
          <div className="relative h-full flex flex-col justify-between p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#9A6B1F] font-semibold">
                {t('Taste & Details', 'স্বাদ ও বিবরণ')}
              </span>
              <span className="text-[10px] px-2 py-1 rounded-full bg-[#FAF5EB]/10 border border-[#E6C47B]/30 text-[#9A6B1F]">
                {t('100% Halal', '১০০% হালাল')}
              </span>
            </div>

            <div className="space-y-2">
              <h4 className="font-serif text-xl sm:text-2xl font-bold text-[#2B050B] leading-tight">{title}</h4>
              <p className="text-xs text-[#2B050B]/80 leading-relaxed line-clamp-2">{dish.tagline}</p>
              <p className="text-[11px] text-[#2B050B]/60">
                {dish.serving} · {dish.cuisine}
              </p>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-base font-bold text-[#9A6B1F]">
                Tk. {dish.price.toLocaleString()}
              </span>
              <span className="flex items-center gap-2">
                {onAdd && (
                  <button
                    type="button"
                    tabIndex={flipped ? 0 : -1}
                    onClick={onAdd}
                    className="inline-flex items-center gap-1.5 px-3.5 min-h-11 rounded-xl text-xs font-semibold gold-btn"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    {t('Add', 'যোগ করুন')}
                  </button>
                )}
                <button
                  type="button"
                  tabIndex={flipped ? 0 : -1}
                  onClick={() => setFlipped(false)}
                  aria-label={t('Flip back to dish photo', 'খাবারের ছবিতে ফিরুন')}
                  className="inline-flex items-center justify-center w-11 h-11 rounded-xl liquid-glass-btn text-[#9A6B1F]"
                >
                  <RotateCw className="w-4 h-4" aria-hidden="true" />
                </button>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
