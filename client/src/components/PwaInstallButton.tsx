import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';
import { useLang } from '../context/LanguageContext';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DISMISSED_KEY = 'ss_pwa_install_dismissed';

/**
 * "Install app" button — renders only when the browser fires
 * beforeinstallprompt (Chromium/Android/desktop) and the user hasn't
 * dismissed it. iOS gets no fake prompt (no event ever fires there).
 */
export function PwaInstallButton() {
  const { t } = useLang();
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.localStorage.getItem(DISMISSED_KEY) === '1'
  );

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => setDeferred(null);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (!deferred || dismissed) return null;

  const install = async () => {
    await deferred.prompt();
    const choice = await deferred.userChoice;
    setDeferred(null);
    if (choice.outcome === 'dismissed') {
      window.localStorage.setItem(DISMISSED_KEY, '1');
      setDismissed(true);
    }
  };

  const dismiss = () => {
    window.localStorage.setItem(DISMISSED_KEY, '1');
    setDismissed(true);
  };

  return (
    <span className="inline-flex items-center gap-0.5 shrink-0">
      <button
        type="button"
        onClick={install}
        aria-label={t('Install Six Seasons app', 'সিক্স সিজনস অ্যাপ ইন্সটল করুন')}
        className="inline-flex items-center min-h-11 gap-1.5 px-3 py-2 rounded-xl liquid-glass-btn text-xs sm:text-sm font-medium text-[#9A6B1F] whitespace-nowrap"
      >
        <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline">{t('Install App', 'অ্যাপ ইন্সটল')}</span>
      </button>
      <button
        type="button"
        onClick={dismiss}
        aria-label={t('Dismiss install suggestion', 'ইন্সটল পরামর্শ বন্ধ করুন')}
        className="inline-flex items-center justify-center min-w-11 min-h-11 rounded-xl text-[#2B050B]/60 hover:text-[#2B050B]"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    </span>
  );
}
