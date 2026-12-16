import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BellRing,
  CheckCircle2,
  ChefHat,
  Flag,
  CreditCard,
  Download,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  MessageSquareReply,
  Package,
  Plus,
  Printer,
  Receipt,
  RefreshCw,
  ShieldCheck,
  Star,
  Tag,
  Trash2,
  Upload,
} from 'lucide-react';
import { api } from '../api';
import { useConfig } from '../context/ConfigContext';
import type { AdminCoupon, GalleryItem, MenuItem, MenuPage, ReviewItem } from '../types';
import {
  AdminMediaManagerTab,
  AdminMenuEditorTab,
  AdminSiteCustomizerTab,
} from '../components/AdminCustomizerTabs';
import { AdminSalesReportTab } from '../components/AdminSalesReportTab';
import {
  AuditPanel,
  BulkPricePanel,
  MissingPhotosPanel,
  TableQrPanel,
} from '../components/AdminOpsPanels';

const REPLY_TEMPLATES = [
  'Thank you so much for dining with us! We are delighted you enjoyed it — hope to welcome you again soon at Six Seasons.',
  'Shukriya for your kind words! Our chefs work hard every day to keep the sizzle at this level. See you again soon.',
  'We are sorry we missed the mark this time. Please share details at +880 1348-285961 so we can make it right on your next visit.',
];
import { printCustomerReceipt80mm, printKitchenKOT } from '../utils/printReceipt';

interface AdminOrder {
  id: number;
  order_code: string;
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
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
  partner_status: string;
  scheduled_for?: string;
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

interface StaffUserInfo {
  id: number;
  username: string;
  role: 'owner' | 'kitchen' | 'cashier';
  is_active?: number;
  created_at?: string;
}

interface AdminDashboardData {
  user?: StaffUserInfo;
  staff?: StaffUserInfo[];
  orders: AdminOrder[];
  reservations: Array<{
    id: number;
    booking_code: string;
    customer_name: string;
    customer_phone: string;
    reservation_date: string;
    reservation_time: string;
    guests: number;
    seating_preference: string;
    occasion: string;
    status: string;
  }>;
  reviews: ReviewItem[];
  messages: Array<{
    id: number;
    name: string;
    email: string;
    phone: string;
    subject: string;
    message: string;
    created_at: string;
  }>;
  menuPages: MenuPage[];
  galleryItems: GalleryItem[];
  menuItems: MenuItem[];
  coupons: AdminCoupon[];
  settings: Record<string, string>;
}

const ORDER_STATUS_BUTTONS = [
  { id: 'pending', label: 'Pending' },
  { id: 'preparing', label: 'Preparing' },
  { id: 'out_for_delivery', label: 'Out for Delivery' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
];

function playNewOrderChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.16);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.46);
  } catch {
    // ignore audio autoplay block
  }
}

