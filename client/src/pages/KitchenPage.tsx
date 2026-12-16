import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  BellRing,
  CheckCircle2,
  ChefHat,
  Clock3,
  RefreshCw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { api } from '../api';

interface KdsOrder {
  id: number;
  order_code: string;
  customer_name: string;
  customer_phone?: string;
  order_type: string;
  channel: string;
  table_number?: string;
  delivery_zone?: string;
  delivery_address?: string;
  notes?: string;
  status: string;
  total_amount: number;
  created_at: string;
  items: Array<{
    name: string;
    portionLabel?: string;
    quantity: number;
    note?: string;
  }>;
}

const STAFF_PATH = import.meta.env.VITE_STAFF_PORTAL_PATH || '/staff-portal';

const COLUMNS: Array<{
  key: string;
  label: string;
  statuses: string[];
  next: { status: string; label: string } | null;
}> = [
  {
    key: 'new',
    label: 'New Orders',
    statuses: ['pending', 'received'],
    next: { status: 'preparing', label: 'Start Preparing' },
  },
  {
    key: 'preparing',
    label: 'Preparing',
    statuses: ['preparing'],
    next: { status: 'ready', label: 'Mark Ready' },
  },
  {
    key: 'ready',
    label: 'Ready / Out',
    statuses: ['ready', 'out_for_delivery', 'dispatched'],
    next: { status: 'completed', label: 'Complete' },
  },
];

function ageMinutes(iso: string): number {
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  return Number.isFinite(mins) && mins >= 0 ? mins : 0;
}

/**
 * Kitchen Display System: full-screen, big-type live order columns.
 * Polls the staff dashboard endpoint (kitchen role included).
 * Optional two-tone beep + browser notification on new orders.
 */
