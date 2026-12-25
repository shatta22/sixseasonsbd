import type { MenuItem } from '../types';

export const SIX_SEASONS_CREST_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="38" height="38" aria-hidden="true"><polygon points="32,3 59,18 59,46 32,61 5,46 5,18" fill="none" stroke="currentColor" stroke-width="3"/><text x="32" y="42" text-anchor="middle" fill="currentColor" font-family="Georgia,serif" font-weight="bold" font-size="30">6</text></svg>`;

export interface PrintableOrder {
  order_code: string;
  customer_name: string;
  customer_phone: string;
  order_type: string;
  channel: string;
  delivery_address: string;
  notes?: string;
  coupon_code?: string;
  discount_amount?: number;
  subtotal: number;
  service_charge?: number;
  vat_amount: number;
  total_amount: number;
  status: string;
  payment_method?: string;
  payment_status?: string;
  transaction_id?: string;
  created_at: string;
  items: Array<{
    itemNumber?: number;
    name: string;
    quantity: number;
    portionLabel: string;
    note?: string;
    unitPrice?: number;
    lineTotal?: number;
  }>;
}

export interface PrintableRestaurantMeta {
  name: string;
  bengaliName?: string;
  address: string;
  hotlines: string[];
  hours: string;
}

function escapeHtml(raw: unknown): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function printHtmlViaIframe(html: string) {
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    return;
  }
  doc.open();
  doc.write(html);
  doc.close();

  const trigger = () => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      window.setTimeout(() => {
        if (iframe.parentNode) {
          iframe.parentNode.removeChild(iframe);
        }
      }, 1500);
    }
  };

  if (doc.readyState === 'complete') {
    window.setTimeout(trigger, 150);
  } else {
    iframe.onload = () => window.setTimeout(trigger, 150);
  }
}

export function printKitchenKOT(order: PrintableOrder, restaurant: PrintableRestaurantMeta) {
  const timeStr = new Date(order.created_at).toLocaleString();
  const itemsHtml = order.items
    .map(
      (it) => `
      <tr>
        <td style="padding:6px 0;font-weight:700;font-size:14px;vertical-align:top;">${it.quantity}x</td>
        <td style="padding:6px 0 6px 6px;">
          <div style="font-weight:700;font-size:13px;">${
            it.itemNumber ? `#${String(it.itemNumber).padStart(2, '0')} ` : ''
          }${escapeHtml(it.name)}</div>
          <div style="font-size:11px;color:#333;">Portion: ${escapeHtml(it.portionLabel)}</div>
          ${
            it.note
              ? `<div style="margin-top:2px;padding:2px 5px;border:1px dashed #000;font-size:11px;font-weight:700;">NOTE: ${escapeHtml(it.note)}</div>`
              : ''
          }
        </td>
      </tr>`
    )
    .join('');

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>KOT ${escapeHtml(order.order_code)}</title>
  <style>
    @page { size: 80mm auto; margin: 3mm; }
    body { font-family: 'Courier New', monospace; width: 72mm; margin: 0 auto; color: #000; font-size: 12px; line-height: 1.35; }
    .center { text-align: center; }
    .divider { border-top: 1px dashed #000; margin: 6px 0; }
    table { width: 100%; border-collapse: collapse; }
  </style>
</head>
<body>
  <div class="center">
    <div style="font-size:15px;font-weight:700;letter-spacing:1px;">KITCHEN ORDER TICKET</div>
    <div style="font-size:12px;font-weight:700;">${escapeHtml(restaurant.name)}</div>
    <div style="font-size:18px;font-weight:700;margin-top:4px;border:2px solid #000;display:inline-block;padding:2px 10px;">
      ${escapeHtml(order.order_code)}
    </div>
  </div>
  <div class="divider"></div>
  <div><strong>Type:</strong> ${escapeHtml(order.order_type.toUpperCase())} (${escapeHtml(order.channel.toUpperCase())})</div>
  <div><strong>Guest:</strong> ${escapeHtml(order.customer_name)}</div>
  <div><strong>Time:</strong> ${escapeHtml(timeStr)}</div>
  ${
    order.notes
      ? `<div style="margin-top:4px;padding:4px;border:1px solid #000;font-weight:700;">ORDER NOTE: ${escapeHtml(order.notes)}</div>`
      : ''
  }
  <div class="divider"></div>
  <table>${itemsHtml}</table>
  <div class="divider"></div>
  <div class="center" style="font-size:11px;font-weight:700;">*** HALAL FRESH PREPARATION ***</div>
</body>
</html>`;

  printHtmlViaIframe(html);
}

