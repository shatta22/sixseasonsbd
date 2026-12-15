import React, { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

export function ScrollPortalSection({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const shouldReduceMotion = useReducedMotion();
  // Low-perf/mobile get a plain static section (no scroll-linked repaint).
  // Computed directly (not via the PerfGate html class, which is set in an
  // effect after first render).
  const [perfLow] = useState(
    () =>
      typeof window !== 'undefined' &&
      (window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 1024)
  );

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'start 0.28'],
  });

  // Transform + opacity only. (The old clip-path inset animation forced a
  // full-section repaint on every scroll tick — a major jank source.)
  const scale = useTransform(scrollYProgress, [0, 1], [0.96, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.65, 1], [0.55, 0.92, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [24, 0]);

  if (shouldReduceMotion || perfLow) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={ref} className={`relative ${className}`}>
      <motion.div
        style={{
          scale,
          opacity,
          y,
          transformOrigin: 'center top',
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}
