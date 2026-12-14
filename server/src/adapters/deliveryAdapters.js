import { getSettingsMap } from '../db/database.js';

export function getIntegrationReadiness(settings = getSettingsMap()) {
  const foodpandaReady = Boolean(
    settings.foodpanda_api_key?.trim() && settings.foodpanda_store_id?.trim()
  );
  const pathaoReady = Boolean(
    settings.pathao_client_id?.trim() &&
      settings.pathao_client_secret?.trim() &&
      settings.pathao_store_id?.trim()
  );

  return {
    foodpanda: {
      configured: foodpandaReady,
      hasStoreUrl: Boolean(settings.foodpanda_store_url?.trim()),
      storeUrl: settings.foodpanda_store_url?.trim() || '',
    },
    pathao: {
      configured: pathaoReady,
      hasStoreUrl: Boolean(settings.pathao_store_url?.trim()),
      storeUrl: settings.pathao_store_url?.trim() || '',
    },
  };
}

export async function dispatchPartnerOrder(channel, orderRecord, settings = getSettingsMap()) {
  if (channel === 'foodpanda') {
    return dispatchFoodpandaOrder(orderRecord, settings);
  }
  if (channel === 'pathao') {
    return dispatchPathaoOrder(orderRecord, settings);
  }
  return {
    mode: 'direct',
    partnerStatus: 'direct_kitchen_received',
    payload: { orderCode: orderRecord.orderCode, channel: 'direct' },
    response: { ok: true, message: 'Received directly by Six Seasons kitchen.' },
  };
}

async function dispatchFoodpandaOrder(order, settings) {
  const apiKey = settings.foodpanda_api_key?.trim();
  const storeId = settings.foodpanda_store_id?.trim();
  const baseUrl = (settings.foodpanda_api_base_url || 'https://api.foodpanda.com/v1').replace(/\/$/, '');

  const payload = {
    vendorCode: storeId || 'PENDING_FOODPANDA_STORE_ID',
    externalOrderId: order.orderCode,
    currency: 'BDT',
    customer: {
      name: order.customerName,
      phone: order.customerPhone,
      email: order.customerEmail || undefined,
    },
    fulfillmentType: order.orderType === 'pickup' ? 'PICKUP' : 'DELIVERY',
    deliveryAddress: order.deliveryAddress || 'Dhanmondi, Dhaka-1209',
    items: order.items.map((item) => ({
      sku: `SS-${String(item.itemNumber).padStart(3, '0')}`,
      name: `${item.name} (${item.portionLabel})`,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      totalPrice: item.lineTotal,
    })),
    pricing: {
      subtotal: order.subtotal,
      serviceCharge: 0,
      vat: order.vatAmount,
      total: order.totalAmount,
    },
    comments: order.notes || '',
  };

  if (!apiKey || !storeId) {
    return {
      mode: 'pending_key',
      partnerStatus: 'queued_local_pending_api_key',
      payload,
      response: {
        queuedLocally: true,
        message:
          'Foodpanda API key not set yet. Order saved in Six Seasons database and queued with Foodpanda-ready payload.',
      },
    };
  }

  try {
    const res = await fetch(`${baseUrl}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({ statusCode: res.status }));
    if (!res.ok) {
      return {
        mode: 'api_error_fallback',
        partnerStatus: 'fallback_local_kitchen',
        payload,
        response: { status: res.status, error: data },
      };
    }
    return {
      mode: 'live_api',
      partnerStatus: 'dispatched_to_foodpanda',
      payload,
      response: data,
    };
  } catch (err) {
    return {
      mode: 'network_fallback',
      partnerStatus: 'fallback_local_kitchen',
      payload,
      response: { error: err.message },
    };
  }
}

async function dispatchPathaoOrder(order, settings) {
  const clientId = settings.pathao_client_id?.trim();
  const clientSecret = settings.pathao_client_secret?.trim();
  const storeId = settings.pathao_store_id?.trim();
  const baseUrl = (
    settings.pathao_api_base_url || 'https://api.pathao.com/aladdin/api/v1'
  ).replace(/\/$/, '');

  const payload = {
    store_id: storeId || 'PENDING_PATHAO_STORE_ID',
    merchant_order_id: order.orderCode,
    recipient_name: order.customerName,
    recipient_phone: order.customerPhone,
    recipient_address: order.deliveryAddress || 'Dhanmondi, Dhaka-1209',
    delivery_type: 48,
    item_type: 2,
    special_instruction: order.notes || 'Fresh Food - Six Seasons Restaurant',
    item_quantity: order.items.reduce((acc, i) => acc + i.quantity, 0),
    item_weight: 1.0,
    amount_to_collect: Math.round(order.totalAmount),
    item_description: order.items
      .map((i) => `${i.quantity}x ${i.name} (${i.portionLabel})`)
      .join(', '),
  };

  if (!clientId || !clientSecret || !storeId) {
    return {
      mode: 'pending_key',
      partnerStatus: 'queued_local_pending_api_key',
      payload,
      response: {
        queuedLocally: true,
        message:
          'Pathao Food API credentials not set yet. Order saved in Six Seasons database and queued with Pathao-ready payload.',
      },
    };
  }

  try {
    const tokenRes = await fetch(`${baseUrl}/issue-token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: 'client_credentials',
      }),
    });
    const tokenData = await tokenRes.json().catch(() => ({}));
    if (!tokenRes.ok || !tokenData.access_token) {
      return {
        mode: 'api_error_fallback',
        partnerStatus: 'fallback_local_kitchen',
        payload,
        response: { stage: 'auth', status: tokenRes.status, data: tokenData },
      };
    }

    const orderRes = await fetch(`${baseUrl}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${tokenData.access_token}`,
      },
      body: JSON.stringify(payload),
    });
    const orderData = await orderRes.json().catch(() => ({ statusCode: orderRes.status }));
    if (!orderRes.ok) {
      return {
        mode: 'api_error_fallback',
        partnerStatus: 'fallback_local_kitchen',
        payload,
        response: { stage: 'order', status: orderRes.status, data: orderData },
      };
    }
    return {
      mode: 'live_api',
      partnerStatus: 'dispatched_to_pathao',
      payload,
      response: orderData,
    };
  } catch (err) {
    return {
      mode: 'network_fallback',
      partnerStatus: 'fallback_local_kitchen',
      payload,
      response: { error: err.message },
    };
  }
}
