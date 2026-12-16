import { CheckCircle2, Flame, Users } from 'lucide-react';

export function SpiceBadge({ level }: { level: string }) {
  const l = (level || 'Mild').toLowerCase();
  const isHot = l.includes('extra') || l === 'spicy';
  const isMedium = l === 'medium';
  const isNoSpice = l === 'no spice';

  const colorClass = isHot
    ? 'bg-red-500/15 border-red-400/35 text-red-200'
    : isMedium
      ? 'bg-amber-500/15 border-amber-400/35 text-amber-200'
      : isNoSpice
        ? 'bg-sky-500/10 border-sky-400/25 text-sky-200'
        : 'bg-[#FAF5EB]/5 border-[#E6C47B]/20 text-[#2B050B]/80';

  const flames = isHot ? (l.includes('extra') ? 3 : 2) : isMedium ? 1 : 0;

  return (
    <span
      className={`inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-medium px-2 py-0.5 rounded-full border ${colorClass}`}
      title={`Spice level: ${level}`}
    >
      {flames > 0 && (
        <span className="inline-flex items-center">
          {Array.from({ length: flames }).map((_, idx) => (
            <Flame key={idx} className="w-2.5 h-2.5 fill-current -ml-0.5 first:ml-0" />
          ))}
        </span>
      )}
      <span>{level || 'Mild'}</span>
    </span>
  );
}

export function MenuTagBadges({
  isHalal,
  spiceLevel,
  servingSize,
}: {
  isHalal: number | boolean;
  spiceLevel: string;
  servingSize: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {Boolean(isHalal) && (
        <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300">
          <CheckCircle2 className="w-2.5 h-2.5 shrink-0" />
          <span>100% Halal</span>
        </span>
      )}
      <SpiceBadge level={spiceLevel} />
      {servingSize && (
        <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#E6C47B]/12 border border-[#E6C47B]/30 text-[#9A6B1F]">
          <Users className="w-2.5 h-2.5 shrink-0" />
          <span>{servingSize}</span>
        </span>
      )}
    </div>
  );
}
