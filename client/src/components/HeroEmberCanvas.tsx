import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  phase: number;
}

export function HeroEmberCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const isMobile = window.innerWidth < 768;
    const count = isMobile ? 16 : 30;
    let width = 0;
    let height = 0;
    let rafId = 0;
    let inView = true;
    const pointer = { x: 0.5, y: 0.5 };

    const particles: Particle[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = rect.width || window.innerWidth;
      height = rect.height || 640;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -(0.18 + Math.random() * 0.42),
        r: 1.2 + Math.random() * 2.4,
        alpha: 0.25 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
      });
    }

    const onPointerMove = (e: PointerEvent) => {
      if (isMobile) return;
      pointer.x = e.clientX / Math.max(1, window.innerWidth);
      pointer.y = e.clientY / Math.max(1, window.innerHeight);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let t = 0;
    const tick = () => {
      if (inView && !document.hidden) {
        t += 0.015;
        ctx.clearRect(0, 0, width, height);
        const parallaxX = (pointer.x - 0.5) * 18;
        const parallaxY = (pointer.y - 0.5) * 10;

        for (const p of particles) {
          p.x += p.vx + Math.sin(t + p.phase) * 0.14;
          p.y += p.vy;

          if (p.y < -12) {
            p.y = height + 12;
            p.x = Math.random() * width;
          }
          if (p.x < -12) p.x = width + 12;
          if (p.x > width + 12) p.x = -12;

          const drawX = p.x + parallaxX * (p.r / 3);
          const drawY = p.y + parallaxY * (p.r / 3);
          const twinkle = p.alpha * (0.7 + 0.3 * Math.sin(t * 1.8 + p.phase));

          const grad = ctx.createRadialGradient(drawX, drawY, 0, drawX, drawY, p.r * 3.2);
          grad.addColorStop(0, `rgba(248, 226, 165, ${twinkle.toFixed(3)})`);
          grad.addColorStop(0.45, `rgba(201, 154, 73, ${(twinkle * 0.45).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(201, 154, 73, 0)');

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(drawX, drawY, p.r * 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[1] w-full h-full opacity-85"
    />
  );
}
