import express from 'express';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import crypto from 'node:crypto';
import { getDb, getDbPath, getSettingsMap } from '../db/database.js';
import { getIntegrationReadiness } from '../adapters/deliveryAdapters.js';
import { getPaymentConfig } from '../adapters/paymentAdapters.js';
import {
  dispatchOrderNotifications,
  dispatchOrderStatusNotification,
} from '../adapters/notificationAdapters.js';
import { syncDailySummaryToSheets } from '../adapters/sheetsSync.js';
import { resolveStoragePaths } from '../config/paths.js';
import {
  SESSION_COOKIE_NAME,
  clearSessionCookie,
  hashPassword,
  parseCookies,
  setSessionCookie,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from '../auth/auth.js';
import { cleanMultilineText, cleanText, isSafeAssetUrl } from '../utils/sanitize.js';

function logAudit(db, req, action, target = '', details = '') {
  try {
    db.prepare(
      'INSERT INTO audit_log (actor, action, target, details, created_at) VALUES (?, ?, ?, ?, ?)'
    ).run(
      String(req?.staffUser?.username || 'system'),
      String(action),
      String(target).slice(0, 120),
      String(details).slice(0, 300),
      new Date().toISOString()
    );
  } catch {
    // Audit logging must never break the parent operation.
  }
}

const { uploadsRoot } = resolveStoragePaths();
const UPLOAD_MENU_DIR = path.join(uploadsRoot, 'menu-pages');
const UPLOAD_SITE_DIR = path.join(uploadsRoot, 'site');
const UPLOAD_GALLERY_DIR = path.join(uploadsRoot, 'gallery');

const IMAGE_MIME_EXT = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/x-icon': '.ico',
  'image/vnd.microsoft.icon': '.ico',
};

const ASSET_MIME_EXT = {
  ...IMAGE_MIME_EXT,
  'video/mp4': '.mp4',
  'video/webm': '.webm',
  'video/quicktime': '.mov',
};

