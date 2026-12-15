import Lenis from 'lenis';

let lenis: Lenis | null = null;
let anchorHandler: ((e: MouseEvent) => void) | null = null;

export function prefersSmoothScroll(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Lenis smooth scrolling — desktop fine-pointer devices only.
 * Phones/tablets keep native scroll (faster, expected platform feel).
 * Also intercepts in-page anchor links so they glide with an offset
 * below the fixed navbar instead of jumping.
 */
export function initSmoothScroll(): () => void {
  if (lenis || !prefersSmoothScroll()) return () => {};

  lenis = new Lenis({
    duration: 1.15,
    smoothWheel: true,
    touchMultiplier: 1.4,
  });

  let raf = 0;
  const loop = (time: number) => {
    lenis?.raf(time);
    raf = window.requestAnimationFrame(loop);
  };
  raf = window.requestAnimationFrame(loop);

  anchorHandler = (e: MouseEvent) => {
    const target = e.target as HTMLElement | null;
    const anchor = target?.closest<HTMLAnchorElement>('a[href^="#"]');
    if (!anchor) return;
    const hash = anchor.getAttribute('href');
    if (!hash || hash === '#') return;
    const el = document.querySelector(hash);
    if (!el) return;
    e.preventDefault();
    lenis?.scrollTo(el as HTMLElement, { offset: -88, duration: 1.2 });
  };
  document.addEventListener('click', anchorHandler);

  return () => {
    window.cancelAnimationFrame(raf);
    if (anchorHandler) document.removeEventListener('click', anchorHandler);
    anchorHandler = null;
    lenis?.destroy();
    lenis = null;
  };
}

export function scrollToTopNow() {
  if (lenis) {
    lenis.scrollTo(0, { immediate: true });
  } else {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
}

export function scrollToElement(el: Element) {
  if (lenis) {
    lenis.scrollTo(el as HTMLElement, { offset: -88, duration: 1.2 });
  } else {
    (el as HTMLElement).scrollIntoView({ behavior: 'smooth' });
  }
}

export function refreshScroll() {
  lenis?.resize();
}

export function getLenis(): Lenis | null {
  return lenis;
}
