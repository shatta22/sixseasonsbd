export function getPaymentConfig(settings) {
  const storeId = settings.sslcommerz_store_id?.trim() || '';
  const storePassword = settings.sslcommerz_store_password?.trim() || '';
  const configured = Boolean(storeId && storePassword);
  const enabled = settings.sslcommerz_enabled === '1' || configured;
  const sandbox = settings.sslcommerz_sandbox !== '0';

  return {
    codEnabled: settings.payment_cod_enabled !== '0',
    sslcommerz: {
      enabled,
      configured,
      sandbox,
    },
    bkashManualNumber: settings.bkash_manual_number?.trim() || '',
    nagadManualNumber: settings.nagad_manual_number?.trim() || '',
  };
}

export async function initiateSslcommerzPayment(order, settings, originUrl = '') {
  const storeId = settings.sslcommerz_store_id?.trim() || '';
  const storePassword = settings.sslcommerz_store_password?.trim() || '';
  const sandbox = settings.sslcommerz_sandbox !== '0';
  const configured = Boolean(storeId && storePassword);

  const safeOrigin = String(originUrl || process.env.CLIENT_ORIGIN || 'http://localhost:5050').replace(
    /\/+$/,
    ''
  );
  const itemNames = (order.items || [])
    .slice(0, 5)
    .map((i) => `${i.quantity}x ${i.name}`)
    .join(', ');

  const payload = {
    store_id: storeId || 'PENDING_STORE_ID',
    store_passwd: storePassword ? '***CONFIGURED***' : 'PENDING_STORE_PASSWORD',
    total_amount: Number(order.totalAmount || 0).toFixed(2),
    currency: 'BDT',
    tran_id: order.orderCode,
    success_url: `${safeOrigin}/api/payments/sslcommerz/success/${order.orderCode}`,
    fail_url: `${safeOrigin}/api/payments/sslcommerz/fail/${order.orderCode}`,
    cancel_url: `${safeOrigin}/api/payments/sslcommerz/cancel/${order.orderCode}`,
    ipn_url: `${safeOrigin}/api/payments/sslcommerz/ipn`,
    shipping_method: order.orderType === 'delivery' ? 'Courier' : 'NO',
    num_of_item: String((order.items || []).reduce((s, i) => s + Number(i.quantity || 1), 0)),
    product_name: itemNames || 'Six Seasons Restaurant Meal',
    product_category: 'Food & Restaurant',
    product_profile: 'general',
    cus_name: order.customerName,
    cus_email: order.customerEmail || 'guest@sixseasonsrestaurant.com',
    cus_add1: order.deliveryAddress || 'Level-5, Concord Lily Heights, Dhanmondi, Dhaka-1209',
    cus_city: 'Dhaka',
    cus_postcode: '1209',
    cus_country: 'Bangladesh',
    cus_phone: order.customerPhone,
    value_a: order.orderCode,
  };

  if (!configured) {
    return {
      mode: 'pending_key',
      paymentStatus: 'pending_verification',
      gatewayUrl: '',
      payload,
      response: {
        status: 'PENDING_API_KEYS',
        message:
          'SSLCommerz Store ID & Password are not pasted yet. Your order is saved locally and marked Pending Payment Verification for the restaurant team.',
      },
    };
  }

  const endpoint = sandbox
    ? 'https://sandbox.sslcommerz.com/gwprocess/v4/api.php'
    : 'https://securepay.sslcommerz.com/gwprocess/v4/api.php';

  try {
    const form = new URLSearchParams({
      ...payload,
      store_id: storeId,
      store_passwd: storePassword,
    });
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: form.toString(),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data?.status === 'SUCCESS' && data?.GatewayPageURL) {
      return {
        mode: 'live_gateway',
        paymentStatus: 'pending_verification',
        gatewayUrl: data.GatewayPageURL,
        payload,
        response: data,
      };
    }

    return {
      mode: 'gateway_error',
      paymentStatus: 'pending_verification',
      gatewayUrl: '',
      payload,
      response: {
        status: data?.status || 'FAILED',
        message:
          data?.failedreason ||
          'SSLCommerz session initialization returned an error; order saved locally for manual verification.',
        raw: data,
      },
    };
  } catch (err) {
    return {
      mode: 'network_fallback',
      paymentStatus: 'pending_verification',
      gatewayUrl: '',
      payload,
      response: {
        status: 'OFFLINE_FALLBACK',
        message: `SSLCommerz API unreachable (${err instanceof Error ? err.message : 'network error'}). Order saved locally for manual verification.`,
      },
    };
  }
}
