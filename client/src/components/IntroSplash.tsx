import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useConfig } from '../context/ConfigContext';

const SESSION_KEY = 'ss_intro_seen_v1';

export function IntroSplash() {
  const { config } = useConfig();
  const [visible, setVisible] = useState(() => {
    try {
      return !sessionStorage.getItem(SESSION_KEY);
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!visible) return;
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // ignore storage errors
    }
    const timer = window.setTimeout(() => setVisible(false), 1250);
    return () => window.clearTimeout(timer);
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center p-6 pointer-events-none"
          style={{ backgroundColor: 'var(--ss-bg-deep)' }}
          aria-hidden="true"
        >
          <motion.div
            initial={{ scale: 0.84, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="flex flex-col items-center text-center gap-3"
          >
            {config.media.customLogoUrl ? (
              <img
                src={config.media.customLogoUrl}
                alt={config.restaurant.name}
                className="h-20 w-20 object-contain rounded-2xl"
              />
            ) : (
              <svg viewBox="0 0 120 132" className="h-20 w-20 drop-shadow-[0_0_24px_rgba(230,196,123,0.35)]">
                <defs>
                  <linearGradient id="introGold" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#F5E2AE" />
                    <stop offset="50%" stopColor="#E6C47B" />
                    <stop offset="100%" stopColor="#B88735" />
                  </linearGradient>
                  <linearGradient id="introMaroon" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#5D101D" />
                    <stop offset="100%" stopColor="#2B050B" />
                  </linearGradient>
                </defs>
                <polygon
                  points="60,4 114,34 114,98 60,128 6,98 6,34"
                  fill="url(#introMaroon)"
                  stroke="url(#introGold)"
                  strokeWidth="3.5"
                />
                <text
                  x="60"
                  y="78"
                  textAnchor="middle"
                  fill="url(#introGold)"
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
                  stroke="url(#introGold)"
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
            <div className="space-y-1">
              <p className="font-serif text-3xl font-bold tracking-[0.18em] uppercase gold-gradient-text">
                {config.restaurant.shortName}
              </p>
              {config.restaurant.bengaliName && (
                <p className="font-bn text-sm text-[#E6C47B]/85">
                  {config.restaurant.bengaliName}
                </p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
