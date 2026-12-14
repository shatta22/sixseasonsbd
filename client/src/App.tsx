import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig, motion } from 'framer-motion';
import { CartProvider } from './context/CartContext';
import { ConfigProvider } from './context/ConfigContext';
import { LanguageProvider } from './context/LanguageContext';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { IntroSplash } from './components/IntroSplash';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { CartFeedbackToast } from './components/CartFeedbackToast';
import { MobileStickyBar } from './components/MobileStickyBar';
import { WhatsAppFloatButton } from './components/WhatsAppFloatButton';
import { HomePage } from './pages/HomePage';
import { MenuPage } from './pages/MenuPage';
import { OrderPage } from './pages/OrderPage';
import { TrackOrderPage } from './pages/TrackOrderPage';
import { ReservationsPage } from './pages/ReservationsPage';
import { GalleryPage } from './pages/GalleryPage';
import { AboutPage } from './pages/AboutPage';
import { FaqsPage } from './pages/FaqsPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.querySelector(hash);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);
  return null;
}

const STAFF_PORTAL_PATH = import.meta.env.VITE_STAFF_PORTAL_PATH || '/staff-portal';

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <motion.div
      key={location.pathname}
      initial={{ opacity: 0.92, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
    >
      <Routes location={location}>
        <Route path="/" element={<HomePage />} />
        <Route path="/menu" element={<MenuPage />} />
        <Route path="/order" element={<OrderPage />} />
        <Route path="/track" element={<TrackOrderPage />} />
        <Route path="/track/:orderCode" element={<TrackOrderPage />} />
        <Route path="/reservations" element={<ReservationsPage />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/faqs" element={<FaqsPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path={STAFF_PORTAL_PATH} element={<AdminPage />} />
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
              <AmbientBackdrop />
              <IntroSplash />
              <div className="min-h-screen flex flex-col text-[#FAF5EB] pb-24 md:pb-0">
                <Navbar />
                <CartDrawer />
                <CartFeedbackToast />
                <main className="flex-1">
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
