import React, { useRef, useState } from 'react';
import { motion, useReducedMotion, useSpring } from 'framer-motion';

interface Tilt3DCardProps {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
}

export function Tilt3DCard({
  children,
  className = '',
  intensity = 6,
}: Tilt3DCardProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const shouldReduceMotion = useReducedMotion();
  // matchMedia evaluated once per card, not on every mousemove.
  const finePointerRef = useRef(
    typeof window !== 'undefined' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches
  );
  const glareCellRef = useRef('');
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });

  const springConfig = { stiffness: 220, damping: 24, mass: 0.6 };
  const rotateX = useSpring(0, springConfig);
  const rotateY = useSpring(0, springConfig);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || !ref.current || !finePointerRef.current) {
      return;
    }
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rotateY.set((px - 0.5) * intensity * 2);
    rotateX.set((0.5 - py) * intensity * 2);
    // Glare is React state (re-render) — quantize to a coarse grid so
    // moving the mouse only re-renders when the highlight really shifts.
    const cell = `${Math.round(px * 14)}:${Math.round(py * 14)}`;
    if (cell !== glareCellRef.current) {
      glareCellRef.current = cell;
      setGlare({ x: px * 100, y: py * 100, opacity: 0.14 });
    }
  };

  const handleMouseLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
    setGlare((g) => ({ ...g, opacity: 0 }));
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        shouldReduceMotion
          ? undefined
          : {
              transformPerspective: 1000,
              rotateX,
              rotateY,
            }
      }
      className={`relative isolate ${className}`}
    >
      <div className="relative z-10 h-full">{children}</div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] transition-opacity duration-200 ease-out"
        style={{
          opacity: glare.opacity,
          background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255, 248, 225, 0.36) 0%, transparent 58%)`,
        }}
      />
    </motion.div>
  );
}
