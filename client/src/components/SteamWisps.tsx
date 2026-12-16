import { useEffect, useRef } from 'react';

interface Wisp {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  age: number;
  life: number;
  phase: number;
}

function makeSteamSprite(): HTMLCanvasElement {
  const size = 96;
  const sprite = document.createElement('canvas');
  sprite.width = size;
  sprite.height = size;
  const sctx = sprite.getContext('2d');
  if (sctx) {
    const grad = sctx.createRadialGradient(
      size / 2, size / 2, 0,
      size / 2, size / 2, size / 2
    );
    grad.addColorStop(0, 'rgba(255, 250, 240, 0.5)');
    grad.addColorStop(0.55, 'rgba(255, 248, 235, 0.18)');
    grad.addColorStop(1, 'rgba(255, 248, 235, 0)');
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, size, size);
  }
  return sprite;
}

/**
 * Delicate steam wisps (hero/signature dish area). ~6 pre-rendered
 * sprites, 30fps throttle, IntersectionObserver + visibility gated.
 */
export function SteamWisps({ className = '' }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const sprite = makeSteamSprite();
    let width = 0;
    let height = 0;
    let rafId = 0;
    let inView = true;
    let lastDraw = 0;
    let lastFrame = performance.now();

    const spawn = (initial: boolean): Wisp => ({
      x: width * (0.38 + Math.random() * 0.24),
      y: initial ? Math.random() * height : height * (0.55 + Math.random() * 0.3),
      vx: (Math.random() - 0.5) * 8,
      vy: -(14 + Math.random() * 22),
      size: 46 + Math.random() * 60,
      age: initial ? Math.random() * 4000 : 0,
      life: 3600 + Math.random() * 2600,
      phase: Math.random() * Math.PI * 2,
    });

    let wisps: Wisp[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      width = rect.width || 320;
      height = rect.height || 240;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (wisps.length === 0) {
        wisps = Array.from({ length: 6 }, () => spawn(true));
      }
    };
    resize();

    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);
    window.addEventListener('resize', resize, { passive: true });

    const tick = (now: number) => {
      if (!inView || document.hidden) return;
      const frameMs = now - lastFrame;
      lastFrame = now;
      if (now - lastDraw < 33) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }
      const dt = Math.min(0.05, frameMs / 1000);
      lastDraw = now;

      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < wisps.length; i++) {
        const w = wisps[i];
        w.age += dt * 1000;
        if (w.age >= w.life) {
          wisps[i] = spawn(false);
          continue;
        }
        const t = w.age / w.life;
        w.y += w.vy * dt;
        w.x += (w.vx + Math.sin(now / 900 + w.phase) * 10) * dt;
        const size = w.size * (0.7 + t * 0.9);
        const fade = Math.sin(Math.min(1, t) * Math.PI);
        ctx.globalAlpha = fade * 0.5;
        ctx.drawImage(sprite, w.x - size / 2, w.y - size / 2, size, size);
      }
      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    // Resume the loop when the tab becomes visible again.
    const onVis = () => {
      if (!document.hidden && rafId === 0) rafId = window.requestAnimationFrame(tick);
    };
    window.addEventListener('visibilitychange', onVis);
    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
