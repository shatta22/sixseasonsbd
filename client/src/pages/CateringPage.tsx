import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Calendar,
  CheckCircle2,
  ChefHat,
  Heart,
  MessageCircle,
  PartyPopper,
  Phone,
  Send,
  Sparkles,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import { api } from '../api';
import { useConfig } from '../context/ConfigContext';
import { buildWhatsAppUrl } from '../utils/whatsapp';

const PACKAGES = [
  {
    id: 'set-c',
    name: 'Set Menu C (Classic Celebration)',
    pricePerGuest: 700,
    highlights: [
      'Special Fried Rice',
      'Chicken Breast in House Sauce',
      'Sweet & Sour Chicken Wings',
      'Thai Mixed Vegetable & Fresh Garden Salad',
    ],
  },
  {
    id: 'sizzler-feast',
    name: 'Signature Sizzler & Thai Feast',
    pricePerGuest: 1150,
    highlights: [
      'Thai Tom Yum / Corn Soup + Crispy Wonthon',
      'Imperial Beef or Chicken Sizzler',
      'Special Fried Rice & Thai Mixed Noodles',
      'Seasonal Fresh Juice & Dessert Corner Bite',
    ],
  },
  {
    id: 'royal-buffet',
    name: 'Royal Multi-Cuisine Event Spread',
    pricePerGuest: 1550,
    highlights: [
      'Choice of 2 Appetizers + 2 Signature Soups',
      '3 Mains (Chinese, Thai, Korean & Charcoal Kabab)',
      'Custom Couple / Family Combo Platters',
      'Artisanal Coffee, Ice Cream Parlor & Rose Table Setup',
    ],
  },
];

