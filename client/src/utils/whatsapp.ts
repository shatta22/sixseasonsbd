import type { CartItem, CouponInfo, MenuItem } from '../types';

export function sanitizeWaPhone(raw: string): string {
  const digits = String(raw || '').replace(/[^\d]/g, '');
  if (!digits) return '8801348285961';
  if (digits.startsWith('01')) return `88${digits}`;
  return digits;
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  return `https://wa.me/${sanitizeWaPhone(phone)}?text=${encodeURIComponent(message)}`;
}

export function buildCartWhatsAppMessage(params: {
  restaurantName: string;
  items: CartItem[];
  subtotal: number;
  discountAmount: number;
  vatAmount: number;
  totalAmount: number;
  appliedCoupon: CouponInfo | null;
  customerName?: string;
  customerPhone?: string;
  deliveryAddress?: string;
}) {
  const lines = [
    `Hello *${params.restaurantName}*! I would like to place an order:`,
    '',
    ...params.items.map(
      (i) =>
        `• ${i.quantity}x #${String(i.itemNumber).padStart(2, '0')} ${i.name} (${i.portionLabel}) — Tk. ${(i.unitPrice * i.quantity).toLocaleString()}${i.note ? ` [Note: ${i.note}]` : ''}`
    ),
    '',
    `Subtotal: Tk. ${params.subtotal.toLocaleString()}`,
  ];

  if (params.discountAmount > 0 && params.appliedCoupon) {
    lines.push(
      `Promo (${params.appliedCoupon.code}): -Tk. ${params.discountAmount.toLocaleString()}`
    );
  }
  lines.push(`Service Charge: Tk. 0`);
  lines.push(`VAT (5%): Tk. ${params.vatAmount.toLocaleString()}`);
  lines.push(`*Total Payable: Tk. ${params.totalAmount.toLocaleString()}*`);

  if (params.customerName || params.customerPhone || params.deliveryAddress) {
    lines.push('');
    if (params.customerName) lines.push(`Name: ${params.customerName}`);
    if (params.customerPhone) lines.push(`Phone: ${params.customerPhone}`);
    if (params.deliveryAddress) lines.push(`Address: ${params.deliveryAddress}`);
  }
  return lines.join('\n');
}

export function buildDishWhatsAppMessage(
  restaurantName: string,
  item: MenuItem,
  portionLabel: string,
  price: number
) {
  return `Hello *${restaurantName}*! I want to order:\n• 1x #${String(item.item_number).padStart(2, '0')} ${item.name} (${portionLabel}) — Tk. ${price.toLocaleString()}\n\nPlease confirm availability & delivery time.`;
}
