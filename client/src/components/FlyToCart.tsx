import { useEffect } from 'react';

const ADD_LABELS = [
  'add to cart',
  'add to order',
  'কার্টে যোগ করুন',
  'অর্ডারে যোগ করুন',
];

/**
 * Moving in Arcs (principle 07) + Follow Through (05):
 * clicking an Add button launches a gold dot along a quadratic arc
 * into the navbar cart button, squashing as it lands.
 * Skipped for reduced-motion users (the toast still confirms).
 */
export function FlyToCart() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const btn = target?.closest<HTMLElement>('button, a');
      if (!btn) return;
      const text = (btn.textContent || '').toLowerCase();
      if (!ADD_LABELS.some((label) => text.includes(label))) return;

      const cartBtn = document.getElementById('ss-cart-btn');
      if (!cartBtn) return;
      const from = btn.getBoundingClientRect();
      const to = cartBtn.getBoundingClientRect();
      if (from.width === 0 || to.width === 0) return;

      const start = {
        x: from.left + from.width / 2,
        y: from.top + from.height / 2,
      };
      const end = {
        x: to.left + to.width / 2,
        y: to.top + to.height / 2,
      };
      // Arc control point: high above the midpoint (with a sideways bow)
      const ctrl = {
        x: (start.x + end.x) / 2 + 60,
        y: Math.min(start.y, end.y) - 140,
      };

      const dot = document.createElement('div');
      dot.className = 'fly-dot';
      dot.setAttribute('aria-hidden', 'true');
      document.body.appendChild(dot);

      const duration = 680;
      const t0 = performance.now();
      const tick = (now: number) => {
        const raw = Math.min(1, (now - t0) / duration);
        // easeInOut
        const t = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;
        const oneMinus = 1 - t;
        const x =
          oneMinus * oneMinus * start.x +
          2 * oneMinus * t * ctrl.x +
          t * t * end.x;
        const y =
          oneMinus * oneMinus * start.y +
          2 * oneMinus * t * ctrl.y +
          t * t * end.y;
        const scale = 1 - t * 0.35;
        const squashY = raw > 0.85 ? 0.55 : 1;
        dot.style.left = `${x}px`;
        dot.style.top = `${y}px`;
        dot.style.transform = `scale(${scale}, ${scale * squashY})`;
        if (raw < 1) {
          window.requestAnimationFrame(tick);
        } else {
          dot.remove();
        }
      };
      window.requestAnimationFrame(tick);
    };

    document.addEventListener('click', onClick, { passive: true });
    return () => document.removeEventListener('click', onClick);
  }, []);

  return null;
}
