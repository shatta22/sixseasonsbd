import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Play, X, Camera, Printer } from 'lucide-react';
import { api } from '../api';
import type { GalleryItem, MenuPage } from '../types';
import { useConfig } from '../context/ConfigContext';
import { useModalA11y } from '../utils/modalA11y';
import { printAllPhotosPdf, type PhotoPdfEntry } from '../utils/printReceipt';

export function GalleryPage() {
  const { config } = useConfig();
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [menuPages, setMenuPages] = useState<MenuPage[]>([]);
  const [activeCat, setActiveCat] = useState('All');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const lightboxRef = useRef<HTMLDivElement | null>(null);
  const touchStartX = useRef<number | null>(null);
  useModalA11y(lightboxRef, lightboxIdx !== null, () => setLightboxIdx(null));


  useEffect(() => {
    api.getGallery().then((d) => setItems(d.items)).catch(() => {});
    api.getMenuPages().then((d) => setMenuPages(d.pages)).catch(() => {});
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    items.forEach((i) => set.add(i.category));
    return Array.from(set);
  }, [items]);

  const filtered = useMemo(() => {
    if (activeCat === 'All') return items;
    return items.filter((i) => i.category === activeCat);
  }, [items, activeCat]);

  // Arrow-key navigation while the lightbox is open
  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        setLightboxIdx((i) => (i === null ? 0 : (i + 1) % filtered.length));
      } else if (e.key === 'ArrowLeft') {
        setLightboxIdx((i) =>
          i === null ? 0 : (i - 1 + filtered.length) % filtered.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, filtered.length]);


  return (
    <div className="pt-28 pb-20 px-4 sm:px-6 max-w-7xl mx-auto space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-[#9A6B1F] font-semibold">
            Opening Day Collection
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#2B050B] mt-1">
            Venue &amp; Opening Day Gallery
          </h1>
          <p className="text-sm sm:text-base text-[#2B050B]/70 mt-2 max-w-2xl">
            Curated highlights from the grand opening of Six Seasons Restaurant in Dhanmondi — dining halls, coffee &amp; dessert parlor, and our hospitality team.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start">
          <div className="inline-flex items-center gap-2 text-xs text-[#9A6B1F] glass-panel-light px-4 py-2.5 rounded-full">
            <Camera className="w-4 h-4" />
            <span>{items.length} Curated High-Res Highlights</span>
          </div>
          <button
            type="button"
            onClick={() => {
              const allPhotos: PhotoPdfEntry[] = [
                { page: 'Home Page · Hero', title: 'Main Dining Hall Panorama', url: config.media.heroBgImage },
                { page: 'Home & Catering', title: 'Crystal Chandelier Dining Hall', url: config.media.heroCardImg1 },
                { page: 'Home & Catering', title: 'Dedicated Event Floor & Lounge', url: config.media.heroCardImg2 },
                { page: 'About Page · Leadership', title: `${config.restaurant.managingDirector} & Team`, url: config.media.aboutTeamUrl },
                { page: 'VIP Pass · Front', title: 'Six Seasons VIP Dining Pass (Front)', url: config.media.cardFrontUrl },
                { page: 'VIP Pass · Back', title: 'Six Seasons VIP Dining Pass (Back)', url: config.media.cardBackUrl },
                ...items.map((g) => ({
                  page: `Gallery · ${g.category}`,
                  title: g.title,
                  caption: g.caption,
                  url: g.image_url,
                })),
                ...menuPages.map((m) => ({
                  page: 'Menu Card Scan',
                  title: m.title,
                  url: m.image_url,
                })),
              ];
              printAllPhotosPdf(allPhotos, config.restaurant);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold gold-btn"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Download All Pages Photos PDF</span>
          </button>
        </div>
      </div>

      {/* Walkthrough Video Feature */}
      <div className="glass-panel rounded-3xl p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-5 space-y-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-[#E6C47B]/15 text-[#9A6B1F] border border-[#E6C47B]/30">
            <Play className="w-3.5 h-3.5 fill-[#E6C47B]" />
            Venue Walkthrough
          </span>
          <h2 className="font-serif text-3xl font-bold text-[#2B050B]">
            Step Inside Level-5, Concord Lily Heights
          </h2>
          <p className="text-sm text-[#2B050B]/75 leading-relaxed">
            Explore our maroon-and-gold main dining hall, crystal chandeliers, reception area, and our signature Fresh Juice, Ice Cream Parlor, Dessert &amp; Coffee Corner.
          </p>
        </div>
        <div className="lg:col-span-7">
          <video
            src={config.media.walkthroughVideoUrl}
            controls
            poster={config.media.heroBgImage}
            className="w-full rounded-2xl border border-[#E6C47B]/25 max-h-[380px] bg-black object-cover"
          />
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex md:flex-wrap gap-2 overflow-x-auto no-scrollbar pb-0.5">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveCat(cat)}
            aria-pressed={activeCat === cat}
            className={`inline-flex items-center min-h-11 px-4 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition ${
              activeCat === cat
                ? 'gold-btn font-semibold'
                : 'liquid-glass-btn text-[#2B050B]/85'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Optimized 3D-Lifted Gallery Grid */}
      <div className="gsap-stagger grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {filtered.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setLightboxIdx(idx)}
            style={{ contentVisibility: 'auto', containIntrinsicSize: '280px' }}
            className="group text-left glass-card-fast rounded-3xl overflow-hidden"
          >
            <div className="arch-frame aspect-[4/3] overflow-hidden relative bg-[#160408] m-3 mb-0">
              <img
                src={item.image_url}
                alt={item.title}
                width={1600}
                height={1200}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
              />
              <span className="absolute top-3 left-3 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#F7F0E3]/85 border border-[#E6C47B]/30 text-[#9A6B1F]">
                {item.category}
              </span>
            </div>
            <div className="p-4 space-y-1">
              <h3 className="font-serif text-xl font-bold text-[#2B050B]">{item.title}</h3>
              <p className="text-xs text-[#2B050B]/65 line-clamp-2">{item.caption}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxIdx !== null && filtered[lightboxIdx] && (
          <motion.div
            ref={lightboxRef}
            role="dialog"
            aria-modal="true"
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null) return;
              const dx = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
              touchStartX.current = null;
              if (Math.abs(dx) < 48) return;
              setLightboxIdx((i) =>
                i === null
                  ? 0
                  : dx < 0
                    ? (i + 1) % filtered.length
                    : (i - 1 + filtered.length) % filtered.length
              );
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.94 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.94 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel rounded-3xl p-4 sm:p-6 max-w-5xl w-full space-y-4"
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-widest text-[#9A6B1F]">
                    {filtered[lightboxIdx].category}
                  </p>
                  <h3 className="font-serif text-2xl font-bold text-[#2B050B]">
                    {filtered[lightboxIdx].title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxIdx(null)}
                  aria-label="Close modal"
                  className="inline-flex items-center justify-center min-w-11 min-h-11 p-2 rounded-xl bg-[#FAF5EB]/10 hover:bg-[#FAF5EB]/20"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <img
                src={filtered[lightboxIdx].image_url}
                alt={filtered[lightboxIdx].title}
                className="w-full max-h-[68vh] object-contain rounded-2xl bg-black"
              />
              <div className="flex items-center justify-between gap-4">
                <p className="text-sm text-[#2B050B]/75">
                  {filtered[lightboxIdx].caption}{' '}
                  <span className="text-[#9A6B1F]/80 font-semibold whitespace-nowrap">
                    {lightboxIdx + 1} / {filtered.length}
                  </span>
                </p>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx((i) =>
                        i === null ? 0 : (i - 1 + filtered.length) % filtered.length
                      )
                    }
                    className="inline-flex items-center justify-center min-w-11 min-h-11 p-2.5 rounded-xl glass-panel-light"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx((i) => (i === null ? 0 : (i + 1) % filtered.length))
                    }
                    className="inline-flex items-center justify-center min-w-11 min-h-11 p-2.5 rounded-xl gold-btn"
                    aria-label="Next image"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
