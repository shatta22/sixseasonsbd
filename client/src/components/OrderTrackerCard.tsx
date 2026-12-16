import { useEffect, useState } from 'react';
import { animate, motion, useMotionValue } from 'framer-motion';
import {
  Bike,
  CheckCircle2,
  ChefHat,
  Clock,
  CreditCard,
  PackageCheck,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { api } from '../api';

export interface LiveOrderView {
  order_code: string;
  customer_name: string;
  order_type: string;
  channel: string;
  delivery_address: string;
  notes?: string;
  coupon_code?: string;
  discount_amount?: number;
  subtotal: number;
  vat_amount: number;
  total_amount: number;
  status: string;
  payment_method?: string;
  payment_status?: string;
  transaction_id?: string;
  partner_status: string;
  created_at: string;
  items: Array<{
    name: string;
    portionLabel: string;
    quantity: number;
    note?: string;
    lineTotal: number;
  }>;
}

const STAGES = [
  {
    key: 'pending',
    label: 'Order Placed',
    desc: 'Received at Dhanmondi Level-5',
    icon: Clock,
  },
  {
    key: 'preparing',
    label: 'Preparing in Kitchen',
    desc: 'Wok & chefs crafting fresh dishes',
    icon: ChefHat,
  },
  {
    key: 'out_for_delivery',
    label: 'Out for Delivery',
    desc: 'On the way to your address',
    icon: Bike,
  },
  {
    key: 'completed',
    label: 'Delivered',
    desc: 'Enjoy your Six Seasons meal!',
    icon: PackageCheck,
  },
];

function getStageIndex(status: string): number {
  const s = status.toLowerCase();
  if (s === 'completed') return 3;
  if (s === 'out_for_delivery' || s === 'dispatched' || s === 'ready') return 2;
  if (s === 'preparing') return 1;
  return 0;
}

function getPaymentBadge(status?: string) {
  switch (status) {
    case 'paid':
      return {
        label: 'Paid & Verified',
        cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/35',
      };
    case 'pending_verification':
      return {
        label: 'Pending Verification',
        cls: 'bg-amber-500/20 text-amber-200 border-amber-400/35',
      };
    case 'refunded':
      return {
        label: 'Refunded',
        cls: 'bg-sky-500/20 text-sky-200 border-sky-400/35',
      };
    default:
      return {
        label: 'Pay on Delivery / Counter',
        cls: 'bg-[#FAF5EB]/10 text-[#2B050B]/80 border-[#E6C47B]/20',
      };
  }
}

function formatPaymentMethod(method?: string) {
  if (method === 'sslcommerz') return 'SSLCommerz';
  if (method === 'bkash_manual') return 'bKash';
  if (method === 'nagad_manual') return 'Nagad';
  return 'Cash / Counter';
}

export function OrderTrackerCard({
  orderCode,
  initialOrder,
  paymentCallbackStatus,
}: {
  orderCode: string;
  initialOrder?: LiveOrderView | null;
  paymentCallbackStatus?: string;
}) {
  const [order, setOrder] = useState<LiveOrderView | null>(initialOrder || null);
  const [loading, setLoading] = useState(!initialOrder);
  const [error, setError] = useState('');
  const [lastSynced, setLastSynced] = useState<string>('');

  const fetchOrder = async () => {
    try {
      const res = await api.trackOrder(orderCode);
      setOrder(res.order as unknown as LiveOrderView);
      setError('');
      setLastSynced(new Date().toLocaleTimeString());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Order not found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      void fetchOrder();
    }, 4000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderCode]);

  // Animated SVG progress stroke (0→1 across the 4 stages)
  const trackProgress = useMotionValue(0);
  const stageIdxForTrack = order ? getStageIndex(order.status) : 0;
  useEffect(() => {
    const controls = animate(trackProgress, stageIdxForTrack / 3, {
      duration: 0.9,
      ease: [0.22, 1, 0.36, 1],
    });
    return () => controls.stop();
  }, [stageIdxForTrack, trackProgress]);

  if (loading) {
    return (
      <div className="glass-panel rounded-3xl p-8 text-center text-sm text-[#2B050B]/70">
        Loading live status for {orderCode}...
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="glass-panel rounded-3xl p-6 border-red-400/40 text-sm text-red-300">
        {error || 'Order not found.'}
      </div>
    );
  }

  const isCancelled = order.status === 'cancelled';
  const activeIdx = getStageIndex(order.status);
  const payBadge = getPaymentBadge(order.payment_status);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6"
    >
      {paymentCallbackStatus === 'success' && (
        <div className="rounded-2xl p-4 bg-emerald-500/15 border border-emerald-400/35 text-xs sm:text-sm text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>SSLCommerz payment completed and verified for this order.</span>
        </div>
      )}
      {paymentCallbackStatus === 'failed' && (
        <div className="rounded-2xl p-4 bg-red-500/15 border border-red-400/35 text-xs sm:text-sm text-red-200 flex items-center gap-2">
          <XCircle className="w-4 h-4 shrink-0" />
          <span>SSLCommerz payment could not be completed. You can pay cash on arrival or contact our desk.</span>
        </div>
      )}
      {paymentCallbackStatus === 'cancelled' && (
        <div className="rounded-2xl p-4 bg-amber-500/15 border border-amber-400/35 text-xs sm:text-sm text-amber-200 flex items-center gap-2">
          <Clock className="w-4 h-4 shrink-0" />
          <span>SSLCommerz payment was cancelled. Your order remains queued for Cash on Delivery.</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E6C47B]/20 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase tracking-[0.22em] text-[#9A6B1F] font-semibold">
              Live Order Tracker
            </span>
          </div>
          <h3 className="font-serif text-3xl font-bold text-[#2B050B] mt-1">
            Order {order.order_code}
          </h3>
          <div className="flex flex-wrap items-center gap-2 mt-1.5">
            <span className="text-xs text-[#2B050B]/65">
              {order.customer_name} · {order.channel.toUpperCase()} · Synced{' '}
              {lastSynced || 'just now'}
            </span>
            <span
              className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${payBadge.cls}`}
            >
              <CreditCard className="w-3 h-3" />
              {formatPaymentMethod(order.payment_method)} · {payBadge.label}
            </span>
            {order.transaction_id && (
              <span className="text-[11px] font-mono text-[#9A6B1F]">
                TrxID: {order.transaction_id}
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={fetchOrder}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold glass-panel-light hover:border-[#E6C47B]/60 self-start"
        >
          <RefreshCw className="w-3.5 h-3.5 text-[#9A6B1F]" />
          <span>Refresh Live Status</span>
        </button>
      </div>

      {isCancelled ? (
        <div className="rounded-2xl p-5 bg-red-500/15 border border-red-400/30 flex items-center gap-3 text-red-200">
          <XCircle className="w-6 h-6 shrink-0" />
          <div>
            <p className="font-semibold">Order Cancelled</p>
            <p className="text-xs opacity-80">
              Please call our hotline (+88 01348 285961) if you need assistance.
            </p>
          </div>
        </div>
      ) : (
        <>
        {/* Animated progress path (desktop/tablet): stroke draws to the
            active stage whenever the polled status changes. */}
        <div className="hidden sm:block" aria-hidden="true">
          <svg
            viewBox="0 0 100 12"
            preserveAspectRatio="none"
            className="w-full h-3"
          >
            <defs>
              <linearGradient id="ssTrackGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#E6C47B" />
                <stop offset="100%" stopColor="#C99A49" />
              </linearGradient>
            </defs>
            <path
              d="M12.5 6 H87.5"
              stroke="rgba(230,196,123,0.18)"
              strokeWidth="2"
              fill="none"
              vectorEffect="non-scaling-stroke"
            />
            <motion.path
              d="M12.5 6 H87.5"
              stroke="url(#ssTrackGrad)"
              strokeWidth="2"
              fill="none"
              vectorEffect="non-scaling-stroke"
              strokeLinecap="round"
              style={{ pathLength: trackProgress }}
            />
            {STAGES.map((_, i) => (
              <circle
                key={i}
                cx={12.5 + i * 25}
                cy="6"
                r="2.6"
                vectorEffect="non-scaling-stroke"
                fill={i <= activeIdx ? '#E6C47B' : 'rgba(230,196,123,0.25)'}
              />
            ))}
          </svg>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          {STAGES.map((stage, idx) => {
            const Icon = stage.icon;
            const done = idx < activeIdx;
            const current = idx === activeIdx;
            return (
              <div
                key={stage.key}
                className={`rounded-2xl p-4 border transition-all ${
                  current
                    ? 'bg-[#E6C47B]/18 border-[#E6C47B] shadow-[0_0_24px_rgba(230,196,123,0.2)]'
                    : done
                      ? 'bg-emerald-500/10 border-emerald-400/35'
                      : 'bg-[#FAF5EB]/5 border-[#E6C47B]/15 opacity-60'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                      current
                        ? 'bg-[#E6C47B] text-[#160408]'
                        : done
                          ? 'bg-emerald-500/25 text-emerald-300'
                          : 'bg-[#FAF5EB]/10 text-[#2B050B]/60'
                    }`}
                  >
                    {done ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                  </div>
                  <span className="text-[11px] font-mono text-[#9A6B1F]">0{idx + 1}</span>
                </div>
                <p className="text-sm font-bold text-[#2B050B]">{stage.label}</p>
                <p className="text-[11px] text-[#2B050B]/65 mt-0.5">{stage.desc}</p>
              </div>
            );
          })}
        </div>
        </>
      )}

      {/* Order Breakdown */}
      <div className="glass-panel-light rounded-2xl p-4 space-y-2.5 text-sm">
        <p className="text-xs uppercase tracking-wider text-[#9A6B1F] font-semibold">
          Items &amp; Summary
        </p>
        <div className="space-y-1.5">
          {order.items?.map((item, idx) => (
            <div key={idx} className="flex justify-between gap-2 text-xs sm:text-sm">
              <div>
                <span className="text-[#2B050B] font-medium">
                  {item.quantity}x {item.name} ({item.portionLabel})
                </span>
                {item.note && (
                  <p className="text-[11px] text-[#9A6B1F]/85 italic">Note: {item.note}</p>
                )}
              </div>
              <span className="text-[#9A6B1F] shrink-0">
                Tk. {Number(item.lineTotal).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
        <div className="pt-2 border-t border-[#E6C47B]/15 flex flex-wrap justify-between gap-2 text-xs text-[#2B050B]/75">
          <span>
            {order.coupon_code
              ? `Coupon ${order.coupon_code}: -Tk. ${Number(order.discount_amount || 0).toLocaleString()} · `
              : ''}
            VAT (5%): Tk. {Number(order.vat_amount).toLocaleString()}
          </span>
          <span className="text-sm font-bold text-[#9A6B1F]">
            Total: Tk. {Number(order.total_amount).toLocaleString()}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
