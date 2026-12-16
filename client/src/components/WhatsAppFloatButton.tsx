import { useState } from 'react';
import { MessageCircle, X, ExternalLink } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useConfig } from '../context/ConfigContext';
import { buildWhatsAppUrl } from '../utils/whatsapp';

export function WhatsAppFloatButton() {
  const { config } = useConfig();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  if (pathname.startsWith('/admin')) return null;

  const numbers =
    config.socials.whatsappNumbers?.length > 0
      ? config.socials.whatsappNumbers
      : [config.socials.whatsappNumber || '+8801348285961'];

  const supportMsg = `Hello ${config.restaurant.name}! I need help with an order or table reservation.`;

  if (numbers.length === 1) {
    return (
      <a
        href={buildWhatsAppUrl(numbers[0], supportMsg)}
        target="_blank"
        rel="noreferrer"
        aria-label="One-Click WhatsApp Order and Support"
        className="fixed bottom-20 right-3 md:bottom-6 md:right-6 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-emerald-600/95 hover:bg-emerald-500 text-white border border-emerald-300/40 shadow-[0_12px_32px_rgba(5,150,105,0.4)] transition transform hover:-translate-y-0.5 text-xs sm:text-sm font-semibold"
      >
        <MessageCircle className="w-4 h-4 fill-white/20 shrink-0" />
        <span className="hidden sm:inline">WhatsApp Order &amp; Support</span>
        <span className="sm:hidden">WhatsApp</span>
      </a>
    );
  }

  return (
    <div className="fixed bottom-20 right-3 md:bottom-6 md:right-6 z-40 flex flex-col items-end gap-2">
      {open && (
        <div className="glass-panel rounded-2xl p-3.5 w-64 space-y-2 shadow-2xl">
          <div className="flex items-center justify-between border-b border-[#E6C47B]/20 pb-2">
            <span className="text-xs font-semibold text-[#9A6B1F]">
              WhatsApp Order &amp; Support
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-[#2B050B]/65 hover:text-[#2B050B]"
              aria-label="Close WhatsApp support menu"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          {numbers.map((num, idx) => (
            <a
              key={`${num}-${idx}`}
              href={buildWhatsAppUrl(num, supportMsg)}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/35 border border-emerald-400/30 text-xs text-[#2B050B] transition"
            >
              <div>
                <p className="font-semibold">
                  {idx === 0 ? 'Order & Desk Hotline' : `Support Line ${idx + 1}`}
                </p>
                <p className="text-[11px] text-emerald-300">{num}</p>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
            </a>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="One-Click WhatsApp Order and Support"
        className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-emerald-600/95 hover:bg-emerald-500 text-white border border-emerald-300/40 shadow-[0_12px_32px_rgba(5,150,105,0.4)] transition transform hover:-translate-y-0.5 text-xs sm:text-sm font-semibold"
      >
        <MessageCircle className="w-4 h-4 fill-white/20 shrink-0" />
        <span className="hidden sm:inline">WhatsApp Order &amp; Support</span>
        <span className="sm:hidden">WhatsApp</span>
      </button>
    </div>
  );
}
