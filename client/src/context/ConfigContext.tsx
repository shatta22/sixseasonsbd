import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../api';
import type { PublicConfig } from '../types';
import { pageTitleFor } from '../utils/pageTitles';

const FALLBACK_CONFIG: PublicConfig = {
  restaurant: {
    name: 'Six Seasons Restaurant',
    shortName: 'Six Seasons',
    bengaliName: 'সিক্স সিজনস',
    tagline: 'Fresh Food & Quality Service',
    address: 'Level-5, Concord Lily Heights, Plot-8, Road-16 (Old-27), Dhanmondi, Dhaka-1209',
    hours: '11:00 AM – 11:00 PM (Everyday)',
    openingHour24: 11,
    closingHour24: 23,
    hotlines: ['+88 01348 285961', '+88 01348 293512'],
    managementPhones: ['+880 1711 464311', '+880 1354 235720'],
    managingDirector: 'PM Selim Ahmed',
    email: 'mail@sixseasonsrestaurant.com',
    managementEmail: 'pmselimahmed@gmail.com',
    vatRate: 0.05,
    serviceChargeRate: 0,
    policies: ['No Service Charge', '5% VAT Applicable', '100% Non-Smoking Family Dining'],
    heroBadge: 'Dhanmondi Old-27 · Level-5 · 11 AM – 11 PM · No Service Charge',
    heroTitle: 'Imperial Chinese &',
    heroHighlight: 'Multi-Cuisine Dining',
    heroSuffix: 'in Dhanmondi',
    heroDescription:
      'Welcome to Six Seasons Restaurant (সিক্স সিজনস) at Concord Lily Heights. Savor piping-hot sizzlers, handcrafted Thai & Korean dishes, artisanal coffee, and family combos in a warm maroon-and-gold glass sanctuary.',
    aboutStory1:
      'Six Seasons Restaurant (সিক্স সিজনস), located on Road-16 (Old-27) in Dhanmondi, is an affiliated concern of Restaurant & Hospitality Management. We offer a diverse multi-cuisine experience featuring authentic Chinese, Thai, Korean, Continental, and traditional Kabab dishes prepared and presented with exceptional care.',
    aboutStory2:
      'Beyond dine-in hospitality, we provide outside catering, corporate dining services, a dedicated Fresh Juice, Ice Cream Parlor, Dessert & Coffee Corner, and a safe, joyful Kids Play Zone inside a 100% non-smoking family atmosphere.',
  },
  media: {
    customLogoUrl: '',
    faviconUrl: '',
    ogImageUrl: '/media/gallery/099A9280.jpg',
    heroBgImage: '/media/gallery/099A9280.jpg',
    heroCardImg1: '/media/gallery/099A9250.jpg',
    heroCardImg2: '/media/gallery/099A9251.jpg',
    walkthroughVideoUrl: '/media/brand/walkthrough.mp4',
    cardFrontUrl: '/media/brand/card-front.jpg',
    cardBackUrl: '/media/brand/card-back.jpg',
    aboutTeamUrl: '/media/gallery/099A9631.jpg',
  },
  seo: {
    title: 'Six Seasons Restaurant | Dhanmondi, Dhaka — Fresh Food & Quality Service',
    description:
      'Six Seasons Restaurant (সিক্স সিজনস) — Authentic multi-cuisine dining in Dhanmondi, Dhaka.',
    faviconUrl: '',
    ogImageUrl: '/media/gallery/099A9280.jpg',
  },
  theme: {
    bgPrimary: '#F7F0E3',
    bgDeep: '#FBF6EC',
    goldPrimary: '#B08233',
    goldSecondary: '#9A6B1F',
    textIvory: '#2B050B',
  },
  socials: {
    facebookUrl: '',
    instagramUrl: '',
    whatsappNumber: '+8801348285961',
    whatsappNumbers: ['+8801348285961', '+8801711464311'],
  },
  integrations: {
    foodpanda: { configured: false, hasStoreUrl: false, storeUrl: '' },
    pathao: { configured: false, hasStoreUrl: false, storeUrl: '' },
  },
  payments: {
    codEnabled: true,
    sslcommerz: { enabled: true, configured: false, sandbox: true },
    bkashManualNumber: '',
    nagadManualNumber: '',
  },
};

interface ConfigContextValue {
  config: PublicConfig;
  refreshConfig: () => Promise<void>;
}

const ConfigContext = createContext<ConfigContextValue>({
  config: FALLBACK_CONFIG,
  refreshConfig: async () => {},
});

const DEFAULT_FAVICON_SVG =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cpolygon points='32,2 60,17 60,47 32,62 4,47 4,17' fill='%232B050B' stroke='%23E6C47B' stroke-width='4'/%3E%3Ctext x='32' y='44' text-anchor='middle' fill='%23E6C47B' font-family='Georgia,serif' font-weight='bold' font-size='34'%3E6%3C/text%3E%3C/svg%3E";

function setMetaTag(selector: string, attrName: 'name' | 'property', key: string, content: string) {
  let tag = document.head.querySelector(selector) as HTMLMetaElement | null;
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function applyThemeToDocument(cfg: PublicConfig) {
  const root = document.documentElement.style;
  root.setProperty('--ss-bg-primary', cfg.theme.bgPrimary);
  root.setProperty('--ss-bg-deep', cfg.theme.bgDeep);
  root.setProperty('--ss-gold-primary', cfg.theme.goldPrimary);
  root.setProperty('--ss-gold-secondary', cfg.theme.goldSecondary);
  root.setProperty('--ss-text-ivory', cfg.theme.textIvory);

  const pageTitle =
    cfg.seo?.title ||
    (cfg.restaurant.name ? `${cfg.restaurant.name} | ${cfg.restaurant.tagline}` : '');
  if (pageTitle) {
    document.title = pageTitleFor(window.location.pathname, pageTitle);
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', pageTitle);
    setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', pageTitle);
  }

  if (cfg.seo?.description) {
    setMetaTag('meta[name="description"]', 'name', 'description', cfg.seo.description);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', cfg.seo.description);
  }

  if (cfg.seo?.ogImageUrl) {
    setMetaTag('meta[property="og:image"]', 'property', 'og:image', cfg.seo.ogImageUrl);
  }

  const faviconHref = cfg.seo?.faviconUrl || cfg.media?.faviconUrl || DEFAULT_FAVICON_SVG;
  let link = document.head.querySelector("link[rel~='icon']") as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.rel = 'icon';
    document.head.appendChild(link);
  }
  if (link.href !== faviconHref) {
    link.href = faviconHref;
  }
}

export function ConfigProvider({ children }: { children: React.ReactNode }) {
  const [config, setConfig] = useState<PublicConfig>(FALLBACK_CONFIG);

  const refreshConfig = useCallback(async () => {
    try {
      const data = await api.getConfig();
      setConfig(data);
      applyThemeToDocument(data);
    } catch {
      applyThemeToDocument(FALLBACK_CONFIG);
    }
  }, []);

  useEffect(() => {
    refreshConfig();
  }, [refreshConfig]);

  return (
    <ConfigContext.Provider value={{ config, refreshConfig }}>
      {children}
    </ConfigContext.Provider>
  );
}

export function useConfig() {
  return useContext(ConfigContext);
}
