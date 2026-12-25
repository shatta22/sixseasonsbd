import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig, motion } from 'framer-motion';
import { CartProvider } from './context/CartContext';
import { ConfigProvider, useConfig } from './context/ConfigContext';
import { LanguageProvider } from './context/LanguageContext';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { IntroSplash } from './components/IntroSplash';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { CartFeedbackToast } from './components/CartFeedbackToast';
import { MobileStickyBar } from './components/MobileStickyBar';
import { WhatsAppFloatButton } from './components/WhatsAppFloatButton';
import { FlyToCart } from './components/FlyToCart';
import { AnnouncementBar } from './components/AnnouncementBar';
import { HomePage } from './pages/HomePage';
import { MenuPage } from './pages/MenuPage';
import { OrderPage } from './pages/OrderPage';
import { TrackOrderPage } from './pages/TrackOrderPage';
import { ReservationsPage } from './pages/ReservationsPage';
import { GalleryPage } from './pages/GalleryPage';
import { AboutPage } from './pages/AboutPage';
import { CateringPage } from './pages/CateringPage';
import { MembershipPage } from './pages/MembershipPage';
import { FaqsPage } from './pages/FaqsPage';
import { ContactPage } from './pages/ContactPage';
import { JournalPage } from './pages/JournalPage';
import { AdminPage } from './pages/AdminPage';
import { KitchenPage } from './pages/KitchenPage';
import { PerfGate } from './fx/EffectsCanvas';
import { scrollToElement, scrollToTopNow } from './utils/scroll';
import { pageTitleFor } from './utils/pageTitles';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.querySelector(hash);
      if (el) {
        scrollToElement(el);
        return;
      }
    }
    scrollToTopNow();
  }, [pathname, hash]);
  return null;
}

const STAFF_PORTAL_PATH = import.meta.env.VITE_STAFF_PORTAL_PATH || '/staff-portal';

function CanonicalUpdater() {
  const { pathname } = useLocation();
  useEffect(() => {
    let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.setAttribute('rel', 'canonical');
      document.head.appendChild(link);
    }
    link.setAttribute(
      'href',
      `${window.location.origin}${pathname === '/' ? '/' : pathname}`
    );
  }, [pathname]);
  return null;
}

function TitlesUpdater() {
  const { pathname } = useLocation();
  const { config } = useConfig();
  useEffect(() => {
    document.title = pageTitleFor(pathname, config.seo.title);
  }, [pathname, config.seo.title]);
  return null;
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <motion.div
      key={location.pathname}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
    >
      <CanonicalUpdater />
      <Routes location={location}>
        <Route path="/" element={<HomePage />} />
        <Route path="/menu" element={<MenuPage />} />
        <Route path="/order" element={<OrderPage />} />
        <Route path="/track" element={<TrackOrderPage />} />
        <Route path="/track/:orderCode" element={<TrackOrderPage />} />
        <Route path="/reservations" element={<ReservationsPage />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/catering" element={<CateringPage />} />
        <Route path="/membership" element={<MembershipPage />} />
        <Route path="/journal" element={<JournalPage />} />
        <Route path="/faqs" element={<FaqsPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path={STAFF_PORTAL_PATH} element={<AdminPage />} />
        <Route path="/kitchen" element={<KitchenPage />} />
      </Routes>
    </motion.div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <LanguageProvider>
          <ConfigProvider>
            <CartProvider>
              <ScrollToTop />
              <TitlesUpdater />
              <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2.5 focus:rounded-xl focus:bg-[#E6C47B] focus:text-[#160408] focus:text-sm focus:font-semibold"
              >
                Skip to main content
              </a>
              <AmbientBackdrop />
              <PerfGate />
              <FlyToCart />
              <AnnouncementBar />
              <IntroSplash />
              <div className="min-h-screen flex flex-col text-[#FAF5EB] pb-24 md:pb-0">
                <Navbar />
                <CartDrawer />
                <CartFeedbackToast />
                <main id="main-content" className="flex-1">
                  <AnimatedRoutes />
                </main>
                <Footer />
                <WhatsAppFloatButton />
                <MobileStickyBar />
              </div>
            </CartProvider>
          </ConfigProvider>
        </LanguageProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}
