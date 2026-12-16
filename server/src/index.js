import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import publicRoutes from './routes/public.js';
import adminRoutes from './routes/admin.js';
import { closeDb, getDb, getSettingsMap } from './db/database.js';
import { startDailySheetsScheduler } from './adapters/sheetsSync.js';
import { resolveStoragePaths } from './config/paths.js';
import { createRateLimiter, securityHeaders, uploadSecurityHeaders } from './middleware/security.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

function escapeHtmlAttr(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function renderHtmlWithSeo(rawHtml, req) {
  const settings = getSettingsMap(getDb());
  const title =
    settings.site_title ||
    `${settings.restaurant_name || 'Six Seasons Restaurant'} | ${settings.tagline || 'Fresh Food & Quality Service'}`;
  const description =
    settings.site_description ||
    'Six Seasons Restaurant (সিক্স সিজনস) — Authentic multi-cuisine dining in Dhanmondi, Dhaka.';
  const rawHost = req.get('host') || 'localhost:5050';
  const safeHost = /^[a-zA-Z0-9.-]+(:\d+)?$/.test(rawHost) ? rawHost : 'localhost:5050';
  const origin = `${req.protocol}://${safeHost}`;
  const ogImg = settings.og_image_url || settings.hero_bg_image || '/media/gallery/099A9280.jpg';
  const absoluteOgImg = ogImg.startsWith('http') ? ogImg : `${origin}${ogImg}`;
  const faviconHref = settings.favicon_url?.trim() || '';

  const ldJson = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: settings.restaurant_name || 'Six Seasons Restaurant',
    alternateName: settings.bengali_name || 'সিক্স সিজনস',
    servesCuisine: ['Chinese', 'Thai', 'Korean', 'Continental', 'Kabab', 'Cafe'],
    priceRange: '$$',
    telephone: '+8801348285961',
    address: {
      '@type': 'PostalAddress',
      streetAddress:
        settings.address ||
        'Level-5, Concord Lily Heights, Plot-8, Road-16 (Old-27), Dhanmondi',
      addressLocality: 'Dhaka',
      postalCode: '1209',
      addressCountry: 'BD',
    },
    openingHours: 'Mo-Su 11:00-23:00',
    image: absoluteOgImg,
    url: origin,
  }).replace(/</g, '\\u003c');

  const metaBlock = `
    <title>${escapeHtmlAttr(title)}</title>
    <meta name="description" content="${escapeHtmlAttr(description)}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${escapeHtmlAttr(settings.restaurant_name || 'Six Seasons Restaurant')}" />
    <meta property="og:title" content="${escapeHtmlAttr(title)}" />
    <meta property="og:description" content="${escapeHtmlAttr(description)}" />
    <meta property="og:image" content="${escapeHtmlAttr(absoluteOgImg)}" />
    <meta property="og:url" content="${escapeHtmlAttr(`${origin}${req.originalUrl}`)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtmlAttr(title)}" />
    <meta name="twitter:description" content="${escapeHtmlAttr(description)}" />
    <meta name="twitter:image" content="${escapeHtmlAttr(absoluteOgImg)}" />
    ${faviconHref ? `<link rel="icon" href="${escapeHtmlAttr(faviconHref)}" />` : ''}
    <script type="application/ld+json">${ldJson}</script>
  `;

  return rawHtml
    .replace(/<title>[\s\S]*?<\/title>/i, '')
    .replace(/<meta\s+name="description"[\s\S]*?\/>/i, '')
    .replace('</head>', `${metaBlock}\n  </head>`);
}

function buildCorsOrigin() {
  const raw = process.env.CLIENT_ORIGIN?.trim();
  if (!raw) {
    return process.env.NODE_ENV === 'production' ? false : true;
  }
  if (raw === '*') return false;
  const allowed = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (allowed.length <= 1) return allowed[0] || false;
  return (origin, cb) => {
    if (!origin || allowed.includes(origin)) return cb(null, true);
    return cb(null, false);
  };
}

export function createApp() {
  getDb();
  const { uploadsRoot } = resolveStoragePaths();

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(securityHeaders);
  app.use(
    cors({
      origin: buildCorsOrigin(),
      credentials: true,
    })
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));

  const loginLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 25,
    message: 'Too many admin login attempts. Please wait 15 minutes and try again.',
  });
  const writeLimiter = createRateLimiter({
    windowMs: 10 * 60 * 1000,
    max: 80,
    message: 'Too many submissions in a short window. Please pause briefly.',
  });

  const trackLimiter = createRateLimiter({
    windowMs: 10 * 60 * 1000,
    max: 60,
    message: 'Too many order tracking lookups. Please wait a moment.',
  });

  app.use('/api/admin/login', loginLimiter);
  app.get('/api/orders/:orderCode', trackLimiter);
  app.post(['/api/orders', '/api/reservations', '/api/reviews', '/api/contact'], writeLimiter);

  app.use(
    '/uploads',
    uploadSecurityHeaders,
    express.static(uploadsRoot, {
      maxAge: '7d',
      etag: true,
    })
  );

  app.use('/api', publicRoutes);
  app.use('/api/admin', adminRoutes);

  const clientDistPath = path.resolve(__dirname, '../../client/dist');
  const distIndexPath = path.join(clientDistPath, 'index.html');
  if (fs.existsSync(clientDistPath)) {
    const assetsDir = path.join(clientDistPath, 'assets');
    if (fs.existsSync(assetsDir)) {
      app.use('/assets', express.static(assetsDir, { maxAge: '30d', immutable: true }));
    }
    const mediaDir = path.join(clientDistPath, 'media');
    if (fs.existsSync(mediaDir)) {
      app.use('/media', express.static(mediaDir, { maxAge: '7d', etag: true }));
    }
    app.use(express.static(clientDistPath, { index: false, maxAge: '1d' }));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
        return next();
      }
      res.setHeader('Cache-Control', 'no-store');
      try {
        const rawHtml = fs.readFileSync(distIndexPath, 'utf8');
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        return res.send(renderHtmlWithSeo(rawHtml, req));
      } catch {
        return res.sendFile(distIndexPath);
      }
    });
  }

  // Global production-safe error handler (never expose stack traces to clients)
  app.use((err, _req, res, _next) => {
    const status = Number(err?.status || err?.statusCode || 400);
    const safeStatus = status >= 400 && status < 600 ? status : 500;
    const message =
      safeStatus < 500 && err?.message
        ? err.message
        : 'An unexpected server error occurred.';
    if (process.env.NODE_ENV !== 'test') {
      console.error('[API ERROR]', err?.message || err);
    }
    res.status(safeStatus).json({ error: message });
  });

  return app;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 5050);
  const host = process.env.HOST || '0.0.0.0';
  const app = createApp();
  const server = app.listen(port, host, () => {
    console.log(`Six Seasons Restaurant API listening on http://${host}:${port}`);
    startDailySheetsScheduler();
  });

  const shutdown = (signal) => {
    console.log(`Received ${signal}, shutting down Six Seasons server cleanly...`);
    server.close(() => {
      closeDb();
      process.exit(0);
    });
    setTimeout(() => {
      closeDb();
      process.exit(1);
    }, 8000).unref();
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}
