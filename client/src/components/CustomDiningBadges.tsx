import type { SVGProps } from 'react';

export function SizzleSkilletIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M11 7c0-2 1.5-2.5 1.5-4M16 6c0-2 1.5-2.5 1.5-4M21 7c0-2 1.5-2.5 1.5-4" />
      <ellipse cx="14" cy="18" rx="9" ry="5.5" />
      <path d="M5 18v2c0 3 4 5.5 9 5.5s9-2.5 9-5.5v-2" />
      <path d="M23 18h5.5a1.5 1.5 0 0 1 0 3H23" />
      <circle cx="12" cy="17.5" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="16.5" cy="18.5" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function SteamingBowlIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 8c0-1.5 1-2.2 1-3.5M17 7.5c0-1.5 1-2.2 1-3.5" />
      <path d="M5 14h22c0 6-4.5 10.5-11 10.5S5 20 5 14Z" />
      <path d="M11 25.5h10" />
      <path d="M21 14l4.5-6M18 14l4-7" />
    </svg>
  );
}

export function ArtisanCoffeeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M7 13h14v7a7 7 0 0 1-14 0v-7Z" />
      <path d="M21 15h2.5a2.5 2.5 0 0 1 0 5H21" />
      <path d="M5 27h18" />
      <path d="M11 8.5c0-1.5 1.5-2 1.5-3.5M16 8.5c0-1.5 1.5-2 1.5-3.5" />
    </svg>
  );
}

export function FamilySanctuaryIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <polygon points="16,3 27,9.5 27,22.5 16,29 5,22.5 5,9.5" />
      <path d="M16 11.5c1.8-2.2 5.2-1.4 5.2 1.5 0 2.7-5.2 6.2-5.2 6.2s-5.2-3.5-5.2-6.2c0-2.9 3.4-3.7 5.2-1.5Z" />
    </svg>
  );
}

export function DiningHighlightBadges() {
  const badges = [
    { Icon: SizzleSkilletIcon, label: 'Cast-Iron Sizzlers', sub: 'Piping-hot tableside' },
    { Icon: SteamingBowlIcon, label: 'Thai & Korean', sub: 'Authentic broths & woks' },
    { Icon: ArtisanCoffeeIcon, label: 'Dessert & Coffee', sub: 'Espresso & cheesecakes' },
    { Icon: FamilySanctuaryIcon, label: '100% Halal & Family', sub: 'Kids zone · 0% service charge' },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
      {badges.map(({ Icon, label, sub }) => (
        <div
          key={label}
          className="glass-panel-light rounded-2xl px-3.5 py-2.5 flex items-center gap-3"
        >
          <div className="w-9 h-9 rounded-xl bg-[#9A6B1F]/12 border border-[#9A6B1F]/25 flex items-center justify-center text-[#9A6B1F] shrink-0">
            <Icon className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#2B050B] truncate">{label}</p>
            <p className="text-[11px] text-[#2B050B]/65 truncate">{sub}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
