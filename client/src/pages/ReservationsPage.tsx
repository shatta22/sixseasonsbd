import { useState } from 'react';
import { motion } from 'framer-motion';
import { CalendarCheck, CheckCircle2, Clock, Sparkles, Users } from 'lucide-react';
import { api } from '../api';

const TIME_SLOTS = [
  '11:00', '11:30', '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
  '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00', '18:30',
  '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00', '22:30',
];

export function ReservationsPage() {
  const today = new Date().toISOString().split('T')[0];
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [reservationDate, setReservationDate] = useState(today);
  const [reservationTime, setReservationTime] = useState('19:30');
  const [guests, setGuests] = useState(4);
  const [seatingPreference, setSeatingPreference] = useState('Main Dining Hall');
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
        notes,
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
          <p className="text-xs uppercase tracking-[0.25em] text-[#E6C47B] font-semibold">
            Dhanmondi Old-27 · Level-5
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#FAF5EB]">
            Reserve Your Table or Private Event
          </h1>
          <p className="text-sm sm:text-base text-[#FAF5EB]/75 leading-relaxed">
            Whether it&apos;s an intimate dinner, a family birthday near the Kids Play Corner, or a corporate buffet gathering, we prepare your table with care.
          </p>

          <div className="glass-panel rounded-3xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-[#E6C47B]" />
              <div>
                <p className="text-sm font-semibold text-[#FAF5EB]">Open Everyday</p>
                <p className="text-xs text-[#FAF5EB]/65">11:00 AM – 11:00 PM</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Users className="w-5 h-5 text-[#E6C47B]" />
              <div>
                <p className="text-sm font-semibold text-[#FAF5EB]">Group &amp; Corporate Catering</p>
                <p className="text-xs text-[#FAF5EB]/65">
                  Parties up to 120 guests · Outside catering available
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-[#E6C47B]" />
              <div>
                <p className="text-sm font-semibold text-[#FAF5EB]">100% Family Non-Smoking</p>
                <p className="text-xs text-[#FAF5EB]/65">
                  Complimentary access to our Coffee Lounge &amp; Kids Zone
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl overflow-hidden border border-[#E6C47B]/25 aspect-[16/10]">
            <img
              src="/media/gallery/099A9250.jpg"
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
              <CheckCircle2 className="w-16 h-16 text-emerald-400 mx-auto" />
              <p className="text-xs uppercase tracking-[0.25em] text-[#E6C47B]">
                Reservation Confirmed
              </p>
              <h2 className="font-serif text-3xl font-bold text-[#FAF5EB]">
                We look forward to welcoming you, {confirmed.customerName}!
              </h2>
              <div className="inline-block px-5 py-2 rounded-2xl bg-[#E6C47B]/15 border border-[#E6C47B]/40 font-mono text-lg font-bold text-[#E6C47B]">
                {confirmed.bookingCode}
              </div>
              <p className="text-sm text-[#FAF5EB]/80">
                {confirmed.guests} Guests · {confirmed.reservationDate} at {confirmed.reservationTime} ·{' '}
                {confirmed.seatingPreference}
              </p>
              <button
                type="button"
                onClick={() => setConfirmed(null)}
                className="px-6 py-3 rounded-xl text-sm font-semibold gold-btn"
              >
                Book Another Table
              </button>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="glass-panel rounded-3xl p-6 sm:p-8 space-y-5">
              <div className="flex items-center gap-2 border-b border-[#E6C47B]/20 pb-4">
                <CalendarCheck className="w-5 h-5 text-[#E6C47B]" />
                <h2 className="font-serif text-2xl font-bold text-[#FAF5EB]">
                  Booking Details
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#FAF5EB]/70 mb-1.5">Full Name *</label>
                  <input
                    required
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Guest full name"
                    className="w-full px-4 py-3 rounded-xl bg-[#160408]/80 border border-[#E6C47B]/25 text-sm text-[#FAF5EB] focus:outline-none focus:border-[#E6C47B]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#FAF5EB]/70 mb-1.5">Phone Number *</label>
                  <input
                    required
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+880 1XXX XXXXXX"
                    className="w-full px-4 py-3 rounded-xl bg-[#160408]/80 border border-[#E6C47B]/25 text-sm text-[#FAF5EB] focus:outline-none focus:border-[#E6C47B]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-[#FAF5EB]/70 mb-1.5">Date *</label>
                  <input
                    required
                    type="date"
                    min={today}
                    value={reservationDate}
                    onChange={(e) => setReservationDate(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#160408]/80 border border-[#E6C47B]/25 text-sm text-[#FAF5EB] focus:outline-none focus:border-[#E6C47B]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#FAF5EB]/70 mb-1.5">
                    Time (11 AM – 11 PM) *
                  </label>
                  <select
                    value={reservationTime}
                    onChange={(e) => setReservationTime(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#160408]/80 border border-[#E6C47B]/25 text-sm text-[#FAF5EB] focus:outline-none focus:border-[#E6C47B]"
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#FAF5EB]/70 mb-1.5">Guests *</label>
                  <input
                    required
                    type="number"
                    min={1}
                    max={120}
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className="w-full px-4 py-3 rounded-xl bg-[#160408]/80 border border-[#E6C47B]/25 text-sm text-[#FAF5EB] focus:outline-none focus:border-[#E6C47B]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#FAF5EB]/70 mb-1.5">
                    Seating Preference
                  </label>
                  <select
                    value={seatingPreference}
                    onChange={(e) => setSeatingPreference(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#160408]/80 border border-[#E6C47B]/25 text-sm text-[#FAF5EB] focus:outline-none focus:border-[#E6C47B]"
                  >
                    <option>Main Dining Hall</option>
                    <option>Window Side (Road-16 View)</option>
                    <option>Near Coffee &amp; Kids Play Corner</option>
                    <option>Private Event / Banquet Zone</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#FAF5EB]/70 mb-1.5">Occasion</label>
                  <select
                    value={occasion}
                    onChange={(e) => setOccasion(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#160408]/80 border border-[#E6C47B]/25 text-sm text-[#FAF5EB] focus:outline-none focus:border-[#E6C47B]"
                  >
                    <option>Family Dining</option>
                    <option>Birthday / Anniversary</option>
                    <option>Corporate Lunch / Dinner</option>
                    <option>Outside Catering Consultation</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#FAF5EB]/70 mb-1.5">Email (Optional)</label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-4 py-3 rounded-xl bg-[#160408]/80 border border-[#E6C47B]/25 text-sm text-[#FAF5EB] focus:outline-none focus:border-[#E6C47B]"
                />
              </div>

              <div>
                <label className="block text-xs text-[#FAF5EB]/70 mb-1.5">
                  Special Requests / Setup Notes
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="High chair, birthday setup, pre-ordered platters..."
                  className="w-full px-4 py-3 rounded-xl bg-[#160408]/80 border border-[#E6C47B]/25 text-sm text-[#FAF5EB] focus:outline-none focus:border-[#E6C47B]"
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
