import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useReducedMotion } from 'framer-motion';

function prefersStatic(): boolean {
  if (typeof window === 'undefined') return true;
  return (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    window.matchMedia('(pointer: coarse)').matches ||
    window.innerWidth < 1024
  );
}

/**
 * One-time scroll reveal (translateY + opacity, transform-only).
 * Renders children untouched on low-perf/mobile/reduced-motion.
 */
export function Reveal({
  children,
  className = '',
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const shouldReduceMotion = useReducedMotion();
  const [staticMode] = useState(prefersStatic);
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (shouldReduceMotion || staticMode) return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [shouldReduceMotion, staticMode]);

  if (shouldReduceMotion || staticMode) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(26px)',
        transition: `opacity 700ms cubic-bezier(0.22,1,0.36,1) ${delay}ms, transform 750ms cubic-bezier(0.34,1.35,0.64,1) ${delay}ms`,
        willChange: visible ? 'auto' : 'transform, opacity',
      }}
    >
      {children}
    </div>
  );
}

/**
 * Gold shimmer text that only animates while visible on screen.
 */
export function ShimmerText({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();
  const ref = useRef<HTMLSpanElement | null>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || shouldReduceMotion) return;
    const io = new IntersectionObserver(
      (entries) => setOn(entries[0]?.isIntersecting ?? false),
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [shouldReduceMotion]);

  return (
    <span
      ref={ref}
      className={`gold-shimmer ${on && !shouldReduceMotion ? 'shimmer-on' : ''} ${className}`}
    >
      {children}
    </span>
  );
}
