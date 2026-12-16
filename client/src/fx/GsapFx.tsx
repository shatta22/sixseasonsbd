import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { whenLenis } from '../utils/scroll';

/**
 * GSAP ScrollTrigger layer (lazy-loaded, route-aware):
 *  - `.gsap-stagger` / `.ss-grid-in` containers: children rise+fade in
 *    staggered, once.
 *  - `.gsap-parallax-img`: gentle scrubbed image drift (all pointers;
 *    smaller range on touch, skipped on perf-low devices).
 *  - `[data-gsap-count]`: number count-up when scrolled into view.
 *
 * A MutationObserver re-scans for async-rendered content (gallery/menu
 * data fetching after mount); children appearing later inside an
 * already-animated container (e.g. gallery filter changes) animate
 * immediately. Processed elements are tracked in per-effect WeakSets —
 * never dataset flags — so a remount (StrictMode, route back-nav)
 * always re-animates instead of silently skipping. Skipped entirely
 * for reduced-motion users. Everything reverts cleanly on route change.
 */
export function GsapFx() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let cancelled = false;
    let ctx: ReturnType<typeof import('gsap').gsap.context> | undefined;
    let lenisCleanup: (() => void) | undefined;
    let observer: MutationObserver | undefined;
    let scanTimer: number | undefined;
    // Scroll-jank guard: never ScrollTrigger.refresh() (which forces a full
    // layout recalc) while the user is scrolling or more than once per 800ms.
    let lastRefresh = 0;
    let scrolling = false;
    let scrollReset = 0;
    const onScrollActivity = () => {
      scrolling = true;
      window.clearTimeout(scrollReset);
      scrollReset = window.setTimeout(() => {
        scrolling = false;
      }, 180);
    };
    window.addEventListener('scroll', onScrollActivity, { passive: true });

    const finePointer = window.matchMedia(
      '(hover: hover) and (pointer: fine)'
    ).matches;
    const perfLow = () =>
      document.documentElement.classList.contains('perf-low');

    // Per-effect membership — dies with this effect instance, so remounts
    // re-scan from scratch (the old dataset-flag version broke silently
    // after StrictMode remounts and route back-navigation).
    const seenContainers = new WeakSet<HTMLElement>();
    const seenItems = new WeakSet<HTMLElement>();
    const seenParallax = new WeakSet<HTMLElement>();
    const seenCounters = new WeakSet<HTMLElement>();

    Promise.all([
      import('gsap'),
      import('gsap/ScrollTrigger').then((m) => m.ScrollTrigger),
    ])
      .then(([{ gsap }, ScrollTrigger]) => {
        if (cancelled) return;
        gsap.registerPlugin(ScrollTrigger);

        whenLenis((lenis) => {
          const update = () => ScrollTrigger.update();
          lenis.on('scroll', update);
          lenisCleanup = () => lenis.off('scroll', update);
        });

        const animateChildrenIn = (
          kids: Element[],
          withTrigger: false | HTMLElement
        ) => {
          if (kids.length === 0) return;
          kids.forEach((k) => seenItems.add(k as HTMLElement));
          const vars: gsap.TweenVars = {
            y: 36,
            opacity: 0,
            duration: 0.85,
            ease: 'power3.out',
            stagger: 0.09,
            clearProps: 'transform',
          };
          if (withTrigger) {
            vars.scrollTrigger = {
              trigger: withTrigger,
              start: 'top 86%',
              once: true,
            };
          }
          gsap.from(kids, vars);
        };

        const scan = () => {
          // Stagger containers — first sighting gets a ScrollTrigger,
          // later-arriving children (filter changes) animate right away.
          document
            .querySelectorAll<HTMLElement>('.gsap-stagger, .ss-grid-in')
            .forEach((el) => {
              const already = seenContainers.has(el);
              const fresh = Array.from(el.children).filter(
                (c) => !seenItems.has(c as HTMLElement)
              );
              if (fresh.length === 0) return;
              if (already) {
                animateChildrenIn(fresh, false);
              } else {
                seenContainers.add(el);
                animateChildrenIn(fresh, el);
              }
            });

          // Parallax images — scrubbed drift. Full range on fine
          // pointers, gentler on touch; skipped on perf-low devices.
          if (!perfLow()) {
            const range = finePointer ? 6 : 3.5;
            document
              .querySelectorAll<HTMLElement>('.gsap-parallax-img')
              .forEach((img) => {
                if (seenParallax.has(img)) return;
                seenParallax.add(img);
                gsap.fromTo(
                  img,
                  { yPercent: -range },
                  {
                    yPercent: range,
                    ease: 'none',
                    scrollTrigger: {
                      trigger: img.parentElement ?? img,
                      start: 'top bottom',
                      end: 'bottom top',
                      scrub: true,
                    },
                  }
                );
              });
          }

          // Number count-ups.
          document
            .querySelectorAll<HTMLElement>('[data-gsap-count]')
            .forEach((el) => {
              if (seenCounters.has(el)) return;
              const end = Number(el.dataset.gsapCount || '0');
              if (!Number.isFinite(end)) return;
              seenCounters.add(el);
              el.textContent = '0';
              const obj = { v: 0 };
              gsap.to(obj, {
                v: end,
                duration: 1.4,
                ease: 'power2.out',
                scrollTrigger: { trigger: el, start: 'top 90%', once: true },
                onUpdate: () => {
                  el.textContent = String(Math.round(obj.v));
                },
              });
            });
        };

        ctx = gsap.context(scan);

        // Content that mounts after the initial scan (API data, filter
        // changes) is picked up here. Debounced; WeakSets make repeat
        // scans cheap no-ops.
        observer = new MutationObserver(() => {
          window.clearTimeout(scanTimer);
          scanTimer = window.setTimeout(() => {
            if (cancelled || !ctx) return;
            if (scrolling) return;
            const now = performance.now();
            if (now - lastRefresh < 800) return;
            lastRefresh = now;
            ctx.add(scan);
            ScrollTrigger.refresh();
          }, 400);
        });
        observer.observe(document.body, { childList: true, subtree: true });

        // Late-loading images/fonts shift trigger positions — re-measure
        // once everything has settled.
        const refreshOnLoad = () => ScrollTrigger.refresh();
        if (document.readyState === 'complete') {
          ScrollTrigger.refresh();
        } else {
          window.addEventListener('load', refreshOnLoad, { once: true });
          // Bubble out through the same cleanup path via a stored ref.
          lenisCleanup = ((prev) => () => {
            window.removeEventListener('load', refreshOnLoad);
            prev?.();
          })(lenisCleanup);
        }
        ScrollTrigger.refresh();
        window.setTimeout(() => ScrollTrigger.refresh(), 400);
      })
      .catch(() => {
        // GSAP chunk failed to load — page still works without it.
      });

    return () => {
      cancelled = true;
      window.clearTimeout(scanTimer);
      window.removeEventListener('scroll', onScrollActivity);
      observer?.disconnect();
      lenisCleanup?.();
      ctx?.revert();
    };
  }, [pathname]);

  return null;
}
