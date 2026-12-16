import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Bike,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Gift,
  KeyRound,
  MessageCircle,
  Minus,
  Package,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Store,
  Tag,
  Trash2,
  Wallet,
} from 'lucide-react';
import { api } from '../api';
import { useCart } from '../context/CartContext';
import { useConfig } from '../context/ConfigContext';
import type { OrderConfirmation } from '../types';
import { OrderTrackerCard, type LiveOrderView } from '../components/OrderTrackerCard';
import { buildCartWhatsAppMessage, buildWhatsAppUrl } from '../utils/whatsapp';

export function OrderPage() {
  const {
    items,
    addItem,
    subtotal,
    discountAmount,
    vatAmount,
    totalAmount,
    appliedCoupon,
    couponError,
    couponLoading,
    applyCoupon,
    removeCoupon,
    updateQuantity,
    updateItemNote,
    removeItem,
    clearCart,
  } = useCart();
  const { config } = useConfig();

  const [channel, setChannel] = useState<'direct' | 'foodpanda' | 'pathao'>('direct');
  const [searchParams] = useSearchParams();
  const tableFromUrl = searchParams.get('table') || '';
  const [orderType, setOrderType] = useState<'delivery' | 'pickup' | 'dine_in'>(
    tableFromUrl ? 'dine_in' : 'delivery'
  );
  const [tableNumber, setTableNumber] = useState(tableFromUrl);
  const [deliveryZoneName, setDeliveryZoneName] = useState('');
  const [copiedPay, setCopiedPay] = useState(false);
  const [loyaltyStamps, setLoyaltyStamps] = useState(0);


  const [paymentMethod, setPaymentMethod] = useState<
    'cod' | 'sslcommerz' | 'bkash_manual' | 'nagad_manual'
  >('cod');
  const [transactionId, setTransactionId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [scheduledSlot, setScheduledSlot] = useState('ASAP');
  const [customScheduleTime, setCustomScheduleTime] = useState('');
  const [recentOrders, setRecentOrders] = useState<
    Array<{
      orderCode: string;
      totalAmount: number;
      createdAt: string;
      items: OrderConfirmation['items'];
    }>
  >([]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('ss_saved_customer') || 'null');
      if (saved && typeof saved === 'object') {
        if (saved.customerName) setCustomerName(String(saved.customerName));
        if (saved.customerPhone) setCustomerPhone(String(saved.customerPhone));
        if (saved.customerEmail) setCustomerEmail(String(saved.customerEmail));
        if (saved.deliveryAddress) setDeliveryAddress(String(saved.deliveryAddress));
      }
      const hist = JSON.parse(localStorage.getItem('ss_recent_orders') || '[]');
      if (Array.isArray(hist)) setRecentOrders(hist.slice(0, 3));
    } catch {
      // ignore storage errors
    }
  }, []);
  const zones = config.deliveryZones || [];
  const matchedZone = useMemo(() => {
    if (zones.length === 0) return undefined;
    const wanted = deliveryZoneName.trim().toLowerCase();
    const byName = zones.find((z) => z.name.toLowerCase() === wanted);
    if (byName) return byName;
    const addr = deliveryAddress.toLowerCase();
    return (
      zones.find((z) => z.keywords.some((k) => addr.includes(k.toLowerCase()))) ||
      zones.find((z) => z.keywords.length === 0)
    );
  }, [zones, deliveryZoneName, deliveryAddress]);
  const deliveryFee = orderType === 'delivery' ? matchedZone?.fee || 0 : 0;
  const displayTotal = totalAmount + deliveryFee;
  const [couponInput, setCouponInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(null);

  const [trackCode, setTrackCode] = useState('');
  const [activeTrackCode, setActiveTrackCode] = useState('');

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (items.length === 0) {
      setError('Your cart is empty. Please add dishes from the menu first.');
      return;
    }
    const scheduledFor =
      scheduledSlot === 'Custom'
        ? customScheduleTime.trim() || 'ASAP'
        : scheduledSlot === 'ASAP'
          ? ''
          : scheduledSlot;

    setSubmitting(true);
    try {
      const res = await api.createOrder({
        customerName,
        customerPhone,
        customerEmail,
        orderType,
        channel,
        deliveryAddress:
          orderType === 'delivery' ? deliveryAddress : 'Pickup at Level-5, Concord Lily Heights',
        notes,
        couponCode: appliedCoupon?.code || '',
        tableNumber: orderType === 'dine_in' ? tableNumber : '',
        deliveryZone: orderType === 'delivery' ? matchedZone?.name || '' : '',
        scheduledFor,
        paymentMethod,
        transactionId:
          paymentMethod === 'bkash_manual' || paymentMethod === 'nagad_manual'
            ? transactionId
            : '',
        items: items.map((i) => ({
          menuItemId: i.menuItemId,
          portion: i.portion,
          quantity: i.quantity,
          note: i.note || '',
        })),
      });
      clearCart();
      // Save customer details & recent orders for 1-tap "Order Again"
      try {
        localStorage.setItem(
          'ss_saved_customer',
          JSON.stringify({ customerName, customerPhone, customerEmail, deliveryAddress })
        );
        const nextRecent = [
          {
            orderCode: res.order.orderCode,
            totalAmount: res.order.totalAmount,
            createdAt: res.order.createdAt,
            items: res.order.items,
          },
          ...recentOrders.filter((r) => r.orderCode !== res.order.orderCode),
        ].slice(0, 3);
        localStorage.setItem('ss_recent_orders', JSON.stringify(nextRecent));
        setRecentOrders(nextRecent);
      } catch {
        // ignore storage errors
      }
      // Loyalty stamp (phone-keyed, local): every confirmed order earns one.
      try {
        const digits = customerPhone.replace(/[^0-9]/g, '');
        if (digits.length >= 6) {
          const key = `ss_loyalty_${digits}`;
          const prev = Number(localStorage.getItem(key) || '0');
          const next = prev + 1;
          localStorage.setItem(key, String(next));
          setLoyaltyStamps(next);
        }
      } catch {
        // ignore storage errors
      }
      if (
        res.order.gatewayUrl &&
        /^https:\/\/([a-z0-9-]+\.)*sslcommerz\.com\//i.test(res.order.gatewayUrl)
      ) {
        window.location.href = res.order.gatewayUrl;
        return;
      }
      setConfirmation(res.order);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to place order.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const ok = await applyCoupon(couponInput.trim());
    if (ok) setCouponInput('');
  };

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackCode.trim()) return;
    setActiveTrackCode(trackCode.trim().toUpperCase());
  };

  const channels = [
    {
      id: 'direct' as const,
      title: 'Direct Six Seasons',
      badge: 'Active Now',
      badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/25',
      desc: 'Sent straight to our Dhanmondi Level-5 kitchen for fast delivery or pickup.',
      icon: Store,
    },
    {
      id: 'foodpanda' as const,
      title: 'Foodpanda Food API',
      badge: config.integrations.foodpanda.configured ? 'Live API Connected' : 'API Key Ready',
      badgeClass: config.integrations.foodpanda.configured
        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/25'
        : 'bg-amber-500/15 text-amber-300 border-amber-400/30',
      desc: config.integrations.foodpanda.configured
        ? 'Dispatches live via your configured Foodpanda Partner API.'
        : 'Works locally right now & builds a Foodpanda payload — paste your API key in Admin/.env anytime.',
      icon: Bike,
    },
    {
      id: 'pathao' as const,
      title: 'Pathao Food API',
      badge: config.integrations.pathao.configured ? 'Live API Connected' : 'API Key Ready',
      badgeClass: config.integrations.pathao.configured
        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/25'
        : 'bg-amber-500/15 text-amber-300 border-amber-400/30',
      desc: config.integrations.pathao.configured
        ? 'Dispatches live via your configured Pathao Food Merchant API.'
        : 'Works locally right now & builds a Pathao Food payload — paste your API key in Admin/.env anytime.',
      icon: Package,
    },
  ];

  const paymentOptions = [
    ...(config.payments?.codEnabled !== false
      ? [
          {
            id: 'cod' as const,
            title: orderType === 'delivery' ? 'Cash on Delivery' : 'Pay at Counter',
            badge: 'Instant',
            badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/25',
            desc:
              orderType === 'delivery'
                ? 'Pay cash or card to our rider upon arrival.'
                : 'Settle your bill directly at our Level-5 desk.',
            icon: Wallet,
          },
        ]
      : []),
    ...(config.payments?.sslcommerz?.enabled !== false
      ? [
          {
            id: 'sslcommerz' as const,
            title: 'SSLCommerz Online Pay',
            badge: config.payments?.sslcommerz?.configured
              ? config.payments.sslcommerz.sandbox
                ? 'Sandbox Ready'
                : 'Live Gateway'
              : 'API Key Ready',
            badgeClass: config.payments?.sslcommerz?.configured
              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/25'
              : 'bg-amber-500/15 text-amber-300 border-amber-400/30',
            desc: config.payments?.sslcommerz?.configured
              ? 'Pay securely via Visa, Mastercard, bKash, Nagad, or DBBL Nexus.'
              : 'Cards, bKash & Nagad ready — saves order locally until Store ID & Password are added in Admin.',
            icon: CreditCard,
          },
        ]
      : []),
    ...(config.payments?.bkashManualNumber
      ? [
          {
            id: 'bkash_manual' as const,
            title: 'bKash Send Money',
            badge: 'Manual TrxID',
            badgeClass: 'bg-pink-500/15 text-pink-200 border-pink-400/30',
            desc: `Send Tk. ${totalAmount.toLocaleString()} to ${config.payments.bkashManualNumber} & enter TrxID.`,
            icon: Smartphone,
          },
        ]
      : []),
    ...(config.payments?.nagadManualNumber
      ? [
          {
            id: 'nagad_manual' as const,
            title: 'Nagad Send Money',
            badge: 'Manual TrxID',
            badgeClass: 'bg-orange-500/15 text-orange-200 border-orange-400/30',
            desc: `Send Tk. ${totalAmount.toLocaleString()} to ${config.payments.nagadManualNumber} & enter TrxID.`,
            icon: Smartphone,
          },
        ]
      : []),
  ];

  const initialTrackerOrder: LiveOrderView | null = confirmation
    ? {
        order_code: confirmation.orderCode,
        customer_name: confirmation.customerName,
        order_type: confirmation.orderType,
        channel: confirmation.channel,
        delivery_address: confirmation.deliveryAddress || '',
        notes: confirmation.notes,
        coupon_code: confirmation.couponCode,
        discount_amount: confirmation.discountAmount,
        subtotal: confirmation.subtotal,
        vat_amount: confirmation.vatAmount,
        total_amount: confirmation.totalAmount,
        status: confirmation.status,
        payment_method: confirmation.paymentMethod,
        payment_status: confirmation.paymentStatus,
        transaction_id: confirmation.transactionId,
        partner_status: confirmation.partnerStatus,
        created_at: confirmation.createdAt,
        items: confirmation.items,
      }
    : null;

  return (
    <div className="pt-28 pb-20 px-4 sm:px-6 max-w-7xl mx-auto space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-[#9A6B1F] font-semibold">
            Direct &amp; Partner Delivery
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#2B050B] mt-1">
            Order Online &amp; Live Tracking
          </h1>
          <p className="text-sm sm:text-base text-[#2B050B]/70 mt-2 max-w-2xl">
            Order directly from Six Seasons or route through Foodpanda &amp; Pathao Food adapters. Zero service charge · 5% VAT.
          </p>
        </div>

        <form onSubmit={handleTrack} className="flex items-center gap-2">
          <input
            type="text"
            value={trackCode}
            onChange={(e) => setTrackCode(e.target.value)}
            placeholder="Track order (e.g. SS-ABC123)"
            className="px-4 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B] focus:outline-none focus:border-[#E6C47B]"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold liquid-glass-btn"
          >
            <Search className="w-4 h-4 text-[#9A6B1F]" />
            <span>Track</span>
          </button>
        </form>
      </div>

      {activeTrackCode && !confirmation && (
        <OrderTrackerCard orderCode={activeTrackCode} />
      )}

      {confirmation ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-6 max-w-4xl mx-auto"
        >
          <div className="ss-pop-lg glass-panel rounded-3xl p-6 sm:p-8 text-center space-y-4">
            <CheckCircle2 className="w-14 h-14 text-emerald-400 mx-auto" />
            <p className="text-xs uppercase tracking-[0.25em] text-[#9A6B1F]">
              Order Confirmed
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#2B050B]">
              Thank you, {confirmation.customerName}!
            </h2>
            <p className="text-sm text-[#2B050B]/80">
              Your order updates automatically below whenever our Dhanmondi kitchen updates its stage.
            </p>
            {confirmation.partnerMessage && (
              <div className="glass-panel-light rounded-2xl p-4 text-xs text-[#2B050B]/80 flex items-center gap-2.5 text-left max-w-xl mx-auto">
                <KeyRound className="w-4 h-4 text-[#9A6B1F] shrink-0" />
                <span>{confirmation.partnerMessage}</span>
              </div>
            )}
            {loyaltyStamps > 0 && (
              <div className="glass-panel-light rounded-2xl p-4 max-w-xl mx-auto space-y-2">
                <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#9A6B1F]">
                  <Gift className="w-4 h-4" aria-hidden="true" />
                  Loyalty stamps
                </p>
                <div className="flex justify-center gap-2" aria-hidden="true">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <span
                      key={i}
                      className={`w-3.5 h-3.5 rotate-45 rounded-[3px] border ${
                        i < (loyaltyStamps % 5 === 0 ? 5 : loyaltyStamps % 5)
                          ? 'bg-[#E6C47B] border-[#F2DC9B]'
                          : 'border-[#E6C47B]/40 bg-transparent'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-xs text-[#2B050B]/75">
                  {loyaltyStamps % 5 === 0
                    ? 'You unlocked a FREE dessert — just show this screen at the counter!'
                    : `${loyaltyStamps % 5} of 5 stamps — collect 5 for a free dessert.`}
                </p>
              </div>
            )}
            {confirmation.paymentMessage && (
              <div className="glass-panel-light rounded-2xl p-4 text-xs text-[#2B050B]/85 flex items-center gap-2.5 text-left max-w-xl mx-auto border-amber-400/30">
                <ShieldCheck className="w-4 h-4 text-[#9A6B1F] shrink-0" />
                <span>{confirmation.paymentMessage}</span>
              </div>
            )}
            <div className="flex flex-wrap justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setConfirmation(null)}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold gold-btn"
              >
                Place Another Order
              </button>
              <Link
                to={`/track/${confirmation.orderCode}`}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold glass-panel-light"
              >
                Open Dedicated Tracker Link
              </Link>
            </div>
          </div>

          <OrderTrackerCard
            orderCode={confirmation.orderCode}
            initialOrder={initialTrackerOrder}
          />
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Form */}
          <form onSubmit={handleCheckout} className="lg:col-span-7 space-y-6">
            {recentOrders.length > 0 && (
              <div className="glass-panel rounded-3xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#9A6B1F] font-semibold flex items-center gap-1.5">
                    <RotateCcw className="w-3.5 h-3.5" />
                    One-Tap Order Again
                  </p>
                  <span className="text-[11px] text-[#2B050B]/60">Saved on this device</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {recentOrders.slice(0, 2).map((prev) => (
                    <button
                      key={prev.orderCode}
                      type="button"
                      onClick={() => {
                        prev.items.forEach((it) => {
                          addItem(
                            {
                              id: it.menuItemId,
                              item_number: it.itemNumber,
                              name: it.name,
                              category: 'Reorder',
                              subcategory: '',
                              description: '',
                              price_primary: it.unitPrice,
                              label_primary: it.portionLabel || 'Full',
                              price_secondary: null,
                              label_secondary: null,
                              unit_note: '',
                              image_url: '',
                              is_halal: 1,
                              spice_level: 'Mild',
                              serving_size: '1:2',
                              is_featured: 0,
                              is_available: 1,
                            },
                            'primary',
                            it.quantity,
                            false
                          );
                        });
                      }}
                      className="text-left rounded-2xl p-3.5 glass-panel-light hover:border-[#9A6B1F]/50 transition space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-[#9A6B1F]">
                          {prev.orderCode}
                        </span>
                        <span className="text-xs font-bold text-[#2B050B]">
                          Tk. {Number(prev.totalAmount).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-xs text-[#2B050B]/75 truncate">
                        {prev.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                      </p>
                      <p className="text-[11px] font-semibold text-[#9A6B1F]">
                        + Tap to load items into cart
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="glass-panel rounded-3xl p-6 space-y-4">
              <h2 className="font-serif text-2xl font-bold text-[#9A6B1F]">
                1. Choose Dispatch Channel
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {channels.map((ch) => {
                  const Icon = ch.icon;
                  const active = channel === ch.id;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setChannel(ch.id)}
                      className={`text-left rounded-2xl p-4 border transition flex flex-col justify-between gap-2 ${
                        active
                          ? 'bg-[#E6C47B]/15 border-[#E6C47B]'
                          : 'bg-[#FAF5EB]/5 border-[#E6C47B]/15 hover:border-[#E6C47B]/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Icon className="w-5 h-5 text-[#9A6B1F]" />
                        <span className={`text-[10px] px-2 py-0.5 rounded-full border ${ch.badgeClass}`}>
                          {ch.badge}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#2B050B]">{ch.title}</p>
                        <p className="text-[11px] text-[#2B050B]/65 mt-1 leading-snug">
                          {ch.desc}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="glass-panel rounded-3xl p-6 space-y-4">
              <h2 className="font-serif text-2xl font-bold text-[#9A6B1F]">
                2. Delivery &amp; Contact Details
              </h2>

              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'delivery' as const, label: 'Delivery' },
                  { id: 'pickup' as const, label: 'Self Pickup' },
                  { id: 'dine_in' as const, label: 'Dine-In Pre-Order' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setOrderType(t.id)}
                    className={`py-2.5 rounded-xl text-xs sm:text-sm font-medium border transition ${
                      orderType === t.id
                        ? 'bg-gradient-to-r from-[#F2DC9B] to-[#C99A49] text-[#160408] font-semibold border-transparent'
                        : 'bg-[#FAF5EB]/5 border-[#E6C47B]/20 text-[#2B050B]/80'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {orderType === 'dine_in' && (
                <div>
                  <label className="block text-xs text-[#2B050B]/70 mb-1.5">
                    Table Number
                  </label>
                  <input
                    type="text"
                    value={tableNumber}
                    onChange={(e) => setTableNumber(e.target.value)}
                    placeholder="e.g. T3 (from your table QR)"
                    className="w-full px-4 py-3 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B] focus:outline-none focus:border-[#E6C47B]"
                  />
                  {tableFromUrl && (
                    <p className="text-[11px] text-emerald-300 mt-1.5">
                      Table {tableFromUrl} detected from QR scan.
                    </p>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#2B050B]/70 mb-1.5">Full Name *</label>
                  <input
                    required
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-4 py-3 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B] focus:outline-none focus:border-[#E6C47B]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#2B050B]/70 mb-1.5">Mobile Number *</label>
                  <input
                    required
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+880 1XXX XXXXXX"
                    className="w-full px-4 py-3 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B] focus:outline-none focus:border-[#E6C47B]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#2B050B]/70 mb-1.5">Email (Optional)</label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-4 py-3 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B] focus:outline-none focus:border-[#E6C47B]"
                />
              </div>

              {orderType === 'delivery' && (
                <div>
                  <label className="block text-xs text-[#2B050B]/70 mb-1.5">
                    Dhanmondi / Dhaka Delivery Address *
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="House, Road, Flat/Floor, Landmark in Dhanmondi / Dhaka..."
                    className="w-full px-4 py-3 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B] focus:outline-none focus:border-[#E6C47B]"
                  />
                  {zones.length > 0 && (
                    <div className="mt-3">
                      <label className="block text-xs text-[#2B050B]/70 mb-1.5">
                        Delivery Zone {matchedZone && `(detected: ${matchedZone.name})`}
                      </label>
                      <select
                        value={deliveryZoneName}
                        onChange={(e) => setDeliveryZoneName(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B] focus:outline-none focus:border-[#E6C47B]"
                      >
                        <option value="">Auto-detect from address</option>
                        {zones.map((z) => (
                          <option key={z.name} value={z.name}>
                            {z.name} — {z.fee > 0 ? `Tk. ${z.fee}` : 'Free'}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              )}

              <div>
                <label className="block text-xs text-[#2B050B]/70 mb-1.5">
                  Overall Order Instructions
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Ring bell on arrival, cutlery needed..."
                  className="w-full px-4 py-3 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B] focus:outline-none focus:border-[#E6C47B]"
                />
              </div>

              <div className="space-y-2 pt-1">
                <label className="block text-xs text-[#2B050B]/70 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#9A6B1F]" />
                  <span>Scheduled Time (Pre-Order for Iftar, Lunch, or Dinner)</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {[
                    'ASAP',
                    'Lunch (1:30 PM)',
                    'Iftar / Evening (6:00 PM)',
                    'Dinner (7:30 PM)',
                    'Late Dinner (9:00 PM)',
                    'Custom',
                  ].map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setScheduledSlot(slot)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition ${
                        scheduledSlot === slot
                          ? 'gold-btn font-semibold'
                          : 'bg-[#F7F0E3]/70 border-[#9A6B1F]/25 text-[#2B050B]/80'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
                {scheduledSlot === 'Custom' && (
                  <input
                    type="text"
                    value={customScheduleTime}
                    onChange={(e) => setCustomScheduleTime(e.target.value)}
                    placeholder="e.g. Today 8:15 PM or Tomorrow 1:00 PM"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B] focus:outline-none focus:border-[#E6C47B]"
                  />
                )}
              </div>
            </div>

            {/* 3. Payment Method Selector */}
            <div className="glass-panel rounded-3xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-serif text-2xl font-bold text-[#9A6B1F]">
                  3. Select Payment Method
                </h2>
                <span className="text-[11px] text-[#2B050B]/65 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  SSLCommerz &amp; Verified Checkout
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {paymentOptions.map((opt) => {
                  const Icon = opt.icon;
                  const active = paymentMethod === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPaymentMethod(opt.id)}
                      className={`text-left rounded-2xl p-4 border transition flex flex-col justify-between gap-2 ${
                        active
                          ? 'bg-[#E6C47B]/15 border-[#E6C47B] shadow-[0_0_24px_rgba(230,196,123,0.16)]'
                          : 'bg-[#FAF5EB]/5 border-[#E6C47B]/15 hover:border-[#E6C47B]/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Icon className="w-5 h-5 text-[#9A6B1F]" />
                        <span className={`text-[10px] px-2 py-0.5 rounded-full border ${opt.badgeClass}`}>
                          {opt.badge}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#2B050B]">{opt.title}</p>
                        <p className="text-[11px] text-[#2B050B]/65 mt-1 leading-snug">
                          {opt.desc}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {(paymentMethod === 'bkash_manual' || paymentMethod === 'nagad_manual') && (
                <div className="glass-panel-light rounded-2xl p-4 space-y-2">
                  {(() => {
                    const payNumber =
                      paymentMethod === 'bkash_manual'
                        ? config.payments?.bkashManualNumber
                        : config.payments?.nagadManualNumber;
                    if (!payNumber) return null;
                    return (
                      <div className="flex flex-wrap items-center gap-2 pb-1">
                        <span className="text-xs text-[#2B050B]/75">
                          Send to{' '}
                          <span className="font-mono font-bold text-[#9A6B1F]">{payNumber}</span>
                        </span>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(payNumber);
                              setCopiedPay(true);
                              window.setTimeout(() => setCopiedPay(false), 1800);
                            } catch {
                              // clipboard unavailable — number is visible to copy manually
                            }
                          }}
                          className="inline-flex items-center gap-1 min-h-11 px-3 rounded-lg text-[11px] font-semibold liquid-glass-btn text-[#9A6B1F]"
                        >
                          {copiedPay ? (
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          {copiedPay ? 'Copied' : 'Copy number'}
                        </button>
                        {paymentMethod === 'bkash_manual' && (
                          <a
                            href="tel:*247%23"
                            className="inline-flex items-center min-h-11 px-3 rounded-lg text-[11px] font-semibold liquid-glass-btn text-[#9A6B1F]"
                          >
                            Open *247#
                          </a>
                        )}
                      </div>
                    );
                  })()}
                  <label className="block text-xs text-[#9A6B1F] font-medium">
                    Transaction ID (TrxID) for Verification
                  </label>
                  <input
                    type="text"
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    placeholder="e.g. BGD9X2K1LP"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E3]/85 border border-[#E6C47B]/25 text-xs text-[#2B050B] focus:outline-none focus:border-[#E6C47B]"
                  />
                </div>
              )}

              {error && (
                <p className="text-sm text-red-300 bg-red-500/10 border border-red-400/30 rounded-xl px-4 py-2.5">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting || items.length === 0}
                className="w-full py-3.5 rounded-2xl text-sm sm:text-base font-semibold gold-btn disabled:opacity-50"
              >
                {submitting
                  ? 'Processing Order...'
                  : paymentMethod === 'sslcommerz' && config.payments?.sslcommerz?.configured
                    ? `Pay via SSLCommerz · Tk. ${displayTotal.toLocaleString()}`
                    : `Confirm Order · Tk. ${displayTotal.toLocaleString()}`}
              </button>

              {items.length > 0 && (
                <a
                  href={buildWhatsAppUrl(
                    config.socials.whatsappNumber,
                    buildCartWhatsAppMessage({
                      restaurantName: config.restaurant.name,
                      items,
                      subtotal,
                      discountAmount,
                      vatAmount,
                      totalAmount,
                      appliedCoupon,
                      customerName,
                      customerPhone,
                      deliveryAddress,
                    })
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-3 rounded-2xl text-xs sm:text-sm font-semibold bg-emerald-600/25 hover:bg-emerald-600/40 border border-emerald-400/40 text-emerald-200 flex items-center justify-center gap-2 transition"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>One-Click Order via WhatsApp ({config.socials.whatsappNumber})</span>
                </a>
              )}
            </div>
          </form>

          {/* Right Cart Summary */}
          <div className="lg:col-span-5 glass-panel rounded-3xl p-6 space-y-5 lg:sticky lg:top-24">
            <div className="flex items-center justify-between border-b border-[#E6C47B]/20 pb-3">
              <h2 className="font-serif text-2xl font-bold text-[#2B050B] flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#9A6B1F]" />
                <span>Order Summary</span>
              </h2>
              <Link to="/menu" className="text-xs text-[#9A6B1F] hover:underline">
                + Add More Dishes
              </Link>
            </div>

            {items.length === 0 ? (
              <div className="text-center py-10 space-y-3">
                <p className="text-sm text-[#2B050B]/65">No dishes selected yet.</p>
                <Link
                  to="/menu"
                  className="inline-block px-5 py-2.5 rounded-xl text-sm font-semibold gold-btn"
                >
                  Browse Full Menu
                </Link>
              </div>
            ) : (
              <>
                <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
                  {items.map((item) => (
                    <div
                      key={item.key}
                      className="glass-panel-light rounded-2xl p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-xs text-[#9A6B1F]">
                            #{String(item.itemNumber).padStart(2, '0')} · {item.portionLabel}
                          </p>
                          <p className="text-sm font-semibold text-[#2B050B] truncate">
                            {item.name}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <div className="flex items-center gap-1 bg-[#F7F0E3]/80 rounded-lg px-1.5 py-1 border border-[#E6C47B]/20">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.key, item.quantity - 1)}
                              className="p-0.5 hover:text-[#9A6B1F]"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-xs w-5 text-center">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.key, item.quantity + 1)}
                              className="p-0.5 hover:text-[#9A6B1F]"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <span className="text-sm font-semibold text-[#9A6B1F] w-16 text-right">
                            Tk. {(item.unitPrice * item.quantity).toLocaleString()}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeItem(item.key)}
                            className="text-[#2B050B]/40 hover:text-red-400"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <input
                        type="text"
                        value={item.note || ''}
                        onChange={(e) => updateItemNote(item.key, e.target.value)}
                        placeholder="Item note (e.g. extra spicy, no onions)..."
                        className="w-full px-3 py-1.5 rounded-xl bg-[#F7F0E3]/75 border border-[#E6C47B]/15 text-xs text-[#2B050B] placeholder:text-[#2B050B]/40 focus:outline-none focus:border-[#E6C47B]/50"
                      />
                    </div>
                  ))}
                </div>

                {/* Coupon Section */}
                {appliedCoupon ? (
                  <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-emerald-300 font-semibold">
                      <Check className="w-4 h-4" />
                      Promo {appliedCoupon.code} applied (-Tk. {discountAmount.toLocaleString()})
                    </span>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="text-[#2B050B]/75 hover:text-red-300 underline"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="space-y-1.5">
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Tag className="w-3.5 h-3.5 text-[#9A6B1F] absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                          placeholder="Promo code (try SIXSEASONS10)"
                          className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#F7F0E3]/85 border border-[#E6C47B]/25 text-xs text-[#2B050B] placeholder:text-[#2B050B]/45 focus:outline-none focus:border-[#E6C47B]"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={couponLoading}
                        className="px-4 py-2.5 rounded-xl text-xs font-semibold glass-panel-light hover:border-[#E6C47B]/60 text-[#9A6B1F]"
                      >
                        {couponLoading ? '...' : 'Apply'}
                      </button>
                    </div>
                    {couponError && <p className="text-xs text-red-300">{couponError}</p>}
                  </form>
                )}

                <div className="pt-4 border-t border-[#E6C47B]/20 space-y-2 text-sm">
                  <div className="flex justify-between text-[#2B050B]/75">
                    <span>Subtotal</span>
                    <span>Tk. {subtotal.toLocaleString()}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-300">
                      <span>Discount ({appliedCoupon?.code})</span>
                      <span>-Tk. {discountAmount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#2B050B]/75">
                    <span>Service Charge</span>
                    <span className="text-emerald-300">Tk. 0 (No Service Charge)</span>
                  </div>
                  <div className="flex justify-between text-[#2B050B]/75">
                    <span>VAT (5%)</span>
                    <span>Tk. {vatAmount.toLocaleString()}</span>
                  </div>
                  {orderType === 'delivery' && (
                    <div className="flex justify-between text-[#2B050B]/75">
                      <span>Delivery Fee{matchedZone ? ` (${matchedZone.name})` : ''}</span>
                      <span>{deliveryFee > 0 ? `Tk. ${deliveryFee.toLocaleString()}` : 'Free'}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-lg font-bold text-[#9A6B1F] pt-2 border-t border-[#E6C47B]/20">
                    <span>Grand Total</span>
                    <span key={displayTotal} className="price-tick">Tk. {displayTotal.toLocaleString()}</span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
