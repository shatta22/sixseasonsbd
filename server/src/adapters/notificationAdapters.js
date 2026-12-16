import { isSafeAssetUrl } from '../utils/sanitize.js';

function isValidWebhookUrl(url) {
  const trimmed = String(url || '').trim();
  if (!trimmed) return false;
  if (!isSafeAssetUrl(trimmed, false)) return false;
  return /^https?:\/\//i.test(trimmed);
}

async function postJsonWebhook(url, payload, extraHeaders = {}) {
  if (!isValidWebhookUrl(url)) return { sent: false, reason: 'not_configured' };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5500);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...extraHeaders,
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    return { sent: res.ok, status: res.status };
  } catch (err) {
    return { sent: false, reason: err instanceof Error ? err.message : 'network_error' };
  } finally {
    clearTimeout(timer);
  }
}

export function formatChefTicketText(order) {
  const when = order.scheduledFor ? `Scheduled: ${order.scheduledFor}` : 'ASAP (Make Now)';
  const where =
    order.orderType === 'dine_in' && order.tableNumber
      ? `Table ${order.tableNumber}`
      : order.orderType.toUpperCase();
  const lines = (order.items || []).map(
    (it) =>
      `• ${it.quantity}x ${it.name} (${it.portionLabel})${it.note ? ` [NOTE: ${it.note}]` : ''}`
  );
  return [
    `NEW ORDER ${order.orderCode} — ${where}`,
    when,
    ...lines,
    order.notes ? `Order Note: ${order.notes}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

export async function dispatchOrderNotifications(order, settings, originUrl = '') {
  const orderWebhook = String(settings.order_webhook_url || '').trim();
  const chefWebhook = String(settings.chef_webhook_url || '').trim();
  const smsApiKey = String(settings.sms_api_key || '').trim();
  const trackUrl = originUrl ? `${originUrl}/order?track=${encodeURIComponent(order.orderCode)}` : '';

  const tasks = [];

  if (isValidWebhookUrl(orderWebhook)) {
    const smsText = `Six Seasons: Order ${order.orderCode} received! Total Tk. ${Math.round(
      Number(order.totalAmount || 0)
    ).toLocaleString()}${order.scheduledFor ? ` (${order.scheduledFor})` : ''}.${
      trackUrl ? ` Track: ${trackUrl}` : ''
    }`;
    tasks.push(
      postJsonWebhook(
        orderWebhook,
        {
          event: 'order.created',
          restaurant: settings.restaurant_name || 'Six Seasons Restaurant',
          orderCode: order.orderCode,
          customerName: order.customerName,
          customerPhone: order.customerPhone,
          orderType: order.orderType,
          tableNumber: order.tableNumber || '',
          scheduledFor: order.scheduledFor || 'ASAP',
          totalAmount: order.totalAmount,
          paymentMethod: order.paymentMethod,
          trackingUrl: trackUrl,
          smsText,
          items: order.items,
        },
        smsApiKey ? { 'X-API-Key': smsApiKey } : {}
      )
    );
  }

  if (isValidWebhookUrl(chefWebhook)) {
    const kitchenText = formatChefTicketText(order);
    tasks.push(
      postJsonWebhook(chefWebhook, {
        event: 'chef.new_order',
        orderCode: order.orderCode,
        orderType: order.orderType,
        tableNumber: order.tableNumber || '',
        scheduledFor: order.scheduledFor || 'ASAP',
        items: order.items,
        notes: order.notes || '',
        // Compatible with Slack/Discord/n8n/Make/Telegram bridges
        text: kitchenText,
        kitchenText,
      })
    );
  }

  if (tasks.length === 0) return [];
  return Promise.allSettled(tasks);
}

export async function dispatchOrderStatusNotification(order, newStatus, settings) {
  const orderWebhook = String(settings.order_webhook_url || '').trim();
  if (!isValidWebhookUrl(orderWebhook)) return { sent: false, reason: 'not_configured' };
  const smsApiKey = String(settings.sms_api_key || '').trim();
  const statusLabels = {
    preparing: 'is now being prepared in our kitchen',
    ready: 'is ready for pickup/serving',
    out_for_delivery: 'is out for delivery',
    completed: 'has been delivered/completed. Thank you!',
    cancelled: 'was cancelled. Please contact us if you need help.',
  };
  const phrase = statusLabels[newStatus] || `status updated to ${newStatus}`;
  return postJsonWebhook(
    orderWebhook,
    {
      event: 'order.status_updated',
      restaurant: settings.restaurant_name || 'Six Seasons Restaurant',
      orderCode: order.order_code,
      customerName: order.customer_name,
      customerPhone: order.customer_phone,
      status: newStatus,
      smsText: `Six Seasons: Your order ${order.order_code} ${phrase}`,
    },
    smsApiKey ? { 'X-API-Key': smsApiKey } : {}
  );
}
