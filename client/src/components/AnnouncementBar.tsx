import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, X } from 'lucide-react';
import { useConfig } from '../context/ConfigContext';

/**
 * Site-wide announcement bar (admin-scheduled via settings).
 * Offsets the fixed navbar via html.has-announcement while visible.
 */
export function AnnouncementBar() {
  const { config } = useConfig();
  const announcement = config.announcement;
  const [dismissed, setDismissed] = useState(false);
  const visible = Boolean(announcement?.active && announcement.text) && !dismissed;

  useEffect(() => {
    document.documentElement.classList.toggle('has-announcement', visible);
    return () => document.documentElement.classList.remove('has-announcement');
  }, [visible]);

  if (!visible || !announcement) return null;

  const inner = (
    <>
      <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span className="truncate font-semibold">{announcement.text}</span>
    </>
  );

  return (
    <div className="fixed top-0 inset-x-0 z-[90] h-10 bg-gradient-to-r from-[#F5E2AE] via-[#E6C47B] to-[#C99A49] text-[#160408] shadow-[0_6px_20px_rgba(0,0,0,0.35)]">
      <div className="relative h-full max-w-7xl mx-auto px-10 flex items-center justify-center text-center text-xs sm:text-[13px]">
        {announcement.url ? (
          announcement.url.startsWith('/') ? (
            <Link
              to={announcement.url}
              className="inline-flex items-center gap-1.5 hover:underline underline-offset-2 max-w-full"
            >
              {inner}
            </Link>
          ) : (
            <a
              href={announcement.url}
              className="inline-flex items-center gap-1.5 hover:underline underline-offset-2 max-w-full"
            >
              {inner}
            </a>
          )
        ) : (
          <span className="inline-flex items-center gap-1.5 max-w-full">{inner}</span>
        )}
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss announcement"
          className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center justify-center min-w-11 min-h-11 -my-1"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
