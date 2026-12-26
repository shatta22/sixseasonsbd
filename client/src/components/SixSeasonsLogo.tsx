import { useConfig } from '../context/ConfigContext';

interface SixSeasonsLogoProps {
  compact?: boolean;
  showBangla?: boolean;
  className?: string;
}

export function SixSeasonsLogo({
  compact = false,
  showBangla = true,
  className = '',
}: SixSeasonsLogoProps) {
  const { config } = useConfig();
  const customLogo = config.media.customLogoUrl;

  return (
    <div className={`inline-flex items-center gap-2.5 sm:gap-3 select-none min-w-0 ${className}`}>
      {customLogo ? (
        <img
          src={customLogo}
          alt={config.restaurant.name}
          className={
            compact
              ? 'h-9 w-9 object-contain rounded-lg shrink-0'
              : 'h-10 w-10 sm:h-12 sm:w-12 object-contain rounded-xl shrink-0'
          }
        />
      ) : (
        <svg
          viewBox="0 0 120 132"
          className={compact ? 'h-9 w-9 shrink-0' : 'h-10 w-10 sm:h-12 sm:w-12 shrink-0'}
          aria-label={`${config.restaurant.name} Crest`}
        >
          <defs>
            <linearGradient id="ssGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F5E2AE" />
              <stop offset="50%" stopColor="#E6C47B" />
              <stop offset="100%" stopColor="#B88735" />
            </linearGradient>
            <linearGradient id="ssMaroon" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#5D101D" />
              <stop offset="100%" stopColor="#2B050B" />
            </linearGradient>
          </defs>
          <polygon
            points="60,4 114,34 114,98 60,128 6,98 6,34"
            fill="url(#ssMaroon)"
            stroke="url(#ssGold)"
            strokeWidth="3.5"
          />
          <polygon
            points="60,11 107,38 107,94 60,121 13,94 13,38"
            fill="none"
            stroke="url(#ssGold)"
            strokeWidth="1.2"
            strokeOpacity="0.65"
          />
          <text
            x="60"
            y="78"
            textAnchor="middle"
            fill="url(#ssGold)"
            fontFamily="Cormorant Garamond, Georgia, serif"
            fontWeight="700"
            fontSize="66"
          >
            6
          </text>
          <rect
            x="18"
            y="53"
            width="84"
            height="20"
            rx="2"
            fill="#2B050B"
            stroke="url(#ssGold)"
            strokeWidth="1.5"
          />
          <text
            x="60"
            y="67.5"
            textAnchor="middle"
            fill="#F5E2AE"
            fontFamily="Cormorant Garamond, Georgia, serif"
            fontWeight="700"
            fontSize="14.5"
            letterSpacing="1.3"
          >
            SEASONS
          </text>
          <text
            x="60"
            y="102"
            textAnchor="middle"
            fill="#E6C47B"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontWeight="600"
            fontSize="8.8"
            letterSpacing="1.2"
          >
            RESTAURANT
          </text>
        </svg>
      )}

      <div className="leading-tight min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-serif text-base sm:text-xl font-bold tracking-[0.08em] sm:tracking-[0.12em] uppercase gold-gradient-text whitespace-nowrap">
            {config.restaurant.shortName}
          </span>
          {showBangla && !compact && config.restaurant.bengaliName && (
            <span className="hidden sm:inline-block font-bn text-xs text-[#E6C47B]/85 border-l border-[#E6C47B]/30 pl-2 whitespace-nowrap">
              {config.restaurant.bengaliName}
            </span>
          )}
        </div>
        {!compact && (
          <p className="hidden sm:block text-[10px] tracking-[0.22em] uppercase text-[#FAF5EB]/70 mt-0.5 whitespace-nowrap">
            {config.restaurant.tagline}
          </p>
        )}
      </div>
    </div>
  );
}