export function CateringPage() {
  const { config } = useConfig();
  const [eventType, setEventType] = useState('Birthday / Anniversary');
  const [guests, setGuests] = useState(40);
  const [selectedPkgId, setSelectedPkgId] = useState(PACKAGES[1].id);
  const [venueMode, setVenueMode] = useState<'event-floor' | 'dining-hall' | 'outside'>('event-floor');
  const [eventDate, setEventDate] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sentMsg, setSentMsg] = useState('');
  const [errMsg, setErrMsg] = useState('');

  const pkg = PACKAGES.find((p) => p.id === selectedPkgId) || PACKAGES[0];
  const estimatedSubtotal = Math.max(10, guests) * pkg.pricePerGuest;
  const estimatedVat = Math.round(estimatedSubtotal * 0.05);
  const estimatedTotal = estimatedSubtotal + estimatedVat;

  const waUrl = buildWhatsAppUrl(
    config.socials.whatsappNumber,
    `Hello ${config.restaurant.name}! I'd like an Event/Catering quote:\n• Event: ${eventType}\n• Venue: ${venueMode}\n• Guests: ${guests}\n• Package: ${pkg.name} (Tk. ${pkg.pricePerGuest}/guest)\n• Est. Total (incl. 5% VAT, 0% Service Charge): Tk. ${estimatedTotal.toLocaleString()}\n${eventDate ? `• Preferred Date: ${eventDate}\n` : ''}${notes ? `• Notes: ${notes}` : ''}`
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrMsg('');
    setSentMsg('');
    setSubmitting(true);
    try {
      await api.submitContact({
        name,
        email,
        phone,
        subject: `Catering / Event: ${eventType} (${guests} guests)`,
        message: `Package: ${pkg.name} (Tk. ${pkg.pricePerGuest}/guest) | Venue: ${venueMode} | Date: ${eventDate || 'Flexible'} | Est. Total: Tk. ${estimatedTotal.toLocaleString()} | Notes: ${notes || 'None'}`,
      });
      setSentMsg(
        'Event inquiry received! Our Management & Catering Desk will contact you shortly.'
      );
      setNotes('');
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : 'Unable to submit catering inquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pt-28 pb-20 px-4 sm:px-6 max-w-7xl mx-auto space-y-12">
      {/* Header */}
      <header className="text-center max-w-3xl mx-auto space-y-3">
        <p className="text-xs uppercase tracking-[0.25em] text-[#E6C47B] font-semibold inline-flex items-center gap-1.5">
          <PartyPopper className="w-3.5 h-3.5" />
          Private Events &amp; Outside Catering
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#FAF5EB]">
          Celebrate at Concord Lily Heights — Or Anywhere in Dhaka
        </h1>
        <p className="text-sm sm:text-base text-[#FAF5EB]/75 leading-relaxed">
          From intimate rose-dressed anniversary tables under our crystal chandeliers to 200-guest
          corporate dinners, weddings, and dedicated Event Floor celebrations—with 100% Halal
          multi-cuisine menus and zero service charge.
        </p>
      </header>

      {/* Architectural Event Spaces */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          {
            title: 'Crystal Chandelier Main Hall',
            sub: 'Arched alcoves · Window-side Road-16 view',
            img: config.media.heroBgImage,
            icon: Sparkles,
            desc: '100% non-smoking family dining hall with signature rose table settings, warm maroon-and-gold ambiance, and adjacent Kids Play Zone.',
          },
          {
            title: 'Dedicated Event Floor',
            sub: 'Birthdays · Weddings · Corporate Dinners',
            img: config.media.heroCardImg1,
            icon: Building2,
            desc: 'Private floor capacity for social gatherings, milestone celebrations, custom set menus, and tailored buffet spreads.',
          },
          {
            title: 'Full Outside Catering',
            sub: 'Offices · Home Parties · Dhanmondi & Dhaka',
            img: config.media.heroCardImg2,
            icon: ChefHat,
            desc: 'Freshly prepared Chinese, Thai, Korean, Continental & Kabab trays delivered hot with serving support by our culinary team.',
          },
        ].map((space) => {
          const Icon = space.icon;
          return (
            <div key={space.title} className="glass-card-fast rounded-3xl p-4 space-y-3">
              <div className="arch-frame aspect-[4/3] overflow-hidden bg-[#160408]">
                <img
                  src={space.img}
                  alt={space.title}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="px-1 space-y-1.5">
                <p className="text-[11px] uppercase tracking-wider text-[#E6C47B] font-semibold inline-flex items-center gap-1.5">
                  <Icon className="w-3.5 h-3.5" />
                  {space.sub}
                </p>
                <h2 className="font-serif text-2xl font-bold text-[#FAF5EB]">{space.title}</h2>
                <p className="text-xs sm:text-sm text-[#FAF5EB]/75 leading-relaxed">{space.desc}</p>
              </div>
            </div>
          );
        })}
      </section>

      {/* Interactive Party & Catering Budget Estimator + Inquiry Form */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-[0.22em] text-[#E6C47B] font-semibold">
              Interactive Estimator
            </p>
            <h2 className="font-serif text-3xl font-bold text-[#FAF5EB]">
              Plan Your Event Menu &amp; Budget
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { id: 'event-floor' as const, label: 'Dedicated Event Floor' },
              { id: 'dining-hall' as const, label: 'Main Dining Hall' },
              { id: 'outside' as const, label: 'Outside Catering' },
            ].map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setVenueMode(v.id)}
                className={`px-4 py-3 rounded-2xl text-xs font-semibold border transition ${
                  venueMode === v.id
                    ? 'gold-btn'
                    : 'liquid-glass-btn text-[#FAF5EB]/85'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#FAF5EB]/75 mb-1.5">Occasion</label>
              <select
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[#190408]/80 border border-[#E6C47B]/25 text-sm text-[#FAF5EB]"
              >
                <option>Birthday / Anniversary</option>
                <option>Corporate Lunch / Dinner</option>
                <option>Wedding / Holud / Reception</option>
                <option>Family / Friends Reunion</option>
                <option>Iftar / Eid Gathering</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-[#FAF5EB]/75 mb-1.5">
                Estimated Guests: <strong className="text-[#E6C47B]">{guests}</strong>
              </label>
              <input
                type="range"
                min={10}
                max={200}
                step={5}
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value))}
                className="w-full accent-[#E6C47B] mt-2"
              />
              <div className="flex justify-between text-[10px] text-[#FAF5EB]/55 mt-1">
                <span>10 guests</span>
                <span>100 guests</span>
                <span>200 guests</span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#E6C47B]">
              Select Set Menu Tier
            </p>
            {PACKAGES.map((item) => {
              const active = item.id === selectedPkgId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedPkgId(item.id)}
                  className={`w-full text-left rounded-2xl p-4 border transition space-y-2 ${
                    active
                      ? 'bg-[#5a1220]/90 border-[#E6C47B]'
                      : 'glass-panel-light border-[#E6C47B]/20'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-serif text-lg font-bold text-[#FAF5EB]">
                      {item.name}
                    </span>
                    <span className="text-sm font-bold text-[#E6C47B]">
                      Tk. {item.pricePerGuest.toLocaleString()} / guest
                    </span>
                  </div>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-xs text-[#FAF5EB]/75">
                    {item.highlights.map((h) => (
                      <li key={h}>• {h}</li>
                    ))}
                  </ul>
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl p-4 bg-[#190408]/85 border border-[#E6C47B]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5 text-xs text-[#FAF5EB]/80">
              <p>
                {guests} Guests × Tk. {pkg.pricePerGuest.toLocaleString()} = Tk.{' '}
                {estimatedSubtotal.toLocaleString()} (+5% VAT: Tk. {estimatedVat.toLocaleString()})
              </p>
              <p className="text-lg font-bold text-[#E6C47B]">
                Estimated Total: Tk. {estimatedTotal.toLocaleString()}{' '}
                <span className="text-xs font-normal text-emerald-300">(0% Service Charge)</span>
              </p>
            </div>
            <Link
              to="/menu"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold liquid-glass-btn text-[#E6C47B] shrink-0"
            >
              <UtensilsCrossed className="w-3.5 h-3.5" />
              Browse Full 190+ Menu
            </Link>
          </div>
        </div>

        {/* Direct Catering Inquiry Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-5 glass-panel rounded-3xl p-6 sm:p-8 space-y-4">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-[0.2em] text-[#E6C47B] font-semibold inline-flex items-center gap-1.5">
              <Heart className="w-3.5 h-3.5" />
              Book Consultation
            </p>
            <h2 className="font-serif text-2xl font-bold text-[#FAF5EB]">
              Send Catering / Event Inquiry
            </h2>
          </div>

          <div className="space-y-3">
            <input
              required
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your Full Name *"
              className="w-full px-4 py-3 rounded-xl bg-[#190408]/80 border border-[#E6C47B]/25 text-sm text-[#FAF5EB]"
            />
            <input
              required
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Mobile Number (+880...) *"
              className="w-full px-4 py-3 rounded-xl bg-[#190408]/80 border border-[#E6C47B]/25 text-sm text-[#FAF5EB]"
            />
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address *"
              className="w-full px-4 py-3 rounded-xl bg-[#190408]/80 border border-[#E6C47B]/25 text-sm text-[#FAF5EB]"
            />
            <div className="relative">
              <Calendar className="w-4 h-4 text-[#E6C47B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#190408]/80 border border-[#E6C47B]/25 text-sm text-[#FAF5EB]"
              />
            </div>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Custom dishes, stage/rose decor, or timing notes..."
              className="w-full px-4 py-3 rounded-xl bg-[#190408]/80 border border-[#E6C47B]/25 text-sm text-[#FAF5EB]"
            />
          </div>

          {errMsg && <p className="text-xs text-red-300">{errMsg}</p>}
          {sentMsg && (
            <div className="flex items-center gap-2 text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-400/30 rounded-xl p-3">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{sentMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-2xl text-sm font-semibold gold-btn flex items-center justify-center gap-2"
          >
            <Send className="w-4 h-4" />
            <span>{submitting ? 'Sending...' : 'Submit Inquiry to Management'}</span>
          </button>

          <a
            href={waUrl}
            target="_blank"
            rel="noreferrer"
            className="w-full py-3 rounded-2xl text-xs sm:text-sm font-semibold bg-emerald-600/25 hover:bg-emerald-600/40 border border-emerald-400/40 text-emerald-200 flex items-center justify-center gap-2 transition"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Request Quote via WhatsApp ({config.socials.whatsappNumber})</span>
          </a>

          <div className="pt-2 border-t border-[#E6C47B]/15 text-xs text-[#FAF5EB]/70 space-y-1">
            <p className="flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#E6C47B]" />
              Hotlines: {config.restaurant.hotlines.join(' / ')}
            </p>
            <p className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#E6C47B]" />
              MD Desk ({config.restaurant.managingDirector}):{' '}
              {config.restaurant.managementPhones.join(' · ')}
            </p>
          </div>
        </form>
      </section>
    </div>
  );
}
