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

function escapeHtmlText(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function renderHtmlWithSeo(rawHtml, req) {
  const db = getDb();
  const settings = getSettingsMap(db);
  const name = settings.restaurant_name || 'Six Seasons Restaurant';
  const bengaliName = settings.bengali_name || 'সিক্স সিজনস';
  const tagline = settings.tagline || 'Fresh Food & Quality Service';
  const title = settings.site_title || `${name} | ${tagline}`;
  const description =
    settings.site_description ||
    `${name} (${bengaliName}) — Family-run multi-cuisine dining at Level-5, Concord Lily Heights, Plot-8, Road-16 (Old-27), Dhanmondi, Dhaka-1209. Chinese, Thai, Korean, Continental & Kabab. Open daily 11:00 AM – 11:00 PM.`;
  const rawHost = req.get('host') || 'localhost:5050';
  const safeHost = /^[a-zA-Z0-9.-]+(:\d+)?$/.test(rawHost) ? rawHost : 'localhost:5050';
  const origin = `${req.protocol}://${safeHost}`;
  const cleanPath = req.path === '/' ? '/' : req.path.replace(/\/+$/, '');
  const canonicalUrl = `${origin}${cleanPath}`;
  const ogImg = settings.og_image_url || settings.hero_bg_image || '/media/gallery/099A9280.jpg';
  const absoluteOgImg = ogImg.startsWith('http') ? ogImg : `${origin}${ogImg}`;
  const faviconHref = settings.favicon_url?.trim() || '';
  const address =
    settings.address ||
    'Level-5, Concord Lily Heights, Plot-8, Road-16 (Old-27), Dhanmondi, Dhaka-1209';
  const hours = settings.opening_hours || '11:00 AM – 11:00 PM (Everyday)';
  const mdName = settings.managing_director || 'PM Selim Ahmed';
  const email = settings.email || 'mail@sixseasonsrestaurant.com';

  const featuredDishes = db
    .prepare(
      'SELECT item_number, name, category, description, price_primary, serving_size FROM menu_items WHERE is_available = 1 ORDER BY is_featured DESC, item_number ASC LIMIT 8'
    )
    .all();
  const reviewStats = db
    .prepare(
      'SELECT COUNT(*) AS total, COALESCE(AVG(rating), 5) AS avg FROM reviews WHERE is_approved = 1'
    )
    .get();
  const topReviews = db
    .prepare(
      'SELECT customer_name, rating, visit_type, comment FROM reviews WHERE is_approved = 1 ORDER BY is_featured DESC, id DESC LIMIT 3'
    )
    .all();

  const sameAs = [settings.facebook_url, settings.instagram_url]
    .map((u) => String(u || '').trim())
    .filter((u) => /^https?:\/\//i.test(u));

  const ldJson = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${origin}/#organization`,
        name,
        alternateName: ['Six Seasons Dhanmondi', bengaliName],
        url: `${origin}/`,
        logo: `${origin}/icons/icon-512.png`,
        founder: {
          '@type': 'Person',
          name: mdName,
          jobTitle: 'Managing Director',
        },
        parentOrganization: {
          '@type': 'Organization',
          name: 'Restaurant & Hospitality Management',
        },
        contactPoint: {
          '@type': 'ContactPoint',
          telephone: '+8801348285961',
          contactType: 'reservations and customer service',
          email,
          areaServed: 'BD',
          availableLanguage: ['English', 'Bengali'],
        },
        ...(sameAs.length > 0 ? { sameAs } : {}),
      },
      {
        '@type': 'Restaurant',
        '@id': `${origin}/#restaurant`,
        name,
        url: `${origin}/`,
        image: absoluteOgImg,
        description,
        parentOrganization: { '@id': `${origin}/#organization` },
        servesCuisine: ['Chinese', 'Thai', 'Korean', 'Continental', 'Kabab', 'Bengali', 'Cafe'],
        priceRange: '$$',
        currenciesAccepted: 'BDT',
        paymentAccepted: 'Cash, Credit Card, SSLCommerz, bKash, Nagad',
        acceptsReservations: true,
        hasMenu: `${origin}/menu`,
        telephone: '+8801348285961',
        email,
        address: {
          '@type': 'PostalAddress',
          streetAddress: address,
          addressLocality: 'Dhanmondi',
          addressRegion: 'Dhaka',
          postalCode: '1209',
          addressCountry: 'BD',
        },
        openingHoursSpecification: [
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: [
              'Monday',
              'Tuesday',
              'Wednesday',
              'Thursday',
              'Friday',
              'Saturday',
              'Sunday',
            ],
            opens: '11:00',
            closes: '23:00',
          },
        ],
        ...(Number(reviewStats?.total || 0) > 0
          ? {
              aggregateRating: {
                '@type': 'AggregateRating',
                ratingValue: Number(Number(reviewStats.avg).toFixed(1)),
                reviewCount: Number(reviewStats.total),
                bestRating: 5,
                worstRating: 1,
              },
            }
          : {}),
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'Where is Six Seasons Restaurant located and what are the opening hours?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: `Six Seasons Restaurant is located at ${address}. We are open everyday from ${hours}.`,
            },
          },
          {
            '@type': 'Question',
            name: 'Is all food at Six Seasons Restaurant 100% Halal and is there any service charge?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes, our entire 190+ dish menu is 100% Halal, served in a 100% non-smoking family dining hall with zero service charge (0% service charge, 5% VAT applicable).',
            },
          },
          {
            '@type': 'Question',
            name: 'Can I order online or book a table for family gatherings and corporate events?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes, you can order online for Dhanmondi/Dhaka delivery, pickup, or dine-in (including scheduled pre-orders for lunch, Iftar, and dinner) or book tables and corporate catering directly on our website.',
            },
          },
        ],
      },
    ],
  }).replace(/</g, '\\u003c');

  const metaBlock = `
    <title>${escapeHtmlAttr(title)}</title>
    <meta name="description" content="${escapeHtmlAttr(description)}" />
    <link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${escapeHtmlAttr(name)}" />
    <meta property="og:title" content="${escapeHtmlAttr(title)}" />
    <meta property="og:description" content="${escapeHtmlAttr(description)}" />
    <meta property="og:image" content="${escapeHtmlAttr(absoluteOgImg)}" />
    <meta property="og:url" content="${escapeHtmlAttr(canonicalUrl)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtmlAttr(title)}" />
    <meta name="twitter:description" content="${escapeHtmlAttr(description)}" />
    <meta name="twitter:image" content="${escapeHtmlAttr(absoluteOgImg)}" />
    ${faviconHref ? `<link rel="icon" href="${escapeHtmlAttr(faviconHref)}" />` : ''}
    <script type="application/ld+json">${ldJson}</script>
  `;

  const dishesListHtml = featuredDishes
    .map(
      (d) =>
        `<li><strong>#${String(d.item_number).padStart(2, '0')} ${escapeHtmlText(d.name)}</strong> (${escapeHtmlText(d.category)}, ${escapeHtmlText(d.serving_size)}) — Tk. ${Number(d.price_primary).toLocaleString()}. ${escapeHtmlText(d.description)}</li>`
    )
    .join('');

  const reviewsHtml = topReviews
    .map(
      (r) =>
        `<blockquote><p>&ldquo;${escapeHtmlText(r.comment)}&rdquo;</p><footer>— ${escapeHtmlText(r.customer_name)} (${escapeHtmlText(r.visit_type)}, ${r.rating}/5)</footer></blockquote>`
    )
    .join('');

  const ssrFallbackHtml = `
    <div id="root">
      <div style="position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;">
      <header>
        <nav aria-label="Primary Navigation">
          <a href="/">Home</a> · <a href="/menu">Complete Menu (190+ Dishes)</a> · <a href="/order">Order Online</a> · <a href="/reservations">Book a Table</a> · <a href="/catering">Catering &amp; Events</a> · <a href="/membership">VIP Membership</a> · <a href="/journal">Culinary Journal</a> · <a href="/about">About Us</a> · <a href="/faqs">FAQs</a> · <a href="/contact">Contact &amp; Reviews</a>
        </nav>
      </header>
      <main>
        <section>
          <p>Dhanmondi Old-27 · Level-5 · ${escapeHtmlText(hours)} · No Service Charge</p>
          <h1>${escapeHtmlText(settings.hero_title || 'Imperial Chinese &')} ${escapeHtmlText(settings.hero_highlight || 'Multi-Cuisine Dining')} ${escapeHtmlText(settings.hero_suffix || 'in Dhanmondi')}</h1>
          <p>${escapeHtmlText(description)}</p>
        </section>
        <article>
          <h2>Our Story &amp; Founder&rsquo;s Note (${escapeHtmlText(mdName)})</h2>
          <p>Six Seasons Restaurant (${escapeHtmlText(bengaliName)}), located at ${escapeHtmlText(address)}, is an affiliated concern of Restaurant &amp; Hospitality Management, led by Managing Director ${escapeHtmlText(mdName)}. Our kitchen was built on a straightforward promise: cook fresh to order, season with authentic aromatics, and welcome every family in Dhanmondi as a neighbor.</p>
          <p>Inside our 100% non-smoking Level-5 dining hall at Concord Lily Heights, guests enjoy piping-hot cast-iron sizzlers, Thai Tom Yum and green curries, Korean fried chicken and ramen, Continental grilled steaks, and charcoal kababs—alongside a dedicated Fresh Juice, Ice Cream Parlor, Dessert &amp; Coffee Corner and a safe Kids Play Zone, with zero service charge.</p>
        </article>
        <section>
          <h2>Signature Dishes &amp; Combos (100% Halal)</h2>
          <ul>${dishesListHtml}</ul>
        </section>
        <section>
          <h2>Culinary Journal &amp; Dining Guides</h2>
          <article>
            <h3><a href="/journal">Inside Six Seasons Dhanmondi: Cast-Iron Sizzlers, Family Combos &amp; Corporate Catering</a></h3>
            <p>Read our kitchen notes on how we prepare hand-seared tenderloin sizzlers, keep our 190-dish multi-cuisine kitchen 100% Halal, and organize office lunches and family Iftar platters across Dhaka.</p>
          </article>
        </section>
        <section>
          <h2>Verified Guest Reviews</h2>
          ${reviewsHtml}
        </section>
      </main>
      <footer>
        <p>${escapeHtmlText(name)} · ${escapeHtmlText(address)} · Open Daily: ${escapeHtmlText(hours)} · Hotline: +88 01348 285961 · Email: ${escapeHtmlText(email)}</p>
      </footer>
      </div>
    </div>
  `;

  return rawHtml
    .replace(/<title>[\s\S]*?<\/title>/i, '')
    .replace(/<meta\s+name="description"[\s\S]*?\/>/i, '')
    .replace(/<link\s+rel="canonical"[\s\S]*?\/>/i, '')
    .replace(/<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/gi, '')
    .replace('</head>', `${metaBlock}\n  </head>`)
    .replace('<div id="root"></div>', ssrFallbackHtml);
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

const isDirectEntry = (() => {
  try {
    return Boolean(
      process.argv[1] &&
        fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))
    );
  } catch {
    return process.argv[1] === fileURLToPath(import.meta.url);
  }
})();

if (isDirectEntry) {
  const port = Number(process.env.PORT || 5050);
  const host = process.env.HOST && process.env.HOST !== 'localhost' ? process.env.HOST : '0.0.0.0';
  console.log(`Starting Six Seasons Restaurant API on ${host}:${port}...`);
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
