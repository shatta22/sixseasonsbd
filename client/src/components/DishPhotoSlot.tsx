import { Camera, UtensilsCrossed } from 'lucide-react';

export function DishPhotoSlot({
  imageUrl,
  alt,
  category,
  className = 'h-40',
}: {
  imageUrl?: string;
  alt: string;
  category?: string;
  className?: string;
}) {
  if (imageUrl) {
    return (
      <div className={`relative w-full overflow-hidden rounded-2xl border border-[#E6C47B]/20 bg-[#EFE4D0] ${className}`}>
        <img
          src={imageUrl}
          alt={alt}
          loading="lazy"
          decoding="async"
          fetchPriority="low"
          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
        />
        <span className="dish-shine" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-dashed border-[#E6C47B]/30 flex flex-col items-center justify-center text-center p-4 ${className}`}
      style={{
        background:
          'radial-gradient(circle at 50% 35%, rgba(107, 21, 35, 0.52) 0%, rgba(22, 4, 8, 0.92) 85%)',
      }}
    >
      <div className="w-11 h-11 rounded-2xl bg-[#E6C47B]/12 border border-[#E6C47B]/30 flex items-center justify-center text-[#9A6B1F]/85 mb-2">
        <UtensilsCrossed className="w-5 h-5" />
      </div>
      <p className="text-[11px] uppercase tracking-[0.18em] text-[#9A6B1F]/80 font-semibold">
        {category || 'Six Seasons'}
      </p>
      <p className="text-[10px] text-[#2B050B]/70 mt-0.5 inline-flex items-center gap-1">
        <Camera className="w-3 h-3" />
        <span>Photo slot ready (add in Admin)</span>
      </p>
    </div>
  );
}
