import express from 'express';
import { getDb, getSettingsMap } from '../db/database.js';
import { dispatchPartnerOrder, getIntegrationReadiness } from '../adapters/deliveryAdapters.js';
import { getPaymentConfig, initiateSslcommerzPayment } from '../adapters/paymentAdapters.js';
import { dispatchOrderNotifications } from '../adapters/notificationAdapters.js';
import { syncOrderRowToSheets } from '../adapters/sheetsSync.js';
import {
  cleanMultilineText,
  cleanPhone,
  cleanText,
  isSafeSslcommerzRedirect,
  isValidEmail,
} from '../utils/sanitize.js';

const router = express.Router();

function buildRestaurantInfo(settings) {
  const parseList = (str, fallback) =>
    String(str || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean) || fallback;

  const vatPercent = Number(settings.vat_rate ?? 5);
  const servicePercent = Number(settings.service_charge_rate ?? 0);

  return {
    name: settings.restaurant_name || 'Six Seasons Restaurant',
    shortName: settings.brand_short_name || 'Six Seasons',
    bengaliName: settings.bengali_name || 'সিক্স সিজনস',
    tagline: settings.tagline || 'Fresh Food & Quality Service',
    address:
      settings.address ||
      'Level-5, Concord Lily Heights, Plot-8, Road-16 (Old-27), Dhanmondi, Dhaka-1209',
    hours: settings.opening_hours || '11:00 AM – 11:00 PM (Everyday)',
    openingHour24: 11,
    closingHour24: 23,
    hotlines: parseList(settings.hotlines, ['+88 01348 285961', '+88 01348 293512']),
    managementPhones: parseList(settings.management_phones, [
      '+880 1711 464311',
      '+880 1354 235720',
    ]),
    managingDirector: settings.managing_director || 'PM Selim Ahmed',
    email: settings.email || 'mail@sixseasonsrestaurant.com',
    managementEmail: settings.management_email || 'pmselimahmed@gmail.com',
    vatRate: Number.isFinite(vatPercent) ? vatPercent / 100 : 0.05,
    serviceChargeRate: Number.isFinite(servicePercent) ? servicePercent / 100 : 0,
    policies: parseList(settings.policies, [
      'No Service Charge',
      '5% VAT Applicable',
      '100% Non-Smoking Family Dining',
    ]),
    heroBadge:
      settings.hero_badge || 'Dhanmondi Old-27 · Level-5 · 11 AM – 11 PM · No Service Charge',
    heroTitle: settings.hero_title || 'Imperial Chinese &',
    heroHighlight: settings.hero_highlight || 'Multi-Cuisine Dining',
    heroSuffix: settings.hero_suffix || 'in Dhanmondi',
    heroDescription:
      settings.hero_description ||
      'Welcome to Six Seasons Restaurant (সিক্স সিজনস) at Concord Lily Heights. Savor piping-hot sizzlers, handcrafted Thai & Korean dishes, artisanal coffee, and family combos in a warm maroon-and-gold glass sanctuary.',
    aboutStory1:
      settings.about_story_1 ||
      'Six Seasons Restaurant (সিক্স সিজনস), located on Road-16 (Old-27) in Dhanmondi, is an affiliated concern of Restaurant & Hospitality Management.',
    aboutStory2:
      settings.about_story_2 ||
      'Beyond dine-in hospitality, we provide outside catering, corporate dining services, a dedicated Fresh Juice, Ice Cream Parlor, Dessert & Coffee Corner, and a safe, joyful Kids Play Zone.',
  };
}

function buildMediaAndTheme(settings) {
  return {
    media: {
      customLogoUrl: settings.custom_logo_url || '',
      faviconUrl: settings.favicon_url || '',
      ogImageUrl: settings.og_image_url || '/media/gallery/099A9280.jpg',
      heroBgImage: settings.hero_bg_image || '/media/gallery/099A9280.jpg',
      heroCardImg1: settings.hero_card_img_1 || '/media/gallery/099A9250.jpg',
      heroCardImg2: settings.hero_card_img_2 || '/media/gallery/099A9251.jpg',
      walkthroughVideoUrl: settings.walkthrough_video_url || '/media/brand/walkthrough.mp4',
      cardFrontUrl: settings.card_front_url || '/media/brand/card-front.jpg',
      cardBackUrl: settings.card_back_url || '/media/brand/card-back.jpg',
      aboutTeamUrl: settings.about_team_url || '/media/gallery/099A9631.jpg',
    },
    seo: {
      title:
        settings.site_title ||
        `${settings.restaurant_name || 'Six Seasons Restaurant'} | ${settings.tagline || 'Fresh Food & Quality Service'}`,
      description:
        settings.site_description ||
        'Six Seasons Restaurant (সিক্স সিজনস) — Authentic multi-cuisine dining in Dhanmondi, Dhaka.',
      faviconUrl: settings.favicon_url || '',
      ogImageUrl: settings.og_image_url || '/media/gallery/099A9280.jpg',
    },
    theme: {
      bgPrimary: settings.theme_bg_primary || '#440b17',
      bgDeep: settings.theme_bg_deep || '#130206',
      goldPrimary: settings.theme_gold_primary || '#e6c47b',
      goldSecondary: settings.theme_gold_secondary || '#c99a49',
      textIvory: settings.theme_text_ivory || '#faf5eb',
    },
  };
}

