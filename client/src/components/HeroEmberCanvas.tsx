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

/** Pre-rendered soft ember sprite — drawn with drawImage instead of
 *  allocating a radial gradient per particle per frame. */
function makeEmberSprite(): HTMLCanvasElement {
  const size = 48;
  const sprite = document.createElement('canvas');
  sprite.width = size;
  sprite.height = size;
  const sctx = sprite.getContext('2d');
  if (sctx) {
    const grad = sctx.createRadialGradient(
      size / 2, size / 2, 0,
      size / 2, size / 2, size / 2
    );
    grad.addColorStop(0, 'rgba(248, 226, 165, 1)');
    grad.addColorStop(0.4, 'rgba(230, 196, 123, 0.55)');
    grad.addColorStop(1, 'rgba(201, 154, 73, 0)');
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, size, size);
  }
  return sprite;
}

export function HeroEmberCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const sprite = makeEmberSprite();
    const isMobile = window.innerWidth < 768;
    const count = isMobile ? 12 : 22;
    let width = 0;
    let height = 0;
    let rafId = 0;
    let inView = true;
    let lastDraw = 0;
    const pointer = { x: 0.5, y: 0.5 };

    const particles: Particle[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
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
    const tick = (now: number) => {
      if (!inView || document.hidden) return;
      // ~30fps is plenty for drifting embers and halves paint cost.
      if (now - lastDraw < 33) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }
      const step = Math.max(1, (now - lastDraw) / 16.7);
      lastDraw = now;
      t += 0.015 * step;
      ctx.clearRect(0, 0, width, height);
      const parallaxX = (pointer.x - 0.5) * 18;
      const parallaxY = (pointer.y - 0.5) * 10;

      for (const p of particles) {
        p.x += (p.vx + Math.sin(t + p.phase) * 0.14) * step;
        p.y += p.vy * step;

        if (p.y < -12) {
          p.y = height + 12;
          p.x = Math.random() * width;
        }
        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;

        const drawX = p.x + parallaxX * (p.r / 3);
        const drawY = p.y + parallaxY * (p.r / 3);
        const twinkle = p.alpha * (0.7 + 0.3 * Math.sin(t * 1.8 + p.phase));
        const size = p.r * 6.4;

        ctx.globalAlpha = Math.min(1, Math.max(0, twinkle));
        ctx.drawImage(sprite, drawX - size / 2, drawY - size / 2, size, size);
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
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('visibilitychange', onVis);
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
