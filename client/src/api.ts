const API_BASE = '/api';

const responseCache = new Map<string, { data: unknown; expiresAt: number }>();

function clearApiCache() {
  responseCache.clear();
}

async function cachedGet<T>(path: string, ttlMs = 20000): Promise<T> {
  const hit = responseCache.get(path);
  if (hit && hit.expiresAt > Date.now()) {
    return hit.data as T;
  }
  const fresh = await request<T>(path);
  responseCache.set(path, { data: fresh, expiresAt: Date.now() + ttlMs });
  return fresh;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const { headers: customHeaders, ...restOptions } = options;
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    ...restOptions,
    headers: {
      ...(restOptions.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(customHeaders || {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  getConfig: () => request<import('./types').PublicConfig>('/config'),
  getMenu: (params?: { category?: string; q?: string; featured?: boolean; spice?: string }) => {
    const search = new URLSearchParams();
    if (params?.category && params.category !== 'All') search.set('category', params.category);
    if (params?.q) search.set('q', params.q);
    if (params?.featured) search.set('featured', '1');
    if (params?.spice && params.spice !== 'All') search.set('spice', params.spice);
    const qs = search.toString();
    return cachedGet<{
      items: import('./types').MenuItem[];
      categories: import('./types').MenuCategoryCount[];
    }>(`/menu${qs ? `?${qs}` : ''}`);
  },
  getMenuPages: () => cachedGet<{ pages: import('./types').MenuPage[] }>('/menu/pages'),
  getGallery: (category?: string) => {
    const qs = category && category !== 'All' ? `?category=${encodeURIComponent(category)}` : '';
    return cachedGet<{ items: import('./types').GalleryItem[] }>(`/gallery${qs}`);
  },
  validateCoupon: (code: string, subtotal: number) =>
    request<{ coupon: import('./types').CouponInfo; discountAmount: number }>('/coupons/validate', {
      method: 'POST',
      body: JSON.stringify({ code, subtotal }),
    }),
  createOrder: (payload: {
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    orderType: 'delivery' | 'pickup' | 'dine_in';
    channel: 'direct' | 'foodpanda' | 'pathao';
    deliveryAddress: string;
    notes?: string;
    couponCode?: string;
    tableNumber?: string;
    deliveryZone?: string;
    scheduledFor?: string;
    paymentMethod?: 'cod' | 'sslcommerz' | 'bkash_manual' | 'nagad_manual';
    transactionId?: string;
    items: {
      menuItemId: number;
      portion: 'primary' | 'secondary';
      quantity: number;
      note?: string;
    }[];
  }) =>
    request<{ order: import('./types').OrderConfirmation }>('/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  trackOrder: (orderCode: string) =>
    request<{ order: Record<string, unknown> }>(`/orders/${encodeURIComponent(orderCode)}`),
  createReservation: (payload: {
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    reservationDate: string;
    reservationTime: string;
    guests: number;
    seatingPreference: string;
    occasion: string;
    notes?: string;
  }) =>
    request<{
      reservation: {
        bookingCode: string;
        customerName: string;
        reservationDate: string;
        reservationTime: string;
        guests: number;
        seatingPreference: string;
        occasion: string;
        status: string;
      };
    }>('/reservations', { method: 'POST', body: JSON.stringify(payload) }),
  getReviews: () =>
    request<{
      reviews: import('./types').ReviewItem[];
      stats: { total: number; average: number };
    }>('/reviews'),
  submitReview: async (payload: {
    customerName: string;
    customerEmail: string;
    rating: number;
    visitType: string;
    comment: string;
  }) => {
    const res = await request<{ review: import('./types').ReviewItem }>('/reviews', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    clearApiCache();
    return res;
  },
  submitContact: (payload: {
    name: string;
    email: string;
    phone?: string;
    subject: string;
    message: string;
  }) =>
    request<{ ok: boolean; id: number }>('/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  joinMembership: (payload: {
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    birthday?: string;
  }) =>
    request<{
      member: {
        id: number;
        member_code: string;
        customer_name: string;
        customer_phone: string;
        tier: string;
        points: number;
        visits: number;
        created_at: string;
      };
      existing: boolean;
    }>('/memberships/join', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  lookupMembership: (q: string) =>
    request<{
      member: {
        member_code: string;
        customer_name: string;
        tier: string;
        points: number;
        visits: number;
        created_at: string;
      };
    }>(`/memberships/lookup?q=${encodeURIComponent(q)}`),
  adminLogin: (password: string, username = 'owner') =>
    request<{
      ok: boolean;
      token: string;
      user: { id: number; username: string; role: 'owner' | 'kitchen' | 'cashier' };
    }>('/admin/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  adminLogout: () =>
    request<{ ok: boolean }>('/admin/logout', {
      method: 'POST',
    }),
  adminDashboard: (token: string) =>
    request<Record<string, unknown>>('/admin/dashboard', {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    }),
  adminCreateStaff: (
    token: string,
    payload: { username: string; password: string; role: 'owner' | 'kitchen' | 'cashier' }
  ) =>
    request<{
      user: { id: number; username: string; role: string; is_active: number; created_at: string };
    }>('/admin/staff', {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: JSON.stringify(payload),
    }),
  adminDeleteStaff: (token: string, id: number) =>
    request<{ ok: boolean }>(`/admin/staff/${id}`, {
      method: 'DELETE',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    }),
  adminChangePassword: (token: string, currentPassword: string, newPassword: string) =>
    request<{ ok: boolean }>('/admin/change-password', {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: JSON.stringify({ currentPassword, newPassword }),
    }),
  adminUpdateOrderStatus: (
    token: string,
    id: number,
    patch: string | { status?: string; paymentStatus?: string; transactionId?: string }
  ) =>
    request<{ ok: boolean }>(`/admin/orders/${id}`, {
      method: 'PATCH',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: JSON.stringify(typeof patch === 'string' ? { status: patch } : patch),
    }),
  adminUpdateReservationStatus: (token: string, id: number, status: string) =>
    request<{ ok: boolean }>(`/admin/reservations/${id}`, {
      method: 'PATCH',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: JSON.stringify({ status }),
    }),
  adminUpdateReview: (
    token: string,
    id: number,
    patch: { isApproved?: boolean; isFeatured?: boolean; adminReply?: string; isFlagged?: boolean }
  ) =>
    request<{ ok: boolean }>(`/admin/reviews/${id}`, {
      method: 'PATCH',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: JSON.stringify(patch),
    }),
  adminCreateCoupon: (
    token: string,
    payload: {
      code: string;
      discountType: 'percent' | 'fixed';
      discountValue: number;
      minOrderAmount: number;
      expiresAt?: string;
      isActive: boolean;
    }
  ) =>
    request<{ coupon: import('./types').AdminCoupon }>('/admin/coupons', {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: JSON.stringify(payload),
    }),
  adminToggleCoupon: (token: string, id: number, isActive: boolean) =>
    request<{ ok: boolean }>(`/admin/coupons/${id}`, {
      method: 'PATCH',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: JSON.stringify({ isActive }),
    }),
  adminDeleteCoupon: (token: string, id: number) =>
    request<{ ok: boolean }>(`/admin/coupons/${id}`, {
      method: 'DELETE',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    }),
  adminGetAudit: (token: string) =>
    request<{
      entries: Array<{
        id: number;
        actor: string;
        action: string;
        target: string;
        details: string;
        created_at: string;
      }>;
    }>('/admin/audit', {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    }),
  adminTestWebhook: (token: string) =>
    request<{ ok: boolean; results: unknown[] }>('/admin/test-webhook', {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: JSON.stringify({}),
    }),
  adminSyncSheets: (token: string, date?: string) =>
    request<{ ok: boolean; date: string; summary: Record<string, unknown> }>('/admin/sheets-sync', {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: JSON.stringify(date ? { date } : {}),
    }),
  adminDownloadBackup: async (token: string) => {
    const res = await fetch('/api/admin/backup', {
      credentials: 'include',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) throw new Error('Backup failed.');
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sixseasons-backup-${new Date().toISOString().slice(0, 10)}.db`;
    a.click();
    URL.revokeObjectURL(url);
    return { ok: true };
  },
  adminGetReport: (token: string, range: 'today' | '7d' | '30d' | 'all' = 'today') =>
    request<import('./types').AdminSalesReport>(
      `/admin/reports?range=${encodeURIComponent(range)}`,
      { headers: token ? { Authorization: `Bearer ${token}` } : {} }
    ),
  adminSaveSettings: async (token: string, settings: Record<string, string>) => {
    const res = await request<{
      ok: boolean;
      settings: Record<string, string>;
      integrations: import('./types').PublicConfig['integrations'];
    }>('/admin/settings', {
      method: 'PUT',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: JSON.stringify(settings),
    });
    clearApiCache();
    return res;
  },
  adminUploadMenuPage: async (token: string, formData: FormData) => {
    const res = await request<{ page: import('./types').MenuPage }>('/admin/menu-pages', {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    clearApiCache();
    return res;
  },
  adminDeleteMenuPage: async (token: string, id: number) => {
    const res = await request<{ ok: boolean }>(`/admin/menu-pages/${id}`, {
      method: 'DELETE',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    clearApiCache();
    return res;
  },
  adminUploadAsset: async (token: string, formData: FormData) => {
    const res = await request<{ ok: boolean; url: string; settingKey?: string }>(
      '/admin/upload-asset',
      {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      }
    );
    clearApiCache();
    return res;
  },
  adminCreateGalleryItem: async (token: string, formData: FormData) => {
    const res = await request<{ item: import('./types').GalleryItem }>('/admin/gallery', {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    clearApiCache();
    return res;
  },
  adminUpdateGalleryItem: async (
    token: string,
    id: number,
    patch: { title?: string; category?: string; caption?: string }
  ) => {
    const res = await request<{ ok: boolean }>(`/admin/gallery/${id}`, {
      method: 'PATCH',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: JSON.stringify(patch),
    });
    clearApiCache();
    return res;
  },
  adminDeleteGalleryItem: async (token: string, id: number) => {
    const res = await request<{ ok: boolean }>(`/admin/gallery/${id}`, {
      method: 'DELETE',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: JSON.stringify({}),
    });
    clearApiCache();
    return res;
  },
  adminCreateMenuItem: async (
    token: string,
    payload: {
      itemNumber?: number;
      name: string;
      category: string;
      subcategory?: string;
      description?: string;
      pricePrimary: number;
      labelPrimary?: string;
      priceSecondary?: number | null;
      labelSecondary?: string | null;
      imageUrl?: string;
      isHalal?: boolean;
      spiceLevel?: string;
      servingSize?: string;
      isFeatured?: boolean;
    }
  ) => {
    const res = await request<{ ok: boolean; id: number; item: import('./types').MenuItem }>(
      '/admin/menu-items',
      {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: JSON.stringify(payload),
      }
    );
    clearApiCache();
    return res;
  },
  adminUploadMenuItemImage: async (token: string, id: number, formData: FormData) => {
    const res = await request<{ ok: boolean; imageUrl: string }>(`/admin/menu-items/${id}/image`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    clearApiCache();
    return res;
  },
  adminUpdateMenuItem: async (
    token: string,
    id: number,
    patch: {
      name?: string;
      category?: string;
      description?: string;
      pricePrimary?: number;
      labelPrimary?: string;
      priceSecondary?: number | null;
      labelSecondary?: string | null;
      imageUrl?: string;
      isHalal?: boolean;
      spiceLevel?: string;
      servingSize?: string;
      isFeatured?: boolean;
      isAvailable?: boolean;
    }
  ) => {
    const res = await request<{ ok: boolean }>(`/admin/menu-items/${id}`, {
      method: 'PATCH',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: JSON.stringify(patch),
    });
    clearApiCache();
    return res;
  },
  adminDeleteMenuItem: async (token: string, id: number) => {
    const res = await request<{ ok: boolean }>(`/admin/menu-items/${id}`, {
      method: 'DELETE',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    clearApiCache();
    return res;
  },
};