export function AdminPage() {
  const { config, refreshConfig } = useConfig();
  const [username, setUsername] = useState('owner');
  const [passwordInput, setPasswordInput] = useState('');
  const [sessionToken, setSessionToken] = useState(
    () => sessionStorage.getItem('ss_staff_token') || ''
  );
  const [staffUser, setStaffUser] = useState<StaffUserInfo | null>(null);
  const [authed, setAuthed] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [activeTab, setActiveTab] = useState<
    | 'orders'
    | 'reports'
    | 'reviews'
    | 'coupons'
    | 'customizer'
    | 'media'
    | 'menuItems'
    | 'reservations'
    | 'messages'
    | 'integrations'
    | 'menuPages'
    | 'staff'
    | 'qr'
    | 'audit'
  >('orders');

  const [newStaffUser, setNewStaffUser] = useState('');
  const [newStaffPass, setNewStaffPass] = useState('');
  const [newStaffRole, setNewStaffRole] = useState<'kitchen' | 'cashier' | 'owner'>('kitchen');
  const [staffMsg, setStaffMsg] = useState('');
  const [staffErr, setStaffErr] = useState('');
  const [curPw, setCurPw] = useState('');
  const [nextPw, setNextPw] = useState('');
  const [pwMsg, setPwMsg] = useState('');
  const [pwErr, setPwErr] = useState('');

  const [newOrderAlert, setNewOrderAlert] = useState(false);
  const prevOrderCountRef = useRef<number | null>(null);

  const [replyDrafts, setReplyDrafts] = useState<Record<number, string>>({});
  const [replySavedId, setReplySavedId] = useState<number | null>(null);

  // Coupon Form State
  const [cCode, setCCode] = useState('');
  const [cType, setCType] = useState<'percent' | 'fixed'>('percent');
  const [cValue, setCValue] = useState(10);
  const [cMinOrder, setCMinOrder] = useState(500);
  const [cExpiry, setCExpiry] = useState('2027-12-31');
  const [cActive, setCActive] = useState(true);
  const [couponMsg, setCouponMsg] = useState('');
  const [couponErr, setCouponErr] = useState('');

  const [settingsForm, setSettingsForm] = useState<Record<string, string>>({});
  const [saveMsg, setSaveMsg] = useState('');

  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadMsg, setUploadMsg] = useState('');

  const password = sessionToken;

  const loadDashboard = async (tok: string, detectNew = false) => {
    const res = (await api.adminDashboard(tok)) as unknown as AdminDashboardData;
    if (
      detectNew &&
      prevOrderCountRef.current !== null &&
      res.orders.length > prevOrderCountRef.current
    ) {
      setNewOrderAlert(true);
      playNewOrderChime();
    }
    prevOrderCountRef.current = res.orders.length;
    setData(res);
    if (res.user) setStaffUser(res.user);
    setSettingsForm(res.settings || {});
    setReplyDrafts((prev) => {
      const next = { ...prev };
      for (const r of res.reviews) {
        if (!(r.id in next)) {
          next[r.id] = r.admin_reply || '';
        }
      }
      return next;
    });
    setAuthed(true);
  };

  useEffect(() => {
    if (sessionToken && !authed) {
      loadDashboard(sessionToken, false).catch(() => {
        sessionStorage.removeItem('ss_staff_token');
        setSessionToken('');
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!authed || !sessionToken) return;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      loadDashboard(sessionToken, true).catch(() => {});
    }, 5000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authed, sessionToken]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await api.adminLogin(passwordInput, username);
      sessionStorage.setItem('ss_staff_token', res.token);
      setSessionToken(res.token);
      setStaffUser(res.user);
      setPasswordInput('');
      await loadDashboard(res.token, false);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Login failed.');
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponErr('');
    setCouponMsg('');
    try {
      await api.adminCreateCoupon(password, {
        code: cCode,
        discountType: cType,
        discountValue: Number(cValue),
        minOrderAmount: Number(cMinOrder),
        expiresAt: cExpiry,
        isActive: cActive,
      });
      setCCode('');
      setCouponMsg('Coupon created and synced with checkout!');
      await loadDashboard(password);
    } catch (err) {
      setCouponErr(err instanceof Error ? err.message : 'Unable to create coupon.');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveMsg('');
    try {
      await api.adminSaveSettings(password, settingsForm);
      await refreshConfig();
      await loadDashboard(password);
      setSaveMsg('API keys & social links saved to database!');
    } catch (err) {
      setSaveMsg(err instanceof Error ? err.message : 'Unable to save settings.');
    }
  };

  const handleUploadPage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) return;
    setUploadMsg('');
    try {
      const fd = new FormData();
      fd.append('title', uploadTitle || 'Menu Card Page');
      fd.append('image', uploadFile);
      await api.adminUploadMenuPage(password, fd);
      setUploadTitle('');
      setUploadFile(null);
      setUploadMsg('Menu image uploaded!');
      await loadDashboard(password);
    } catch (err) {
      setUploadMsg(err instanceof Error ? err.message : 'Unable to upload menu image.');
    }
  };

  if (!authed) {
    return (
      <div className="pt-32 pb-20 px-4 max-w-md mx-auto">
        <form onSubmit={handleLogin} className="glass-panel rounded-3xl p-8 space-y-5">
          <div className="w-12 h-12 rounded-2xl bg-[#E6C47B]/15 border border-[#E6C47B]/30 flex items-center justify-center text-[#9A6B1F] mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <div className="text-center">
            <h1 className="font-serif text-3xl font-bold text-[#2B050B]">
              Six Seasons Staff Portal
            </h1>
            <p className="text-xs text-[#2B050B]/65 mt-1">
              Role-based access for Owner, Cashier &amp; Kitchen teams
            </p>
          </div>
          <input
            type="text"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Staff username (e.g. owner)"
            autoComplete="username"
            className="w-full px-4 py-3 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B] focus:outline-none focus:border-[#E6C47B]"
          />
          <input
            type="password"
            required
            value={passwordInput}
            onChange={(e) => setPasswordInput(e.target.value)}
            placeholder="Enter password"
            autoComplete="current-password"
            className="w-full px-4 py-3 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B] focus:outline-none focus:border-[#E6C47B]"
          />
          {loginError && <p className="text-xs text-red-300">{loginError}</p>}
          <button type="submit" className="w-full py-3 rounded-xl text-sm font-semibold gold-btn">
            Sign In to Staff Portal
          </button>
        </form>
      </div>
    );
  }

  const pendingOrdersCount =
    data?.orders.filter((o) => o.status === 'pending' || o.status === 'received').length || 0;

  return (
    <div className="pt-28 pb-20 px-4 sm:px-6 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] uppercase tracking-[0.2em] text-[#9A6B1F] font-semibold">
              Signed in as {staffUser?.username || 'owner'} ({(staffUser?.role || 'owner').toUpperCase()})
            </span>
          </div>
          <h1 className="font-serif text-4xl font-bold text-[#2B050B] mt-1">
            Six Seasons Staff Portal
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {staffUser?.role === 'owner' && (
            <button
              type="button"
              onClick={async () => {
                const res = await fetch('/api/admin/backup', {
                  credentials: 'include',
                  headers: sessionToken ? { Authorization: `Bearer ${sessionToken}` } : {},
                });
                if (!res.ok) return;
                const blob = await res.blob();
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `sixseasons-backup-${new Date().toISOString().slice(0, 10)}.db`;
                a.click();
                URL.revokeObjectURL(url);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium liquid-glass-btn text-[#9A6B1F]"
            >
              <Download className="w-3.5 h-3.5" />
              <span>DB Backup</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setNewOrderAlert(false);
              loadDashboard(sessionToken);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium glass-panel-light hover:border-[#E6C47B]/50"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#9A6B1F]" />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={async () => {
              await api.adminLogout().catch(() => {});
              sessionStorage.removeItem('ss_staff_token');
              setSessionToken('');
              setStaffUser(null);
              setAuthed(false);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium bg-red-500/15 border border-red-400/30 text-red-200"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Lock</span>
          </button>
        </div>
      </div>

      {newOrderAlert && (
        <div className="rounded-2xl p-4 bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-between gap-3 animate-pulse">
          <div className="flex items-center gap-2.5 text-sm font-semibold text-emerald-200">
            <BellRing className="w-5 h-5 text-emerald-300" />
            <span>New incoming order received! Check Live Orders below.</span>
          </div>
          <button
            type="button"
            onClick={() => setNewOrderAlert(false)}
            className="text-xs underline text-emerald-100"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Primary & Secondary Tabs (Role-Based Access Control) */}
      <div className="flex md:flex-wrap gap-2 overflow-x-auto no-scrollbar pb-1">
        {[
          {
            id: 'orders',
            label: `Live Orders (${data?.orders.length || 0})`,
            badge: pendingOrdersCount > 0 ? `${pendingOrdersCount} new` : '',
            roles: ['owner', 'cashier', 'kitchen'],
          },
          { id: 'reports', label: 'Sales & VAT Report', badge: '', roles: ['owner', 'cashier'] },
          {
            id: 'reviews',
            label: `Reviews Moderation (${data?.reviews.length || 0})`,
            badge: '',
            roles: ['owner', 'cashier'],
          },
          { id: 'coupons', label: `Coupon Manager (${data?.coupons?.length || 0})`, badge: '', roles: ['owner'] },
          { id: 'customizer', label: 'Site Customizer (Text & Colors)', badge: '', roles: ['owner'] },
          { id: 'media', label: 'Media, Logos & Video', badge: '', roles: ['owner'] },
          {
            id: 'menuItems',
            label: `Menu Editor (${data?.menuItems?.length || 0})`,
            badge: '',
            roles: ['owner', 'kitchen'],
          },
          {
            id: 'reservations',
            label: `Reservations (${data?.reservations.length || 0})`,
            badge: '',
            roles: ['owner', 'cashier'],
          },
          { id: 'messages', label: `Inquiries (${data?.messages.length || 0})`, badge: '', roles: ['owner'] },
          { id: 'integrations', label: 'Payments, Foodpanda & Socials', badge: '', roles: ['owner'] },
          { id: 'menuPages', label: `Menu Pictures (${data?.menuPages.length || 0})`, badge: '', roles: ['owner'] },
          { id: 'qr', label: 'Table QR Codes', badge: '', roles: ['owner'] },
          { id: 'audit', label: 'Audit & Backup', badge: '', roles: ['owner'] },
          { id: 'staff', label: `Staff & RBAC (${data?.staff?.length || 0})`, badge: '', roles: ['owner'] },
        ]
          .filter((t) => t.roles.includes(staffUser?.role || 'owner'))
          .map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition ${
              activeTab === tab.id
                ? 'gold-btn font-semibold'
                : 'liquid-glass-btn text-[#2B050B]/85'
            }`}
          >
            <span>{tab.label}</span>
            {tab.badge && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500 text-[#160408]">
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* 1. LIVE ORDERS TAB */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Link
              to="/kitchen"
              className="inline-flex items-center gap-1.5 min-h-11 px-4 rounded-xl text-xs font-semibold gold-btn"
            >
              <ChefHat className="w-3.5 h-3.5" aria-hidden="true" />
              Open Kitchen Display
            </Link>
          </div>
          {data?.orders.length === 0 ? (
            <div className="glass-panel rounded-3xl p-10 text-center text-sm text-[#2B050B]/65">
              No online orders placed yet. New orders trigger a live sound &amp; badge here.
            </div>
          ) : (
            data?.orders.map((order) => {
              const isNew = order.status === 'pending' || order.status === 'received';
              return (
                <div
                  key={order.id}
                  className={`glass-panel rounded-3xl p-5 sm:p-6 space-y-4 ${
                    isNew ? 'border-[#E6C47B]/60' : ''
                  }`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        {isNew && (
                          <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/35">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                            New Order
                          </span>
                        )}
                        <span className="font-mono font-bold text-[#9A6B1F] text-base">
                          {order.order_code}
                        </span>
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#FAF5EB]/10 uppercase">
                          {order.channel} · {order.order_type}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                            order.payment_status === 'paid'
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/35'
                              : order.payment_status === 'pending_verification'
                                ? 'bg-amber-500/20 text-amber-200 border-amber-400/35'
                                : order.payment_status === 'refunded'
                                  ? 'bg-sky-500/20 text-sky-200 border-sky-400/35'
                                  : 'bg-[#FAF5EB]/10 text-[#2B050B]/80 border-[#E6C47B]/20'
                          }`}
                        >
                          <CreditCard className="w-3 h-3" />
                          {(order.payment_method || 'cod').toUpperCase()} ·{' '}
                          {(order.payment_status || 'unpaid').replace('_', ' ').toUpperCase()}
                        </span>
                        {order.transaction_id && (
                          <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-[#9A6B1F]">
                            TrxID: {order.transaction_id}
                          </span>
                        )}
                        {order.coupon_code && (
                          <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">
                            Coupon: {order.coupon_code} (-Tk. {Number(order.discount_amount || 0).toLocaleString()})
                          </span>
                        )}
                        {order.scheduled_for && (
                          <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/15 text-[#9A6B1F] border border-[#9A6B1F]/30 font-semibold">
                            Scheduled: {order.scheduled_for}
                          </span>
                        )}
                      </div>

                      <p className="text-base font-semibold text-[#2B050B]">
                        {order.customer_name} · {order.customer_phone} ·{' '}
                        <span className="text-[#9A6B1F]">
                          Tk. {order.total_amount.toLocaleString()}
                        </span>
                      </p>
                      <p className="text-xs text-[#2B050B]/65">{order.delivery_address}</p>
                      {order.notes && (
                        <p className="text-xs text-[#9A6B1F]/90">
                          Order Instructions: {order.notes}
                        </p>
                      )}
                    </div>

                    {/* One-Click Status, Payment Verification & Print Controls */}
                    <div className="flex flex-col items-start lg:items-end gap-2 shrink-0">
                      <div className="flex flex-wrap gap-1.5">
                        {ORDER_STATUS_BUTTONS.map((btn) => {
                          const active =
                            order.status === btn.id ||
                            (btn.id === 'pending' && order.status === 'received');
                          return (
                            <button
                              key={btn.id}
                              type="button"
                              onClick={async () => {
                                await api.adminUpdateOrderStatus(password, order.id, btn.id);
                                await loadDashboard(password);
                              }}
                              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                                active
                                  ? 'bg-gradient-to-r from-[#F2DC9B] to-[#C99A49] text-[#160408] border-transparent'
                                  : 'bg-[#FAF5EB]/5 border-[#E6C47B]/20 text-[#2B050B]/75 hover:border-[#E6C47B]/55'
                              }`}
                            >
                              {btn.label}
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={async () => {
                            await api.adminUpdateOrderStatus(password, order.id, {
                              paymentStatus: order.payment_status === 'paid' ? 'unpaid' : 'paid',
                            });
                            await loadDashboard(password);
                          }}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                            order.payment_status === 'paid'
                              ? 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200'
                              : 'bg-amber-500/15 border-amber-400/35 text-amber-200 hover:bg-emerald-500/20 hover:border-emerald-400/45 hover:text-emerald-200'
                          }`}
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>{order.payment_status === 'paid' ? 'Payment Verified' : 'Mark Paid'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => printKitchenKOT(order, config.restaurant)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold liquid-glass-btn text-[#2B050B]"
                        >
                          <Printer className="w-3.5 h-3.5 text-[#9A6B1F]" />
                          <span>Print KOT</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => printCustomerReceipt80mm(order, config.restaurant)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold liquid-glass-btn text-[#9A6B1F]"
                        >
                          <Receipt className="w-3.5 h-3.5 text-[#9A6B1F]" />
                          <span>80mm Receipt</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Itemized Breakdown with Per-Item Notes */}
                  <div className="glass-panel-light rounded-2xl p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="text-xs text-[#2B050B]/85">
                        <span className="font-semibold">
                          {item.quantity}x {item.name}
                        </span>{' '}
                        <span className="text-[#2B050B]/60">({item.portionLabel})</span>
                        {item.note && (
                          <p className="text-[11px] text-[#9A6B1F] italic">Note: {item.note}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* 2. SALES & VAT RECONCILIATION REPORT TAB */}
      {activeTab === 'reports' && <AdminSalesReportTab password={password} />}

      {/* 3. REVIEWS MODERATION TAB */}
      {activeTab === 'reviews' && (
        <div className="space-y-4">
          {data?.reviews.map((rev) => (
            <div key={rev.id} className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-semibold text-[#2B050B] text-base">
                      {rev.customer_name}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-[#9A6B1F]">
                      <Mail className="w-3.5 h-3.5" />
                      {rev.customer_email}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-[#9A6B1F]">
                      <Star className="w-3.5 h-3.5 fill-[#E6C47B]" /> {rev.rating}/5
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#FAF5EB]/5 border border-[#E6C47B]/20 text-[#2B050B]/70">
                      {rev.visit_type}
                    </span>
                    {rev.is_flagged === 1 && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-200">
                        <Flag className="w-3 h-3" aria-hidden="true" />
                        Flagged
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[#2B050B]/85 italic">&ldquo;{rev.comment}&rdquo;</p>
                </div>

                <div className="flex flex-col gap-2 shrink-0 self-start">
                <button
                  type="button"
                  onClick={async () => {
                    await api.adminUpdateReview(password, rev.id, {
                      isApproved: rev.is_approved !== 1,
                    });
                    await loadDashboard(password);
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold border shrink-0 self-start ${
                    rev.is_approved === 1
                      ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300'
                      : 'bg-red-500/10 border-red-400/30 text-red-200'
                  }`}
                >
                  {rev.is_approved === 1 ? 'Visible on Homepage' : 'Hidden from Public'}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await api.adminUpdateReview(password, rev.id, {
                      isFlagged: rev.is_flagged !== 1,
                    });
                    await loadDashboard(password);
                  }}
                  aria-pressed={rev.is_flagged === 1}
                  className={`inline-flex items-center justify-center gap-1.5 px-4 min-h-11 rounded-xl text-xs font-semibold border ${
                    rev.is_flagged === 1
                      ? 'bg-amber-500/20 border-amber-400/45 text-amber-200'
                      : 'bg-[#FAF5EB]/5 border-[#E6C47B]/25 text-[#2B050B]/75 hover:border-amber-400/50'
                  }`}
                >
                  <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                  {rev.is_flagged === 1 ? 'Flagged — tap to clear' : 'Flag for follow-up'}
                </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-3">
                {REPLY_TEMPLATES.map((tpl, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() =>
                      setReplyDrafts((d) => ({ ...d, [rev.id]: tpl }))
                    }
                    className="min-h-11 px-3 rounded-xl text-[11px] font-semibold liquid-glass-btn text-[#9A6B1F]"
                  >
                    Template {i + 1}
                  </button>
                ))}
              </div>
              <div className="flex flex-col sm:flex-row gap-2 pt-1">
                <div className="relative flex-1">
                  <MessageSquareReply className="w-4 h-4 text-[#9A6B1F] absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={replyDrafts[rev.id] ?? ''}
                    onChange={(e) =>
                      setReplyDrafts((d) => ({ ...d, [rev.id]: e.target.value }))
                    }
                    placeholder="Write official Six Seasons reply to show publicly..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-xs sm:text-sm text-[#2B050B] focus:outline-none focus:border-[#E6C47B]"
                  />
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await api.adminUpdateReview(password, rev.id, {
                      adminReply: replyDrafts[rev.id] || '',
                    });
                    setReplySavedId(rev.id);
                    await loadDashboard(password);
                    window.setTimeout(() => setReplySavedId(null), 2000);
                  }}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold gold-btn shrink-0"
                >
                  {replySavedId === rev.id
                    ? 'Reply Saved!'
                    : rev.admin_reply
                      ? 'Update Reply'
                      : 'Post Reply'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 3. COUPON MANAGER ("ADD COUPON") TAB */}
      {activeTab === 'coupons' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleCreateCoupon}
            className="lg:col-span-5 glass-panel rounded-3xl p-6 space-y-4"
          >
            <div className="flex items-center gap-2 border-b border-[#E6C47B]/20 pb-3">
              <Tag className="w-5 h-5 text-[#9A6B1F]" />
              <h2 className="font-serif text-2xl font-bold text-[#2B050B]">Add Coupon</h2>
            </div>

            <div>
              <label className="block text-xs text-[#2B050B]/70 mb-1">Promo Code *</label>
              <input
                required
                type="text"
                value={cCode}
                onChange={(e) => setCCode(e.target.value.toUpperCase())}
                placeholder="e.g. DHAKA20 or SAVE200"
                className="w-full px-4 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B] uppercase"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#2B050B]/70 mb-1">Discount Type</label>
                <select
                  value={cType}
                  onChange={(e) => setCType(e.target.value as 'percent' | 'fixed')}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B]"
                >
                  <option value="percent">Percentage (%)</option>
                  <option value="fixed">Fixed Amount (Tk.)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#2B050B]/70 mb-1">
                  Value ({cType === 'percent' ? '%' : 'Tk.'}) *
                </label>
                <input
                  required
                  type="number"
                  min={1}
                  max={cType === 'percent' ? 100 : 10000}
                  value={cValue}
                  onChange={(e) => setCValue(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#2B050B]/70 mb-1">Min Order (Tk.)</label>
                <input
                  type="number"
                  min={0}
                  value={cMinOrder}
                  onChange={(e) => setCMinOrder(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#2B050B]/70 mb-1">Expiry Date</label>
                <input
                  type="date"
                  value={cExpiry}
                  onChange={(e) => setCExpiry(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B]"
                />
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-sm text-[#2B050B]/85 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={cActive}
                onChange={(e) => setCActive(e.target.checked)}
                className="accent-[#E6C47B] w-4 h-4"
              />
              <span>Active immediately on checkout cart</span>
            </label>

            {couponErr && <p className="text-xs text-red-300">{couponErr}</p>}
            {couponMsg && (
              <p className="text-xs text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                {couponMsg}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-xl text-sm font-semibold gold-btn flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Create Coupon</span>
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {data?.coupons.map((cp) => (
              <div
                key={cp.id}
                className="glass-panel rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-lg font-bold text-[#9A6B1F]">
                      {cp.code}
                    </span>
                    <span
                      className={`text-[11px] px-2.5 py-0.5 rounded-full border ${
                        cp.is_active === 1
                          ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300'
                          : 'bg-[#FAF5EB]/5 border-[#2B050B]/20 text-[#2B050B]/55'
                      }`}
                    >
                      {cp.is_active === 1 ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <p className="text-sm text-[#2B050B]/80">
                    {cp.discount_type === 'percent'
                      ? `${cp.discount_value}% Off`
                      : `Tk. ${cp.discount_value} Off`}{' '}
                    · Min Order: Tk. {Number(cp.min_order_amount).toLocaleString()}
                    {cp.expires_at ? ` · Expires ${cp.expires_at}` : ''}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      await api.adminToggleCoupon(password, cp.id, cp.is_active !== 1);
                      await loadDashboard(password);
                    }}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition ${
                      cp.is_active === 1
                        ? 'bg-amber-500/15 border-amber-400/30 text-amber-200'
                        : 'bg-emerald-500/15 border-emerald-400/30 text-emerald-200'
                    }`}
                  >
                    {cp.is_active === 1 ? 'Deactivate' : 'Activate'}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await api.adminDeleteCoupon(password, cp.id);
                      await loadDashboard(password);
                    }}
                    className="p-2 rounded-xl bg-red-500/10 border border-red-400/25 text-red-300 hover:bg-red-500/20"
                    aria-label={`Delete coupon ${cp.code}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SITE CUSTOMIZER TAB */}
      {activeTab === 'customizer' && (
        <AdminSiteCustomizerTab
          password={password}
          settingsForm={settingsForm}
          setSettingsForm={setSettingsForm}
          onSaved={async () => {
            await refreshConfig();
            await loadDashboard(password);
          }}
        />
      )}

      {/* MEDIA, LOGOS & GALLERY TAB */}
      {activeTab === 'media' && (
        <AdminMediaManagerTab
          password={password}
          settingsForm={settingsForm}
          setSettingsForm={setSettingsForm}
          galleryItems={data?.galleryItems || []}
          onReload={async () => {
            await refreshConfig();
            await loadDashboard(password);
          }}
        />
      )}

      {/* MENU EDITOR TAB */}
      {activeTab === 'menuItems' && (
        <div className="space-y-5">
          <MissingPhotosPanel
            password={password}
            items={data?.menuItems || []}
            onReload={async () => {
              await loadDashboard(password);
            }}
          />
          <BulkPricePanel
            password={password}
            items={data?.menuItems || []}
            onReload={async () => {
              await loadDashboard(password);
            }}
          />
          <AdminMenuEditorTab
            password={password}
            menuItems={data?.menuItems || []}
            onReload={async () => {
              await loadDashboard(password);
            }}
          />
        </div>
      )}

      {activeTab === 'qr' && <TableQrPanel />}

      {activeTab === 'audit' && <AuditPanel password={password} />}

      {/* RESERVATIONS TAB */}
      {activeTab === 'reservations' && (
        <div className="space-y-3">
          {data?.reservations.length === 0 ? (
            <div className="glass-panel rounded-3xl p-10 text-center text-sm text-[#2B050B]/65">
              No table reservations yet.
            </div>
          ) : (
            data?.reservations.map((res) => (
              <div
                key={res.id}
                className="glass-panel rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <p className="font-mono text-xs text-[#9A6B1F]">{res.booking_code}</p>
                  <p className="text-base font-semibold text-[#2B050B]">
                    {res.customer_name} ({res.guests} guests) — {res.customer_phone}
                  </p>
                  <p className="text-xs text-[#2B050B]/70">
                    {res.reservation_date} at {res.reservation_time} · {res.seating_preference} ·{' '}
                    {res.occasion}
                  </p>
                </div>
                <select
                  value={res.status}
                  onChange={async (e) => {
                    await api.adminUpdateReservationStatus(password, res.id, e.target.value);
                    await loadDashboard(password);
                  }}
                  className="px-3 py-2 rounded-xl bg-[#F7F0E3] border border-[#E6C47B]/30 text-xs text-[#9A6B1F]"
                >
                  {['confirmed', 'seated', 'completed', 'cancelled'].map((s) => (
                    <option key={s} value={s}>
                      {s.toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>
            ))
          )}
        </div>
      )}

      {/* MESSAGES TAB */}
      {activeTab === 'messages' && (
        <div className="space-y-3">
          {data?.messages.length === 0 ? (
            <div className="glass-panel rounded-3xl p-10 text-center text-sm text-[#2B050B]/65">
              No contact inquiries yet.
            </div>
          ) : (
            data?.messages.map((m) => (
              <div key={m.id} className="glass-panel rounded-2xl p-5 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-[#2B050B]">
                    {m.name} · <span className="text-[#9A6B1F]">{m.email}</span>
                  </p>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#E6C47B]/15 text-[#9A6B1F]">
                    {m.subject}
                  </span>
                </div>
                <p className="text-sm text-[#2B050B]/80">{m.message}</p>
              </div>
            ))
          )}
        </div>
      )}

      {/* INTEGRATIONS TAB */}
      {activeTab === 'integrations' && (
        <form onSubmit={handleSaveSettings} className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-2 border-b border-[#E6C47B]/20 pb-4">
            <KeyRound className="w-5 h-5 text-[#9A6B1F]" />
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#2B050B]">
                Foodpanda, Pathao Food &amp; Social Media Keys
              </h2>
              <p className="text-xs text-[#2B050B]/65">
                Paste your API keys and page links here anytime (or in <code>.env</code>) — changes take effect immediately.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass-panel-light rounded-2xl p-5 space-y-3">
              <h3 className="font-semibold text-[#9A6B1F] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" />
                Foodpanda API Settings
              </h3>
              <input
                type="text"
                value={settingsForm.foodpanda_api_key || ''}
                onChange={(e) =>
                  setSettingsForm((s) => ({ ...s, foodpanda_api_key: e.target.value }))
                }
                placeholder="FOODPANDA_API_KEY"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-xs text-[#2B050B]"
              />
              <input
                type="text"
                value={settingsForm.foodpanda_store_id || ''}
                onChange={(e) =>
                  setSettingsForm((s) => ({ ...s, foodpanda_store_id: e.target.value }))
                }
                placeholder="FOODPANDA_STORE_ID"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-xs text-[#2B050B]"
              />
              <input
                type="url"
                value={settingsForm.foodpanda_store_url || ''}
                onChange={(e) =>
                  setSettingsForm((s) => ({ ...s, foodpanda_store_url: e.target.value }))
                }
                placeholder="Public Foodpanda Restaurant URL (optional)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-xs text-[#2B050B]"
              />
            </div>

            <div className="glass-panel-light rounded-2xl p-5 space-y-3">
              <h3 className="font-semibold text-[#9A6B1F] flex items-center gap-2">
                <Package className="w-4 h-4" />
                Pathao Food API Settings
              </h3>
              <input
                type="text"
                value={settingsForm.pathao_client_id || ''}
                onChange={(e) =>
                  setSettingsForm((s) => ({ ...s, pathao_client_id: e.target.value }))
                }
                placeholder="PATHAO_CLIENT_ID"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-xs text-[#2B050B]"
              />
              <input
                type="text"
                value={settingsForm.pathao_client_secret || ''}
                onChange={(e) =>
                  setSettingsForm((s) => ({ ...s, pathao_client_secret: e.target.value }))
                }
                placeholder="PATHAO_CLIENT_SECRET"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-xs text-[#2B050B]"
              />
              <input
                type="text"
                value={settingsForm.pathao_store_id || ''}
                onChange={(e) =>
                  setSettingsForm((s) => ({ ...s, pathao_store_id: e.target.value }))
                }
                placeholder="PATHAO_STORE_ID"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-xs text-[#2B050B]"
              />
            </div>
          </div>

          {/* SSLCommerz & Mobile Banking Payment Gateway Settings */}
          <div className="glass-panel-light rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-semibold text-[#9A6B1F] flex items-center gap-2">
                <CreditCard className="w-4 h-4" />
                SSLCommerz Payment Gateway &amp; Mobile Banking
              </h3>
              <div className="flex flex-wrap items-center gap-4 text-xs text-[#2B050B]/85">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settingsForm.sslcommerz_enabled !== '0'}
                    onChange={(e) =>
                      setSettingsForm((s) => ({
                        ...s,
                        sslcommerz_enabled: e.target.checked ? '1' : '0',
                      }))
                    }
                    className="accent-[#E6C47B] w-4 h-4"
                  />
                  <span>Show SSLCommerz at Checkout</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settingsForm.sslcommerz_sandbox !== '0'}
                    onChange={(e) =>
                      setSettingsForm((s) => ({
                        ...s,
                        sslcommerz_sandbox: e.target.checked ? '1' : '0',
                      }))
                    }
                    className="accent-[#E6C47B] w-4 h-4"
                  />
                  <span>Sandbox Mode</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settingsForm.payment_cod_enabled !== '0'}
                    onChange={(e) =>
                      setSettingsForm((s) => ({
                        ...s,
                        payment_cod_enabled: e.target.checked ? '1' : '0',
                      }))
                    }
                    className="accent-[#E6C47B] w-4 h-4"
                  />
                  <span>Cash on Delivery</span>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                value={settingsForm.sslcommerz_store_id || ''}
                onChange={(e) =>
                  setSettingsForm((s) => ({ ...s, sslcommerz_store_id: e.target.value }))
                }
                placeholder="SSLCOMMERZ_STORE_ID (paste Store ID when ready)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-xs text-[#2B050B]"
              />
              <input
                type="password"
                value={settingsForm.sslcommerz_store_password || ''}
                onChange={(e) =>
                  setSettingsForm((s) => ({ ...s, sslcommerz_store_password: e.target.value }))
                }
                placeholder="SSLCOMMERZ_STORE_PASSWORD"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-xs text-[#2B050B]"
              />
              <input
                type="text"
                value={settingsForm.bkash_manual_number || ''}
                onChange={(e) =>
                  setSettingsForm((s) => ({ ...s, bkash_manual_number: e.target.value }))
                }
                placeholder="Optional bKash Send-Money Merchant/Personal Number"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-xs text-[#2B050B]"
              />
              <input
                type="text"
                value={settingsForm.nagad_manual_number || ''}
                onChange={(e) =>
                  setSettingsForm((s) => ({ ...s, nagad_manual_number: e.target.value }))
                }
                placeholder="Optional Nagad Send-Money Number"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-xs text-[#2B050B]"
              />
            </div>
          </div>

          {/* Automated Customer SMS/WhatsApp & Chef Kitchen Webhooks */}
          <div className="glass-panel-light rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-semibold text-[#9A6B1F] flex items-center gap-2">
                  <BellRing className="w-4 h-4" />
                  Automated Customer SMS/WhatsApp &amp; Chef Kitchen Alerts
                </h3>
                <p className="text-[11px] text-[#2B050B]/65 mt-0.5">
                  Paste your Make / n8n / Zapier / WhatsApp Cloud / Telegram / SSLWireless webhook URLs. Whenever a new order arrives, the chef gets an instant ticket automatically without checking Admin.
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  setSaveMsg('');
                  try {
                    await api.adminTestWebhook(password);
                    setSaveMsg('Test order & chef webhook ping dispatched!');
                  } catch (err) {
                    setSaveMsg(err instanceof Error ? err.message : 'Webhook test failed.');
                  }
                }}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold liquid-glass-btn text-[#9A6B1F]"
              >
                Send Test Webhook
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#2B050B]/70 mb-1">
                  Chef Kitchen Auto-Notify Webhook URL (Telegram / WhatsApp / Slack / n8n)
                </label>
                <input
                  type="url"
                  value={settingsForm.chef_webhook_url || ''}
                  onChange={(e) =>
                    setSettingsForm((s) => ({ ...s, chef_webhook_url: e.target.value }))
                  }
                  placeholder="https://hook.eu1.make.com/..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-xs text-[#2B050B]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#2B050B]/70 mb-1">
                  Customer Order SMS / WhatsApp Webhook URL
                </label>
                <input
                  type="url"
                  value={settingsForm.order_webhook_url || ''}
                  onChange={(e) =>
                    setSettingsForm((s) => ({ ...s, order_webhook_url: e.target.value }))
                  }
                  placeholder="https://api.your-sms-or-whatsapp-bridge.com/send"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-xs text-[#2B050B]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#2B050B]/70 mb-1">
                  Optional SMS / Webhook API Key (sent as X-API-Key header)
                </label>
                <input
                  type="password"
                  value={settingsForm.sms_api_key || ''}
                  onChange={(e) =>
                    setSettingsForm((s) => ({ ...s, sms_api_key: e.target.value }))
                  }
                  placeholder="Optional X-API-Key token"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-xs text-[#2B050B]"
                />
              </div>
            </div>
          </div>

          {/* Google Sheets & Excel Daily Auto-Sync */}
          <div className="glass-panel-light rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-semibold text-[#9A6B1F] flex items-center gap-2">
                  <Download className="w-4 h-4" />
                  Google Sheets &amp; Excel Daily Auto-Sync (11:10 PM BD)
                </h3>
                <p className="text-[11px] text-[#2B050B]/65 mt-0.5">
                  Automatically appends your daily Sales, 5% VAT, Payment &amp; Top Dish totals to a Google Sheet or Excel Online every night after closing (plus optional live row per order).
                </p>
                {settingsForm.sheets_last_sync_status && (
                  <p className="text-[11px] font-mono text-[#9A6B1F] mt-1">
                    Last Sync ({settingsForm.sheets_last_synced_date || '—'}):{' '}
                    {settingsForm.sheets_last_sync_status}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={async () => {
                  setSaveMsg('');
                  try {
                    const res = await api.adminSyncSheets(password);
                    setSaveMsg(`Daily summary for ${res.date} synced to Google Sheets / Excel!`);
                    await loadDashboard(password);
                  } catch (err) {
                    setSaveMsg(err instanceof Error ? err.message : 'Sheets sync failed.');
                  }
                }}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold gold-btn"
              >
                Sync Today Now
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#2B050B]/70 mb-1">
                  Google Apps Script Web App URL (or Make / Power Automate Excel URL)
                </label>
                <input
                  type="url"
                  value={settingsForm.sheets_webhook_url || ''}
                  onChange={(e) =>
                    setSettingsForm((s) => ({ ...s, sheets_webhook_url: e.target.value }))
                  }
                  placeholder="https://script.google.com/macros/s/.../exec"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-xs text-[#2B050B]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#2B050B]/70 mb-1">
                  Optional Sync Secret (sent as X-Sheets-Secret header)
                </label>
                <input
                  type="password"
                  value={settingsForm.sheets_secret || ''}
                  onChange={(e) =>
                    setSettingsForm((s) => ({ ...s, sheets_secret: e.target.value }))
                  }
                  placeholder="Optional shared secret"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-xs text-[#2B050B]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-xs text-[#2B050B]/85">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settingsForm.sheets_auto_sync !== '0'}
                  onChange={(e) =>
                    setSettingsForm((s) => ({
                      ...s,
                      sheets_auto_sync: e.target.checked ? '1' : '0',
                    }))
                  }
                  className="accent-[#E6C47B] w-4 h-4"
                />
                <span>Enable Everyday Auto-Sync (11:10 PM Dhaka)</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settingsForm.sheets_sync_each_order === '1'}
                  onChange={(e) =>
                    setSettingsForm((s) => ({
                      ...s,
                      sheets_sync_each_order: e.target.checked ? '1' : '0',
                    }))
                  }
                  className="accent-[#E6C47B] w-4 h-4"
                />
                <span>Also append each individual order live</span>
              </label>
            </div>

            <details className="rounded-xl bg-[#EFE4D0]/70 border border-[#9A6B1F]/20 p-3 text-xs">
              <summary className="cursor-pointer font-semibold text-[#9A6B1F]">
                60-Second Free Setup: Copy Google Apps Script for your Google Sheet
              </summary>
              <p className="text-[11px] text-[#2B050B]/75 mt-2 mb-2">
                In your Google Sheet, open <strong>Extensions → Apps Script</strong>, paste this code, click <strong>Deploy → New deployment → Web app (Anyone can access)</strong>, and paste the URL above:
              </p>
              <pre className="overflow-x-auto p-3 rounded-lg bg-[#2B050B] text-[#FBF6EC] text-[10px] leading-relaxed select-all">{`function doPost(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var data = JSON.parse(e.postData.contents);
  if (data.mode === 'order_row') {
    var os = ss.getSheetByName('Orders') || ss.insertSheet('Orders');
    if (os.getLastRow() === 0) os.appendRow(['Order Code','Customer','Phone','Type','Channel','Scheduled','Total','Payment','Created At']);
    var o = data.order;
    os.appendRow([o.orderCode,o.customerName,o.customerPhone,o.orderType,o.channel,o.scheduledFor||'ASAP',o.totalAmount,o.paymentMethod,o.createdAt]);
  } else if (data.summary) {
    var ds = ss.getSheetByName('Daily Summary') || ss.insertSheet('Daily Summary');
    if (ds.getLastRow() === 0) ds.appendRow(['Date','Total Orders','Completed','Cancelled','Gross','Discount','VAT 5%','Grand Total','Paid','Unpaid','Cash','SSLCommerz','bKash','Nagad','Top Dish']);
    var s = data.summary;
    ds.appendRow([s.date,s.totalOrders,s.completedOrders,s.cancelledOrders,s.grossSubtotal,s.totalDiscount,s.vatTotal,s.grandTotal,s.paidAmount,s.unpaidAmount,s.cashTotal,s.sslcommerzTotal,s.bkashTotal,s.nagadTotal,s.topDish]);
  }
  return ContentService.createTextOutput(JSON.stringify({ok:true})).setMimeType(ContentService.MimeType.JSON);
}`}</pre>
            </details>
          </div>

          <div className="glass-panel-light rounded-2xl p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#2B050B]/70 mb-1">
                Primary WhatsApp Order Number (e.g. +8801348285961)
              </label>
              <input
                type="text"
                value={settingsForm.whatsapp_number || ''}
                onChange={(e) =>
                  setSettingsForm((s) => ({ ...s, whatsapp_number: e.target.value }))
                }
                placeholder="+8801348285961"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-xs text-[#2B050B]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#2B050B]/70 mb-1">
                WhatsApp Support Numbers (comma-separated to add multiple lines)
              </label>
              <input
                type="text"
                value={settingsForm.whatsapp_support_numbers || ''}
                onChange={(e) =>
                  setSettingsForm((s) => ({ ...s, whatsapp_support_numbers: e.target.value }))
                }
                placeholder="+8801348285961, +8801711464311"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-xs text-[#2B050B]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#2B050B]/70 mb-1">
                Facebook Page URL (activates Facebook link box)
              </label>
              <input
                type="url"
                value={settingsForm.facebook_url || ''}
                onChange={(e) =>
                  setSettingsForm((s) => ({ ...s, facebook_url: e.target.value }))
                }
                placeholder="https://facebook.com/sixseasonsrestaurant"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-xs text-[#2B050B]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#2B050B]/70 mb-1">
                Instagram Page URL (activates Instagram link box)
              </label>
              <input
                type="url"
                value={settingsForm.instagram_url || ''}
                onChange={(e) =>
                  setSettingsForm((s) => ({ ...s, instagram_url: e.target.value }))
                }
                placeholder="https://instagram.com/sixseasonsrestaurant"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-xs text-[#2B050B]"
              />
            </div>
          </div>

          {saveMsg && (
            <div className="flex items-center gap-2 text-sm text-emerald-300 bg-emerald-500/10 border border-emerald-400/30 rounded-xl px-4 py-2.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>{saveMsg}</span>
            </div>
          )}

          <button type="submit" className="px-6 py-3 rounded-xl text-sm font-semibold gold-btn">
            Save All Keys &amp; Links
          </button>
        </form>
      )}

      {/* MENU PICTURES TAB */}
      {activeTab === 'menuPages' && (
        <div className="space-y-6">
          <form onSubmit={handleUploadPage} className="glass-panel rounded-3xl p-6 space-y-4">
            <h2 className="font-serif text-2xl font-bold text-[#9A6B1F] flex items-center gap-2">
              <Upload className="w-5 h-5" />
              Upload Additional Menu Picture
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
              <input
                type="text"
                value={uploadTitle}
                onChange={(e) => setUploadTitle(e.target.value)}
                placeholder="Page title (e.g. Ramadan Special Menu)"
                className="px-4 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B]"
              />
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                className="text-xs text-[#2B050B]/80"
              />
              <button type="submit" className="px-5 py-2.5 rounded-xl text-sm font-semibold gold-btn">
                Upload Menu Image
              </button>
            </div>
            {uploadMsg && <p className="text-xs text-emerald-300">{uploadMsg}</p>}
          </form>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {data?.menuPages.map((p) => (
              <div key={p.id} className="glass-panel rounded-2xl p-3 space-y-2">
                <img
                  src={p.image_url}
                  alt={p.title}
                  className="w-full h-44 object-cover rounded-xl"
                />
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-medium text-[#2B050B] truncate">{p.title}</p>
                  <button
                    type="button"
                    onClick={async () => {
                      await api.adminDeleteMenuPage(password, p.id);
                      await loadDashboard(password);
                    }}
                    className="text-red-300/70 hover:text-red-300"
                    aria-label="Delete menu page"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* STAFF & RBAC TAB (Owner Only) */}
      {activeTab === 'staff' && staffUser?.role === 'owner' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setStaffErr('');
              setStaffMsg('');
              try {
                await api.adminCreateStaff(sessionToken, {
                  username: newStaffUser,
                  password: newStaffPass,
                  role: newStaffRole,
                });
                setNewStaffUser('');
                setNewStaffPass('');
                setStaffMsg('Staff user created with scrypt password hash.');
                await loadDashboard(sessionToken);
              } catch (err) {
                setStaffErr(err instanceof Error ? err.message : 'Unable to create staff account.');
              }
            }}
            className="lg:col-span-5 glass-panel rounded-3xl p-6 space-y-4"
          >
            <div className="flex items-center gap-2 border-b border-[#E6C47B]/20 pb-3">
              <ShieldCheck className="w-5 h-5 text-[#9A6B1F]" />
              <h2 className="font-serif text-2xl font-bold text-[#2B050B]">Add Staff Account</h2>
            </div>

            <input
              required
              type="text"
              value={newStaffUser}
              onChange={(e) => setNewStaffUser(e.target.value)}
              placeholder="Username (e.g. kitchen1, cashier1)"
              className="w-full px-4 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B]"
            />
            <input
              required
              type="password"
              minLength={8}
              value={newStaffPass}
              onChange={(e) => setNewStaffPass(e.target.value)}
              placeholder="Password (min 8 chars)"
              className="w-full px-4 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B]"
            />
            <select
              value={newStaffRole}
              onChange={(e) => setNewStaffRole(e.target.value as 'kitchen' | 'cashier' | 'owner')}
              className="w-full px-4 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B]"
            >
              <option value="kitchen">Kitchen (Orders status &amp; KOT only)</option>
              <option value="cashier">Cashier (Orders, Payments, Receipts &amp; Reports)</option>
              <option value="owner">Owner (Full Access)</option>
            </select>

            {staffErr && <p className="text-xs text-red-300">{staffErr}</p>}
            {staffMsg && <p className="text-xs text-emerald-300">{staffMsg}</p>}

            <button type="submit" className="w-full py-3 rounded-xl text-sm font-semibold gold-btn">
              <span>Create Staff User</span>
            </button>
          </form>

          <div className="lg:col-span-7 space-y-4">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setPwErr('');
                setPwMsg('');
                try {
                  await api.adminChangePassword(sessionToken, curPw, nextPw);
                  setCurPw('');
                  setNextPw('');
                  setPwMsg('Password updated! Use the new password on your next sign-in.');
                } catch (err) {
                  setPwErr(err instanceof Error ? err.message : 'Unable to update password.');
                }
              }}
              className="glass-panel rounded-3xl p-6 space-y-3"
            >
              <h3 className="font-serif text-xl font-bold text-[#9A6B1F]">
                Change My Password ({staffUser?.username})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  type="password"
                  value={curPw}
                  onChange={(e) => setCurPw(e.target.value)}
                  placeholder="Current password"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B]"
                />
                <input
                  required
                  type="password"
                  minLength={8}
                  value={nextPw}
                  onChange={(e) => setNextPw(e.target.value)}
                  placeholder="New password (min 8 chars)"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B]"
                />
              </div>
              {pwErr && <p className="text-xs text-red-300">{pwErr}</p>}
              {pwMsg && <p className="text-xs text-emerald-300">{pwMsg}</p>}
              <button type="submit" className="px-5 py-2.5 rounded-xl text-xs font-semibold gold-btn">
                <span>Update Password</span>
              </button>
            </form>

            {data?.staff?.map((u) => (
              <div
                key={u.id}
                className="glass-panel rounded-2xl p-5 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="font-semibold text-[#2B050B]">{u.username}</p>
                  <p className="text-xs text-[#9A6B1F] uppercase tracking-wider">{u.role}</p>
                </div>
                {u.id !== staffUser.id && (
                  <button
                    type="button"
                    onClick={async () => {
                      await api.adminDeleteStaff(sessionToken, u.id);
                      await loadDashboard(sessionToken);
                    }}
                    className="p-2 rounded-xl bg-red-500/10 border border-red-400/25 text-red-300 hover:bg-red-500/20"
                    aria-label={`Delete staff ${u.username}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
