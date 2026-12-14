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
