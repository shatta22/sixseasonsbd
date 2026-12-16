import { useEffect, useState } from 'react';
import { BarChart3, Download, Flame, Receipt, ShieldCheck, TrendingUp } from 'lucide-react';
import { api } from '../api';
import type { AdminSalesReport } from '../types';

export function AdminSalesReportTab({ password }: { password: string }) {
  const [range, setRange] = useState<'today' | '7d' | '30d' | 'all'>('today');
  const [report, setReport] = useState<AdminSalesReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [syncMsg, setSyncMsg] = useState('');
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api
      .adminGetReport(password, range)
      .then((res) => {
        if (active) setReport(res);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load sales report.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [password, range]);

  // Daily sales buckets (for the bar chart) derived from the orders list
  const daily = (() => {
    if (!report) return [];
    const map = new Map<string, number>();
    for (const o of report.orders) {
      const day = (o.created_at || '').slice(0, 10);
      if (day) map.set(day, (map.get(day) || 0) + Number(o.total_amount || 0));
    }
    return [...map.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-14)
      .map(([day, total]) => ({ day, total }));
  })();
  const dailyMax = Math.max(1, ...daily.map((d) => d.total));
  const topMax = Math.max(1, ...((report?.topDishes || []).map((d) => d.revenue)));

  const handleExportCsv = () => {
    if (!report) return;
    const header = [
      'Order Code',
      'Customer',
      'Channel',
      'Type',
      'Payment Method',
      'Payment Status',
      'Subtotal',
      'Discount',
      'VAT (5%)',
      'Total Payable',
      'Order Status',
      'Created At',
    ];
    const rows = report.orders.map((o) => [
      o.order_code,
      `"${String(o.customer_name || '').replace(/"/g, '""')}"`,
      o.channel,
      o.order_type,
      o.payment_method,
      o.payment_status,
      o.subtotal,
      o.discount_amount,
      o.vat_amount,
      o.total_amount,
      o.status,
      o.created_at,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `six-seasons-sales-${range}-${report.summary.todayDhaka}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-[#9A6B1F] font-semibold flex items-center gap-1.5">
            <BarChart3 className="w-4 h-4" />
            End-of-Day Reconciliation
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#2B050B] mt-0.5">
            Sales, 5% VAT &amp; Payment Report
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'today' as const, label: 'Today (BD)' },
            { id: '7d' as const, label: '7 Days' },
            { id: '30d' as const, label: '30 Days' },
            { id: 'all' as const, label: 'All Time' },
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setRange(btn.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
                range === btn.id ? 'gold-btn' : 'liquid-glass-btn text-[#2B050B]/85'
              }`}
            >
              <span>{btn.label}</span>
            </button>
          ))}
          <button
            type="button"
            disabled={!report || report.orders.length === 0}
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold liquid-glass-btn text-[#9A6B1F] disabled:opacity-40"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            disabled={syncing}
            onClick={async () => {
              setSyncing(true);
              setSyncMsg('');
              try {
                const res = await api.adminSyncSheets(password);
                setSyncMsg(`Synced ${res.date} daily summary to Google Sheets / Excel!`);
              } catch (err) {
                setSyncMsg(err instanceof Error ? err.message : 'Sheets sync failed.');
              } finally {
                setSyncing(false);
              }
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold gold-btn disabled:opacity-50"
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>{syncing ? 'Syncing…' : 'Sync to Sheets'}</span>
          </button>
        </div>
      </div>

      {syncMsg && (
        <div className="glass-panel rounded-2xl p-4 text-xs font-medium text-[#9A6B1F]">
          {syncMsg}
        </div>
      )}

      {error && (
        <div className="glass-panel rounded-2xl p-4 text-sm text-red-300 border-red-400/35">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton-shimmer rounded-2xl h-28" />
          ))}
        </div>
      ) : (
        report && (
          <>
            {/* KPI Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="glass-card-fast rounded-2xl p-5 space-y-1">
                <p className="text-xs text-[#2B050B]/65 flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-[#9A6B1F]" />
                  Net Collectible Sales
                </p>
                <p className="font-serif text-2xl sm:text-3xl font-bold text-[#9A6B1F]">
                  Tk. {report.summary.grandTotal.toLocaleString()}
                </p>
                <p className="text-[11px] text-[#2B050B]/60">
                  {report.summary.activeOrders} active orders ({report.summary.cancelledOrders} cancelled)
                </p>
              </div>

              <div className="glass-card-fast rounded-2xl p-5 space-y-1">
                <p className="text-xs text-[#2B050B]/65 flex items-center gap-1.5">
                  <Receipt className="w-3.5 h-3.5 text-[#9A6B1F]" />
                  5% VAT Collected
                </p>
                <p className="font-serif text-2xl sm:text-3xl font-bold text-[#2B050B]">
                  Tk. {report.summary.vatTotal.toLocaleString()}
                </p>
                <p className="text-[11px] text-[#2B050B]/60">
                  Service Charge: Tk. {report.summary.serviceChargeTotal.toLocaleString()} (0%)
                </p>
              </div>

              <div className="glass-card-fast rounded-2xl p-5 space-y-1">
                <p className="text-xs text-[#2B050B]/65 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  Verified Paid vs Pending
                </p>
                <p className="font-serif text-2xl sm:text-3xl font-bold text-emerald-300">
                  Tk. {report.summary.paidAmount.toLocaleString()}
                </p>
                <p className="text-[11px] text-amber-200/85">
                  Unpaid / COD Pending: Tk. {report.summary.unpaidAmount.toLocaleString()}
                </p>
              </div>

              <div className="glass-card-fast rounded-2xl p-5 space-y-1">
                <p className="text-xs text-[#2B050B]/65 flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-[#9A6B1F]" />
                  Gross &amp; Coupon Discounts
                </p>
                <p className="font-serif text-2xl sm:text-3xl font-bold text-[#2B050B]">
                  Tk. {report.summary.grossSubtotal.toLocaleString()}
                </p>
                <p className="text-[11px] text-emerald-300">
                  Promo Discounts: -Tk. {report.summary.totalDiscount.toLocaleString()}
                </p>
              </div>
            </div>

            {/* Daily sales chart (last 14 days in range) */}
            <div className="glass-panel rounded-3xl p-6 space-y-4">
              <h3 className="font-serif text-2xl font-bold text-[#9A6B1F] border-b border-[#E6C47B]/20 pb-2.5">
                Daily Sales
              </h3>
              {daily.length === 0 ? (
                <p className="text-xs text-[#2B050B]/55">No orders in this date range.</p>
              ) : (
                <div className="flex items-end gap-1.5 h-36" role="img" aria-label="Daily sales bar chart">
                  {daily.map((d) => (
                    <div key={d.day} className="flex-1 flex flex-col items-center gap-1.5 min-w-0">
                      <span className="text-[9px] text-[#9A6B1F]/80 whitespace-nowrap">
                        {d.total >= 1000 ? `${(d.total / 1000).toFixed(1)}k` : d.total}
                      </span>
                      <div
                        className="w-full rounded-t-md bg-gradient-to-t from-[#8a5f1c] via-[#C99A49] to-[#F2DC9B] transition-all duration-500"
                        style={{ height: `${Math.max(4, (d.total / dailyMax) * 100)}%` }}
                        title={`${d.day}: Tk. ${d.total.toLocaleString()}`}
                      />
                      <span className="text-[9px] text-[#2B050B]/50 whitespace-nowrap">
                        {d.day.slice(5)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Payment & Channel Reconciliation */}
              <div className="glass-panel rounded-3xl p-6 space-y-5">
                <h3 className="font-serif text-2xl font-bold text-[#9A6B1F] border-b border-[#E6C47B]/20 pb-2.5">
                  Payment &amp; Channel Breakdown
                </h3>

                <div className="space-y-2.5">
                  <p className="text-xs uppercase tracking-wider text-[#2B050B]/60">
                    By Payment Method
                  </p>
                  {report.byPaymentMethod.length === 0 ? (
                    <p className="text-xs text-[#2B050B]/55">No orders in this date range.</p>
                  ) : (
                    report.byPaymentMethod.map((pm) => (
                      <div
                        key={pm.method}
                        className="glass-panel-light rounded-xl px-4 py-2.5 flex items-center justify-between text-xs sm:text-sm"
                      >
                        <div>
                          <span className="font-semibold text-[#2B050B] uppercase">
                            {pm.method.replace('_', ' ')}
                          </span>
                          <span className="text-[#2B050B]/60 ml-2">({pm.count} orders)</span>
                        </div>
                        <div className="text-right">
                          <span className="font-bold text-[#9A6B1F]">
                            Tk. {pm.total.toLocaleString()}
                          </span>
                          <span className="block text-[10px] text-emerald-300">
                            Verified Paid: Tk. {pm.paid.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="space-y-2.5 pt-2">
                  <p className="text-xs uppercase tracking-wider text-[#2B050B]/60">
                    By Dispatch Channel
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {report.byChannel.map((ch) => (
                      <div key={ch.channel} className="glass-panel-light rounded-xl p-3 text-center">
                        <p className="text-[11px] uppercase text-[#9A6B1F] font-semibold">
                          {ch.channel}
                        </p>
                        <p className="text-sm font-bold text-[#2B050B] mt-0.5">
                          Tk. {ch.total.toLocaleString()}
                        </p>
                        <p className="text-[10px] text-[#2B050B]/60">{ch.count} orders</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Top 10 Selling Dishes */}
              <div className="glass-panel rounded-3xl p-6 space-y-4">
                <h3 className="font-serif text-2xl font-bold text-[#9A6B1F] border-b border-[#E6C47B]/20 pb-2.5">
                  Top Selling Dishes
                </h3>
                {report.topDishes.length === 0 ? (
                  <p className="text-xs text-[#2B050B]/55">No dish sales recorded yet in this period.</p>
                ) : (
                  <div className="space-y-2">
                    {report.topDishes.map((d, idx) => (
                      <div
                        key={`${d.itemNumber}-${d.name}`}
                        className="glass-panel-light rounded-xl px-4 py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="w-6 h-6 rounded-lg bg-[#E6C47B]/15 text-[#9A6B1F] font-mono text-xs flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <span className="font-medium text-[#2B050B] truncate">{d.name}</span>
                        </div>
                        <div className="shrink-0 text-right">
                          <span className="font-bold text-[#9A6B1F]">{d.qty} sold</span>
                          <span className="block w-24 h-1.5 mt-1.5 rounded-full bg-[#FAF5EB]/10 overflow-hidden">
                            <span
                              className="block h-full rounded-full bg-gradient-to-r from-[#C99A49] to-[#F2DC9B]"
                              style={{ width: `${Math.max(4, (d.revenue / topMax) * 100)}%` }}
                            />
                          </span>
                          <span className="text-[#2B050B]/65 ml-2">
                            (Tk. {d.revenue.toLocaleString()})
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )
      )}
    </div>
  );
}
