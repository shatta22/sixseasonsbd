import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { MENU_ITEMS, INITIAL_MENU_PAGES, INITIAL_GALLERY_ITEMS, INITIAL_REVIEWS } from './seedMenu.js';
import { resolveStoragePaths } from '../config/paths.js';
import { hashPassword } from '../auth/auth.js';

let dbInstance = null;
let activeDbPath = '';

export function getDbPath() {
  if (!activeDbPath) {
    activeDbPath = resolveStoragePaths().dbPath;
  }
  return activeDbPath;
}

export function closeDb() {
  if (dbInstance) {
    try {
      dbInstance.close();
    } catch {
      // ignore close errors on exit
    }
    dbInstance = null;
  }
}

export function getDb() {
  if (dbInstance) return dbInstance;

  const dbPath = getDbPath();
  const db = new DatabaseSync(dbPath);
  try {
    fs.chmodSync(dbPath, 0o600);
  } catch {
    // ignore on filesystems that do not support chmod
  }
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS menu_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      item_number INTEGER NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      subcategory TEXT DEFAULT '',
      description TEXT DEFAULT '',
      price_primary REAL NOT NULL,
      label_primary TEXT DEFAULT 'Full',
      price_secondary REAL,
      label_secondary TEXT,
      unit_note TEXT DEFAULT '',
      image_url TEXT DEFAULT '',
      is_halal INTEGER NOT NULL DEFAULT 1,
      spice_level TEXT NOT NULL DEFAULT 'Mild',
      serving_size TEXT NOT NULL DEFAULT '1:2',
      is_featured INTEGER DEFAULT 0,
      is_available INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS menu_pages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      image_url TEXT NOT NULL,
      sort_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_code TEXT UNIQUE NOT NULL,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      customer_email TEXT DEFAULT '',
      order_type TEXT NOT NULL,
      channel TEXT NOT NULL,
      delivery_address TEXT DEFAULT '',
      notes TEXT DEFAULT '',
      items_json TEXT NOT NULL,
      coupon_code TEXT DEFAULT '',
      discount_amount REAL NOT NULL DEFAULT 0,
      subtotal REAL NOT NULL,
      service_charge REAL NOT NULL DEFAULT 0,
      vat_amount REAL NOT NULL,
      total_amount REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      payment_method TEXT NOT NULL DEFAULT 'cod',
      payment_status TEXT NOT NULL DEFAULT 'unpaid',
      transaction_id TEXT DEFAULT '',
      payment_payload_json TEXT DEFAULT '{}',
      payment_response_json TEXT DEFAULT '{}',
      partner_status TEXT NOT NULL DEFAULT 'direct',
      partner_payload_json TEXT DEFAULT '{}',
      partner_response_json TEXT DEFAULT '{}',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS coupons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE NOT NULL,
      discount_type TEXT NOT NULL CHECK(discount_type IN ('percent', 'fixed')),
      discount_value REAL NOT NULL,
      min_order_amount REAL NOT NULL DEFAULT 0,
      expires_at TEXT DEFAULT '',
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reservations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_code TEXT UNIQUE NOT NULL,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      customer_email TEXT DEFAULT '',
      reservation_date TEXT NOT NULL,
      reservation_time TEXT NOT NULL,
      guests INTEGER NOT NULL,
      seating_preference TEXT DEFAULT 'Main Dining Hall',
      occasion TEXT DEFAULT 'Regular Dining',
      notes TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'confirmed',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
      visit_type TEXT DEFAULT 'Dine-In',
      comment TEXT NOT NULL,
      admin_reply TEXT DEFAULT '',
      replied_at TEXT DEFAULT '',
      is_approved INTEGER NOT NULL DEFAULT 1,
      is_featured INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT DEFAULT '',
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'unread',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS gallery_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      image_url TEXT NOT NULL,
      caption TEXT DEFAULT '',
      sort_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS staff_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('owner', 'kitchen', 'cashier')),
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS audit_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      actor TEXT NOT NULL DEFAULT '',
      action TEXT NOT NULL,
      target TEXT DEFAULT '',
      details TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS memberships (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      member_code TEXT UNIQUE NOT NULL,
      customer_name TEXT NOT NULL,
      customer_phone TEXT UNIQUE NOT NULL,
      customer_email TEXT DEFAULT '',
      birthday TEXT DEFAULT '',
      tier TEXT NOT NULL DEFAULT 'Silver',
      points INTEGER NOT NULL DEFAULT 100,
      visits INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );
  `);

  ensureColumn(db, 'orders', 'coupon_code', "TEXT DEFAULT ''");
  ensureColumn(db, 'orders', 'discount_amount', 'REAL NOT NULL DEFAULT 0');
  ensureColumn(db, 'orders', 'payment_method', "TEXT NOT NULL DEFAULT 'cod'");
  ensureColumn(db, 'orders', 'payment_status', "TEXT NOT NULL DEFAULT 'unpaid'");
  ensureColumn(db, 'orders', 'transaction_id', "TEXT DEFAULT ''");
  ensureColumn(db, 'orders', 'payment_payload_json', "TEXT DEFAULT '{}'");
  ensureColumn(db, 'orders', 'payment_response_json', "TEXT DEFAULT '{}'");
  ensureColumn(db, 'reviews', 'admin_reply', "TEXT DEFAULT ''");
  ensureColumn(db, 'reviews', 'replied_at', "TEXT DEFAULT ''");
  ensureColumn(db, 'reviews', 'is_flagged', 'INTEGER NOT NULL DEFAULT 0');
  ensureColumn(db, 'orders', 'table_number', "TEXT DEFAULT ''");
  ensureColumn(db, 'orders', 'delivery_fee', 'REAL NOT NULL DEFAULT 0');
  ensureColumn(db, 'orders', 'delivery_zone', "TEXT DEFAULT ''");
  ensureColumn(db, 'orders', 'scheduled_for', "TEXT DEFAULT ''");
  ensureColumn(db, 'menu_items', 'image_url', "TEXT DEFAULT ''");
  ensureColumn(db, 'menu_items', 'is_halal', 'INTEGER NOT NULL DEFAULT 1');
  ensureColumn(db, 'menu_items', 'spice_level', "TEXT NOT NULL DEFAULT 'Mild'");
  ensureColumn(db, 'menu_items', 'serving_size', "TEXT NOT NULL DEFAULT '1:2'");

  seedDefaults(db);
  backfillMenuTags(db);
  dbInstance = db;
  return db;
}

export function inferMenuTags(item) {
  const name = String(item.name || '').toLowerCase();
  const cat = String(item.category || '');
  const labelPrimary = String(item.label_primary || item.labelPrimary || '').toLowerCase();
  const hasSecondary = Boolean(item.price_secondary ?? item.priceSecondary);

  let spiceLevel = 'Mild';
  if (
    cat === 'Desserts & Beverages' ||
    /caesar|waldorf|russian|mushroom soup|roti|naan|ruti|borhani/.test(name)
  ) {
    spiceLevel = 'No Spice';
  } else if (/naga|chilli dry|korean fried chicken/.test(name)) {
    spiceLevel = 'Extra Spicy';
  } else if (
    /spicy|szechuan|chilli|gochujang|tom yum|hot & sour|black pepper|green curry|red curry|panang|flaming|five-spice|five spicy|mongolian|gabra/.test(
      name
    )
  ) {
    spiceLevel = 'Spicy';
  } else if (
    cat === 'Thai Cuisine' ||
    cat === 'Korean & Japanese' ||
    cat === 'Kabab & Fast Food' ||
    cat === 'Set Menus & Combos' ||
    /thai soup|steamboat|sizzling|manchurian/.test(name)
  ) {
    spiceLevel = 'Medium';
  }

  let servingSize = '1:2 (2 Persons)';
  if (name.includes('8 persons')) {
    servingSize = '1:8 (8 Persons)';
  } else if (name.includes('couple combo')) {
    servingSize = '1:2 (2 Persons)';
  } else if (name.startsWith('set menu')) {
    servingSize = '1:1 (1 Person)';
  } else if (name.includes('seafood platter') || name.includes('steamboat')) {
    servingSize = '1:3 (3–4 Persons)';
  } else if (labelPrimary.includes('per 100g')) {
    servingSize = 'By Weight (Per 100g)';
  } else if (
    cat === 'Desserts & Beverages' ||
    /burger|sub sandwich|roti|naan|ruti|borhani|ramen|steak|salmon/.test(name) ||
    labelPrimary.includes('2 pcs')
  ) {
    servingSize = '1:1 (1 Person)';
  } else if (hasSecondary) {
    servingSize = '1:3 (Full) · 1:1 (Half)';
  } else if (
    cat === 'Chinese Cuisine' ||
    cat === 'Thai Cuisine' ||
    cat === 'Soups' ||
    cat === 'Starters' ||
    cat === 'Continental Cuisine' ||
    cat === 'Korean & Japanese'
  ) {
    servingSize = '1:3 (2–3 Persons)';
  }

  return { isHalal: 1, spiceLevel, servingSize };
}

function backfillMenuTags(db) {
  const rows = db
    .prepare(
      "SELECT id, name, category, label_primary, price_secondary, spice_level, serving_size FROM menu_items WHERE serving_size = '1:2' OR spice_level = '' OR serving_size = ''"
    )
    .all();
  if (rows.length === 0) return;
  const upd = db.prepare(
    'UPDATE menu_items SET is_halal = ?, spice_level = ?, serving_size = ? WHERE id = ?'
  );
  for (const r of rows) {
    const tags = inferMenuTags(r);
    upd.run(tags.isHalal, tags.spiceLevel, tags.servingSize, r.id);
  }
}

function ensureColumn(db, table, column, definition) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all();
  if (!cols.some((c) => c.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

function seedDefaults(db) {
  const defaultSettings = {
    // Delivery & Social Integrations
    foodpanda_api_key: process.env.FOODPANDA_API_KEY || '',
    foodpanda_store_id: process.env.FOODPANDA_STORE_ID || '',
    foodpanda_api_base_url: process.env.FOODPANDA_API_BASE_URL || 'https://api.foodpanda.com/v1',
    foodpanda_store_url: process.env.FOODPANDA_STORE_URL || '',
    pathao_client_id: process.env.PATHAO_CLIENT_ID || '',
    pathao_client_secret: process.env.PATHAO_CLIENT_SECRET || '',
    pathao_store_id: process.env.PATHAO_STORE_ID || '',
    pathao_api_base_url: process.env.PATHAO_API_BASE_URL || 'https://api.pathao.com/aladdin/api/v1',
    pathao_store_url: process.env.PATHAO_STORE_URL || '',
    facebook_url: process.env.FACEBOOK_PAGE_URL || '',
    instagram_url: process.env.INSTAGRAM_PAGE_URL || '',
    whatsapp_number: process.env.WHATSAPP_NUMBER || '+8801348285961',
    whatsapp_support_numbers:
      process.env.WHATSAPP_SUPPORT_NUMBERS || '+8801348285961, +8801711464311',

    // Payment Gateways (SSLCommerz & Manual Mobile Banking)
    payment_cod_enabled: process.env.PAYMENT_COD_ENABLED || '1',
    sslcommerz_enabled: process.env.SSLCOMMERZ_ENABLED || '1',
    sslcommerz_store_id: process.env.SSLCOMMERZ_STORE_ID || '',
    sslcommerz_store_password: process.env.SSLCOMMERZ_STORE_PASSWORD || '',
    sslcommerz_sandbox: process.env.SSLCOMMERZ_IS_SANDBOX || '1',
    bkash_manual_number: process.env.BKASH_MANUAL_NUMBER || '',
    nagad_manual_number: process.env.NAGAD_MANUAL_NUMBER || '',

    // Brand Identity & Details
    restaurant_name: 'Six Seasons Restaurant',
    brand_short_name: 'Six Seasons',
    bengali_name: 'সিক্স সিজনস',
    tagline: 'Fresh Food & Quality Service',
    address: 'Level-5, Concord Lily Heights, Plot-8, Road-16 (Old-27), Dhanmondi, Dhaka-1209',
    opening_hours: '11:00 AM – 11:00 PM (Everyday)',
    hotlines: '+88 01348 285961, +88 01348 293512',
    management_phones: '+880 1711 464311, +880 1354 235720',
    managing_director: 'PM Selim Ahmed',
    email: 'mail@sixseasonsrestaurant.com',
    management_email: 'pmselimahmed@gmail.com',
    vat_rate: '5',
    service_charge_rate: '0',
    policies: 'No Service Charge, 5% VAT Applicable, 100% Non-Smoking Family Dining',
    announcement_text: '',
    delivery_zones: JSON.stringify([
      { name: 'Dhanmondi', fee: 0, keywords: ['dhanmondi', 'old-27', 'road-16'] },
      { name: 'Gulshan / Banani', fee: 0, keywords: ['gulshan', 'banani', 'baridhara'] },
      { name: 'Rest of Dhaka', fee: 0, keywords: [] },
    ]),
    announcement_url: '',
    announcement_start: '',
    announcement_end: '',

    // Hero & About Copy
    hero_badge: 'Dhanmondi Old-27 · Level-5 · 11 AM – 11 PM · No Service Charge',
    hero_title: 'Imperial Chinese &',
    hero_highlight: 'Multi-Cuisine Dining',
    hero_suffix: 'in Dhanmondi',
    hero_description:
      'Welcome to Six Seasons Restaurant (সিক্স সিজনস) at Concord Lily Heights. Savor piping-hot sizzlers, handcrafted Thai & Korean dishes, artisanal coffee, and family combos in a warm maroon-and-gold glass sanctuary.',
    about_story_1:
      'Six Seasons Restaurant (সিক্স সিজনস), located on Road-16 (Old-27) in Dhanmondi, is an affiliated concern of Restaurant & Hospitality Management. We offer a diverse multi-cuisine experience featuring authentic Chinese, Thai, Korean, Continental, and traditional Kabab dishes prepared and presented with exceptional care.',
    about_story_2:
      'Beyond dine-in hospitality, we provide outside catering, corporate dining services, a dedicated Fresh Juice, Ice Cream Parlor, Dessert & Coffee Corner, and a safe, joyful Kids Play Zone inside a 100% non-smoking family atmosphere.',

    // Media, Logos & Videos
    custom_logo_url: '',
    favicon_url: '',
    og_image_url: '/media/gallery/099A9280.jpg',
    site_title: 'Six Seasons Restaurant | Dhanmondi, Dhaka — Fresh Food & Quality Service',
    site_description:
      'Six Seasons Restaurant (সিক্স সিজনস) — Authentic Chinese, Thai, Korean, Continental & Kabab dining at Level-5, Concord Lily Heights, Plot-8, Road-16 (Old-27), Dhanmondi, Dhaka-1209. Open daily 11 AM – 11 PM.',
    hero_bg_image: '/media/gallery/099A9280.jpg',
    hero_card_img_1: '/media/gallery/099A9250.jpg',
    hero_card_img_2: '/media/gallery/099A9251.jpg',
    walkthrough_video_url: '/media/brand/walkthrough.mp4',
    card_front_url: '/media/brand/card-front.jpg',
    card_back_url: '/media/brand/card-back.jpg',
    about_team_url: '/media/gallery/099A9631.jpg',

    // Theme Colors
    theme_bg_primary: '#F7F0E3',
    theme_bg_deep: '#FBF6EC',
    theme_gold_primary: '#B08233',
    theme_gold_secondary: '#9A6B1F',
    theme_text_ivory: '#2B050B',
  };

  const insertSetting = db.prepare(
    'INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)'
  );
  for (const [k, v] of Object.entries(defaultSettings)) {
    insertSetting.run(k, v);
  }

  db.prepare(
    "UPDATE settings SET value = '/media/gallery/099A9280.jpg' WHERE key IN ('hero_bg_image', 'og_image_url') AND value = '/media/brand/hero-sizzler.jpg'"
  ).run();

  const menuCount = db.prepare('SELECT COUNT(*) AS count FROM menu_items').get().count;
  if (menuCount === 0) {
    const insertMenu = db.prepare(`
      INSERT INTO menu_items (
        item_number, name, category, subcategory, description,
        price_primary, label_primary, price_secondary, label_secondary,
        unit_note, image_url, is_halal, spice_level, serving_size, is_featured, is_available
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);
    for (const item of MENU_ITEMS) {
      const tags = inferMenuTags(item);
      insertMenu.run(
        item.itemNumber,
        item.name,
        item.category,
        item.subcategory || '',
        item.description || '',
        item.pricePrimary,
        item.labelPrimary || 'Regular',
        item.priceSecondary ?? null,
        item.labelSecondary ?? null,
        item.unitNote || '',
        item.imageUrl || '',
        tags.isHalal,
        tags.spiceLevel,
        tags.servingSize,
        item.isFeatured ? 1 : 0
      );
    }
  }

  const pageCount = db.prepare('SELECT COUNT(*) AS count FROM menu_pages').get().count;
  if (pageCount === 0) {
    const insertPage = db.prepare(
      'INSERT INTO menu_pages (title, image_url, sort_order) VALUES (?, ?, ?)'
    );
    INITIAL_MENU_PAGES.forEach((p, idx) => insertPage.run(p.title, p.imageUrl, idx + 1));
  }

  const galleryCount = db.prepare('SELECT COUNT(*) AS count FROM gallery_items').get().count;
  if (galleryCount === 0) {
    const insertGallery = db.prepare(
      'INSERT INTO gallery_items (title, category, image_url, caption, sort_order) VALUES (?, ?, ?, ?, ?)'
    );
    INITIAL_GALLERY_ITEMS.forEach((g, idx) =>
      insertGallery.run(g.title, g.category, g.imageUrl, g.caption, idx + 1)
    );
  }

  const reviewCount = db.prepare('SELECT COUNT(*) AS count FROM reviews').get().count;
  if (reviewCount === 0) {
    const insertReview = db.prepare(
      'INSERT INTO reviews (customer_name, customer_email, rating, visit_type, comment, is_approved, is_featured, created_at) VALUES (?, ?, ?, ?, ?, 1, ?, ?)'
    );
    for (const r of INITIAL_REVIEWS) {
      insertReview.run(
        r.customerName,
        r.customerEmail,
        r.rating,
        r.visitType,
        r.comment,
        r.isFeatured ? 1 : 0,
        r.createdAt
      );
    }
  }

  const couponCount = db.prepare('SELECT COUNT(*) AS count FROM coupons').get().count;
  if (couponCount === 0) {
    db.prepare(
      'INSERT INTO coupons (code, discount_type, discount_value, min_order_amount, expires_at, is_active, created_at) VALUES (?, ?, ?, ?, ?, 1, ?)'
    ).run('SIXSEASONS10', 'percent', 10, 800, '2027-12-31', new Date().toISOString());
  }

  const envPw = process.env.ADMIN_PASSWORD?.trim();
  const envDigest = envPw
    ? crypto.createHash('sha256').update(envPw).digest('hex')
    : '';
  const storedDigestRow = db
    .prepare("SELECT value FROM settings WHERE key = 'env_admin_pw_digest'")
    .get();
  const ownerRow = db
    .prepare("SELECT id FROM staff_users WHERE LOWER(username) = 'owner'")
    .get();

  if (!ownerRow) {
    const initialPassword =
      envPw && envPw.length >= 8 ? envPw : crypto.randomBytes(14).toString('base64url');
    if (!envPw) {
      console.warn(
        `[SECURITY] ADMIN_PASSWORD was not set in environment. Generated one-time owner password: ${initialPassword}`
      );
    }
    db.prepare(
      'INSERT INTO staff_users (username, password_hash, role, is_active, created_at) VALUES (?, ?, ?, 1, ?)'
    ).run('owner', hashPassword(initialPassword), 'owner', new Date().toISOString());
    if (envDigest) {
      db.prepare(
        "INSERT OR REPLACE INTO settings (key, value) VALUES ('env_admin_pw_digest', ?)"
      ).run(envDigest);
    }
  } else if (envPw && envPw.length >= 8 && storedDigestRow?.value !== envDigest) {
    // Sync owner password when ADMIN_PASSWORD env var is updated on Render / host
    db.prepare('UPDATE staff_users SET password_hash = ? WHERE id = ?').run(
      hashPassword(envPw),
      ownerRow.id
    );
    db.prepare(
      "INSERT OR REPLACE INTO settings (key, value) VALUES ('env_admin_pw_digest', ?)"
    ).run(envDigest);
  }
}

export function getSettingsMap(db = getDb()) {
  const rows = db.prepare('SELECT key, value FROM settings').all();
  const map = {};
  for (const row of rows) {
    map[row.key] = row.value;
  }
  return map;
}
