import { useState } from 'react';
import { Crown, RotateCw } from 'lucide-react';
import { useConfig } from '../context/ConfigContext';
import { useLang } from '../context/LanguageContext';

export function FlipCard3D({ className = '' }: { className?: string }) {
  const { config } = useConfig();
  const { t } = useLang();
  const [flipped, setFlipped] = useState(false);

  return (
    <div className={`space-y-3 ${className}`}>
      <div
        role="button"
        tabIndex={0}
        onClick={() => setFlipped((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setFlipped((v) => !v);
          }
        }}
        aria-label={t('Flip Six Seasons Brand & VIP Pass Card', 'সিক্স সিজনস ভিআইপি কার্ড ঘোরান')}
        className="flip-card-stage w-full aspect-[1.62/1] max-w-lg mx-auto cursor-pointer select-none focus:outline-none"
      >
        <div className={`flip-card-inner ${flipped ? 'is-flipped' : ''}`}>
          {/* Front Face */}
          <div className="flip-card-face rounded-3xl overflow-hidden border border-[#E6C47B]/45 bg-[#190409] shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
            <img
              src={config.media.cardFrontUrl}
              alt={`${config.restaurant.name} Card Front`}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#160408]/90 via-transparent to-[#160408]/40 flex flex-col justify-between p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-[#160408]/80 border border-[#E6C47B]/40 text-[#E6C47B]">
                  <Crown className="w-3.5 h-3.5" />
                  {t('VIP & Official Pass', 'ভিআইপি ও অফিশিয়াল পাস')}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-full bg-[#E6C47B] text-[#160408] font-bold">
                  <RotateCw className="w-3 h-3" />
                  {t('Tap to Flip', 'ঘোরাতে ট্যাপ করুন')}
                </span>
              </div>
              <div className="flex items-end justify-between gap-2">
                <div>
                  <p className="font-serif text-lg sm:text-xl font-bold text-[#FAF5EB]">
                    {config.restaurant.name}
                  </p>
                  <p className="text-[11px] text-[#E6C47B]">
                    {config.restaurant.managingDirector} · Dhanmondi Level-5
                  </p>
                </div>
                <span className="text-[11px] font-mono text-[#E6C47B]/85">0% FEE</span>
              </div>
            </div>
          </div>

          {/* Back Face */}
          <div className="flip-card-face flip-card-back rounded-3xl overflow-hidden border border-[#E6C47B]/55 bg-[#20050b] shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
            <img
              src={config.media.cardBackUrl}
              alt={`${config.restaurant.name} VIP Privilege Back`}
              className="w-full h-full object-cover opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-br from-[#2d0710]/90 via-[#160408]/90 to-[#380b15]/90 p-5 sm:p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between border-b border-[#E6C47B]/25 pb-3">
                <span className="text-xs uppercase tracking-[0.2em] text-[#E6C47B] font-semibold">
                  {t('Dining Privileges', 'ডাইনিং সুবিধা')}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-full bg-[#FAF5EB]/10 border border-[#E6C47B]/30 text-[#E6C47B]">
                  <RotateCw className="w-3 h-3" />
                  {t('Front', 'সামনে')}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl p-2.5 bg-[#FAF5EB]/5 border border-[#E6C47B]/20">
                  <p className="text-[10px] uppercase text-[#E6C47B]">
                    {t('Welcome Promo', 'প্রোমো কোড')}
                  </p>
                  <p className="font-mono font-bold text-[#FAF5EB] mt-0.5">SIXSEASONS10</p>
                </div>
                <div className="rounded-xl p-2.5 bg-[#FAF5EB]/5 border border-[#E6C47B]/20">
                  <p className="text-[10px] uppercase text-[#E6C47B]">
                    {t('Service Charge', 'সার্ভিস চার্জ')}
                  </p>
                  <p className="font-bold text-emerald-300 mt-0.5">0% (Zero Fee)</p>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-[#FAF5EB]/75 pt-2 border-t border-[#E6C47B]/20">
                <span>100% Halal · Non-Smoking Family Venue</span>
                <span className="text-[#E6C47B] font-semibold">11 AM – 11 PM</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-center">
        <button
          type="button"
          onClick={() => setFlipped((v) => !v)}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold liquid-glass-btn text-[#E6C47B]"
        >
          <RotateCw className="w-3.5 h-3.5" />
          <span>
            {flipped
              ? t('Show Card Front', 'কার্ডের সামনের দিক দেখুন')
              : t('Flip 3D VIP Card', '৩ডি ভিআইপি কার্ড ঘোরান')}
          </span>
        </button>
      </div>
    </div>
  );
}
