export type DishArtId =
  | 'sizzler'
  | 'cashew_salad'
  | 'tom_yum'
  | 'korean_ramen'
  | 'kabab'
  | 'coffee_dessert';

export type GarnishKind = 'chili' | 'anise' | 'basil' | 'lime' | 'sesame' | 'coffee_bean';

export interface ShowcaseDishSpec {
  id: DishArtId;
  title: string;
  bnTitle: string;
  cuisine: string;
  price: number;
  serving: string;
  tagline: string;
  menuSearch: string;
  theme: {
    inner: string;
    mid: string;
    outer: string;
  };
  garnishes: [GarnishKind, GarnishKind, GarnishKind];
}

export const DISH_SHOWCASE_DATA: ShowcaseDishSpec[] = [
  {
    id: 'sizzler',
    title: 'Imperial Beef Sizzler',
    bnTitle: 'ইম্পেরিয়াল বিফ সিজলার',
    cuisine: 'Chinese Signature',
    price: 1195,
    serving: '1:3 Sharing',
    tagline: 'Char-seared tenderloin strips, bell peppers & smoky garlic glaze on piping-hot cast iron.',
    menuSearch: 'Sizzling',
    theme: {
      inner: '#611022',
      mid: '#2c060f',
      outer: '#110206',
    },
    garnishes: ['chili', 'anise', 'sesame'],
  },
  {
    id: 'cashew_salad',
    title: 'Chicken Cashew Nut Salad',
    bnTitle: 'চিকেন ক্যাশু নাট সালাদ',
    cuisine: 'Six Seasons #01',
    price: 845,
    serving: '1:3 Sharing',
    tagline: 'Roasted golden cashews, crispy chicken strips, sweet chili dressing & garden greens.',
    menuSearch: 'Cashew Nut Salad',
    theme: {
      inner: '#4b1e10',
      mid: '#240b06',
      outer: '#100304',
    },
    garnishes: ['lime', 'basil', 'chili'],
  },
  {
    id: 'tom_yum',
    title: 'Thai Tom Yum Prawn',
    bnTitle: 'থাই টম ইয়াম স্যুপ',
    cuisine: 'Thai Cuisine',
    price: 795,
    serving: '1:3 Sharing',
    tagline: 'Fragrant lemongrass, kaffir lime leaves, tiger prawns & bird’s-eye chili broth.',
    menuSearch: 'Tom Yum',
    theme: {
      inner: '#0e4a3d',
      mid: '#07241e',
      outer: '#040d0b',
    },
    garnishes: ['lime', 'chili', 'basil'],
  },
  {
    id: 'korean_ramen',
    title: 'Seoul Gochujang Ramen',
    bnTitle: 'সিউল কোরিয়ান রামেন',
    cuisine: 'Korean & Japanese',
    price: 695,
    serving: '1:1 Bowl',
    tagline: 'Springy artisan noodles, fiery gochujang tare, jammy egg & toasted nori.',
    menuSearch: 'Ramen',
    theme: {
      inner: '#5c1414',
      mid: '#290709',
      outer: '#110204',
    },
    garnishes: ['chili', 'sesame', 'anise'],
  },
  {
    id: 'kabab',
    title: 'Charcoal Reshmi Kabab',
    bnTitle: 'চারকোল রেশমি কাবাব',
    cuisine: 'Kabab & Grill',
    price: 625,
    serving: '1:2 Skewers',
    tagline: 'Cream-marinated chicken skewers flame-kissed over live charcoal with mint chutney.',
    menuSearch: 'Reshmi',
    theme: {
      inner: '#4d220d',
      mid: '#240e06',
      outer: '#110403',
    },
    garnishes: ['anise', 'lime', 'chili'],
  },
  {
    id: 'coffee_dessert',
    title: 'Dirty Matcha & Cheesecake',
    bnTitle: 'ডার্ক ম্যাচা ও চিজকেক',
    cuisine: 'Coffee & Dessert',
    price: 485,
    serving: '1:1 Pairing',
    tagline: 'Double ristretto poured over ceremonial iced matcha alongside Velvet NY Cheesecake.',
    menuSearch: 'Cheesecake',
    theme: {
      inner: '#243a24',
      mid: '#131d14',
      outer: '#090b08',
    },
    garnishes: ['coffee_bean', 'basil', 'anise'],
  },
];

