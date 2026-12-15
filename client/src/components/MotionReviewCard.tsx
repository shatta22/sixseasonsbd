import type { ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';

/**
 * Mobile review card transition (Motion package).
 * Lazy-loaded by HomePage only on small viewports so the Motion
 * runtime never ships in the main bundle for desktop visitors.
 */
export function MotionReviewCard({
  cardKey,
  children,
}: {
  cardKey: string | number;
  children: ReactNode;
}) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={cardKey}
        initial={{ opacity: 0, x: 36 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -36 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
