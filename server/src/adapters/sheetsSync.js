import { getDb, getSettingsMap } from '../db/database.js';
import { isSafeAssetUrl } from '../utils/sanitize.js';

export function getDhakaDateString(offsetDays = 0, baseMs = Date.now()) {
  const dhakaMs = baseMs + 6 * 60 * 60 * 1000 + offsetDays * 86400000;
  return new Date(dhakaMs).toISOString().slice(0, 10);
}

export function getDhakaHourMinute(baseMs = Date.now()) {
  const d = new Date(baseMs + 6 * 60 * 60 * 1000);
  return { hour: d.getUTCHours(), minute: d.getUTCMinutes() };
}

function toDhakaDateString(isoDate) {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return '';
  return new Date(d.getTime() + 6 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export function buildDailySummaryRow(db, dateDhaka = getDhakaDateString()) {
  const allOrders = db.prepare('SELECT * FROM orders ORDER BY id DESC').all();
  const dayOrders = allOrders.filter((o) => toDhakaDateString(o.created_at) === dateDhaka);
  const activeOrders = dayOrders.filter((o) => o.status !== 'cancelled');
  const cancelledOrders = dayOrders.filter((o) => o.status === 'cancelled');

  let grossSubtotal = 0;
  let totalDiscount = 0;
  let vatTotal = 0;
  let grandTotal = 0;
  let paidAmount = 0;
  let unpaidAmount = 0;
  let cashTotal = 0;
  let sslcommerzTotal = 0;
  let bkashTotal = 0;
  let nagadTotal = 0;
  const dishQty = new Map();

  for (const o of activeOrders) {
    const sub = Number(o.subtotal || 0);
    const disc = Number(o.discount_amount || 0);
    const vat = Number(o.vat_amount || 0);
    const tot = Number(o.total_amount || 0);

    grossSubtotal += sub;
    totalDiscount += disc;
    vatTotal += vat;
    grandTotal += tot;

    if (o.payment_status === 'paid') paidAmount += tot;
    else if (o.payment_status !== 'refunded') unpaidAmount += tot;

    const pm = o.payment_method || 'cod';
    if (pm === 'sslcommerz') sslcommerzTotal += tot;
    else if (pm === 'bkash_manual') bkashTotal += tot;
    else if (pm === 'nagad_manual') nagadTotal += tot;
    else cashTotal += tot;

    try {
      const items = JSON.parse(o.items_json || '[]');
      for (const it of items) {
        const name = String(it.name || '').trim();
        if (!name) continue;
        dishQty.set(name, (dishQty.get(name) || 0) + Number(it.quantity || 1));
      }
    } catch {
      // ignore malformed JSON
    }
  }

  let topDish = '—';
  let topQty = 0;
  for (const [name, qty] of dishQty.entries()) {
    if (qty > topQty) {
      topQty = qty;
      topDish = `${name} (${qty})`;
    }
  }

  return {
    date: dateDhaka,
    totalOrders: dayOrders.length,
    activeOrders: activeOrders.length,
    completedOrders: activeOrders.filter((o) => o.status === 'completed').length,
    cancelledOrders: cancelledOrders.length,
    grossSubtotal: Math.round(grossSubtotal),
    totalDiscount: Math.round(totalDiscount),
    vatTotal: Math.round(vatTotal),
    grandTotal: Math.round(grandTotal),
    paidAmount: Math.round(paidAmount),
    unpaidAmount: Math.round(unpaidAmount),
    cashTotal: Math.round(cashTotal),
    sslcommerzTotal: Math.round(sslcommerzTotal),
    bkashTotal: Math.round(bkashTotal),
    nagadTotal: Math.round(nagadTotal),
    topDish,
    syncedAt: new Date().toISOString(),
  };
}

function isValidSheetsUrl(url) {
  const trimmed = String(url || '').trim();
  return Boolean(trimmed && isSafeAssetUrl(trimmed, false) && /^https?:\/\//i.test(trimmed));
}

async function postToSheets(url, payload, secretHeader = '') {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(secretHeader ? { 'X-Sheets-Secret': secretHeader } : {}),
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    return { ok: res.ok, status: res.status };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Network error' };
  } finally {
    clearTimeout(timer);
  }
}

export async function syncDailySummaryToSheets(db = getDb(), dateDhaka = getDhakaDateString()) {
  const settings = getSettingsMap(db);
  const url = String(settings.sheets_webhook_url || '').trim();
  if (!isValidSheetsUrl(url)) {
    return { synced: false, reason: 'Google Sheets / Excel webhook URL not configured.' };
  }
  const summary = buildDailySummaryRow(db, dateDhaka);
  const res = await postToSheets(
    url,
    {
      mode: 'daily_summary',
      restaurant: settings.restaurant_name || 'Six Seasons Restaurant',
      summary,
    },
    String(settings.sheets_secret || '').trim()
  );

  const upsert = db.prepare(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
  );
  if (res.ok) {
    upsert.run('sheets_last_synced_date', dateDhaka);
    upsert.run('sheets_last_sync_status', `OK (${new Date().toISOString()})`);
    return { synced: true, date: dateDhaka, summary };
  }
  upsert.run(
    'sheets_last_sync_status',
    `FAILED (${res.status || res.error || 'unknown'})`
  );
  return { synced: false, reason: res.error || `HTTP ${res.status}`, date: dateDhaka };
}

export async function syncOrderRowToSheets(db, order) {
  const settings = getSettingsMap(db);
  const url = String(settings.sheets_webhook_url || '').trim();
  if (!isValidSheetsUrl(url) || settings.sheets_sync_each_order !== '1') {
    return { synced: false, skipped: true };
  }
  return postToSheets(
    url,
    {
      mode: 'order_row',
      restaurant: settings.restaurant_name || 'Six Seasons Restaurant',
      order,
    },
    String(settings.sheets_secret || '').trim()
  );
}

let schedulerTimer = null;

export function startDailySheetsScheduler() {
  if (schedulerTimer || process.env.NODE_ENV === 'test') return;

  const checkAndSync = async () => {
    try {
      const db = getDb();
      const settings = getSettingsMap(db);
      if (settings.sheets_auto_sync === '0') return;
      if (!isValidSheetsUrl(settings.sheets_webhook_url)) return;

      const today = getDhakaDateString(0);
      const yesterday = getDhakaDateString(-1);
      const lastSynced = String(settings.sheets_last_synced_date || '');
      const { hour, minute } = getDhakaHourMinute();

      // After 23:10 Dhaka time (post-closing), sync today's final summary once
      if ((hour > 23 || (hour === 23 && minute >= 10)) && lastSynced !== today) {
        await syncDailySummaryToSheets(db, today);
      } else if (lastSynced && lastSynced < yesterday) {
        // Catch up yesterday if server was offline overnight
        await syncDailySummaryToSheets(db, yesterday);
      }
    } catch {
      // Never crash background scheduler
    }
  };

  // Check every 15 minutes
  schedulerTimer = setInterval(() => {
    void checkAndSync();
  }, 15 * 60 * 1000);
  schedulerTimer.unref();
}