function safeRandomFilename(prefix, mime, map) {
  const ext = map[String(mime || '').toLowerCase()] || '.bin';
  return `${prefix}-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
}

const menuStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_MENU_DIR),
  filename: (_req, file, cb) => cb(null, safeRandomFilename('menu', file.mimetype, IMAGE_MIME_EXT)),
});

const uploadMenu = multer({
  storage: menuStorage,
  limits: { fileSize: 12 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (/^image\/(jpeg|jpg|png|webp)$/i.test(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, or WEBP images are allowed.'));
    }
  },
});

const siteStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_SITE_DIR),
  filename: (_req, file, cb) => cb(null, safeRandomFilename('site', file.mimetype, ASSET_MIME_EXT)),
});

const uploadSiteAsset = multer({
  storage: siteStorage,
  limits: { fileSize: 150 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const mime = String(file.mimetype || '').toLowerCase();
    if (mime in ASSET_MIME_EXT) {
      cb(null, true);
    } else {
      cb(
        new Error(
          'Only raster images (JPG/PNG/WEBP/GIF/ICO) or videos (MP4/WEBM/MOV) are allowed.'
        )
      );
    }
  },
});

const galleryStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_GALLERY_DIR),
  filename: (_req, file, cb) => cb(null, safeRandomFilename('gallery', file.mimetype, IMAGE_MIME_EXT)),
});

const uploadGallery = multer({
  storage: galleryStorage,
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (/^image\/(jpeg|jpg|png|webp)$/i.test(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, or WEBP images are allowed.'));
    }
  },
});


// Optional image optimization: resize + WebP on upload (no-op if sharp
// is unavailable, so deploys without the native dep still work).
let sharpLib = null;
try {
  sharpLib = (await import('sharp')).default;
} catch {
  sharpLib = null;
}

function optimizeUploadedImage(maxWidth) {
  return async (req, _res, next) => {
    try {
      const file = req.file;
      if (!sharpLib || !file) return next();
      const mime = String(file.mimetype || '').toLowerCase();
      if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(mime)) {
        return next();
      }
      const inputPath = file.path;
      const meta = await sharpLib(inputPath).metadata();
      if (meta.pages && meta.pages > 1) return next(); // animated: leave alone
      const dir = path.dirname(inputPath);
      const base = path.basename(inputPath).replace(/\.[^.]+$/, '');
      const tmpPath = path.join(dir, `${base}.opt.webp`);
      await sharpLib(inputPath)
        .rotate()
        .resize({ width: maxWidth, withoutEnlargement: true })
        .webp({ quality: 80 })
        .toFile(tmpPath);
      const finalName = `${base}.webp`;
      const finalPath = path.join(dir, finalName);
      fs.rmSync(inputPath, { force: true });
      fs.renameSync(tmpPath, finalPath);
      file.filename = finalName;
      file.path = finalPath;
      file.mimetype = 'image/webp';
      file.size = fs.statSync(finalPath).size;
      return next();
    } catch {
      return next();
    }
  };
}

const URL_SETTING_KEYS = new Set([
  'foodpanda_api_base_url',
  'foodpanda_store_url',
  'pathao_api_base_url',
  'pathao_store_url',
  'facebook_url',
  'instagram_url',
  'custom_logo_url',
  'favicon_url',
  'og_image_url',
  'hero_bg_image',
  'hero_card_img_1',
  'hero_card_img_2',
  'walkthrough_video_url',
  'card_front_url',
  'card_back_url',
  'about_team_url',
  'order_webhook_url',
  'chef_webhook_url',
  'sheets_webhook_url',
]);

const ALLOWED_SETTING_KEYS = [
  'foodpanda_api_key',
  'foodpanda_store_id',
  'foodpanda_api_base_url',
  'foodpanda_store_url',
  'pathao_client_id',
  'pathao_client_secret',
  'pathao_store_id',
  'pathao_api_base_url',
  'pathao_store_url',
  'facebook_url',
  'instagram_url',
  'whatsapp_number',
  'whatsapp_support_numbers',
  'order_webhook_url',
  'chef_webhook_url',
  'chef_whatsapp_number',
  'sms_api_key',
  'sheets_webhook_url',
  'sheets_auto_sync',
  'sheets_sync_each_order',
  'sheets_secret',
  'payment_cod_enabled',
  'sslcommerz_enabled',
  'sslcommerz_store_id',
  'sslcommerz_store_password',
  'sslcommerz_sandbox',
  'bkash_manual_number',
  'nagad_manual_number',
  'restaurant_name',
  'brand_short_name',
  'bengali_name',
  'tagline',
  'address',
  'opening_hours',
  'hotlines',
  'management_phones',
  'managing_director',
  'email',
  'management_email',
  'vat_rate',
  'service_charge_rate',
  'policies',
  'hero_badge',
  'announcement_text',
  'announcement_url',
  'announcement_start',
  'announcement_end',
  'delivery_zones',
  'hero_title',
  'hero_highlight',
  'hero_suffix',
  'hero_description',
  'about_story_1',
  'about_story_2',
  'custom_logo_url',
  'favicon_url',
  'og_image_url',
  'site_title',
  'site_description',
  'hero_bg_image',
  'hero_card_img_1',
  'hero_card_img_2',
  'walkthrough_video_url',
  'card_front_url',
  'card_back_url',
  'about_team_url',
  'theme_bg_primary',
  'theme_bg_deep',
  'theme_gold_primary',
  'theme_gold_secondary',
  'theme_text_ivory',
];

const router = express.Router();

function extractSessionToken(req) {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  const cookies = parseCookies(req.headers.cookie || '');
  return cookies[SESSION_COOKIE_NAME] || '';
}

function requireAuth(req, res, next) {
  const token = extractSessionToken(req);
  const session = verifySessionToken(token);
  if (!session) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' });
  }
  const db = getDb();
  const user = db
    .prepare('SELECT id, username, role, is_active FROM staff_users WHERE id = ?')
    .get(Number(session.sub));
  if (!user || user.is_active !== 1) {
    return res.status(401).json({ error: 'Staff session expired or deactivated.' });
  }
  req.staffUser = { id: user.id, username: user.username, role: user.role };
  return next();
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.staffUser || !allowedRoles.includes(req.staffUser.role)) {
      return res.status(403).json({
        error: `Access denied. Required role: ${allowedRoles.join(' or ')}.`,
      });
    }
    return next();
  };
}

router.post('/login', (req, res) => {
  const db = getDb();
  const { username = 'owner', password } = req.body || {};
  const cleanUser = cleanText(username, 40).toLowerCase() || 'owner';
  const user = db
    .prepare('SELECT id, username, password_hash, role, is_active FROM staff_users WHERE LOWER(username) = ?')
    .get(cleanUser);

  if (!user || user.is_active !== 1 || !verifyPassword(String(password || ''), user.password_hash)) {
    return res.status(401).json({ error: 'Invalid staff username or password.' });
  }

  const token = signSessionToken(user);
  setSessionCookie(res, token, req);
  logAudit(db, { staffUser: user }, 'auth.login', user.username, user.role);
  return res.json({
    ok: true,
    token,
    user: { id: user.id, username: user.username, role: user.role },
  });
});

router.post('/logout', (req, res) => {
  clearSessionCookie(res, req);
  return res.json({ ok: true });
});

router.use(requireAuth);

router.get('/me', (req, res) => {
  return res.json({ ok: true, user: req.staffUser });
});

router.post('/change-password', (req, res) => {
  const db = getDb();
  const { currentPassword, newPassword } = req.body || {};
  const user = db
    .prepare('SELECT id, password_hash FROM staff_users WHERE id = ?')
    .get(req.staffUser.id);
  if (!user || !verifyPassword(String(currentPassword || ''), user.password_hash)) {
    return res.status(401).json({ error: 'Current password is incorrect.' });
  }
  try {
    const newHash = hashPassword(newPassword);
    db.prepare('UPDATE staff_users SET password_hash = ? WHERE id = ?').run(newHash, user.id);
    return res.json({ ok: true });
  } catch (err) {
    return res.status(400).json({
      error: err instanceof Error ? err.message : 'New password must be at least 8 characters.',
    });
  }
});

router.get('/dashboard', (req, res) => {
  const db = getDb();
  const role = req.staffUser.role;
  const orders = db.prepare('SELECT * FROM orders ORDER BY id DESC LIMIT 100').all();
  const menuPages = db.prepare('SELECT * FROM menu_pages ORDER BY sort_order ASC, id ASC').all();
  const menuItems = db.prepare('SELECT * FROM menu_items ORDER BY item_number ASC, id ASC').all();

  const mappedOrders = orders.map((o) => ({
    ...o,
    items: JSON.parse(o.items_json || '[]'),
    partnerPayload: role === 'owner' ? JSON.parse(o.partner_payload_json || '{}') : undefined,
    partnerResponse: role === 'owner' ? JSON.parse(o.partner_response_json || '{}') : undefined,
  }));

  if (role === 'kitchen') {
    return res.json({
      user: req.staffUser,
      orders: mappedOrders,
      menuPages,
      menuItems,
      reservations: [],
      reviews: [],
      messages: [],
      galleryItems: [],
      coupons: [],
      settings: {},
    });
  }

  const reservations = db.prepare('SELECT * FROM reservations ORDER BY id DESC LIMIT 100').all();
  const reviews = db.prepare('SELECT * FROM reviews ORDER BY id DESC LIMIT 100').all();
  const coupons = db.prepare('SELECT * FROM coupons ORDER BY id DESC').all();

  if (role === 'cashier') {
    return res.json({
      user: req.staffUser,
      orders: mappedOrders,
      reservations,
      reviews,
      coupons,
      menuPages,
      menuItems,
      messages: [],
      galleryItems: [],
      settings: {},
    });
  }

  const messages = db.prepare('SELECT * FROM contact_messages ORDER BY id DESC LIMIT 100').all();
  const galleryItems = db
    .prepare('SELECT * FROM gallery_items ORDER BY sort_order ASC, id DESC')
    .all();
  const settings = getSettingsMap(db);
  const staff = db
    .prepare('SELECT id, username, role, is_active, created_at FROM staff_users ORDER BY id ASC')
    .all();

  return res.json({
    user: req.staffUser,
    orders: mappedOrders,
    reservations,
    reviews,
    messages,
    menuPages,
    galleryItems,
    menuItems,
    coupons,
    settings,
    staff,
    integrations: getIntegrationReadiness(settings),
    payments: getPaymentConfig(settings),
  });
});

router.patch('/orders/:id', (req, res) => {
  const db = getDb();
  const { status, paymentStatus, transactionId } = req.body || {};
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT id FROM orders WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Order not found.' });
  }

  if (
    req.staffUser.role === 'kitchen' &&
    (paymentStatus !== undefined || transactionId !== undefined)
  ) {
    return res.status(403).json({
      error: 'Kitchen staff cannot modify payment verification fields.',
    });
  }

  const allowedStatus = [
    'pending',
    'received',
    'preparing',
    'ready',
    'out_for_delivery',
    'dispatched',
    'completed',
    'cancelled',
  ];
  const allowedPaymentStatus = ['unpaid', 'pending_verification', 'paid', 'refunded'];

  if (status !== undefined) {
    if (!allowedStatus.includes(status)) {
      return res.status(400).json({ error: 'Invalid order status.' });
    }
    db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, id);
    const updatedOrder = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
    if (updatedOrder) {
      const settings = getSettingsMap(db);
      void dispatchOrderStatusNotification(updatedOrder, status, settings);
    }
  }

  if (paymentStatus !== undefined) {
    if (!allowedPaymentStatus.includes(paymentStatus)) {
      return res.status(400).json({ error: 'Invalid payment status.' });
    }
    db.prepare('UPDATE orders SET payment_status = ? WHERE id = ?').run(paymentStatus, id);
  }

  if (transactionId !== undefined) {
    db.prepare('UPDATE orders SET transaction_id = ? WHERE id = ?').run(
      cleanText(transactionId, 80),
      id
    );
  }

  logAudit(
    db,
    req,
    'order.update',
    String(id),
    [status ? `status=${status}` : '', paymentStatus ? `payment=${paymentStatus}` : '']
      .filter(Boolean)
      .join(' ')
  );
  return res.json({ ok: true });
});

router.patch('/reservations/:id', requireRole('owner', 'cashier'), (req, res) => {
  const db = getDb();
  const { status } = req.body || {};
  if (!['confirmed', 'seated', 'completed', 'cancelled'].includes(status)) {
    return res.status(400).json({ error: 'Invalid reservation status.' });
  }
  db.prepare('UPDATE reservations SET status = ? WHERE id = ?').run(status, Number(req.params.id));
  return res.json({ ok: true });
});

router.patch('/reviews/:id', requireRole('owner', 'cashier'), (req, res) => {
  const db = getDb();
  const { isApproved, isFeatured, adminReply, isFlagged } = req.body || {};
  if (typeof isFlagged === 'boolean') {
    db.prepare('UPDATE reviews SET is_flagged = ? WHERE id = ?').run(
      isFlagged ? 1 : 0,
      Number(req.params.id)
    );
  }
  if (typeof isApproved === 'boolean') {
    db.prepare('UPDATE reviews SET is_approved = ? WHERE id = ?').run(
      isApproved ? 1 : 0,
      Number(req.params.id)
    );
  }
  if (typeof isFeatured === 'boolean') {
    db.prepare('UPDATE reviews SET is_featured = ? WHERE id = ?').run(
      isFeatured ? 1 : 0,
      Number(req.params.id)
    );
  }
  if (typeof adminReply === 'string') {
    const cleanReply = cleanMultilineText(adminReply, 800);
    db.prepare('UPDATE reviews SET admin_reply = ?, replied_at = ? WHERE id = ?').run(
      cleanReply,
      cleanReply ? new Date().toISOString() : '',
      Number(req.params.id)
    );
  }
  return res.json({ ok: true });
});

router.get('/coupons', requireRole('owner', 'cashier'), (_req, res) => {
  const db = getDb();
  const coupons = db.prepare('SELECT * FROM coupons ORDER BY id DESC').all();
  res.json({ coupons });
});

router.post('/coupons', requireRole('owner'), (req, res) => {
  const db = getDb();
  const {
    code,
    discountType = 'percent',
    discountValue,
    minOrderAmount = 0,
    expiresAt = '',
    isActive = true,
  } = req.body || {};

  const cleanCode = String(code || '').trim().toUpperCase();
  if (!cleanCode || !/^[A-Z0-9_-]{3,24}$/.test(cleanCode)) {
    return res.status(400).json({
      error: 'Coupon code must be 3–24 characters (letters, numbers, - or _).',
    });
  }
  if (!['percent', 'fixed'].includes(discountType)) {
    return res.status(400).json({ error: 'Discount type must be percent or fixed.' });
  }
  const value = Number(discountValue);
  if (!Number.isFinite(value) || value <= 0) {
    return res.status(400).json({ error: 'Discount value must be greater than 0.' });
  }
  if (discountType === 'percent' && value > 100) {
    return res.status(400).json({ error: 'Percentage discount cannot exceed 100%.' });
  }

  const existing = db.prepare('SELECT id FROM coupons WHERE UPPER(code) = ?').get(cleanCode);
  if (existing) {
    return res.status(400).json({ error: `Coupon code "${cleanCode}" already exists.` });
  }

  const createdAt = new Date().toISOString();
  const info = db
    .prepare(
      'INSERT INTO coupons (code, discount_type, discount_value, min_order_amount, expires_at, is_active, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    )
    .run(
      cleanCode,
      discountType,
      value,
      Math.max(0, Number(minOrderAmount) || 0),
      String(expiresAt || '').trim(),
      isActive ? 1 : 0,
      createdAt
    );

  const coupon = db.prepare('SELECT * FROM coupons WHERE id = ?').get(Number(info.lastInsertRowid));
  return res.status(201).json({ coupon });
});

router.patch('/coupons/:id', requireRole('owner'), (req, res) => {
  const db = getDb();
  const { isActive } = req.body || {};
  if (typeof isActive === 'boolean') {
    db.prepare('UPDATE coupons SET is_active = ? WHERE id = ?').run(
      isActive ? 1 : 0,
      Number(req.params.id)
    );
  }
  return res.json({ ok: true });
});

router.delete('/coupons/:id', requireRole('owner'), (req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM coupons WHERE id = ?').run(Number(req.params.id));
  return res.json({ ok: true });
});

router.put('/settings', requireRole('owner'), (req, res) => {
  const db = getDb();
  const upsert = db.prepare(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
  );
  const incoming = req.body || {};
  for (const key of ALLOWED_SETTING_KEYS) {
    if (key in incoming) {
      const val = cleanMultilineText(incoming[key] ?? '', 2000);
      if (URL_SETTING_KEYS.has(key) && !isSafeAssetUrl(val, true)) {
        return res.status(400).json({ error: `Invalid or unsafe URL provided for "${key}".` });
      }
      upsert.run(key, val);
    }
  }
  logAudit(db, req, 'settings.update', 'settings', Object.keys(incoming).join(','));
  const updated = getSettingsMap(db);
  return res.json({
    ok: true,
    settings: updated,
    integrations: getIntegrationReadiness(updated),
    payments: getPaymentConfig(updated),
  });
});

// Staff RBAC Management (Owner only)
router.get('/staff', requireRole('owner'), (_req, res) => {
  const db = getDb();
  const staff = db
    .prepare('SELECT id, username, role, is_active, created_at FROM staff_users ORDER BY id ASC')
    .all();
  return res.json({ staff });
});

router.post('/staff', requireRole('owner'), (req, res) => {
  const db = getDb();
  const { username, password, role = 'kitchen' } = req.body || {};
  const cleanUser = cleanText(username, 40).toLowerCase();
  if (!/^[a-z0-9_.-]{3,32}$/.test(cleanUser)) {
    return res.status(400).json({
      error: 'Username must be 3–32 characters (lowercase letters, numbers, ., _, -).',
    });
  }
  if (!['owner', 'kitchen', 'cashier'].includes(role)) {
    return res.status(400).json({ error: 'Role must be owner, kitchen, or cashier.' });
  }
  let hashed = '';
  try {
    hashed = hashPassword(password);
  } catch (err) {
    return res.status(400).json({ error: err instanceof Error ? err.message : 'Weak password.' });
  }
  const exists = db.prepare('SELECT id FROM staff_users WHERE LOWER(username) = ?').get(cleanUser);
  if (exists) {
    return res.status(400).json({ error: `Username "${cleanUser}" already exists.` });
  }
  const createdAt = new Date().toISOString();
  const info = db
    .prepare(
      'INSERT INTO staff_users (username, password_hash, role, is_active, created_at) VALUES (?, ?, ?, 1, ?)'
    )
    .run(cleanUser, hashed, role, createdAt);
  return res.status(201).json({
    user: { id: Number(info.lastInsertRowid), username: cleanUser, role, is_active: 1, created_at: createdAt },
  });
});

router.delete('/staff/:id', requireRole('owner'), (req, res) => {
  const db = getDb();
  const targetId = Number(req.params.id);
  if (targetId === req.staffUser.id) {
    return res.status(400).json({ error: 'You cannot delete your own active owner account.' });
  }
  db.prepare('DELETE FROM staff_users WHERE id = ?').run(targetId);
  return res.json({ ok: true });
});

function toDhakaDateString(isoDate) {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return '';
  const dhakaMs = d.getTime() + 6 * 60 * 60 * 1000;
  return new Date(dhakaMs).toISOString().slice(0, 10);
}

router.post('/test-webhook', requireRole('owner'), async (req, res) => {
  const db = getDb();
  const settings = getSettingsMap(db);
  const sampleOrder = {
    orderCode: 'SS-TEST01',
    customerName: 'Test Guest',
    customerPhone: '+8801700000000',
    orderType: 'dine_in',
    tableNumber: 'T4',
    scheduledFor: 'ASAP',
    totalAmount: 1450,
    paymentMethod: 'cod',
    notes: 'Test webhook ping from Six Seasons Staff Portal',
    items: [
      { quantity: 1, name: 'Imperial Beef Sizzler', portionLabel: 'Full', note: 'Medium Spicy' },
    ],
  };
  const results = await dispatchOrderNotifications(sampleOrder, settings);
  return res.json({ ok: true, results });
});

router.post('/sheets-sync', requireRole('owner', 'cashier'), async (req, res) => {
  const db = getDb();
  const requestedDate = cleanText(req.body?.date || '', 10);
  const dateDhaka = /^\d{4}-\d{2}-\d{2}$/.test(requestedDate) ? requestedDate : undefined;
  const result = await syncDailySummaryToSheets(db, dateDhaka);
  if (!result.synced) {
    return res.status(400).json({ error: result.reason || 'Google Sheets sync failed.' });
  }
  logAudit(db, req, 'sheets.sync', result.date || 'today', 'Manual daily summary sync');
  return res.json({ ok: true, ...result });
});

router.get('/audit', requireRole('owner'), (_req, res) => {
  const db = getDb();
  const entries = db.prepare('SELECT * FROM audit_log ORDER BY id DESC LIMIT 120').all();
  return res.json({ entries });
});

router.get('/backup', requireRole('owner'), (_req, res) => {
  const db = getDb();
  const stamp = new Date().toISOString().slice(0, 10);
  const tmpFile = path.join(os.tmpdir(), `sixseasons-backup-${Date.now()}.db`);
  try {
    db.exec('PRAGMA wal_checkpoint(TRUNCATE);');
    fs.copyFileSync(getDbPath(), tmpFile);
    return res.download(tmpFile, `sixseasons-backup-${stamp}.db`, () => {
      if (fs.existsSync(tmpFile)) {
        fs.unlinkSync(tmpFile);
      }
    });
  } catch (err) {
    if (fs.existsSync(tmpFile)) {
      fs.unlinkSync(tmpFile);
    }
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Unable to create database backup.',
    });
  }
});

router.get('/reports', requireRole('owner', 'cashier'), (req, res) => {
  const db = getDb();
  const range = String(req.query.range || 'today');
  const nowDhakaMs = Date.now() + 6 * 60 * 60 * 1000;
  const todayDhaka = new Date(nowDhakaMs).toISOString().slice(0, 10);

  let cutoffDate = '';
  if (range === 'today') {
    cutoffDate = todayDhaka;
  } else if (range === '7d') {
    cutoffDate = new Date(nowDhakaMs - 6 * 86400000).toISOString().slice(0, 10);
  } else if (range === '30d') {
    cutoffDate = new Date(nowDhakaMs - 29 * 86400000).toISOString().slice(0, 10);
  }

  const allOrders = db.prepare('SELECT * FROM orders ORDER BY id DESC').all();
  const filtered = allOrders.filter((o) => {
    if (!cutoffDate) return true;
    const orderDay = toDhakaDateString(o.created_at);
    return range === 'today' ? orderDay === cutoffDate : orderDay >= cutoffDate;
  });

  const activeOrders = filtered.filter((o) => o.status !== 'cancelled');
  const cancelledOrders = filtered.filter((o) => o.status === 'cancelled');

  const summary = {
    range,
    todayDhaka,
    totalOrders: filtered.length,
    activeOrders: activeOrders.length,
    cancelledOrders: cancelledOrders.length,
    completedOrders: activeOrders.filter((o) => o.status === 'completed').length,
    grossSubtotal: 0,
    totalDiscount: 0,
    serviceChargeTotal: 0,
    vatTotal: 0,
    grandTotal: 0,
    paidAmount: 0,
    unpaidAmount: 0,
  };

  const byPaymentMethod = {};
  const byChannel = {};
  const byOrderType = {};
  const dishMap = new Map();

  for (const o of activeOrders) {
    const sub = Number(o.subtotal || 0);
    const disc = Number(o.discount_amount || 0);
    const svc = Number(o.service_charge || 0);
    const vat = Number(o.vat_amount || 0);
    const tot = Number(o.total_amount || 0);

    summary.grossSubtotal += sub;
    summary.totalDiscount += disc;
    summary.serviceChargeTotal += svc;
    summary.vatTotal += vat;
    summary.grandTotal += tot;

    if (o.payment_status === 'paid') {
      summary.paidAmount += tot;
    } else if (o.payment_status !== 'refunded') {
      summary.unpaidAmount += tot;
    }

    const pm = o.payment_method || 'cod';
    if (!byPaymentMethod[pm]) {
      byPaymentMethod[pm] = { method: pm, count: 0, total: 0, paid: 0 };
    }
    byPaymentMethod[pm].count += 1;
    byPaymentMethod[pm].total += tot;
    if (o.payment_status === 'paid') byPaymentMethod[pm].paid += tot;

    const ch = o.channel || 'direct';
    if (!byChannel[ch]) {
      byChannel[ch] = { channel: ch, count: 0, total: 0 };
    }
    byChannel[ch].count += 1;
    byChannel[ch].total += tot;

    const ot = o.order_type || 'delivery';
    if (!byOrderType[ot]) {
      byOrderType[ot] = { orderType: ot, count: 0, total: 0 };
    }
    byOrderType[ot].count += 1;
    byOrderType[ot].total += tot;

    try {
      const items = JSON.parse(o.items_json || '[]');
      for (const it of items) {
        const key = `${it.itemNumber || 0}-${it.name}`;
        const prev = dishMap.get(key) || {
          name: it.name,
          itemNumber: it.itemNumber || 0,
          qty: 0,
          revenue: 0,
        };
        prev.qty += Number(it.quantity || 1);
        prev.revenue += Number(it.lineTotal || 0);
        dishMap.set(key, prev);
      }
    } catch {
      // skip malformed json
    }
  }

  const topDishes = Array.from(dishMap.values())
    .sort((a, b) => b.qty - a.qty || b.revenue - a.revenue)
    .slice(0, 10);

  return res.json({
    summary,
    byPaymentMethod: Object.values(byPaymentMethod),
    byChannel: Object.values(byChannel),
    byOrderType: Object.values(byOrderType),
    topDishes,
    orders: activeOrders.map((o) => ({
      order_code: o.order_code,
      customer_name: o.customer_name,
      channel: o.channel,
      order_type: o.order_type,
      payment_method: o.payment_method,
      payment_status: o.payment_status,
      subtotal: o.subtotal,
      discount_amount: o.discount_amount,
      vat_amount: o.vat_amount,
      total_amount: o.total_amount,
      status: o.status,
      created_at: o.created_at,
    })),
  });
});

// Upload any site logo, hero image, card image, or walkthrough video
router.post('/upload-asset', requireRole('owner'), uploadSiteAsset.single('file'), optimizeUploadedImage(1920), (req, res) => {
  const db = getDb();
  if (!req.file) {
    return res.status(400).json({ error: 'Please choose an image or video file to upload.' });
  }
  const url = `/uploads/site/${req.file.filename}`;
  const settingKey = String(req.body?.settingKey || '').trim();
  if (settingKey && ALLOWED_SETTING_KEYS.includes(settingKey)) {
    db.prepare(
      'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
    ).run(settingKey, url);
  }
  return res.status(201).json({ ok: true, url, settingKey });
});

// Gallery Management
router.post('/gallery', requireRole('owner'), uploadGallery.single('image'), optimizeUploadedImage(1600), (req, res) => {
  const db = getDb();
  if (!req.file) {
    return res.status(400).json({ error: 'Please select a gallery image file.' });
  }
  const title = String(req.body?.title || 'Restaurant Photo').trim();
  const category = String(req.body?.category || 'Opening Day').trim();
  const caption = String(req.body?.caption || '').trim();
  const imageUrl = `/uploads/gallery/${req.file.filename}`;
  const maxOrder = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM gallery_items').get().m;

  const info = db
    .prepare(
      'INSERT INTO gallery_items (title, category, image_url, caption, sort_order) VALUES (?, ?, ?, ?, ?)'
    )
    .run(title, category, imageUrl, caption, maxOrder + 1);

  const item = db
    .prepare('SELECT * FROM gallery_items WHERE id = ?')
    .get(Number(info.lastInsertRowid));
  return res.status(201).json({ item });
});

router.patch('/gallery/:id', requireRole('owner'), (req, res) => {
  const db = getDb();
  const { title, category, caption } = req.body || {};
  const existing = db.prepare('SELECT * FROM gallery_items WHERE id = ?').get(Number(req.params.id));
  if (!existing) {
    return res.status(404).json({ error: 'Gallery item not found.' });
  }
  db.prepare('UPDATE gallery_items SET title = ?, category = ?, caption = ? WHERE id = ?').run(
    title !== undefined ? String(title).trim() : existing.title,
    category !== undefined ? String(category).trim() : existing.category,
    caption !== undefined ? String(caption).trim() : existing.caption,
    Number(req.params.id)
  );
  return res.json({ ok: true });
});

router.delete('/gallery/:id', requireRole('owner'), (req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM gallery_items WHERE id = ?').run(Number(req.params.id));
  return res.json({ ok: true });
});

// Menu Pages (print scans)
router.post('/menu-pages', requireRole('owner'), uploadMenu.single('image'), optimizeUploadedImage(1600), (req, res) => {
  const db = getDb();
  if (!req.file) {
    return res.status(400).json({ error: 'Please select a menu image file to upload.' });
  }
  const title = String(req.body?.title || 'Uploaded Menu Page').trim();
  const imageUrl = `/uploads/menu-pages/${req.file.filename}`;
  const maxOrder = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM menu_pages').get().m;

  const info = db
    .prepare('INSERT INTO menu_pages (title, image_url, sort_order) VALUES (?, ?, ?)')
    .run(title, imageUrl, maxOrder + 1);

  return res.status(201).json({
    page: {
      id: Number(info.lastInsertRowid),
      title,
      image_url: imageUrl,
      sort_order: maxOrder + 1,
    },
  });
});

router.delete('/menu-pages/:id', requireRole('owner'), (req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM menu_pages WHERE id = ?').run(Number(req.params.id));
  return res.json({ ok: true });
});

// Menu Items CRUD
router.get('/menu-items', (_req, res) => {
  const db = getDb();
  const items = db.prepare('SELECT * FROM menu_items ORDER BY item_number ASC, id ASC').all();
  res.json({ items });
});

router.post('/menu-items', requireRole('owner'), (req, res) => {
  const db = getDb();
  const {
    itemNumber,
    name,
    category,
    subcategory = '',
    description = '',
    pricePrimary,
    labelPrimary = 'Full',
    priceSecondary = null,
    labelSecondary = null,
    imageUrl = '',
    isHalal = true,
    spiceLevel = 'Mild',
    servingSize = '1:2 (2 Persons)',
    isFeatured = false,
  } = req.body || {};

  if (!name || !category || !pricePrimary) {
    return res.status(400).json({ error: 'Dish name, category, and primary price are required.' });
  }
  const nextNumber =
    Number(itemNumber) ||
    db.prepare('SELECT COALESCE(MAX(item_number), 190) + 1 AS nextNum FROM menu_items').get()
      .nextNum;

  const info = db
    .prepare(`
      INSERT INTO menu_items (
        item_number, name, category, subcategory, description,
        price_primary, label_primary, price_secondary, label_secondary,
        image_url, is_halal, spice_level, serving_size, is_featured, is_available
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `)
    .run(
      nextNumber,
      String(name).trim(),
      String(category).trim(),
      String(subcategory).trim(),
      String(description).trim(),
      Number(pricePrimary),
      String(labelPrimary).trim(),
      priceSecondary ? Number(priceSecondary) : null,
      labelSecondary ? String(labelSecondary).trim() : null,
      String(imageUrl || '').trim(),
      isHalal ? 1 : 0,
      String(spiceLevel || 'Mild').trim(),
      String(servingSize || '1:2 (2 Persons)').trim(),
      isFeatured ? 1 : 0
    );

  const item = db.prepare('SELECT * FROM menu_items WHERE id = ?').get(Number(info.lastInsertRowid));
  return res.status(201).json({ ok: true, id: Number(info.lastInsertRowid), item });
});

router.post('/menu-items/:id/image', requireRole('owner'), uploadSiteAsset.single('image'), optimizeUploadedImage(960), (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT id FROM menu_items WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Menu item not found.' });
  }
  if (!req.file) {
    return res.status(400).json({ error: 'Please select a dish photo file.' });
  }
  const imageUrl = `/uploads/site/${req.file.filename}`;
  db.prepare('UPDATE menu_items SET image_url = ? WHERE id = ?').run(imageUrl, id);
  return res.status(201).json({ ok: true, imageUrl });
});

router.patch('/menu-items/:id', requireRole('owner', 'kitchen'), (req, res) => {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM menu_items WHERE id = ?').get(Number(req.params.id));
  if (!existing) {
    return res.status(404).json({ error: 'Menu item not found.' });
  }
  if (req.staffUser.role === 'kitchen') {
    const { isAvailable } = req.body || {};
    if (typeof isAvailable !== 'boolean') {
      return res.status(403).json({
        error: 'Kitchen role can only toggle dish availability.',
      });
    }
    db.prepare('UPDATE menu_items SET is_available = ? WHERE id = ?').run(
      isAvailable ? 1 : 0,
      Number(req.params.id)
    );
    return res.json({ ok: true });
  }
  const {
    name,
    category,
    description,
    pricePrimary,
    labelPrimary,
    priceSecondary,
    labelSecondary,
    imageUrl,
    isHalal,
    spiceLevel,
    servingSize,
    isFeatured,
    isAvailable,
  } = req.body || {};

  db.prepare(`
    UPDATE menu_items
    SET name = ?, category = ?, description = ?,
        price_primary = ?, label_primary = ?,
        price_secondary = ?, label_secondary = ?,
        image_url = ?, is_halal = ?, spice_level = ?, serving_size = ?,
        is_featured = ?, is_available = ?
    WHERE id = ?
  `).run(
    name !== undefined ? String(name).trim() : existing.name,
    category !== undefined ? String(category).trim() : existing.category,
    description !== undefined ? String(description).trim() : existing.description,
    pricePrimary !== undefined ? Number(pricePrimary) : existing.price_primary,
    labelPrimary !== undefined ? String(labelPrimary).trim() : existing.label_primary,
    priceSecondary !== undefined
      ? priceSecondary === null || priceSecondary === ''
        ? null
        : Number(priceSecondary)
      : existing.price_secondary,
    labelSecondary !== undefined
      ? labelSecondary === null || labelSecondary === ''
        ? null
        : String(labelSecondary).trim()
      : existing.label_secondary,
    imageUrl !== undefined ? String(imageUrl).trim() : existing.image_url,
    typeof isHalal === 'boolean' ? (isHalal ? 1 : 0) : existing.is_halal,
    spiceLevel !== undefined ? String(spiceLevel).trim() : existing.spice_level,
    servingSize !== undefined ? String(servingSize).trim() : existing.serving_size,
    typeof isFeatured === 'boolean' ? (isFeatured ? 1 : 0) : existing.is_featured,
    typeof isAvailable === 'boolean' ? (isAvailable ? 1 : 0) : existing.is_available,
    Number(req.params.id)
  );
  return res.json({ ok: true });
});

router.delete('/menu-items/:id', requireRole('owner'), (req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM menu_items WHERE id = ?').run(Number(req.params.id));
  return res.json({ ok: true });
});

export default router;
