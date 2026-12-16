export interface MenuItem {
  id: number;
  item_number: number;
  name: string;
  category: string;
  subcategory: string;
  description: string;
  price_primary: number;
  label_primary: string;
  price_secondary: number | null;
  label_secondary: string | null;
  unit_note: string;
  image_url: string;
  is_halal: number;
  spice_level: string;
  serving_size: string;
  is_featured: number;
  is_available: number;
}

export interface MenuCategoryCount {
  category: string;
  count: number;
}

export interface MenuPage {
  id: number;
  title: string;
  image_url: string;
  sort_order: number;
}

export interface GalleryItem {
  id: number;
  title: string;
  category: string;
  image_url: string;
  caption: string;
  sort_order: number;
}

export interface ReviewItem {
  id: number;
  customer_name: string;
  customer_email?: string;
  rating: number;
  visit_type: string;
  comment: string;
  admin_reply?: string;
  replied_at?: string;
  is_featured: number;
  is_approved?: number;
  is_flagged?: number;
  created_at: string;
}

export interface CartItem {
  key: string;
  menuItemId: number;
  itemNumber: number;
  name: string;
  portion: 'primary' | 'secondary';
  portionLabel: string;
  note: string;
  unitPrice: number;
  quantity: number;
}

export interface CouponInfo {
  id?: number;
  code: string;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  minOrderAmount: number;
  expiresAt?: string;
}

export interface AdminCoupon {
  id: number;
  code: string;
  discount_type: 'percent' | 'fixed';
  discount_value: number;
  min_order_amount: number;
  expires_at: string;
  is_active: number;
  created_at: string;
}

export interface PublicConfig {
  restaurant: {
    name: string;
    shortName: string;
    bengaliName: string;
    tagline: string;
    address: string;
    hours: string;
    openingHour24: number;
    closingHour24: number;
    hotlines: string[];
    managementPhones: string[];
    managingDirector: string;
    email: string;
    managementEmail: string;
    vatRate: number;
    serviceChargeRate: number;
    policies: string[];
    heroBadge: string;
    heroTitle: string;
    heroHighlight: string;
    heroSuffix: string;
    heroDescription: string;
    aboutStory1: string;
    aboutStory2: string;
  };
  media: {
    customLogoUrl: string;
    faviconUrl: string;
    ogImageUrl: string;
    heroBgImage: string;
    heroCardImg1: string;
    heroCardImg2: string;
    walkthroughVideoUrl: string;
    cardFrontUrl: string;
    cardBackUrl: string;
    aboutTeamUrl: string;
  };
  seo: {
    title: string;
    description: string;
    faviconUrl: string;
    ogImageUrl: string;
  };
  theme: {
    bgPrimary: string;
    bgDeep: string;
    goldPrimary: string;
    goldSecondary: string;
    textIvory: string;
  };
  socials: {
    facebookUrl: string;
    instagramUrl: string;
    whatsappNumber: string;
    whatsappNumbers: string[];
  };
  integrations: {
    foodpanda: {
      configured: boolean;
      hasStoreUrl: boolean;
      storeUrl: string;
    };
    pathao: {
      configured: boolean;
      hasStoreUrl: boolean;
      storeUrl: string;
    };
  };
  announcement?: {
    text: string;
    url: string;
    active: boolean;
  };
  deliveryZones?: Array<{ name: string; fee: number; keywords: string[] }>;
  payments: {
    codEnabled: boolean;
    sslcommerz: {
      enabled: boolean;
      configured: boolean;
      sandbox: boolean;
    };
    bkashManualNumber: string;
    nagadManualNumber: string;
  };
}

export interface OrderConfirmation {
  orderCode: string;
  customerName: string;
  orderType: string;
  channel: string;
  deliveryAddress?: string;
  notes?: string;
  items: {
    menuItemId: number;
    itemNumber: number;
    name: string;
    portionLabel: string;
    note?: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }[];
  couponCode?: string;
  discountAmount: number;
  subtotal: number;
  serviceCharge: number;
  vatAmount: number;
  totalAmount: number;
  tableNumber?: string;
  deliveryFee?: number;
  deliveryZone?: string;
  scheduledFor?: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  transactionId?: string;
  gatewayUrl?: string;
  paymentMessage?: string;
  partnerStatus: string;
  partnerMode?: string;
  partnerMessage?: string;
  createdAt: string;
}

export interface AdminSalesReport {
  summary: {
    range: string;
    todayDhaka: string;
    totalOrders: number;
    activeOrders: number;
    cancelledOrders: number;
    completedOrders: number;
    grossSubtotal: number;
    totalDiscount: number;
    serviceChargeTotal: number;
    vatTotal: number;
    grandTotal: number;
    paidAmount: number;
    unpaidAmount: number;
  };
  byPaymentMethod: Array<{ method: string; count: number; total: number; paid: number }>;
  byChannel: Array<{ channel: string; count: number; total: number }>;
  byOrderType: Array<{ orderType: string; count: number; total: number }>;
  topDishes: Array<{ name: string; itemNumber: number; qty: number; revenue: number }>;
  orders: Array<{
    order_code: string;
    customer_name: string;
    channel: string;
    order_type: string;
    payment_method: string;
    payment_status: string;
    subtotal: number;
    discount_amount: number;
    vat_amount: number;
    total_amount: number;
    status: string;
    created_at: string;
  }>;
}
