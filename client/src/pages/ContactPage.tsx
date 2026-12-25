import { useEffect, useState } from 'react';
import { CheckCircle2, Clock, ExternalLink, Mail, MapPin, MessageSquareHeart, Phone, Send, Star } from 'lucide-react';
import { api } from '../api';
import type { ReviewItem } from '../types';
import { useConfig } from '../context/ConfigContext';

export function ContactPage() {
  const { config } = useConfig();
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [stats, setStats] = useState({ total: 0, average: 5.0 });

  // Review Form State
  const [revName, setRevName] = useState('');
  const [revEmail, setRevEmail] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [revVisitType, setRevVisitType] = useState('Dine-In');
  const [revComment, setRevComment] = useState('');
  const [revSubmitting, setRevSubmitting] = useState(false);
  const [revSuccess, setRevSuccess] = useState('');
  const [revError, setRevError] = useState('');

  // Contact Form State
  const [cName, setCName] = useState('');
  const [cEmail, setCEmail] = useState('');
  const [cPhone, setCPhone] = useState('');
  const [cSubject, setCSubject] = useState('General Inquiry');
  const [cMessage, setCMessage] = useState('');
  const [cSubmitting, setCSubmitting] = useState(false);
  const [cSuccess, setCSuccess] = useState('');
  const [cError, setCError] = useState('');

  const loadReviews = () => {
    api
      .getReviews()
      .then((d) => {
        setReviews(d.reviews);
        setStats(d.stats);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRevError('');
    setRevSuccess('');
    setRevSubmitting(true);
    try {
      await api.submitReview({
        customerName: revName,
        customerEmail: revEmail,
        rating: revRating,
        visitType: revVisitType,
        comment: revComment,
      });
      setRevSuccess('Thank you! Your review and email have been saved to our database.');
      setRevName('');
      setRevEmail('');
      setRevRating(5);
      setRevComment('');
      loadReviews();
    } catch (err) {
      setRevError(err instanceof Error ? err.message : 'Unable to submit review.');
    } finally {
      setRevSubmitting(false);
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCError('');
    setCSuccess('');
    setCSubmitting(true);
    try {
      await api.submitContact({
        name: cName,
        email: cEmail,
        phone: cPhone,
        subject: cSubject,
        message: cMessage,
      });
      setCSuccess('Message received! Our Dhanmondi team will get back to you shortly.');
      setCName('');
      setCEmail('');
      setCPhone('');
      setCMessage('');
    } catch (err) {
      setCError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setCSubmitting(false);
    }
  };

  return (
    <div className="pt-28 pb-20 px-4 sm:px-6 max-w-7xl mx-auto space-y-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-[#9A6B1F] font-semibold">
            Feedback &amp; Inquiries
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#2B050B] mt-1">
            Contact Us &amp; Guest Reviews
          </h1>
          <p className="text-sm sm:text-base text-[#2B050B]/70 mt-2 max-w-2xl">
            Share your dining experience with your email address or reach out to our team for outside catering and corporate reservations.
          </p>
        </div>

        <div className="glass-panel rounded-2xl px-5 py-3 flex items-center gap-3 self-start">
          <Star className="w-6 h-6 text-[#9A6B1F] fill-[#E6C47B]" />
          <div>
            <p className="text-lg font-bold text-[#2B050B]">{stats.average} / 5.0</p>
            <p className="text-xs text-[#2B050B]/65">{stats.total} Verified Reviews</p>
          </div>
        </div>
      </div>

      {/* Forms Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Customer Review Box */}
        <form
          id="review-box"
          onSubmit={handleReviewSubmit}
          className="glass-panel rounded-3xl p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-center gap-2.5 border-b border-[#E6C47B]/20 pb-4">
            <MessageSquareHeart className="w-5 h-5 text-[#9A6B1F]" />
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#2B050B]">
                Leave a Customer Review
              </h2>
              <p className="text-xs text-[#2B050B]/65">
                Your review &amp; email are stored directly in our restaurant database.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#2B050B]/70 mb-1.5">Your Name *</label>
              <input
                required
                type="text"
                value={revName}
                onChange={(e) => setRevName(e.target.value)}
                placeholder="e.g. Nusrat Jahan"
                className="w-full px-4 py-3 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B] focus:outline-none focus:border-[#E6C47B]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#2B050B]/70 mb-1.5">Email Address *</label>
              <input
                required
                type="email"
                value={revEmail}
                onChange={(e) => setRevEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-4 py-3 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B] focus:outline-none focus:border-[#E6C47B]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div>
              <label className="block text-xs text-[#2B050B]/70 mb-1.5">Star Rating *</label>
              <div className="flex items-center gap-2 bg-[#F7F0E3]/80 border border-[#E6C47B]/25 rounded-xl px-4 py-2.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRevRating(star)}
                    className="p-0.5 transition hover:scale-110"
                    aria-label={`Rate ${star} stars`}
                  >
                    <Star
                      className={`w-6 h-6 ${
                        star <= revRating
                          ? 'text-[#9A6B1F] fill-[#E6C47B]'
                          : 'text-[#2B050B]/25'
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-auto text-xs font-semibold text-[#9A6B1F]">
                  {revRating}/5
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#2B050B]/70 mb-1.5">Visit Type</label>
              <select
                value={revVisitType}
                onChange={(e) => setRevVisitType(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B] focus:outline-none focus:border-[#E6C47B]"
              >
                <option>Dine-In (Family)</option>
                <option>Couple / Friends</option>
                <option>Takeaway / Delivery</option>
                <option>Coffee &amp; Dessert Corner</option>
                <option>Corporate / Event</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#2B050B]/70 mb-1.5">Your Review *</label>
            <textarea
              required
              rows={3}
              value={revComment}
              onChange={(e) => setRevComment(e.target.value)}
              placeholder="Tell us what you loved about the food, service, or ambiance..."
              className="w-full px-4 py-3 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B] focus:outline-none focus:border-[#E6C47B]"
            />
          </div>

          {revError && (
            <p className="text-sm text-red-300 bg-red-500/10 border border-red-400/30 rounded-xl px-4 py-2.5">
              {revError}
            </p>
          )}
          {revSuccess && (
            <div className="flex items-center gap-2 text-sm text-emerald-300 bg-emerald-500/10 border border-emerald-400/30 rounded-xl px-4 py-2.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{revSuccess}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={revSubmitting}
            className="w-full py-3.5 rounded-2xl text-sm font-semibold gold-btn"
          >
            {revSubmitting ? 'Saving Review...' : 'Submit Review'}
          </button>
        </form>

        {/* Direct Contact Box */}
        <form onSubmit={handleContactSubmit} className="glass-panel rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2.5 border-b border-[#E6C47B]/20 pb-4">
            <Mail className="w-5 h-5 text-[#9A6B1F]" />
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#2B050B]">
                Send Us a Direct Message
              </h2>
              <p className="text-xs text-[#2B050B]/65">
                Questions about outside catering, corporate orders, or private events.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#2B050B]/70 mb-1.5">Name *</label>
              <input
                required
                type="text"
                value={cName}
                onChange={(e) => setCName(e.target.value)}
                placeholder="Your full name"
                className="w-full px-4 py-3 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B] focus:outline-none focus:border-[#E6C47B]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#2B050B]/70 mb-1.5">Email *</label>
              <input
                required
                type="email"
                value={cEmail}
                onChange={(e) => setCEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-4 py-3 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B] focus:outline-none focus:border-[#E6C47B]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#2B050B]/70 mb-1.5">Phone</label>
              <input
                type="tel"
                value={cPhone}
                onChange={(e) => setCPhone(e.target.value)}
                placeholder="+880 1XXX XXXXXX"
                className="w-full px-4 py-3 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B] focus:outline-none focus:border-[#E6C47B]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#2B050B]/70 mb-1.5">Subject</label>
              <select
                value={cSubject}
                onChange={(e) => setCSubject(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B] focus:outline-none focus:border-[#E6C47B]"
              >
                <option>General Inquiry</option>
                <option>Outside Catering</option>
                <option>Corporate Events</option>
                <option>Private Party Booking</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#2B050B]/70 mb-1.5">Message *</label>
            <textarea
              required
              rows={3}
              value={cMessage}
              onChange={(e) => setCMessage(e.target.value)}
              placeholder="Write your message..."
              className="w-full px-4 py-3 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B] focus:outline-none focus:border-[#E6C47B]"
            />
          </div>

          {cError && (
            <p className="text-sm text-red-300 bg-red-500/10 border border-red-400/30 rounded-xl px-4 py-2.5">
              {cError}
            </p>
          )}
          {cSuccess && (
            <div className="flex items-center gap-2 text-sm text-emerald-300 bg-emerald-500/10 border border-emerald-400/30 rounded-xl px-4 py-2.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{cSuccess}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={cSubmitting}
            className="w-full py-3.5 rounded-2xl text-sm font-semibold liquid-glass-btn text-[#9A6B1F] flex items-center justify-center gap-2"
          >
            <Send className="w-4 h-4" />
            <span>{cSubmitting ? 'Sending...' : 'Send Message'}</span>
          </button>

          <div className="pt-2 border-t border-[#E6C47B]/15 flex flex-wrap gap-4 text-xs text-[#2B050B]/70">
            <span className="inline-flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#9A6B1F]" />
              {config.restaurant.hotlines.join(' · ')}
            </span>
          </div>
        </form>
      </div>

      {/* Official Location Map & Hotlines */}
      <section className="glass-panel rounded-3xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-5 space-y-3">
          <p className="text-xs uppercase tracking-[0.22em] text-[#E6C47B] font-semibold">
            Visit Six Seasons Restaurant
          </p>
          <h2 className="font-serif text-3xl font-bold text-[#FAF5EB]">
            Level-5, Concord Lily Heights
          </h2>
          <div className="space-y-2 text-sm text-[#FAF5EB]/80">
            <p className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#E6C47B] shrink-0 mt-1" />
              <span>{config.restaurant.address}</span>
            </p>
            <p className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#E6C47B] shrink-0" />
              <span>Open Daily: {config.restaurant.hours}</span>
            </p>
            <p className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#E6C47B] shrink-0" />
              <span>{config.restaurant.hotlines.join(' / ')}</span>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#E6C47B] shrink-0" />
              <span>{config.restaurant.email}</span>
            </p>
          </div>
          <a
            href="https://www.google.com/maps/search/?api=1&query=Concord+Lily+Heights%2C+Plot-8%2C+Road-16+%28Old-27%29%2C+Dhanmondi%2C+Dhaka+1209"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold gold-btn"
          >
            <span>Get Directions on Google Maps</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
        <div className="lg:col-span-7 rounded-2xl overflow-hidden border border-[#E6C47B]/25 h-72 bg-[#190408]">
          <iframe
            title="Six Seasons Restaurant Dhanmondi Map"
            src="https://maps.google.com/maps?q=Concord%20Lily%20Heights%2C%20Plot-8%2C%20Road-16%20%28Old-27%29%2C%20Dhanmondi%2C%20Dhaka%201209&t=&z=16&ie=UTF8&iwloc=&output=embed"
            className="w-full h-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>

      {/* Live Reviews List */}
      <div className="space-y-5">
        <h2 className="font-serif text-3xl font-bold text-[#2B050B]">
          Guest Reviews ({reviews.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {reviews.map((r) => (
            <div
              key={r.id}
              className="glass-card-fast rounded-3xl p-6 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex gap-1 text-[#9A6B1F]">
                  {Array.from({ length: r.rating }).map((_, idx) => (
                    <Star key={idx} className="w-4 h-4 fill-[#E6C47B]" />
                  ))}
                </div>
                <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#FAF5EB]/5 border border-[#E6C47B]/20 text-[#2B050B]/70">
                  {r.visit_type}
                </span>
              </div>
              <p className="text-sm text-[#2B050B]/85 leading-relaxed italic">
                &ldquo;{r.comment}&rdquo;
              </p>
              {r.admin_reply && (
                <div className="rounded-xl p-3 bg-[#E6C47B]/10 border border-[#E6C47B]/25 text-xs text-[#2B050B]/85">
                  <p className="font-semibold text-[#9A6B1F] mb-0.5">
                    Six Seasons Restaurant Reply
                  </p>
                  <p>{r.admin_reply}</p>
                </div>
              )}
              <div className="flex items-center justify-between pt-2 border-t border-[#E6C47B]/10 text-xs">
                <span className="font-semibold text-[#9A6B1F]">{r.customer_name}</span>
                <span className="text-[#2B050B]/45">
                  {new Date(r.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
