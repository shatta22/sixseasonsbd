import { useEffect } from 'react';

const REDUCED = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE_POINTER = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/**
 * Agentic quality governor (shared by all FX canvases).
 * Starts in low mode on weak hardware, and downgrades live if the
 * rolling frame time stays high — the effects adapt instead of janking.
 */
export function isPerfCapable(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (window.matchMedia('(pointer: coarse)').matches) return false;
  const nav = navigator as Navigator & { hardwareConcurrency?: number; deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return false;
  if ((nav.hardwareConcurrency ?? 8) < 6) return false;
  if (nav.deviceMemory !== undefined && nav.deviceMemory < 4) return false;
  return window.innerWidth >= 1024;
}

/** Tags <html> with perf-capable / perf-low so CSS can gate blur + animations. */
export function PerfGate() {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('perf-capable', isPerfCapable());
    root.classList.toggle('perf-low', !isPerfCapable());
    return () => {
      root.classList.remove('perf-capable', 'perf-low');
    };
  }, []);
  return null;
}

export const fxQuality = {
  level: 1, // 1 = full, 0.6 = reduced, 0.35 = minimal
  emaMs: 16,
  observe(frameMs: number) {
    this.emaMs = this.emaMs * 0.92 + frameMs * 0.08;
    if (this.level === 1 && this.emaMs > 27) this.level = 0.6;
    else if (this.level === 0.6 && this.emaMs > 40) this.level = 0.35;
  },
  init() {
    const cores = (navigator as Navigator & { hardwareConcurrency?: number })
      .hardwareConcurrency ?? 8;
    const mem =
      (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
    if (cores <= 3 || mem <= 2) this.level = 0.35;
    else if (cores <= 4 || mem <= 3) this.level = 0.6;
  },
};

/**
 * 3D page flythrough + hyperspace tunnel — one background canvas.
 * Stars stream outward from center; scroll velocity boosts warp speed.
 * Throttled to ~30fps, DPR-capped, paused when the tab is hidden.
 * No Genie scroll effects anywhere in this codebase.
 */
export function BackgroundFx() {
  useEffect(() => {
    if (REDUCED() || !isPerfCapable()) return; // low-end/mobile: aurora backdrop only
    fxQuality.init();

    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText =
      'position:fixed;inset:0;pointer-events:none;z-index:-9;opacity:.55;';
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const coarse = !FINE_POINTER();
    let width = 0;
    let height = 0;
    let raf = 0;
    let lastDraw = 0;
    let lastFrame = performance.now();
    let time = 0;
    let warp = 0.35; // scroll-reactive speed boost, decays to cruise

    interface Star { a: number; r: number; speed: number; hue: number; size: number }
    let stars: Star[] = [];
    const seedStars = () => {
      const count = Math.round(
        (coarse ? 55 : 110) * fxQuality.level * (width < 640 ? 0.7 : 1)
      );
      stars = Array.from({ length: count }, () => ({
        a: Math.random() * Math.PI * 2,
        r: Math.random(),
        speed: 0.5 + Math.random() * 1.4,
        hue: 26 + Math.random() * 70,
        size: 0.6 + Math.random() * 1.6,
      }));
    };

    const resize = () => {
      const dpr = 1; // full-screen canvas: DPR 1 keeps paint cheap
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedStars();
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    let lastScrollY = window.scrollY;
    let lastScrollAt = performance.now();
    const onScroll = () => {
      const dy = Math.abs(window.scrollY - lastScrollY);
      lastScrollY = window.scrollY;
      lastScrollAt = performance.now();
      warp = Math.min(2.6, warp + dy / 900);
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    const tick = (now: number) => {
      if (document.hidden) return;
      const frameMs = now - lastFrame;
      lastFrame = now;
      // ~24fps draw throttle; when the user hasn't scrolled for 2.5s the
      // starfield drifts at ~8fps instead — near-zero idle paint cost, so
      // scrolling and page switches stop fighting a full-screen canvas.
      const idleMs = now - lastScrollAt;
      const minInterval = idleMs > 2500 ? 130 : 42;
      if (now - lastDraw < minInterval) {
        raf = window.requestAnimationFrame(tick);
        return;
      }
      const dt = Math.min(0.05, (now - lastDraw) / 1000);
      lastDraw = now;
      time += dt;
      fxQuality.observe(frameMs);
      warp += (0.35 - warp) * Math.min(1, dt * 1.6);

      ctx.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height / 2;
      const maxR = Math.hypot(width, height) / 2;
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';

      for (const s of stars) {
        s.r += dt * 0.06 * s.speed * warp;
        if (s.r >= 1) {
          s.r = 0.02;
          s.a = Math.random() * Math.PI * 2;
        }
        const rr = s.r * maxR;
        const x = cx + Math.cos(s.a) * rr;
        const y = cy + Math.sin(s.a) * rr;
        const alpha = Math.pow(1 - s.r, 1.7) * 0.75;
        if (alpha <= 0.01) continue;
        const size = s.size * (0.5 + s.r * 1.6);

        if (fxQuality.level > 0.35 && s.r > 0.25 && warp > 0.85) {
          // warp streak
          const px = cx + Math.cos(s.a) * rr * 0.82;
          const py = cy + Math.sin(s.a) * rr * 0.82;
          ctx.strokeStyle = `hsla(${s.hue}, 90%, 68%, ${(alpha * warp * 0.55).toFixed(3)})`;
          ctx.lineWidth = size * 0.7;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(x, y);
          ctx.stroke();
        }
        ctx.fillStyle = `hsla(${s.hue}, 95%, ${66 + s.r * 14}%, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
      void time;
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);

    // Resume the loop when the tab becomes visible again.
    const onVis = () => {
      if (!document.hidden && raf === 0) raf = window.requestAnimationFrame(tick);
    };
    window.addEventListener('visibilitychange', onVis);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('visibilitychange', onVis);
      canvas.remove();
    };
  }, []);

  return null;
}
