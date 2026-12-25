import { useState } from 'react';
import { motion } from 'framer-motion';
import { CalendarCheck, CheckCircle2, Clock, Download, Gift, MessageCircle, Minus, Plus, Sparkles, Users } from 'lucide-react';
import { api } from '../api';
import { useConfig } from '../context/ConfigContext';
import { buildWhatsAppUrl } from '../utils/whatsapp';

const TIME_SLOTS = [
  '11:00', '11:30', '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
  '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00', '18:30',
  '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00', '22:30',
];

export function ReservationsPage() {
  const { config } = useConfig();
  const today = new Date().toISOString().split('T')[0];
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [reservationDate, setReservationDate] = useState(today);
  const [reservationTime, setReservationTime] = useState('19:30');
  const [guests, setGuests] = useState(4);
  const [seatingPreference, setSeatingPreference] = useState('Main Dining Hall (Crystal Chandeliers)');
  const [roseTableSetup, setRoseTableSetup] = useState(false);
  const [occasion, setOccasion] = useState('Family Dining');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState<{
    bookingCode: string;
    customerName: string;
    reservationDate: string;
    reservationTime: string;
    guests: number;
    seatingPreference: string;
    occasion?: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await api.createReservation({
        customerName,
        customerPhone,
        customerEmail,
        reservationDate,
        reservationTime,
        guests,
        seatingPreference,
        occasion,
        notes: roseTableSetup
          ? `[Request: Signature Rose Table Setup] ${notes}`.trim()
          : notes,
      });
      setConfirmed(data.reservation);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save reservation.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pt-28 pb-20 px-4 sm:px-6 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-6">
          <p className="text-xs uppercase tracking-[0.25em] text-[#9A6B1F] font-semibold">
            Dhanmondi Old-27 · Level-5
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#2B050B]">
            Reserve Your Table or Private Event
          </h1>
          <p className="text-sm sm:text-base text-[#2B050B]/75 leading-relaxed">
            Whether it&apos;s an intimate dinner, a family birthday near the Kids Play Corner, or a corporate buffet gathering, we prepare your table with care.
          </p>

          <div className="glass-panel rounded-3xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-[#9A6B1F]" />
              <div>
                <p className="text-sm font-semibold text-[#2B050B]">Open Everyday</p>
                <p className="text-xs text-[#2B050B]/65">11:00 AM – 11:00 PM</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Users className="w-5 h-5 text-[#9A6B1F]" />
              <div>
                <p className="text-sm font-semibold text-[#2B050B]">Group &amp; Corporate Catering</p>
                <p className="text-xs text-[#2B050B]/65">
                  Parties up to 120 guests · Outside catering available
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-[#9A6B1F]" />
              <div>
                <p className="text-sm font-semibold text-[#2B050B]">100% Family Non-Smoking</p>
                <p className="text-xs text-[#2B050B]/65">
                  Complimentary access to our Coffee Lounge &amp; Kids Zone
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl overflow-hidden border border-[#E6C47B]/25 aspect-[16/10]">
            <img
              src="/media/gallery/099A9250.jpg"
                width={1600}
                height={1200}
              alt="Six Seasons Dining Room"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-7">
          {confirmed ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass-panel rounded-3xl p-8 sm:p-10 text-center space-y-4"
            >
              <span className="ss-pop inline-block">
                <CheckCircle2 className="w-16 h-16 text-emerald-400 mx-auto" />
              </span>
              <p className="text-xs uppercase tracking-[0.25em] text-[#9A6B1F]">
                Reservation Confirmed
              </p>
              <h2 className="font-serif text-3xl font-bold text-[#2B050B]">
                We look forward to welcoming you, {confirmed.customerName}!
              </h2>
              <div className="inline-block px-5 py-2 rounded-2xl bg-[#E6C47B]/15 border border-[#E6C47B]/40 font-mono text-lg font-bold text-[#9A6B1F]">
                {confirmed.bookingCode}
              </div>
              <p className="text-sm text-[#2B050B]/80">
                {confirmed.guests} Guests · {confirmed.reservationDate} at {confirmed.reservationTime} ·{' '}
                {confirmed.seatingPreference}
              </p>
              {confirmed.occasion && /birthday|anniversary/i.test(confirmed.occasion) && (
                <p className="inline-flex items-center gap-2 text-sm text-[#9A6B1F] bg-[#E6C47B]/10 border border-[#E6C47B]/30 rounded-xl px-4 py-2.5">
                  <Gift className="w-4 h-4 shrink-0" aria-hidden="true" />
                  A celebration dessert is on the house — just mention your booking code!
                </p>
              )}
              <div className="flex flex-wrap justify-center gap-2.5 pt-1">
                <a
                  href={buildWhatsAppUrl(
                    config.socials.whatsappNumber,
                    `Hello Six Seasons! I just booked a table.\nBooking: ${confirmed.bookingCode}\nDate: ${confirmed.reservationDate} at ${confirmed.reservationTime}\nGuests: ${confirmed.guests}\nName: ${confirmed.customerName}`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 min-h-11 rounded-xl text-sm font-semibold bg-emerald-600/90 hover:bg-emerald-500 text-white border border-emerald-300/40"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  Confirm on WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => {
                    const start = new Date(`${confirmed.reservationDate}T${confirmed.reservationTime}:00`);
                    const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
                    const fmt = (d: Date) =>
                      `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}T${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}00`;
                    const ics = [
                      'BEGIN:VCALENDAR',
                      'VERSION:2.0',
                      'PRODID:-//Six Seasons//Reservations//EN',
                      'BEGIN:VEVENT',
                      `UID:${confirmed.bookingCode}@sixseasons`,
                      `DTSTART:${fmt(start)}`,
                      `DTEND:${fmt(end)}`,
                      `SUMMARY:Six Seasons Restaurant — Table for ${confirmed.guests}`,
                      `DESCRIPTION:Booking ${confirmed.bookingCode} · ${confirmed.seatingPreference}${confirmed.occasion ? ` · ${confirmed.occasion}` : ''}`,
                      'LOCATION:Six Seasons Restaurant, Level-5 Concord Lily Heights, Dhanmondi',
                      'END:VEVENT',
                      'END:VCALENDAR',
                    ].join('\r\n');
                    const blob = new Blob([ics], { type: 'text/calendar' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `six-seasons-${confirmed.bookingCode}.ics`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="inline-flex items-center gap-2 px-5 min-h-11 rounded-xl text-sm font-semibold liquid-glass-btn text-[#2B050B]"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  Add to Calendar
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmed(null)}
                  className="inline-flex items-center px-5 min-h-11 rounded-xl text-sm font-semibold gold-btn"
                >
                  Book Another Table
                </button>
              </div>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="glass-panel rounded-3xl p-6 sm:p-8 space-y-5">
              <div className="flex items-center gap-2 border-b border-[#E6C47B]/20 pb-4">
                <CalendarCheck className="w-5 h-5 text-[#9A6B1F]" />
                <h2 className="font-serif text-2xl font-bold text-[#2B050B]">
                  Booking Details
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#2B050B]/70 mb-1.5">Full Name *</label>
                  <input
                    required
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Guest full name"
                    className="w-full px-4 py-3 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B] focus:outline-none focus:border-[#E6C47B]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#2B050B]/70 mb-1.5">Phone Number *</label>
                  <input
                    required
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+880 1XXX XXXXXX"
                    className="w-full px-4 py-3 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B] focus:outline-none focus:border-[#E6C47B]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-[#2B050B]/70 mb-1.5">Date *</label>
                  <input
                    required
                    type="date"
                    min={today}
                    value={reservationDate}
                    onChange={(e) => setReservationDate(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B] focus:outline-none focus:border-[#E6C47B]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#2B050B]/70 mb-1.5">
                    Time (11 AM – 11 PM) *
                  </label>
                  <select
                    value={reservationTime}
                    onChange={(e) => setReservationTime(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B] focus:outline-none focus:border-[#E6C47B]"
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#2B050B]/70 mb-1.5">Guests *</label>
                  <div className="flex items-stretch gap-2">
                    <button
                      type="button"
                      aria-label="One fewer guest"
                      onClick={() => setGuests((g) => Math.max(1, g - 1))}
                      className="inline-flex items-center justify-center min-w-11 min-h-11 px-3 rounded-xl liquid-glass-btn text-[#2B050B]"
                    >
                      <Minus className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <input
                      required
                      type="number"
                      min={1}
                      max={120}
                      value={guests}
                      onChange={(e) => setGuests(Number(e.target.value))}
                      aria-label="Number of guests"
                      className="w-full px-4 py-3 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-center text-[#2B050B] focus:outline-none focus:border-[#E6C47B]"
                    />
                    <button
                      type="button"
                      aria-label="One more guest"
                      onClick={() => setGuests((g) => Math.min(120, g + 1))}
                      className="inline-flex items-center justify-center min-w-11 min-h-11 px-3 rounded-xl liquid-glass-btn text-[#2B050B]"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <label className="block text-xs text-[#FAF5EB]/75">
                  Interactive Venue Seating Zone (Level-5 Concord Lily Heights)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    {
                      id: 'Main Dining Hall (Crystal Chandeliers)',
                      sub: 'Arched alcoves & warm central ambiance',
                    },
                    {
                      id: 'Window Side (Road-16 View)',
                      sub: 'Romantic overlooking Dhanmondi Old-27',
                    },
                    {
                      id: 'Near Coffee & Kids Play Corner',
                      sub: 'Ideal for families with children',
                    },
                    {
                      id: 'Dedicated Event Floor',
                      sub: 'Private parties, birthdays & corporate groups',
                    },
                  ].map((zone) => {
                    const active = seatingPreference === zone.id;
                    return (
                      <button
                        key={zone.id}
                        type="button"
                        onClick={() => setSeatingPreference(zone.id)}
                        className={`text-left rounded-2xl p-3 border transition ${
                          active
                            ? 'bg-[#5a1220] border-[#E6C47B]'
                            : 'glass-panel-light border-[#E6C47B]/20'
                        }`}
                      >
                        <p className="text-xs font-bold text-[#FAF5EB]">{zone.id}</p>
                        <p className="text-[11px] text-[#FAF5EB]/65 mt-0.5">{zone.sub}</p>
                      </button>
                    );
                  })}
                </div>
                <label className="inline-flex items-center gap-2 text-xs text-[#E6C47B] cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={roseTableSetup}
                    onChange={(e) => setRoseTableSetup(e.target.checked)}
                    className="accent-[#E6C47B] w-4 h-4"
                  />
                  <span>Request Signature Rose Table Setup (Anniversaries / Couples)</span>
                </label>
              </div>

              <div>
                <label className="block text-xs text-[#2B050B]/70 mb-1.5">Occasion</label>
                <select
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B] focus:outline-none focus:border-[#E6C47B]"
                >
                  <option>Family Dining</option>
                  <option>Birthday / Anniversary</option>
                  <option>Corporate Lunch / Dinner</option>
                  <option>Outside Catering Consultation</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-[#2B050B]/70 mb-1.5">Email (Optional)</label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-4 py-3 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B] focus:outline-none focus:border-[#E6C47B]"
                />
              </div>

              <div>
                <label className="block text-xs text-[#2B050B]/70 mb-1.5">
                  Special Requests / Setup Notes
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="High chair, birthday setup, pre-ordered platters..."
                  className="w-full px-4 py-3 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B] focus:outline-none focus:border-[#E6C47B]"
                />
              </div>

              {error && (
                <p className="text-sm text-red-300 bg-red-500/10 border border-red-400/30 rounded-xl px-4 py-2.5">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-2xl text-sm sm:text-base font-semibold gold-btn"
              >
                {submitting ? 'Confirming Reservation...' : 'Confirm Table Reservation'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