export function KitchenPage() {
  const [token] = useState(() => sessionStorage.getItem('ss_staff_token') || '');
  const [orders, setOrders] = useState<KdsOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [soundOn, setSoundOn] = useState(false);
  const [notifyOn, setNotifyOn] = useState(false);
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const knownIdsRef = useRef<Set<number> | null>(null);
  const audioRef = useRef<AudioContext | null>(null);

  const beep = useCallback(() => {
    try {
      if (!audioRef.current) {
        const Ctor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!Ctor) return;
        audioRef.current = new Ctor();
      }
      const ctx = audioRef.current;
      if (ctx.state === 'suspended') void ctx.resume();
      [0, 0.16].forEach((offset, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = i === 0 ? 880 : 1174;
        const start = ctx.currentTime + offset;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.18, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.14);
        osc.connect(gain).connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.16);
      });
    } catch {
      // audio unavailable — visual alert still shows
    }
  }, []);

  const fetchOrders = useCallback(async () => {
    if (!token) return;
    try {
      const data = (await api.adminDashboard(token)) as unknown as {
        orders?: KdsOrder[];
      };
      const list = data.orders || [];
      const pendingIds = new Set(
        list
          .filter((o) => o.status === 'pending' || o.status === 'received')
          .map((o) => o.id)
      );
      const prev = knownIdsRef.current;
      if (prev) {
        const fresh = [...pendingIds].filter((id) => !prev.has(id));
        if (fresh.length > 0) {
          if (soundOn) beep();
          if (notifyOn && 'Notification' in window && Notification.permission === 'granted') {
            new Notification('New Six Seasons order', {
              body: `${fresh.length} new order${fresh.length > 1 ? 's' : ''} in the kitchen queue.`,
            });
          }
        }
      }
      knownIdsRef.current = pendingIds;
      setOrders(list);
      setError('');
      setLastSync(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load kitchen orders.');
    } finally {
      setLoading(false);
    }
  }, [token, soundOn, notifyOn, beep]);

  useEffect(() => {
    if (!token) return;
    void fetchOrders();
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      void fetchOrders();
    }, 4000);
    return () => window.clearInterval(timer);
  }, [token, fetchOrders]);

  const advance = async (order: KdsOrder, status: string) => {
    try {
      await api.adminUpdateOrderStatus(token, order.id, status);
      await fetchOrders();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Status update failed.');
    }
  };

  if (!token) {
    return (
      <div className="pt-32 pb-24 px-4 max-w-xl mx-auto text-center space-y-5">
        <ChefHat className="w-14 h-14 text-[#9A6B1F] mx-auto" aria-hidden="true" />
        <h1 className="font-serif text-3xl font-bold text-[#2B050B]">Kitchen Display</h1>
        <p className="text-sm text-[#2B050B]/75 leading-relaxed">
          Sign in on the staff portal first (owner, kitchen, or cashier), then
          open this display.
        </p>
        <Link
          to={STAFF_PATH}
          className="inline-flex items-center gap-2 px-6 min-h-11 rounded-xl text-sm font-semibold gold-btn"
        >
          Go to Staff Portal
        </Link>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-16 px-3 sm:px-6 max-w-[110rem] mx-auto space-y-5">
      <div className="glass-panel rounded-3xl px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <ChefHat className="w-7 h-7 text-[#9A6B1F]" aria-hidden="true" />
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#2B050B] leading-none">
              Kitchen Display
            </h1>
            <p className="text-[11px] text-[#2B050B]/60 mt-1">
              {loading
                ? 'Loading orders…'
                : lastSync
                  ? `Live · synced ${lastSync.toLocaleTimeString()}`
                  : 'Live'}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSoundOn((v) => !v);
              beep();
            }}
            aria-pressed={soundOn}
            className={`inline-flex items-center gap-1.5 min-h-11 px-3.5 rounded-xl text-xs font-semibold border ${
              soundOn
                ? 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200'
                : 'liquid-glass-btn text-[#2B050B]/85'
            }`}
          >
            {soundOn ? (
              <Volume2 className="w-4 h-4" aria-hidden="true" />
            ) : (
              <VolumeX className="w-4 h-4" aria-hidden="true" />
            )}
            New-order sound
          </button>
          <button
            type="button"
            onClick={async () => {
              if ('Notification' in window && Notification.permission !== 'granted') {
                await Notification.requestPermission();
              }
              setNotifyOn((v) => !v);
            }}
            aria-pressed={notifyOn}
            className={`inline-flex items-center gap-1.5 min-h-11 px-3.5 rounded-xl text-xs font-semibold border ${
              notifyOn
                ? 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200'
                : 'liquid-glass-btn text-[#2B050B]/85'
            }`}
          >
            {notifyOn ? (
              <BellRing className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Bell className="w-4 h-4" aria-hidden="true" />
            )}
            Notifications
          </button>
          <button
            type="button"
            onClick={() => void fetchOrders()}
            className="inline-flex items-center gap-1.5 min-h-11 px-3.5 rounded-xl text-xs font-semibold liquid-glass-btn text-[#2B050B]"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            Refresh
          </button>
          <Link
            to={STAFF_PATH}
            className="inline-flex items-center min-h-11 px-3.5 rounded-xl text-xs font-semibold liquid-glass-btn text-[#2B050B]"
          >
            Staff Portal
          </Link>
        </div>
      </div>

      {error && (
        <p className="text-sm text-red-200 bg-red-500/10 border border-red-400/30 rounded-2xl px-4 py-3">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
        {COLUMNS.map((col) => {
          const colOrders = orders.filter((o) => col.statuses.includes(o.status));
          return (
            <section
              key={col.key}
              aria-label={col.label}
              className="glass-panel rounded-3xl p-4 space-y-3 min-h-40"
            >
              <h2 className="font-serif text-xl font-bold text-[#9A6B1F] flex items-center justify-between">
                {col.label}
                <span className="text-xs font-sans font-bold px-2.5 py-1 rounded-full bg-[#E6C47B]/15 border border-[#E6C47B]/30 text-[#9A6B1F]">
                  {colOrders.length}
                </span>
              </h2>
              {colOrders.length === 0 ? (
                <p className="text-sm text-[#2B050B]/55 py-6 text-center">
                  Nothing here right now.
                </p>
              ) : (
                colOrders.map((order) => (
                  <article
                    key={order.id}
                    className="glass-panel-light rounded-2xl p-4 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-lg font-bold text-[#2B050B]">
                        {order.order_code}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-[#FAF5EB]/10 text-[#2B050B]/85">
                        <Clock3 className="w-3 h-3" aria-hidden="true" />
                        {ageMinutes(order.created_at)} min
                      </span>
                      {order.table_number && (
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#E6C47B] text-[#160408]">
                          Table {order.table_number}
                        </span>
                      )}
                      <span className="text-xs uppercase text-[#2B050B]/65">
                        {order.order_type.replace('_', ' ')} · {order.channel}
                      </span>
                    </div>
                    <p className="text-base font-semibold text-[#2B050B]">
                      {order.customer_name}
                      <span className="text-[#2B050B]/60 font-normal text-sm">
                        {' '}
                        · Tk. {Number(order.total_amount).toLocaleString()}
                      </span>
                    </p>
                    {order.delivery_address && order.order_type === 'delivery' && (
                      <p className="text-xs text-[#2B050B]/65">
                        {order.delivery_address}
                        {order.delivery_zone ? ` · ${order.delivery_zone}` : ''}
                      </p>
                    )}
                    <ul className="space-y-1 text-sm text-[#2B050B]/90">
                      {order.items.map((item, idx) => (
                        <li key={idx}>
                          <span className="font-bold text-[#9A6B1F]">{item.quantity}×</span>{' '}
                          {item.name}
                          {item.portionLabel ? (
                            <span className="text-[#2B050B]/60"> ({item.portionLabel})</span>
                          ) : null}
                          {item.note && (
                            <span className="block text-xs text-amber-200 italic">
                              Note: {item.note}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                    {order.notes && (
                      <p className="text-xs text-amber-200 bg-amber-500/10 border border-amber-400/25 rounded-lg px-2.5 py-1.5">
                        {order.notes}
                      </p>
                    )}
                    {col.next && (
                      <button
                        type="button"
                        onClick={() => void advance(order, col.next!.status)}
                        className="w-full inline-flex items-center justify-center gap-2 min-h-11 rounded-xl text-sm font-bold gold-btn"
                      >
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        {col.next.label}
                      </button>
                    )}
                  </article>
                ))
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
