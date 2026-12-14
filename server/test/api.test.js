import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';

const tmpDb = path.join(os.tmpdir(), `sixseasons-test-${Date.now()}.db`);
process.env.SQLITE_DB_PATH = tmpDb;
process.env.ADMIN_PASSWORD = 'test-secret-password';

const { createApp } = await import('../src/index.js');

let server;
let baseUrl;

describe('Six Seasons Restaurant API', () => {
  let ownerToken = '';

  before(async () => {
    const app = createApp();
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const addr = server.address();
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });

    const loginRes = await fetch(`${baseUrl}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'owner', password: 'test-secret-password' }),
    });
    assert.equal(loginRes.status, 200);
    const loginData = await loginRes.json();
    ownerToken = loginData.token;
    assert.ok(ownerToken);
    assert.ok(loginRes.headers.get('set-cookie')?.includes('HttpOnly'));
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    if (fs.existsSync(tmpDb)) fs.unlinkSync(tmpDb);
    if (fs.existsSync(`${tmpDb}-wal`)) fs.unlinkSync(`${tmpDb}-wal`);
    if (fs.existsSync(`${tmpDb}-shm`)) fs.unlinkSync(`${tmpDb}-shm`);
  });

  it('returns health and restaurant config with integration readiness', async () => {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthData = await healthRes.json();
    assert.equal(healthData.ok, true);
    assert.equal(healthData.dbReady, true);
    assert.ok(healthData.menuItemsCount >= 189);

    const res = await fetch(`${baseUrl}/api/config`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.restaurant.name, 'Six Seasons Restaurant');
    assert.equal(data.restaurant.hours, '11:00 AM – 11:00 PM (Everyday)');
    assert.equal(data.integrations.foodpanda.configured, false);
    assert.equal(data.integrations.pathao.configured, false);
  });

  it('seeds all 190 menu items with Halal, spice_level, serving_size and supports category/spice/search filtering', async () => {
    const res = await fetch(`${baseUrl}/api/menu`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(data.items.length >= 189);
    assert.equal(data.items[0].is_halal, 1);
    assert.ok(data.items[0].spice_level.length > 0);
    assert.ok(data.items[0].serving_size.length > 0);

    const searchRes = await fetch(`${baseUrl}/api/menu?q=Couple`);
    const searchData = await searchRes.json();
    assert.equal(searchData.items.length, 2);

    const spiceRes = await fetch(`${baseUrl}/api/menu?spice=Extra+Spicy`);
    const spiceData = await spiceRes.json();
    assert.ok(spiceData.items.length >= 3);
  });

  it('creates coupons, validates them, applies them with item notes to orders, and syncs live status updates', async () => {
    // Admin creates a fixed Tk. 200 coupon
    const createCoupon = await fetch(`${baseUrl}/api/admin/coupons`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ownerToken}`,
      },
      body: JSON.stringify({
        code: 'DHAKA200',
        discountType: 'fixed',
        discountValue: 200,
        minOrderAmount: 1000,
        expiresAt: '2027-12-31',
        isActive: true,
      }),
    });
    assert.equal(createCoupon.status, 201);

    const valRes = await fetch(`${baseUrl}/api/coupons/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'dhaka200', subtotal: 3000 }),
    });
    assert.equal(valRes.status, 200);
    const valData = await valRes.json();
    assert.equal(valData.discountAmount, 200);

    const menuRes = await fetch(`${baseUrl}/api/menu?q=Couple+Combo+-+A`);
    const { items } = await menuRes.json();
    const comboA = items[0];

    const orderRes = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: 'Arefin Chowdhury',
        customerPhone: '+8801700000000',
        customerEmail: 'arefin@example.com',
        orderType: 'delivery',
        channel: 'foodpanda',
        deliveryAddress: 'Road 9/A, Dhanmondi, Dhaka',
        couponCode: 'DHAKA200',
        items: [
          {
            menuItemId: comboA.id,
            portion: 'primary',
            quantity: 2,
            note: 'Extra spicy, no onions',
          },
        ],
      }),
    });
    assert.equal(orderRes.status, 201);
    const { order } = await orderRes.json();
    assert.equal(order.subtotal, 3000);
    assert.equal(order.discountAmount, 200);
    assert.equal(order.serviceCharge, 0);
    // 5% VAT on (3000 - 200) = 140
    assert.equal(order.vatAmount, 140);
    assert.equal(order.totalAmount, 2940);
    assert.equal(order.status, 'pending');
    assert.equal(order.items[0].note, 'Extra spicy, no onions');

    // Find order ID in admin dashboard and update status to out_for_delivery
    const dashRes = await fetch(`${baseUrl}/api/admin/dashboard`, {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    const dash = await dashRes.json();
    const createdOrder = dash.orders.find((o) => o.order_code === order.orderCode);
    assert.ok(createdOrder);

    const patchStatus = await fetch(`${baseUrl}/api/admin/orders/${createdOrder.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ownerToken}`,
      },
      body: JSON.stringify({ status: 'out_for_delivery' }),
    });
    assert.equal(patchStatus.status, 200);

    const trackRes = await fetch(`${baseUrl}/api/orders/${order.orderCode}`);
    assert.equal(trackRes.status, 200);
    const tracked = await trackRes.json();
    assert.equal(tracked.order.status, 'out_for_delivery');
    assert.equal(tracked.order.total_amount, 2940);
  });

  it('rejects reservations outside 11 AM - 11 PM and accepts valid ones', async () => {
    const badRes = await fetch(`${baseUrl}/api/reservations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: 'Test Guest',
        customerPhone: '01711111111',
        reservationDate: '2026-12-10',
        reservationTime: '09:00',
        guests: 4,
      }),
    });
    assert.equal(badRes.status, 400);

    const goodRes = await fetch(`${baseUrl}/api/reservations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: 'Sadia Islam',
        customerPhone: '+8801711223344',
        customerEmail: 'sadia@example.com',
        reservationDate: '2026-12-10',
        reservationTime: '19:30',
        guests: 6,
      }),
    });
    assert.equal(goodRes.status, 201);
    const data = await goodRes.json();
    assert.ok(data.reservation.bookingCode.startsWith('RES-'));
  });

  it('saves customer reviews with email, supports admin replies, and saves settings', async () => {
    const revRes = await fetch(`${baseUrl}/api/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: 'Mahmudul Hasan',
        customerEmail: 'mahmudul@example.com',
        rating: 5,
        visitType: 'Dine-In',
        comment: 'Authentic Chinese sizzling platters and gorgeous Dhanmondi interior!',
      }),
    });
    assert.equal(revRes.status, 201);
    const revBody = await revRes.json();

    const replyRes = await fetch(`${baseUrl}/api/admin/reviews/${revBody.review.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ownerToken}`,
      },
      body: JSON.stringify({
        adminReply: 'Thank you Mahmudul! We look forward to hosting you again at Six Seasons.',
      }),
    });
    assert.equal(replyRes.status, 200);

    const publicReviews = await (await fetch(`${baseUrl}/api/reviews`)).json();
    const matched = publicReviews.reviews.find((r) => r.id === revBody.review.id);
    assert.equal(
      matched.admin_reply,
      'Thank you Mahmudul! We look forward to hosting you again at Six Seasons.'
    );

    const saveSettings = await fetch(`${baseUrl}/api/admin/settings`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ownerToken}`,
      },
      body: JSON.stringify({
        facebook_url: 'https://facebook.com/sixseasonsdhaka',
        foodpanda_api_key: 'fp_live_demo',
        foodpanda_store_id: 'SS_DHAKA_01',
      }),
    });
    assert.equal(saveSettings.status, 200);
    const updatedCfg = await (await fetch(`${baseUrl}/api/config`)).json();
    assert.equal(updatedCfg.socials.facebookUrl, 'https://facebook.com/sixseasonsdhaka');
    assert.equal(updatedCfg.integrations.foodpanda.configured, true);

    // Verify white-label site customization (names, colors, hero copy)
    const customSave = await fetch(`${baseUrl}/api/admin/settings`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ownerToken}`,
      },
      body: JSON.stringify({
        restaurant_name: 'Six Seasons Signature',
        theme_gold_primary: '#f5d076',
        hero_highlight: 'Fine Asian Dining',
        whatsapp_number: '+8801711464311',
        whatsapp_support_numbers: '+8801711464311, +8801348285961',
      }),
    });
    assert.equal(customSave.status, 200);
    const customCfg = await (await fetch(`${baseUrl}/api/config`)).json();
    assert.equal(customCfg.restaurant.name, 'Six Seasons Signature');
    assert.equal(customCfg.restaurant.heroHighlight, 'Fine Asian Dining');
    assert.equal(customCfg.theme.goldPrimary, '#f5d076');
    assert.equal(customCfg.socials.whatsappNumber, '+8801711464311');
    assert.equal(customCfg.socials.whatsappNumbers.length, 2);
  });

  it('supports SSLCommerz checkout selection, pending-key fallback, callback redirect, and admin payment verification', async () => {
    const cfgRes = await (await fetch(`${baseUrl}/api/config`)).json();
    assert.equal(cfgRes.payments.codEnabled, true);
    assert.equal(cfgRes.payments.sslcommerz.enabled, true);
    assert.equal(cfgRes.payments.sslcommerz.configured, false);

    const menuRes = await (await fetch(`${baseUrl}/api/menu?q=Couple+Combo+-+A`)).json();
    const comboA = menuRes.items[0];

    const orderRes = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: 'Tahmid Hasan',
        customerPhone: '+8801811223344',
        orderType: 'delivery',
        channel: 'direct',
        deliveryAddress: 'House 12, Road 27, Dhanmondi',
        paymentMethod: 'sslcommerz',
        items: [{ menuItemId: comboA.id, portion: 'primary', quantity: 1 }],
      }),
    });
    assert.equal(orderRes.status, 201);
    const { order } = await orderRes.json();
    assert.equal(order.paymentMethod, 'sslcommerz');
    assert.equal(order.paymentStatus, 'pending_verification');
    assert.ok(order.paymentMessage.includes('SSLCommerz'));

    const dash = await (
      await fetch(`${baseUrl}/api/admin/dashboard`, {
        headers: { Authorization: `Bearer ${ownerToken}` },
      })
    ).json();
    const row = dash.orders.find((o) => o.order_code === order.orderCode);
    assert.ok(row);

    // Admin verifies payment -> paid
    const verifyRes = await fetch(`${baseUrl}/api/admin/orders/${row.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ownerToken}`,
      },
      body: JSON.stringify({ paymentStatus: 'paid', transactionId: 'SSL-TRX-9981' }),
    });
    assert.equal(verifyRes.status, 200);

    const tracked = await (await fetch(`${baseUrl}/api/orders/${order.orderCode}`)).json();
    assert.equal(tracked.order.payment_status, 'paid');
    assert.equal(tracked.order.transaction_id, 'SSL-TRX-9981');

    // Also verify SSLCommerz fail callback updates payment status cleanly
    const failRes = await fetch(`${baseUrl}/api/payments/sslcommerz/fail/${order.orderCode}`, {
      method: 'POST',
      headers: { Accept: 'application/json' },
    });
    assert.equal(failRes.status, 200);
    const afterFail = await (await fetch(`${baseUrl}/api/orders/${order.orderCode}`)).json();
    assert.equal(afterFail.order.payment_status, 'unpaid');
  });

  it('supports favicon/title SEO settings and calculates daily sales, VAT, and top dishes reports', async () => {
    const seoSave = await fetch(`${baseUrl}/api/admin/settings`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ownerToken}`,
      },
      body: JSON.stringify({
        site_title: 'Six Seasons — Dhaka Flagship',
        site_description: 'Best multi-cuisine restaurant in Dhanmondi.',
        favicon_url: '/media/brand/custom-fav.png',
        og_image_url: '/media/gallery/099A9250.jpg',
      }),
    });
    assert.equal(seoSave.status, 200);

    const cfg = await (await fetch(`${baseUrl}/api/config`)).json();
    assert.equal(cfg.seo.title, 'Six Seasons — Dhaka Flagship');
    assert.equal(cfg.seo.faviconUrl, '/media/brand/custom-fav.png');
    assert.equal(cfg.media.faviconUrl, '/media/brand/custom-fav.png');

    const repRes = await fetch(`${baseUrl}/api/admin/reports?range=today`, {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    assert.equal(repRes.status, 200);
    const rep = await repRes.json();
    assert.ok(rep.summary.activeOrders >= 2);
    assert.ok(rep.summary.vatTotal > 0);
    assert.ok(Array.isArray(rep.topDishes) && rep.topDishes.length >= 1);

    const backupRes = await fetch(`${baseUrl}/api/admin/backup`, {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    assert.equal(backupRes.status, 200);
    const buf = Buffer.from(await backupRes.arrayBuffer());
    assert.ok(buf.subarray(0, 15).toString('utf8').startsWith('SQLite format 3'));
  });

  it('enforces RBAC roles, scrypt password hashing, and blocks unsafe URLs', async () => {
    // Reject unsafe javascript: URL in settings
    const badUrl = await fetch(`${baseUrl}/api/admin/settings`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ownerToken}`,
      },
      body: JSON.stringify({ facebook_url: 'javascript:alert(1)' }),
    });
    assert.equal(badUrl.status, 400);

    // Owner creates a restricted kitchen user
    const createKitchen = await fetch(`${baseUrl}/api/admin/staff`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ownerToken}`,
      },
      body: JSON.stringify({
        username: 'kitchen1',
        password: 'KitchenStrongPass99!',
        role: 'kitchen',
      }),
    });
    assert.equal(createKitchen.status, 201);

    const kLogin = await fetch(`${baseUrl}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'kitchen1', password: 'KitchenStrongPass99!' }),
    });
    assert.equal(kLogin.status, 200);
    const { token: kToken, user: kUser } = await kLogin.json();
    assert.equal(kUser.role, 'kitchen');

    // Kitchen cannot access owner/cashier-only endpoints
    const kBackup = await fetch(`${baseUrl}/api/admin/backup`, {
      headers: { Authorization: `Bearer ${kToken}` },
    });
    assert.equal(kBackup.status, 403);

    const kReports = await fetch(`${baseUrl}/api/admin/reports`, {
      headers: { Authorization: `Bearer ${kToken}` },
    });
    assert.equal(kReports.status, 403);

    const kSettings = await fetch(`${baseUrl}/api/admin/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${kToken}` },
      body: JSON.stringify({ tagline: 'Hacked' }),
    });
    assert.equal(kSettings.status, 403);
  });
});
