import type Lenis from 'lenis';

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
 * Lenis manages its own rAF loop; we only import it lazily so the
 * ~10kB dependency stays out of the main chunk.
 */
export async function initSmoothScroll(): Promise<() => void> {
  if (lenis || !prefersSmoothScroll()) return () => {};

  const Lenis = (await import('lenis')).default;
  lenis = new Lenis({
    duration: 1.15,
    smoothWheel: true,
    touchMultiplier: 1.4,
    // Lenis does NOT auto-start its rAF loop unless autoRaf is set;
    // without it the instance intercepts wheel events but never
    // scrolls (the old manual raf loop was the actual driver).
    autoRaf: true,
  });

  let cancelled = false;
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
    if (cancelled) return;
    cancelled = true;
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

/**
 * Resolve once the Lenis instance exists (it is created
 * asynchronously on fine-pointer desktops). Polling is cheap
 * (a flag read every 50ms for at most a couple of seconds).
 */
export function whenLenis(cb: (lenis: Lenis) => void, timeoutMs = 3000): void {
  const existing = getLenis();
  if (existing) {
    cb(existing);
    return;
  }
  let elapsed = 0;
  const id = window.setInterval(() => {
    const l = getLenis();
    if (l) {
      window.clearInterval(id);
      cb(l);
    } else if (elapsed > timeoutMs) {
      window.clearInterval(id);
    }
    elapsed += 50;
  }, 50);
}
