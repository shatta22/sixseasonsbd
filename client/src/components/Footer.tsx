import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import { SixSeasonsLogo } from './SixSeasonsLogo';
import { SocialLinksBar } from './SocialLinksBar';
import { useConfig } from '../context/ConfigContext';
import { useLang } from '../context/LanguageContext';

export function Footer() {
  const { config } = useConfig();
  const { t } = useLang();
  const { restaurant } = config;

  return (
    <footer className="relative mt-20 border-t border-[#E6C47B]/20 bg-[#190408]/95">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-28 md:pb-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <SixSeasonsLogo />
            <p className="text-sm text-[#2B050B]/70 leading-relaxed">
              Multi-cuisine dining in Dhanmondi featuring authentic Chinese, Thai, Korean, Continental, Kabab, and our Fresh Juice, Ice Cream &amp; Coffee Corner.
            </p>
            <div className="flex flex-wrap gap-2">
              {restaurant.policies.map((p) => (
                <span
                  key={p}
                  className="text-[11px] px-2.5 py-1 rounded-full bg-[#E6C47B]/10 border border-[#E6C47B]/25 text-[#9A6B1F]"
                >
                  {p}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-serif text-xl font-semibold text-[#9A6B1F]">
              {t('Visit & Hours', 'ঠিকানা ও সময়')}
            </h3>
            <div className="flex items-start gap-2.5 text-sm text-[#2B050B]/80">
              <MapPin className="w-4 h-4 text-[#9A6B1F] shrink-0 mt-1" />
              <span>{restaurant.address}</span>
            </div>
            <div className="flex items-start gap-2.5 text-sm text-[#2B050B]/80">
              <Clock className="w-4 h-4 text-[#9A6B1F] shrink-0 mt-1" />
              <span>Open Daily: {restaurant.hours}</span>
            </div>
            <div className="flex items-start gap-2.5 text-sm text-[#2B050B]/80">
              <Mail className="w-4 h-4 text-[#9A6B1F] shrink-0 mt-1" />
              <div className="space-y-0.5">
                <p>{restaurant.email}</p>
                <p className="text-xs text-[#2B050B]/60">MD: {restaurant.managementEmail}</p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-serif text-xl font-semibold text-[#9A6B1F]">
              {t('Hotlines', 'হটলাইন')}
            </h3>
            <div className="space-y-2 text-sm text-[#2B050B]/80">
              {restaurant.hotlines.map((num) => (
                <a
                  key={num}
                  href={`tel:${num.replace(/\s+/g, '')}`}
                  className="flex items-center gap-2 hover:text-[#9A6B1F] transition"
                >
                  <Phone className="w-3.5 h-3.5 text-[#9A6B1F]" />
                  <span>{num}</span>
                </a>
              ))}
              <div className="pt-2 border-t border-[#E6C47B]/15 text-xs text-[#2B050B]/65">
                <p className="text-[#9A6B1F]/80 font-medium mb-1">
                  Management ({restaurant.managingDirector})
                </p>
                {restaurant.managementPhones.map((num) => (
                  <p key={num}>{num}</p>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-serif text-xl font-semibold text-[#9A6B1F]">
              {t('Quick Links', 'প্রয়োজনীয় লিংক')}
            </h3>
            <ul className="grid grid-cols-2 gap-2 text-sm text-[#2B050B]/75">
              <li><Link to="/menu" className="hover:text-[#9A6B1F] transition">Full Menu</Link></li>
              <li><Link to="/order" className="hover:text-[#9A6B1F] transition">Order Online</Link></li>
              <li><Link to="/reservations" className="hover:text-[#9A6B1F] transition">Book a Table</Link></li>
              <li><Link to="/catering" className="hover:text-[#9A6B1F] transition">Catering &amp; Events</Link></li>
              <li><Link to="/gallery" className="hover:text-[#9A6B1F] transition">Opening Gallery</Link></li>
              <li><Link to="/about" className="hover:text-[#9A6B1F] transition">About &amp; Map</Link></li>
              <li><Link to="/faqs" className="hover:text-[#9A6B1F] transition">FAQs</Link></li>
              <li><Link to="/contact" className="hover:text-[#9A6B1F] transition">Reviews</Link></li>
              <li><Link to="/track" className="hover:text-[#9A6B1F] transition">Track Order</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-8 border-t border-[#E6C47B]/15">
          <SocialLinksBar compact />
        </div>

        <div className="footer-watermark" aria-hidden="true">
          SIX SEASONS
        </div>

        <div className="mt-8 pt-6 border-t border-[#E6C47B]/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#2B050B]/55">
          <p>
            © {new Date().getFullYear()} {restaurant.name} ({restaurant.bengaliName})
          </p>
          <p>{restaurant.policies.join(' · ')}</p>
        </div>
      </div>
    </footer>
  );
}