export function printCustomerReceipt80mm(
  order: PrintableOrder,
  restaurant: PrintableRestaurantMeta
) {
  const timeStr = new Date(order.created_at).toLocaleString();
  const paymentLabel =
    order.payment_method === 'sslcommerz'
      ? 'SSLCommerz Online'
      : order.payment_method === 'bkash_manual'
        ? 'bKash'
        : order.payment_method === 'nagad_manual'
          ? 'Nagad'
          : 'Cash / Counter';

  const itemsHtml = order.items
    .map((it) => {
      const lineTotal =
        it.lineTotal ?? (it.unitPrice ? Number(it.unitPrice) * Number(it.quantity) : 0);
      return `
      <tr>
        <td style="padding:4px 0;">
          <div style="font-weight:600;">${escapeHtml(it.name)}</div>
          <div style="font-size:10px;color:#333;">${it.quantity} x ${escapeHtml(it.portionLabel)}</div>
        </td>
        <td style="padding:4px 0;text-align:right;vertical-align:top;font-weight:600;">
          Tk.${Number(lineTotal).toLocaleString()}
        </td>
      </tr>`;
    })
    .join('');

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Receipt ${escapeHtml(order.order_code)}</title>
  <style>
    @page { size: 80mm auto; margin: 3mm; }
    body { font-family: Arial, Helvetica, sans-serif; width: 72mm; margin: 0 auto; color: #000; font-size: 11px; line-height: 1.4; }
    .center { text-align: center; }
    .divider { border-top: 1px dashed #000; margin: 6px 0; }
    table { width: 100%; border-collapse: collapse; }
    .row { display: flex; justify-content: space-between; margin: 2px 0; }
  </style>
</head>
<body>
  <div class="center">
    <div style="margin:0 auto 4px;color:#000;">${SIX_SEASONS_CREST_SVG}</div>
    <div style="font-size:15px;font-weight:700;">${escapeHtml(restaurant.name)}</div>
    ${restaurant.bengaliName ? `<div style="font-size:11px;">${escapeHtml(restaurant.bengaliName)}</div>` : ''}
    <div style="font-size:10px;margin-top:2px;">${escapeHtml(restaurant.address)}</div>
    <div style="font-size:10px;">Hotline: ${escapeHtml(restaurant.hotlines[0] || '+88 01348 285961')}</div>
  </div>
  <div class="divider"></div>
  <div class="row"><span><strong>Bill No:</strong> ${escapeHtml(order.order_code)}</span><span>${escapeHtml(order.order_type.toUpperCase())}</span></div>
  <div><strong>Customer:</strong> ${escapeHtml(order.customer_name)} (${escapeHtml(order.customer_phone)})</div>
  ${order.delivery_address ? `<div style="font-size:10px;"><strong>Addr:</strong> ${escapeHtml(order.delivery_address)}</div>` : ''}
  <div style="font-size:10px;"><strong>Date:</strong> ${escapeHtml(timeStr)}</div>
  <div class="divider"></div>
  <table>${itemsHtml}</table>
  <div class="divider"></div>
  <div class="row"><span>Subtotal</span><span>Tk. ${Number(order.subtotal).toLocaleString()}</span></div>
  ${
    Number(order.discount_amount || 0) > 0
      ? `<div class="row"><span>Coupon (${escapeHtml(order.coupon_code)})</span><span>-Tk. ${Number(order.discount_amount).toLocaleString()}</span></div>`
      : ''
  }
  <div class="row"><span>Service Charge (0%)</span><span>Tk. ${Number(order.service_charge || 0).toLocaleString()}</span></div>
  <div class="row"><span>VAT (5%)</span><span>Tk. ${Number(order.vat_amount).toLocaleString()}</span></div>
  <div class="divider"></div>
  <div class="row" style="font-size:14px;font-weight:700;">
    <span>TOTAL PAYABLE</span>
    <span>Tk. ${Number(order.total_amount).toLocaleString()}</span>
  </div>
  <div class="divider"></div>
  <div class="row"><span>Payment: ${escapeHtml(paymentLabel)}</span><span><strong>${escapeHtml((order.payment_status || 'unpaid').replace('_', ' ').toUpperCase())}</strong></span></div>
  ${order.transaction_id ? `<div style="font-size:10px;">TrxID: ${escapeHtml(order.transaction_id)}</div>` : ''}
  <div class="divider"></div>
  <div class="center" style="font-size:10px;">
    Thank you for dining with ${escapeHtml(restaurant.name)}!<br/>
    Fresh Food &amp; Quality Service · Open ${escapeHtml(restaurant.hours)}
  </div>
</body>
</html>`;

  printHtmlViaIframe(html);
}

export function printMenuPdf(items: MenuItem[], restaurant: PrintableRestaurantMeta) {
  const grouped = new Map<string, MenuItem[]>();
  for (const item of items) {
    if (item.is_available === 0) continue;
    const list = grouped.get(item.category) || [];
    list.push(item);
    grouped.set(item.category, list);
  }

  const sectionsHtml = Array.from(grouped.entries())
    .map(
      ([category, list]) => `
      <section style="break-inside:avoid-page;margin-bottom:18px;">
        <h2 style="font-family:Georgia,serif;font-size:16px;color:#2B050B;border-bottom:1.5px solid #9A6B1F;padding-bottom:4px;margin:0 0 8px;">${escapeHtml(category)}</h2>
        <table style="width:100%;border-collapse:collapse;font-size:11px;">
          ${list
            .map(
              (m) => `
            <tr style="border-bottom:1px dotted #d7c7aa;">
              <td style="padding:5px 6px 5px 0;vertical-align:top;">
                <strong style="color:#2B050B;">#${String(m.item_number).padStart(2, '0')} ${escapeHtml(m.name)}</strong>
                <span style="font-size:9px;color:#9A6B1F;margin-left:6px;">${m.is_halal ? 'Halal' : ''} · ${escapeHtml(m.spice_level)} · ${escapeHtml(m.serving_size)}</span>
                ${m.description ? `<div style="font-size:10px;color:#4a3538;margin-top:1px;">${escapeHtml(m.description)}</div>` : ''}
              </td>
              <td style="padding:5px 0;text-align:right;white-space:nowrap;vertical-align:top;font-weight:700;color:#2B050B;">
                Tk. ${Number(m.price_primary).toLocaleString()}
                ${m.price_secondary != null ? `<div style="font-size:9px;font-weight:500;color:#6e4f1d;">${escapeHtml(m.label_secondary || 'Half')}: Tk. ${Number(m.price_secondary).toLocaleString()}</div>` : ''}
              </td>
            </tr>`
            )
            .join('')}
        </table>
      </section>`
    )
    .join('');

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(restaurant.name)} — Print Menu</title>
  <style>
    @page { size: A4; margin: 14mm; }
    body { font-family: Arial, Helvetica, sans-serif; color: #2B050B; background: #fff; line-height: 1.4; }
  </style>
</head>
<body>
  <header style="text-align:center;border-bottom:2px solid #9A6B1F;padding-bottom:10px;margin-bottom:16px;">
    <div style="color:#9A6B1F;">${SIX_SEASONS_CREST_SVG}</div>
    <h1 style="font-family:Georgia,serif;font-size:24px;margin:4px 0 2px;color:#2B050B;">${escapeHtml(restaurant.name)}</h1>
    ${restaurant.bengaliName ? `<div style="font-size:13px;color:#9A6B1F;">${escapeHtml(restaurant.bengaliName)}</div>` : ''}
    <div style="font-size:11px;color:#4a3538;margin-top:4px;">${escapeHtml(restaurant.address)} · ${escapeHtml(restaurant.hours)}</div>
    <div style="font-size:10px;color:#9A6B1F;margin-top:2px;">100% Halal · No Service Charge · 5% VAT Applicable · Hotline: ${escapeHtml(restaurant.hotlines[0] || '+88 01348 285961')}</div>
  </header>
  ${sectionsHtml}
</body>
</html>`;

  printHtmlViaIframe(html);
}

export interface PhotoPdfEntry {
  page: string;
  title: string;
  caption?: string;
  url: string;
}

export function printAllPhotosPdf(
  photos: PhotoPdfEntry[],
  restaurant: PrintableRestaurantMeta
) {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const resolveUrl = (u: string) =>
    /^https?:\/\//i.test(u) || u.startsWith('data:')
      ? u
      : `${origin}${u.startsWith('/') ? u : `/${u}`}`;

  const cardsHtml = photos
    .filter((p) => Boolean(p.url))
    .map(
      (p) => `
      <div style="break-inside:avoid;border:1px solid #d7c7aa;border-radius:12px;padding:10px;background:#fff;margin-bottom:14px;">
        <div style="font-size:10px;text-transform:uppercase;letter-spacing:0.12em;color:#9A6B1F;font-weight:700;margin-bottom:4px;">${escapeHtml(p.page)}</div>
        <img src="${escapeHtml(resolveUrl(p.url))}" alt="${escapeHtml(p.title)}" style="width:100%;max-height:220px;object-fit:cover;border-radius:8px;background:#190408;" />
        <div style="font-family:Georgia,serif;font-size:14px;font-weight:700;color:#2B050B;margin-top:6px;">${escapeHtml(p.title)}</div>
        ${p.caption ? `<div style="font-size:11px;color:#4a3538;margin-top:2px;">${escapeHtml(p.caption)}</div>` : ''}
      </div>`
    )
    .join('');

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(restaurant.name)} — All Pages Photo Lookbook</title>
  <style>
    @page { size: A4; margin: 14mm; }
    body { font-family: Arial, Helvetica, sans-serif; color: #2B050B; background: #fff; line-height: 1.4; }
    .grid { column-count: 2; column-gap: 14px; }
  </style>
</head>
<body>
  <header style="text-align:center;border-bottom:2px solid #9A6B1F;padding-bottom:10px;margin-bottom:16px;">
    <div style="color:#9A6B1F;">${SIX_SEASONS_CREST_SVG}</div>
    <h1 style="font-family:Georgia,serif;font-size:22px;margin:4px 0 2px;color:#2B050B;">${escapeHtml(restaurant.name)} — Complete Venue &amp; Pages Photo Lookbook</h1>
    <div style="font-size:11px;color:#4a3538;">${escapeHtml(restaurant.address)} · ${escapeHtml(restaurant.hours)} · Hotline: ${escapeHtml(restaurant.hotlines[0] || '+88 01348 285961')}</div>
  </header>
  <div class="grid">${cardsHtml}</div>
</body>
</html>`;

  printHtmlViaIframe(html);
}
