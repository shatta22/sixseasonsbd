import { useEffect, useState } from 'react';
import {
  Camera,
  Download,
  Percent,
  Printer,
  QrCode,
  ScrollText,
} from 'lucide-react';
import { api } from '../api';
import type { MenuItem } from '../types';

/* ---------- Missing-photos worklist ---------- */

export function MissingPhotosPanel({
  password,
  items,
  onReload,
}: {
  password: string;
  items: MenuItem[];
  onReload: () => Promise<void>;
}) {
  const [busyId, setBusyId] = useState<number | null>(null);
  const [msg, setMsg] = useState('');
  const missing = items.filter((i) => !i.image_url);

  const upload = async (id: number, file: File | null) => {
    if (!file) return;
    setBusyId(id);
    setMsg('');
    try {
      const fd = new FormData();
      fd.append('image', file);
      await api.adminUploadMenuItemImage(password, id, fd);
      await onReload();
      setMsg('Photo saved — it now appears on the menu card automatically.');
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4" aria-label="Missing dish photos">
      <h3 className="font-serif text-xl font-bold text-[#2B050B] flex items-center gap-2">
        <Camera className="w-5 h-5 text-[#9A6B1F]" aria-hidden="true" />
        Missing Dish Photos ({missing.length})
      </h3>
      {msg && (
        <p className="text-xs text-emerald-200 bg-emerald-500/10 border border-emerald-400/30 rounded-xl px-3.5 py-2.5">
          {msg}
        </p>
      )}
      {missing.length === 0 ? (
        <p className="text-sm text-emerald-300">
          Every dish has a photo. Menu cards will look complete everywhere.
        </p>
      ) : (
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {missing.map((item) => (
            <li
              key={item.id}
              className="glass-panel-light rounded-2xl px-4 py-3 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#2B050B] truncate">{item.name}</p>
                <p className="text-[11px] text-[#2B050B]/60 truncate">
                  {item.category} · Tk. {Number(item.price_primary).toLocaleString()}
                </p>
              </div>
              <label
                className={`inline-flex items-center min-h-11 px-3.5 rounded-xl text-xs font-semibold shrink-0 cursor-pointer ${
                  busyId === item.id ? 'liquid-glass-btn text-[#2B050B]/60' : 'gold-btn'
                }`}
              >
                {busyId === item.id ? 'Uploading…' : 'Add photo'}
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  aria-label={`Upload photo for ${item.name}`}
                  disabled={busyId === item.id}
                  onChange={(e) => void upload(item.id, e.target.files?.[0] || null)}
                />
              </label>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/* ---------- Bulk price adjustment ---------- */

export function BulkPricePanel({
  password,
  items,
  onReload,
}: {
  password: string;
  items: MenuItem[];
  onReload: () => Promise<void>;
}) {
  const [pct, setPct] = useState('5');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');

  const apply = async () => {
    const value = Number(pct);
    const factor = 1 + value / 100;
    if (!Number.isFinite(value) || value < -90 || value > 200) {
      setProgress('Enter a percentage between -90 and +200.');
      return;
    }
    if (!window.confirm(`Apply ${value > 0 ? '+' : ''}${value}% to all ${items.length} dish prices?`)) {
      return;
    }
    setBusy(true);
    try {
      let i = 0;
      for (const item of items) {
        i += 1;
        setProgress(`Updating ${i} of ${items.length}: ${item.name}…`);
        await api.adminUpdateMenuItem(password, item.id, {
          pricePrimary: Math.max(1, Math.round(Number(item.price_primary) * factor)),
          priceSecondary:
            item.price_secondary != null
              ? Math.max(1, Math.round(Number(item.price_secondary) * factor))
              : null,
        });
      }
      setProgress('All prices updated.');
      await onReload();
    } catch (err) {
      setProgress(err instanceof Error ? err.message : 'Bulk update failed part-way.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="glass-panel rounded-3xl p-5 sm:p-6 space-y-3" aria-label="Bulk price adjustment">
      <h3 className="font-serif text-xl font-bold text-[#2B050B] flex items-center gap-2">
        <Percent className="w-5 h-5 text-[#9A6B1F]" aria-hidden="true" />
        Bulk Price Adjustment
      </h3>
      <p className="text-xs text-[#2B050B]/65 leading-relaxed">
        Adjust every dish price at once (both portions) — handy before Eid/festival menus.
        Changes are recorded in the audit log.
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <label className="sr-only" htmlFor="bulk-pct">Percent adjustment</label>
        <input
          id="bulk-pct"
          type="number"
          value={pct}
          step="0.5"
          onChange={(e) => setPct(e.target.value)}
          className="w-28 px-3.5 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B] focus:outline-none focus:border-[#E6C47B]"
          placeholder="% e.g. 5"
        />
        <button
          type="button"
          disabled={busy || items.length === 0}
          onClick={() => void apply()}
          className="inline-flex items-center min-h-11 px-4 rounded-xl text-xs font-semibold gold-btn disabled:opacity-50"
        >
          {busy ? 'Updating…' : 'Apply to all dishes'}
        </button>
      </div>
      {progress && <p className="text-xs text-[#9A6B1F]">{progress}</p>}
    </section>
  );
}

/* ---------- Audit log + backup ---------- */

export function AuditPanel({ password }: { password: string }) {
  const [entries, setEntries] = useState<
    Array<{ id: number; actor: string; action: string; target: string; details: string; created_at: string }>
  >([]);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .adminGetAudit(password)
      .then((res) => {
        if (active) setEntries(res.entries);
      })
      .catch(() => {
        if (active) setMsg('Could not load the audit log.');
      });
    return () => {
      active = false;
    };
  }, [password]);

  const backup = async () => {
    setBusy(true);
    setMsg('');
    try {
      await api.adminDownloadBackup(password);
      setMsg('Backup downloaded.');
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Backup failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4" aria-label="Audit log and backup">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-serif text-xl font-bold text-[#2B050B] flex items-center gap-2">
          <ScrollText className="w-5 h-5 text-[#9A6B1F]" aria-hidden="true" />
          Audit Log &amp; Backup
        </h3>
        <button
          type="button"
          disabled={busy}
          onClick={() => void backup()}
          className="inline-flex items-center gap-1.5 min-h-11 px-4 rounded-xl text-xs font-semibold gold-btn disabled:opacity-50"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          {busy ? 'Preparing…' : 'Download DB Backup'}
        </button>
      </div>
      <p className="text-xs text-[#2B050B]/65 leading-relaxed">
        Staff logins, settings changes, and order updates are recorded here. The backup
        downloads the full restaurant database file.
      </p>
      {msg && <p className="text-xs text-[#9A6B1F]">{msg}</p>}
      {entries.length === 0 ? (
        <p className="text-sm text-[#2B050B]/60">No audit entries yet.</p>
      ) : (
        <ul className="space-y-2">
          {entries.map((e) => (
            <li
              key={e.id}
              className="glass-panel-light rounded-xl px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs"
            >
              <span className="text-[#2B050B]/85">
                <strong className="text-[#9A6B1F]">{e.actor}</strong> · {e.action}
                {e.target ? <span className="text-[#2B050B]/70"> · {e.target}</span> : null}
                {e.details ? <span className="text-[#2B050B]/55"> · {e.details}</span> : null}
              </span>
              <span className="text-[#2B050B]/50 shrink-0">
                {new Date(e.created_at).toLocaleString()}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/* ---------- Table QR codes ---------- */

export function TableQrPanel() {
  const [count, setCount] = useState(12);
  const [urls, setUrls] = useState<Record<number, string>>({});
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const origin = window.location.origin;
    // Lazy: QR encoder only downloads when an admin opens this tab.
    import('qrcode')
      .then((mod) => mod.default)
      .then((QRCode) =>
        Promise.all(
      Array.from({ length: count }, (_, i) => i + 1).map(async (n) => {
        const url = await QRCode.toDataURL(`${origin}/order?table=T${n}`, {
          width: 360,
          margin: 2,
          color: { dark: '#160408', light: '#ffffff' },
        });
        return [n, url] as const;
      })
    )
      )
      .then((pairs) => {
        if (active) setUrls(Object.fromEntries(pairs));
      })
      .catch(() => {
        if (active) setError('QR generation failed on this device.');
      });
    return () => {
      active = false;
    };
  }, [count]);

  const printSheet = () => {
    const w = window.open('', '_blank');
    if (!w) return;
    const cards = Array.from({ length: count }, (_, i) => i + 1)
      .map(
        (n) => `
        <div style="display:inline-block;width:175px;margin:10px;text-align:center;border:1.5px solid #9A6B1F;border-radius:14px;padding:14px;font-family:Georgia,serif;background:#FBF6EC">
          <div style="color:#9A6B1F;margin-bottom:4px"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="28" height="28"><polygon points="32,3 59,18 59,46 32,61 5,46 5,18" fill="none" stroke="#9A6B1F" stroke-width="3"/><text x="32" y="42" text-anchor="middle" fill="#2B050B" font-family="Georgia,serif" font-weight="bold" font-size="30">6</text></svg></div>
          <div style="font-size:15px;font-weight:700;color:#2B050B">Six Seasons</div>
          <div style="font-size:11px;color:#8a5f1c;margin:2px 0 8px">Scan to order · Table T${n}</div>
          <img src="${urls[n] || ''}" style="width:140px;height:140px;border-radius:8px;background:#fff;padding:4px" alt="Table T${n} QR" />
          <div style="font-size:9px;color:#6e4f1d;margin-top:6px">100% Halal · 0% Service Charge</div>
        </div>`
      )
      .join('');
    w.document.write(
      `<html><head><title>Table QR Codes</title></head><body style="margin:20px;background:#fff">${cards}</body></html>`
    );
    w.document.close();
    w.focus();
    w.print();
  };

  return (
    <section className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4" aria-label="Table QR codes">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-serif text-xl font-bold text-[#2B050B] flex items-center gap-2">
          <QrCode className="w-5 h-5 text-[#9A6B1F]" aria-hidden="true" />
          Table QR Codes
        </h3>
        <div className="flex items-center gap-2">
          <label className="text-xs text-[#2B050B]/70" htmlFor="qr-count">Tables</label>
          <input
            id="qr-count"
            type="number"
            min={1}
            max={40}
            value={count}
            onChange={(e) => setCount(Math.max(1, Math.min(40, Number(e.target.value) || 1)))}
            className="w-20 px-3 py-2 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B]"
          />
          <button
            type="button"
            onClick={printSheet}
            disabled={Object.keys(urls).length === 0}
            className="inline-flex items-center gap-1.5 min-h-11 px-4 rounded-xl text-xs font-semibold gold-btn disabled:opacity-50"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            Print Sheet
          </button>
        </div>
      </div>
      <p className="text-xs text-[#2B050B]/65 leading-relaxed">
        Print and place one card per table. Scanning opens the order page with that
        table pre-selected for dine-in.
      </p>
      {error && <p className="text-xs text-red-300">{error}</p>}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {Array.from({ length: count }, (_, i) => i + 1).map((n) => (
          <div key={n} className="glass-panel-light rounded-2xl p-3 text-center space-y-1.5">
            {urls[n] ? (
              <img
                src={urls[n]}
                alt={`QR code for table T${n}`}
                className="w-full max-w-[160px] mx-auto rounded-lg bg-white p-1.5"
              />
            ) : (
              <div className="w-full max-w-[160px] aspect-square mx-auto rounded-lg skeleton-shimmer" />
            )}
            <p className="text-xs font-bold text-[#9A6B1F]">Table T{n}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