export function DishIllustrationSvg({
  id,
  className = 'w-full h-full',
}: {
  id: DishArtId;
  className?: string;
}) {
  switch (id) {
    case 'sizzler':
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="sizzlerPan" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#35282c" />
              <stop offset="80%" stopColor="#1b1215" />
              <stop offset="100%" stopColor="#0d0709" />
            </radialGradient>
            <linearGradient id="sizzlerSauce" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#b83b24" />
              <stop offset="100%" stopColor="#6c1610" />
            </linearGradient>
          </defs>
          {/* Wooden trivet + cast-iron skillet */}
          <ellipse cx="120" cy="126" rx="94" ry="74" fill="#5e3218" stroke="#c99a49" strokeWidth="2.5" />
          <ellipse cx="120" cy="122" rx="82" ry="62" fill="url(#sizzlerPan)" stroke="#4c3e42" strokeWidth="3" />
          {/* Sizzling sauce pool */}
          <ellipse cx="120" cy="124" rx="64" ry="44" fill="url(#sizzlerSauce)" opacity="0.88" />
          {/* Seared beef & veggie strips */}
          <rect x="74" y="102" width="44" height="14" rx="7" transform="rotate(-12 96 109)" fill="#522014" stroke="#d4895c" strokeWidth="1.5" />
          <rect x="116" y="98" width="46" height="14" rx="7" transform="rotate(14 139 105)" fill="#4a1c12" stroke="#d4895c" strokeWidth="1.5" />
          <rect x="86" y="124" width="52" height="15" rx="7" transform="rotate(6 112 131)" fill="#5d2618" stroke="#e6a87c" strokeWidth="1.5" />
          <rect x="110" y="136" width="42" height="13" rx="6" transform="rotate(-10 131 142)" fill="#481a10" stroke="#d4895c" strokeWidth="1.5" />
          {/* Bell peppers & scallions */}
          <circle cx="82" cy="126" r="7" fill="#3a8f4d" />
          <circle cx="155" cy="128" r="8" fill="#e04f26" />
          <circle cx="122" cy="86" r="6" fill="#eab308" />
          {/* Sesame & steam wisps */}
          <circle cx="105" cy="112" r="2.2" fill="#f7e2b2" />
          <circle cx="136" cy="116" r="2.2" fill="#f7e2b2" />
          <circle cx="118" cy="134" r="2.2" fill="#f7e2b2" />
          <path d="M90 66 Q98 52 90 38" stroke="#f7e2b2" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.55" />
          <path d="M122 58 Q132 44 122 30" stroke="#f7e2b2" strokeWidth="2.8" strokeLinecap="round" fill="none" opacity="0.65" />
          <path d="M150 66 Q158 52 150 38" stroke="#f7e2b2" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.55" />
        </svg>
      );

    case 'cashew_salad':
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <circle cx="120" cy="120" r="90" fill="#faf5eb" stroke="#e6c47b" strokeWidth="5" />
          <circle cx="120" cy="120" r="76" fill="#f1e6d2" />
          {/* Crisp lettuce & greens */}
          <circle cx="96" cy="108" r="28" fill="#3e8e41" />
          <circle cx="144" cy="110" r="26" fill="#4fa94e" />
          <circle cx="120" cy="142" r="28" fill="#337a37" />
          <circle cx="120" cy="100" r="24" fill="#63be58" />
          {/* Crispy glazed chicken strips */}
          <rect x="92" y="96" width="32" height="12" rx="6" transform="rotate(20 108 102)" fill="#b94c24" stroke="#f5c686" strokeWidth="1.5" />
          <rect x="116" y="114" width="34" height="12" rx="6" transform="rotate(-18 133 120)" fill="#a83f1c" stroke="#f5c686" strokeWidth="1.5" />
          <rect x="94" y="130" width="30" height="11" rx="5.5" transform="rotate(8 109 135)" fill="#c4562a" stroke="#f5c686" strokeWidth="1.5" />
          {/* Golden roasted cashews */}
          <path d="M84 120 C76 112, 86 102, 92 110 C94 114, 90 122, 84 120Z" fill="#e6b663" stroke="#996419" strokeWidth="1.2" />
          <path d="M148 96 C140 88, 152 78, 158 86 C160 90, 154 98, 148 96Z" fill="#e6b663" stroke="#996419" strokeWidth="1.2" />
          <path d="M138 148 C130 140, 142 130, 148 138 C150 142, 144 150, 138 148Z" fill="#e6b663" stroke="#996419" strokeWidth="1.2" />
          {/* Cherry tomatoes */}
          <circle cx="104" cy="84" r="8" fill="#dc2626" />
          <circle cx="152" cy="126" r="8" fill="#ef4444" />
        </svg>
      );

    case 'tom_yum':
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <circle cx="120" cy="120" r="88" fill="#2a0a10" stroke="#e6c47b" strokeWidth="5" />
          <circle cx="120" cy="120" r="74" fill="#d94e1f" />
          <circle cx="120" cy="120" r="64" fill="#e86826" opacity="0.85" />
          {/* Prawns */}
          <path d="M82 108 C72 86, 98 72, 114 88 C100 92, 94 102, 96 114 Z" fill="#fb923c" stroke="#fff0dc" strokeWidth="2" />
          <path d="M158 130 C168 152, 142 166, 126 150 C140 146, 146 136, 144 124 Z" fill="#fb923c" stroke="#fff0dc" strokeWidth="2" />
          {/* Mushrooms & lime */}
          <circle cx="144" cy="96" r="11" fill="#f3e8d2" />
          <circle cx="94" cy="144" r="10" fill="#f3e8d2" />
          <circle cx="120" cy="120" r="14" fill="#84cc16" stroke="#ecfccb" strokeWidth="2" />
          {/* Cilantro & chili rings */}
          <circle cx="116" cy="94" r="4" fill="#dc2626" />
          <circle cx="128" cy="146" r="4" fill="#dc2626" />
          <path d="M104 126 Q118 112 132 126" stroke="#15803d" strokeWidth="3" fill="none" strokeLinecap="round" />
        </svg>
      );

    case 'korean_ramen':
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <circle cx="120" cy="120" r="88" fill="#171717" stroke="#e6c47b" strokeWidth="5" />
          <circle cx="120" cy="120" r="74" fill="#991b1b" />
          {/* Nori sheets */}
          <rect x="64" y="64" width="38" height="46" rx="4" transform="rotate(-18 83 87)" fill="#142318" stroke="#2d4c36" strokeWidth="1.5" />
          {/* Curly ramen noodles */}
          <path d="M74 134 Q92 118 110 134 T146 134 T172 128" stroke="#fde68a" strokeWidth="6" fill="none" strokeLinecap="round" />
          <path d="M76 148 Q94 132 112 148 T148 148 T168 142" stroke="#fcd34d" strokeWidth="6" fill="none" strokeLinecap="round" />
          {/* Soft-boiled Ajitama egg */}
          <ellipse cx="148" cy="100" rx="22" ry="18" fill="#fffbeb" />
          <circle cx="148" cy="100" r="10" fill="#f59e0b" />
          {/* Narutomaki fishcake */}
          <circle cx="104" cy="104" r="14" fill="#fef2f2" />
          <path d="M98 104 A6 6 0 1 1 110 104 A4 4 0 1 1 102 104" stroke="#f43f5e" strokeWidth="2.5" fill="none" />
          {/* Scallions */}
          <circle cx="120" cy="122" r="4" fill="#22c55e" />
          <circle cx="130" cy="128" r="3.5" fill="#4ade80" />
        </svg>
      );

    case 'kabab':
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <circle cx="120" cy="120" r="90" fill="#faf5eb" stroke="#c99a49" strokeWidth="5" />
          <circle cx="120" cy="120" r="76" fill="#f3e8d6" />
          {/* Skewers */}
          <line x1="56" y1="98" x2="184" y2="98" stroke="#a16207" strokeWidth="3" strokeLinecap="round" />
          <line x1="56" y1="134" x2="184" y2="134" stroke="#a16207" strokeWidth="3" strokeLinecap="round" />
          {/* Grilled Reshmi chicken chunks */}
          {[82, 112, 142].map((cx) => (
            <g key={`k1-${cx}`}>
              <rect x={cx - 12} y="84" width="24" height="28" rx="8" fill="#d97706" stroke="#78350f" strokeWidth="2" />
              <line x1={cx - 6} y1="92" x2={cx + 6} y2="104" stroke="#451a03" strokeWidth="2" strokeLinecap="round" />
            </g>
          ))}
          {[94, 124, 154].map((cx) => (
            <g key={`k2-${cx}`}>
              <rect x={cx - 12} y="120" width="24" height="28" rx="8" fill="#b45309" stroke="#78350f" strokeWidth="2" />
              <line x1={cx - 6} y1="128" x2={cx + 6} y2="140" stroke="#451a03" strokeWidth="2" strokeLinecap="round" />
            </g>
          ))}
          {/* Mint chutney cup */}
          <circle cx="82" cy="162" r="17" fill="#16a34a" stroke="#e6c47b" strokeWidth="2.5" />
          <circle cx="158" cy="162" r="14" fill="#fde047" stroke="#65a30d" strokeWidth="2" />
        </svg>
      );

    case 'coffee_dessert':
      return (
        <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
          <circle cx="120" cy="120" r="90" fill="#23070d" stroke="#e6c47b" strokeWidth="5" />
          {/* Dirty Matcha Cup (top-down latte art) */}
          <circle cx="96" cy="108" r="38" fill="#faf5eb" stroke="#c99a49" strokeWidth="3" />
          <circle cx="96" cy="108" r="31" fill="#4d7c0f" />
          <circle cx="96" cy="108" r="22" fill="#78350f" opacity="0.85" />
          <path d="M84 108 Q96 94 108 108 Q96 122 84 108 Z" fill="#fef3c7" opacity="0.9" />
          {/* Velvet NY Cheesecake Slice */}
          <polygon points="122,158 182,148 156,96" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
          <polygon points="122,158 182,148 178,162 126,170" fill="#92400e" />
          <circle cx="154" cy="124" r="9" fill="#be123c" />
        </svg>
      );
  }
}