function generateCode(prefix) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}-${suffix}`;
}

export function evaluateCoupon(db, rawCode, subtotal) {
  const cleanCode = String(rawCode || '').trim().toUpperCase();
  if (!cleanCode) return { coupon: null, discountAmount: 0 };

  const coupon = db.prepare('SELECT * FROM coupons WHERE UPPER(code) = ?').get(cleanCode);
  if (!coupon) {
    throw new Error(`Coupon "${cleanCode}" was not found.`);
  }
  if (coupon.is_active !== 1) {
    throw new Error(`Coupon "${cleanCode}" is currently inactive.`);
  }
  if (coupon.expires_at) {
    const today = new Date().toISOString().slice(0, 10);
    if (coupon.expires_at < today) {
      throw new Error(`Coupon "${cleanCode}" expired on ${coupon.expires_at}.`);
    }
  }
  if (subtotal < Number(coupon.min_order_amount || 0)) {
    throw new Error(
      `Minimum order of Tk. ${Number(coupon.min_order_amount).toLocaleString()} required for "${cleanCode}".`
    );
  }

  let discountAmount = 0;
  if (coupon.discount_type === 'percent') {
    discountAmount = Math.round((subtotal * Number(coupon.discount_value)) / 100);
  } else {
    discountAmount = Math.round(Number(coupon.discount_value));
  }
  discountAmount = Math.max(0, Math.min(subtotal, discountAmount));

  return {
    coupon: {
      code: coupon.code,
      discountType: coupon.discount_type,
      discountValue: Number(coupon.discount_value),
      minOrderAmount: Number(coupon.min_order_amount),
      expiresAt: coupon.expires_at,
    },
    discountAmount,
  };
}

router.get('/health', (_req, res) => {
  try {
    const db = getDb();
    const row = db.prepare('SELECT COUNT(*) AS count FROM menu_items').get();
    return res.json({
      ok: true,
      service: 'six-seasons-api',
      dbReady: true,
      menuItemsCount: Number(row?.count || 0),
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    });
  } catch {
    return res.status(503).json({
      ok: false,
      service: 'six-seasons-api',
      dbReady: false,
      timestamp: new Date().toISOString(),
    });
  }
});

router.get('/config', (_req, res) => {
  const db = getDb();
  const settings = getSettingsMap(db);
  const { media, seo, theme } = buildMediaAndTheme(settings);
  const primaryWa = settings.whatsapp_number?.trim() || '+8801348285961';
  const supportList = String(settings.whatsapp_support_numbers || primaryWa)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  res.json({
    restaurant: buildRestaurantInfo(settings),
    media,
    seo,
    theme,
    socials: {
      facebookUrl: settings.facebook_url?.trim() || '',
      instagramUrl: settings.instagram_url?.trim() || '',
      whatsappNumber: primaryWa,
      whatsappNumbers: supportList.length > 0 ? supportList : [primaryWa],
    },
    integrations: getIntegrationReadiness(settings),
    payments: getPaymentConfig(settings),
    deliveryZones: (() => {
      try {
        const parsed = JSON.parse(settings.delivery_zones || '[]');
        return Array.isArray(parsed)
          ? parsed
              .filter((z) => z && typeof z.name === 'string')
              .map((z) => ({
                name: z.name,
                fee: Math.max(0, Number(z.fee) || 0),
                keywords: Array.isArray(z.keywords) ? z.keywords.map(String) : [],
              }))
          : [];
      } catch {
        return [];
      }
    })(),
    announcement: (() => {
      const text = (settings.announcement_text || '').trim();
      const today = new Date().toISOString().slice(0, 10);
      const start = (settings.announcement_start || '').trim();
      const end = (settings.announcement_end || '').trim();
      const inWindow = (!start || start <= today) && (!end || today <= end);
      return {
        text,
        url: (settings.announcement_url || '').trim(),
        active: Boolean(text) && inWindow,
      };
    })(),
  });
});

router.get('/menu', (req, res) => {
  const db = getDb();
  const { category, q, featured, spice } = req.query;

  let sql = 'SELECT * FROM menu_items WHERE is_available = 1';
  const params = [];

  if (category && category !== 'All') {
    sql += ' AND category = ?';
    params.push(String(category));
  }
  if (featured === '1' || featured === 'true') {
    sql += ' AND is_featured = 1';
  }
  if (spice && spice !== 'All') {
    sql += ' AND spice_level = ?';
    params.push(String(spice));
  }
  if (q && String(q).trim()) {
    const term = `%${String(q).trim()}%`;
    sql +=
      ' AND (name LIKE ? OR description LIKE ? OR category LIKE ? OR serving_size LIKE ? OR CAST(item_number AS TEXT) LIKE ?)';
    params.push(term, term, term, term, term);
  }
  sql += ' ORDER BY item_number ASC';

  const items = db.prepare(sql).all(...params);
  const categories = db
    .prepare(
      'SELECT category, COUNT(*) AS count FROM menu_items WHERE is_available = 1 GROUP BY category ORDER BY MIN(item_number) ASC'
    )
    .all();

  res.json({ items, categories });
});

router.get('/menu/pages', (_req, res) => {
  const db = getDb();
  const pages = db.prepare('SELECT * FROM menu_pages ORDER BY sort_order ASC, id ASC').all();
  res.json({ pages });
});

router.get('/gallery', (req, res) => {
  const db = getDb();
  const { category } = req.query;
  let sql = 'SELECT * FROM gallery_items';
  const params = [];
  if (category && category !== 'All') {
    sql += ' WHERE category = ?';
    params.push(String(category));
  }
  sql += ' ORDER BY sort_order ASC, id ASC';
  const items = db.prepare(sql).all(...params);
  res.json({ items });
});

router.post('/coupons/validate', (req, res) => {
  try {
    const db = getDb();
    const { code, subtotal = 0 } = req.body || {};
    const numericSubtotal = Math.max(0, Number(subtotal) || 0);
    const { coupon, discountAmount } = evaluateCoupon(db, code, numericSubtotal);
    if (!coupon) {
      return res.status(400).json({ error: 'Please enter a promo code.' });
    }
    return res.json({ coupon, discountAmount });
  } catch (err) {
    return res.status(400).json({ error: err instanceof Error ? err.message : 'Invalid coupon.' });
  }
});

router.post('/orders', async (req, res) => {
  try {
    const db = getDb();
    const {
      customerName,
      customerPhone,
      customerEmail = '',
      orderType = 'delivery',
      channel = 'direct',
      deliveryAddress = '',
      notes = '',
      couponCode = '',
      tableNumber = '',
      deliveryZone = '',
      scheduledFor = '',
      paymentMethod = 'cod',
      transactionId = '',
      items = [],
    } = req.body || {};

    const safeCustomerName = cleanText(customerName, 100);
    const safeCustomerPhone = cleanPhone(customerPhone, 28);
    const safeCustomerEmail = cleanText(customerEmail, 160).toLowerCase();
    const safeDeliveryAddress = cleanMultilineText(deliveryAddress, 320);
    const safeNotes = cleanMultilineText(notes, 320);

    if (!safeCustomerName || safeCustomerPhone.length < 6) {
      return res.status(400).json({ error: 'Valid customer name and phone number are required.' });
    }
    if (safeCustomerEmail && !isValidEmail(safeCustomerEmail)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    if (!['delivery', 'pickup', 'dine_in'].includes(orderType)) {
      return res.status(400).json({ error: 'Invalid order type.' });
    }
    if (!['direct', 'foodpanda', 'pathao'].includes(channel)) {
      return res.status(400).json({ error: 'Invalid order channel.' });
    }
    if (!['cod', 'sslcommerz', 'bkash_manual', 'nagad_manual'].includes(paymentMethod)) {
      return res.status(400).json({ error: 'Invalid payment method.' });
    }
    if (orderType === 'delivery' && !safeDeliveryAddress) {
      return res.status(400).json({ error: 'Delivery address is required for delivery orders.' });
    }
    if (!Array.isArray(items) || items.length === 0 || items.length > 60) {
      return res.status(400).json({ error: 'Please add between 1 and 60 menu items to your order.' });
    }

    const selectMenuItem = db.prepare('SELECT * FROM menu_items WHERE id = ? AND is_available = 1');
    const verifiedItems = [];
    let subtotal = 0;

    for (const entry of items) {
      const qty = Math.max(1, Math.min(50, Number(entry.quantity) || 1));
      const row = selectMenuItem.get(Number(entry.menuItemId));
      if (!row) {
        return res.status(400).json({ error: `Menu item #${entry.menuItemId} is unavailable.` });
      }
      const useSecondary = entry.portion === 'secondary' && row.price_secondary != null;
      const unitPrice = useSecondary ? Number(row.price_secondary) : Number(row.price_primary);
      const portionLabel = useSecondary
        ? row.label_secondary || 'Half'
        : row.label_primary || 'Full';
      const lineTotal = unitPrice * qty;
      subtotal += lineTotal;

      verifiedItems.push({
        menuItemId: row.id,
        itemNumber: row.item_number,
        name: row.name,
        portionLabel,
        note: String(entry.note || '').trim().slice(0, 120),
        unitPrice,
        quantity: qty,
        lineTotal,
      });
    }

    let appliedCouponCode = '';
    let discountAmount = 0;
    if (String(couponCode || '').trim()) {
      try {
        const evalResult = evaluateCoupon(db, couponCode, subtotal);
        if (evalResult.coupon) {
          appliedCouponCode = evalResult.coupon.code;
          discountAmount = evalResult.discountAmount;
        }
      } catch (couponErr) {
        return res.status(400).json({
          error: couponErr instanceof Error ? couponErr.message : 'Invalid coupon code.',
        });
      }
    }

    const settings = getSettingsMap(db);
    const vatRate = Math.max(0, Number(settings.vat_rate ?? 5)) / 100;
    const serviceChargeRate = Math.max(0, Number(settings.service_charge_rate ?? 0)) / 100;
    const discountedSubtotal = Math.max(0, subtotal - discountAmount);
    const serviceCharge = Math.round(discountedSubtotal * serviceChargeRate);
    const vatAmount = Math.round(discountedSubtotal * vatRate);
    // Delivery zone fee (server-side, settings-driven)
    let deliveryFee = 0;
    let deliveryZoneName = '';
    if (orderType === 'delivery') {
      let zones = [];
      try {
        const parsed = JSON.parse(settings.delivery_zones || '[]');
        zones = Array.isArray(parsed) ? parsed : [];
      } catch {
        zones = [];
      }
      const wanted = String(deliveryZone || '').trim().toLowerCase();
      const addrLower = safeDeliveryAddress.toLowerCase();
      const zone =
        zones.find((z) => String(z.name || '').toLowerCase() === wanted) ||
        zones.find(
          (z) =>
            Array.isArray(z.keywords) &&
            z.keywords.some((k) => addrLower.includes(String(k).toLowerCase()))
        ) ||
        zones.find((z) => !Array.isArray(z.keywords) || z.keywords.length === 0);
      if (zone) {
        deliveryFee = Math.max(0, Math.round(Number(zone.fee) || 0));
        deliveryZoneName = String(zone.name || '');
      }
    }
    const safeTableNumber =
      orderType === 'dine_in' ? cleanText(tableNumber, 20) : '';
    const safeScheduledFor = cleanText(scheduledFor, 60);
    const totalAmount = discountedSubtotal + serviceCharge + vatAmount + deliveryFee;
    const orderCode = generateCode('SS');
    const createdAt = new Date().toISOString();

    const partnerResult = await dispatchPartnerOrder(
      channel,
      {
        orderCode,
        customerName: safeCustomerName,
        customerPhone: safeCustomerPhone,
        customerEmail: safeCustomerEmail,
        orderType,
        deliveryAddress: safeDeliveryAddress,
        notes: safeNotes,
        items: verifiedItems,
        subtotal,
        discountAmount,
        couponCode: appliedCouponCode,
        vatAmount,
        totalAmount,
      },
      settings
    );

    const safeHost = /^[a-zA-Z0-9.-]+(:\d+)?$/.test(req.get('host') || '')
      ? req.get('host')
      : 'localhost:5050';
    const originUrl = `${req.protocol}://${safeHost}`;
    let paymentStatus = 'unpaid';
    const cleanTrxId = cleanText(transactionId, 80);
    let paymentPayload = {};
    let paymentResponse = {};
    let gatewayUrl = '';
    let paymentMessage = '';

    if (paymentMethod === 'sslcommerz') {
      const sslResult = await initiateSslcommerzPayment(
        {
          orderCode,
          customerName: safeCustomerName,
          customerPhone: safeCustomerPhone,
          customerEmail: safeCustomerEmail,
          orderType,
          deliveryAddress: safeDeliveryAddress,
          items: verifiedItems,
          totalAmount,
        },
        settings,
        originUrl
      );
      paymentStatus = sslResult.paymentStatus;
      paymentPayload = sslResult.payload;
      paymentResponse = sslResult.response;
      gatewayUrl = isSafeSslcommerzRedirect(sslResult.gatewayUrl) ? sslResult.gatewayUrl : '';
      paymentMessage = sslResult.response?.message || '';
    } else if (paymentMethod === 'bkash_manual' || paymentMethod === 'nagad_manual') {
      paymentStatus = 'pending_verification';
      paymentMessage = cleanTrxId
        ? `Transaction ID "${cleanTrxId}" submitted for manual verification.`
        : 'Selected mobile banking payment — pending verification in Admin.';
    }

    db.prepare(`
      INSERT INTO orders (
        order_code, customer_name, customer_phone, customer_email,
        order_type, channel, delivery_address, notes, items_json,
        coupon_code, discount_amount,
        subtotal, service_charge, vat_amount, total_amount,
        table_number, delivery_fee, delivery_zone, scheduled_for,
        status, payment_method, payment_status, transaction_id,
        payment_payload_json, payment_response_json,
        partner_status, partner_payload_json, partner_response_json, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      orderCode,
      safeCustomerName,
      safeCustomerPhone,
      safeCustomerEmail,
      orderType,
      channel,
      safeDeliveryAddress,
      safeNotes,
      JSON.stringify(verifiedItems),
      appliedCouponCode,
      discountAmount,
      subtotal,
      serviceCharge,
      vatAmount,
      totalAmount,
      safeTableNumber,
      deliveryFee,
      deliveryZoneName,
      safeScheduledFor,
      'pending',
      paymentMethod,
      paymentStatus,
      cleanTrxId,
      JSON.stringify(paymentPayload),
      JSON.stringify(paymentResponse),
      partnerResult.partnerStatus,
      JSON.stringify(partnerResult.payload || {}),
      JSON.stringify(partnerResult.response || {}),
      createdAt
    );

    void dispatchOrderNotifications(
      {
        orderCode,
        customerName: safeCustomerName,
        customerPhone: safeCustomerPhone,
        orderType,
        tableNumber: safeTableNumber,
        scheduledFor: safeScheduledFor,
        totalAmount,
        paymentMethod,
        notes: safeNotes,
        items: verifiedItems,
      },
      settings,
      originUrl
    );
    void syncOrderRowToSheets(db, {
      orderCode,
      customerName: safeCustomerName,
      customerPhone: safeCustomerPhone,
      orderType,
      channel,
      tableNumber: safeTableNumber,
      scheduledFor: safeScheduledFor,
      subtotal,
      discountAmount,
      vatAmount,
      deliveryFee,
      totalAmount,
      paymentMethod,
      paymentStatus,
      createdAt,
    });

    return res.status(201).json({
      order: {
        orderCode,
        customerName: safeCustomerName,
        orderType,
        channel,
        deliveryAddress: safeDeliveryAddress,
        notes: safeNotes,
        items: verifiedItems,
        couponCode: appliedCouponCode,
        discountAmount,
        subtotal,
        serviceCharge,
        vatAmount,
        totalAmount,
        tableNumber: safeTableNumber,
        deliveryFee,
        deliveryZone: deliveryZoneName,
        scheduledFor: safeScheduledFor,
        status: 'pending',
        paymentMethod,
        paymentStatus,
        transactionId: cleanTrxId,
        gatewayUrl,
        paymentMessage,
        partnerStatus: partnerResult.partnerStatus,
        partnerMode: partnerResult.mode,
        partnerMessage: partnerResult.response?.message || '',
        createdAt,
      },
    });
  } catch (err) {
    console.error('Create order error:', err);
    return res.status(500).json({ error: 'Unable to process order right now.' });
  }
});

async function verifySslcommerzWithServer(valId, expectedOrderCode, expectedTotal, settings) {
  const storeId = settings.sslcommerz_store_id?.trim();
  const storePassword = settings.sslcommerz_store_password?.trim();
  if (!storeId || !storePassword || !valId) {
    return { verified: false, reason: 'Missing gateway credentials or val_id' };
  }
  const sandbox = settings.sslcommerz_sandbox !== '0';
  const base = sandbox
    ? 'https://sandbox.sslcommerz.com/validator/api/validationserverAPI.php'
    : 'https://securepay.sslcommerz.com/validator/api/validationserverAPI.php';
  const url = `${base}?val_id=${encodeURIComponent(valId)}&store_id=${encodeURIComponent(storeId)}&store_passwd=${encodeURIComponent(storePassword)}&format=json`;
  try {
    const res = await fetch(url);
    const data = await res.json().catch(() => ({}));
    const valid =
      res.ok &&
      (data?.status === 'VALID' || data?.status === 'VALIDATED') &&
      String(data?.tran_id || '').toUpperCase() === expectedOrderCode &&
      Math.abs(Number(data?.amount || 0) - Number(expectedTotal || 0)) <= 1;
    return { verified: valid, data };
  } catch {
    return { verified: false, reason: 'Validation request failed' };
  }
}

router.all('/payments/sslcommerz/success/:orderCode', async (req, res) => {
  const db = getDb();
  const orderCode = cleanText(req.params.orderCode, 24).toUpperCase();
  const valId = cleanText(req.body?.val_id || req.query?.val_id || '', 80);
  const trxId = cleanText(req.body?.bank_tran_id || valId || req.query?.tran_id || '', 80);
  const existing = db
    .prepare('SELECT id, total_amount, transaction_id FROM orders WHERE order_code = ?')
    .get(orderCode);

  let nextStatus = 'pending_verification';
  if (existing) {
    const settings = getSettingsMap(db);
    const validation = await verifySslcommerzWithServer(
      valId,
      orderCode,
      existing.total_amount,
      settings
    );
    nextStatus = validation.verified ? 'paid' : 'pending_verification';
    db.prepare(
      'UPDATE orders SET payment_status = ?, transaction_id = ?, payment_response_json = ? WHERE id = ?'
    ).run(
      nextStatus,
      trxId || existing.transaction_id || '',
      JSON.stringify(validation.data || req.body || req.query || {}),
      existing.id
    );
  }
  if (req.headers.accept?.includes('application/json')) {
    return res.json({ ok: true, orderCode, paymentStatus: nextStatus });
  }
  return res.redirect(
    `/track/${encodeURIComponent(orderCode)}?payment=${nextStatus === 'paid' ? 'success' : 'pending'}`
  );
});

router.all('/payments/sslcommerz/fail/:orderCode', (req, res) => {
  const db = getDb();
  const orderCode = String(req.params.orderCode || '').toUpperCase().trim();
  const existing = db.prepare('SELECT id FROM orders WHERE order_code = ?').get(orderCode);
  if (existing) {
    db.prepare('UPDATE orders SET payment_status = ?, payment_response_json = ? WHERE id = ?').run(
      'unpaid',
      JSON.stringify(req.body || req.query || {}),
      existing.id
    );
  }
  if (req.headers.accept?.includes('application/json')) {
    return res.json({ ok: true, orderCode, paymentStatus: 'unpaid' });
  }
  return res.redirect(`/track/${encodeURIComponent(orderCode)}?payment=failed`);
});

router.all('/payments/sslcommerz/cancel/:orderCode', (req, res) => {
  const db = getDb();
  const orderCode = String(req.params.orderCode || '').toUpperCase().trim();
  const existing = db.prepare('SELECT id FROM orders WHERE order_code = ?').get(orderCode);
  if (existing) {
    db.prepare('UPDATE orders SET payment_status = ? WHERE id = ?').run('unpaid', existing.id);
  }
  if (req.headers.accept?.includes('application/json')) {
    return res.json({ ok: true, orderCode, paymentStatus: 'unpaid' });
  }
  return res.redirect(`/track/${encodeURIComponent(orderCode)}?payment=cancelled`);
});

router.post('/payments/sslcommerz/ipn', async (req, res) => {
  const db = getDb();
  const orderCode = cleanText(req.body?.tran_id || req.body?.value_a || '', 24).toUpperCase();
  const valId = cleanText(req.body?.val_id || '', 80);
  const trxId = cleanText(req.body?.bank_tran_id || valId || '', 80);
  if (orderCode) {
    const existing = db
      .prepare('SELECT id, total_amount, transaction_id FROM orders WHERE order_code = ?')
      .get(orderCode);
    if (existing) {
      const settings = getSettingsMap(db);
      const validation = await verifySslcommerzWithServer(
        valId,
        orderCode,
        existing.total_amount,
        settings
      );
      const mapped = validation.verified ? 'paid' : 'pending_verification';
      db.prepare(
        'UPDATE orders SET payment_status = ?, transaction_id = ?, payment_response_json = ? WHERE id = ?'
      ).run(
        mapped,
        trxId || existing.transaction_id || '',
        JSON.stringify(validation.data || req.body || {}),
        existing.id
      );
    }
  }
  return res.json({ ok: true });
});

router.get('/orders/:orderCode', (req, res) => {
  const db = getDb();
  const code = cleanText(req.params.orderCode, 24).toUpperCase();
  if (!/^[A-Z]{2,4}-[A-Z0-9]{4,10}$/.test(code)) {
    return res.status(400).json({ error: 'Invalid order code format.' });
  }
  const row = db
    .prepare(
      'SELECT order_code, customer_name, order_type, channel, notes, items_json, coupon_code, discount_amount, subtotal, service_charge, delivery_fee, delivery_zone, table_number, vat_amount, total_amount, status, payment_method, payment_status, transaction_id, partner_status, created_at FROM orders WHERE order_code = ?'
    )
    .get(code);

  if (!row) {
    return res.status(404).json({ error: 'Order code not found.' });
  }

  return res.json({
    order: {
      ...row,
      items: JSON.parse(row.items_json),
    },
  });
});

router.post('/reservations', (req, res) => {
  const db = getDb();
  const {
    customerName,
    customerPhone,
    customerEmail = '',
    reservationDate,
    reservationTime,
    guests = 2,
    seatingPreference = 'Main Dining Hall',
    occasion = 'Family Dining',
    notes = '',
  } = req.body || {};

  const safeName = cleanText(customerName, 100);
  const safePhone = cleanPhone(customerPhone, 28);
  const safeEmail = cleanText(customerEmail, 160).toLowerCase();
  const safeDate = cleanText(reservationDate, 20);
  const safeTime = cleanText(reservationTime, 10);
  const safeSeating = cleanText(seatingPreference, 60) || 'Main Dining Hall';
  const safeOccasion = cleanText(occasion, 60) || 'Family Dining';
  const safeNotes = cleanMultilineText(notes, 400);

  if (!safeName || safePhone.length < 6) {
    return res.status(400).json({ error: 'Valid name and phone number are required.' });
  }
  if (safeEmail && !isValidEmail(safeEmail)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(safeDate) || !/^\d{2}:\d{2}$/.test(safeTime)) {
    return res.status(400).json({ error: 'Valid reservation date and time are required.' });
  }

  const [hourStr] = safeTime.split(':');
  const hour = Number(hourStr);
  if (Number.isNaN(hour) || hour < 11 || hour > 22) {
    return res.status(400).json({
      error:
        'Six Seasons is open daily from 11:00 AM to 11:00 PM. Please select a slot between 11:00 and 22:30.',
    });
  }

  const bookingCode = generateCode('RES');
  const createdAt = new Date().toISOString();
  const guestCount = Math.max(1, Math.min(120, Number(guests) || 2));

  db.prepare(`
    INSERT INTO reservations (
      booking_code, customer_name, customer_phone, customer_email,
      reservation_date, reservation_time, guests, seating_preference,
      occasion, notes, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirmed', ?)
  `).run(
    bookingCode,
    safeName,
    safePhone,
    safeEmail,
    safeDate,
    safeTime,
    guestCount,
    safeSeating,
    safeOccasion,
    safeNotes,
    createdAt
  );

  return res.status(201).json({
    reservation: {
      bookingCode,
      customerName: safeName,
      reservationDate: safeDate,
      reservationTime: safeTime,
      guests: guestCount,
      seatingPreference: safeSeating,
      occasion: safeOccasion,
      status: 'confirmed',
      createdAt,
    },
  });
});

router.get('/reviews', (_req, res) => {
  const db = getDb();
  const rows = db
    .prepare(
      'SELECT id, customer_name, rating, visit_type, comment, admin_reply, replied_at, is_featured, created_at FROM reviews WHERE is_approved = 1 ORDER BY is_featured DESC, id DESC LIMIT 40'
    )
    .all();

  const stats = db
    .prepare(
      'SELECT COUNT(*) AS total, COALESCE(ROUND(AVG(rating), 1), 5.0) AS average FROM reviews WHERE is_approved = 1'
    )
    .get();

  res.json({ reviews: rows, stats });
});

router.post('/reviews', (req, res) => {
  const db = getDb();
  const { customerName, customerEmail, rating, visitType = 'Dine-In', comment } = req.body || {};

  const safeName = cleanText(customerName, 80);
  const safeEmail = cleanText(customerEmail, 160).toLowerCase();
  const safeVisitType = cleanText(visitType, 40) || 'Dine-In';
  const safeComment = cleanMultilineText(comment, 800);

  if (!safeName) {
    return res.status(400).json({ error: 'Please enter your name.' });
  }
  if (!isValidEmail(safeEmail)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }
  const numericRating = Number(rating);
  if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
    return res.status(400).json({ error: 'Rating must be between 1 and 5 stars.' });
  }
  if (!safeComment || safeComment.length < 5) {
    return res.status(400).json({ error: 'Please write a brief review (at least 5 characters).' });
  }

  const createdAt = new Date().toISOString();
  const info = db
    .prepare(
      'INSERT INTO reviews (customer_name, customer_email, rating, visit_type, comment, is_approved, is_featured, created_at) VALUES (?, ?, ?, ?, ?, 1, 0, ?)'
    )
    .run(safeName, safeEmail, numericRating, safeVisitType, safeComment, createdAt);

  return res.status(201).json({
    review: {
      id: Number(info.lastInsertRowid),
      customer_name: safeName,
      rating: numericRating,
      visit_type: safeVisitType,
      comment: safeComment,
      admin_reply: '',
      replied_at: '',
      is_featured: 0,
      created_at: createdAt,
    },
  });
});

router.post('/contact', (req, res) => {
  const db = getDb();
  const { name, email, phone = '', subject = 'General Inquiry', message } = req.body || {};

  const safeName = cleanText(name, 100);
  const safeEmail = cleanText(email, 160).toLowerCase();
  const safePhone = cleanPhone(phone, 28);
  const safeSubject = cleanText(subject, 120) || 'General Inquiry';
  const safeMessage = cleanMultilineText(message, 1500);

  if (!safeName) {
    return res.status(400).json({ error: 'Your name is required.' });
  }
  if (!isValidEmail(safeEmail)) {
    return res.status(400).json({ error: 'A valid email address is required.' });
  }
  if (!safeMessage) {
    return res.status(400).json({ error: 'Please write your message.' });
  }

  const createdAt = new Date().toISOString();
  const info = db
    .prepare(
      'INSERT INTO contact_messages (name, email, phone, subject, message, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    )
    .run(safeName, safeEmail, safePhone, safeSubject, safeMessage, 'unread', createdAt);

  return res.status(201).json({
    ok: true,
    id: Number(info.lastInsertRowid),
    createdAt,
  });
});

router.post('/memberships/join', (req, res) => {
  const db = getDb();
  const { customerName, customerPhone, customerEmail = '', birthday = '' } = req.body || {};
  const safeName = cleanText(customerName, 100);
  const safePhone = cleanPhone(customerPhone, 28);
  const safeEmail = cleanText(customerEmail, 160).toLowerCase();
  const safeBirthday = cleanText(birthday, 20);

  if (!safeName || safePhone.length < 6) {
    return res.status(400).json({ error: 'Valid name and mobile number are required.' });
  }
  if (safeEmail && !isValidEmail(safeEmail)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }

  const normalizedDigits = safePhone.replace(/[^0-9]/g, '');
  const existing = db
    .prepare('SELECT * FROM memberships WHERE customer_phone = ? OR REPLACE(REPLACE(customer_phone, "+", ""), " ", "") = ?')
    .get(safePhone, normalizedDigits);
  if (existing) {
    return res.json({ member: existing, existing: true });
  }

  const memberCode = generateCode('SS-VIP');
  const createdAt = new Date().toISOString();
  const info = db
    .prepare(
      'INSERT INTO memberships (member_code, customer_name, customer_phone, customer_email, birthday, tier, points, visits, created_at) VALUES (?, ?, ?, ?, ?, ?, 100, 1, ?)'
    )
    .run(memberCode, safeName, safePhone, safeEmail, safeBirthday, 'Silver', createdAt);

  const member = db
    .prepare('SELECT * FROM memberships WHERE id = ?')
    .get(Number(info.lastInsertRowid));
  return res.status(201).json({ member, existing: false });
});

router.get('/memberships/lookup', (req, res) => {
  const db = getDb();
  const q = cleanText(String(req.query.q || ''), 60);
  if (!q) {
    return res.status(400).json({ error: 'Please enter a VIP Member ID or phone number.' });
  }
  const digits = q.replace(/[^0-9]/g, '');
  const member = db
    .prepare(
      'SELECT member_code, customer_name, tier, points, visits, created_at FROM memberships WHERE UPPER(member_code) = ? OR customer_phone = ? OR (? != "" AND REPLACE(REPLACE(customer_phone, "+", ""), " ", "") = ?)'
    )
    .get(q.toUpperCase(), q, digits, digits);
  if (!member) {
    return res.status(404).json({ error: 'No Six Seasons VIP membership found for that ID or phone.' });
  }
  return res.json({ member });
});

export default router;