export function GarnishIllustrationSvg({
  kind,
  className = 'w-full h-full',
}: {
  kind: GarnishKind;
  className?: string;
}) {
  switch (kind) {
    case 'chili':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M18 54 C36 62, 58 46, 62 20 C52 34, 38 40, 18 54 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2" />
          <path d="M60 22 C63 14, 68 12, 70 15" stroke="#16a34a" strokeWidth="3" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'anise':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <g transform="translate(40,40)">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <ellipse
                key={deg}
                cx="0"
                cy="-16"
                rx="5.5"
                ry="13"
                transform={`rotate(${deg})`}
                fill="#78350f"
                stroke="#d97706"
                strokeWidth="1.2"
              />
            ))}
            <circle cx="0" cy="0" r="6" fill="#b45309" />
          </g>
        </svg>
      );
    case 'basil':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M16 58 C18 28, 42 16, 64 20 C60 44, 42 60, 16 58 Z" fill="#16a34a" stroke="#14532d" strokeWidth="2" />
          <path d="M16 58 Q40 38 62 22" stroke="#86efac" strokeWidth="1.8" fill="none" />
        </svg>
      );
    case 'lime':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="40" cy="40" r="24" fill="#65a30d" stroke="#ecfccb" strokeWidth="3" />
          <circle cx="40" cy="40" r="18" fill="#84cc16" />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <line
              key={deg}
              x1="40"
              y1="40"
              x2="40"
              y2="22"
              transform={`rotate(${deg} 40 40)`}
              stroke="#ecfccb"
              strokeWidth="1.8"
            />
          ))}
        </svg>
      );
    case 'sesame':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <ellipse cx="28" cy="34" rx="5" ry="9" transform="rotate(24 28 34)" fill="#fef3c7" stroke="#c99a49" strokeWidth="1.4" />
          <ellipse cx="48" cy="46" rx="5" ry="9" transform="rotate(-18 48 46)" fill="#fde68a" stroke="#c99a49" strokeWidth="1.4" />
          <ellipse cx="46" cy="24" rx="4" ry="7.5" transform="rotate(42 46 24)" fill="#fef3c7" stroke="#c99a49" strokeWidth="1.4" />
        </svg>
      );
    case 'coffee_bean':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <ellipse cx="40" cy="40" rx="16" ry="22" transform="rotate(-25 40 40)" fill="#451a03" stroke="#92400e" strokeWidth="2" />
          <path d="M32 24 Q42 40 48 56" stroke="#d97706" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </svg>
      );
  }
}
