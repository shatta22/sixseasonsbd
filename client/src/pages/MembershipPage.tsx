import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, CheckCircle2, Crown, Gift, RotateCw, Search, Sparkles, Star } from 'lucide-react';
import { api } from '../api';
import { useConfig } from '../context/ConfigContext';

const TIERS = [
  {
    name: 'Silver Member',
    req: 'Instant on Join (100 Bonus Pts)',
    perks: [
      '100 Welcome Points immediately',
      'Complimentary Rose Table Setup on Anniversaries',
      'Priority WhatsApp Reservation Desk',
    ],
  },
  {
    name: 'Gold Member',
    req: '500+ Points (5+ Visits / Orders)',
    perks: [
      '5% Member Privilege on Dine-In & Direct Orders',
      'Free Birthday Dessert from our Velvet Parlor',
      'Early Access to Iftar & Eid Set Menus',
    ],
  },
  {
    name: 'Royal Patron',
    req: '1,200+ Points (12+ Visits / Events)',
    perks: [
      '10% Royal Privilege + Priority Window-Side Booth',
      'Dedicated Event Floor Consultation Discount',
      'Complimentary Artisanal Coffee for 2 on every visit',
    ],
  },
];

export function MembershipPage() {
  const { config } = useConfig();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [birthday, setBirthday] = useState('');
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState('');
  const [memberCard, setMemberCard] = useState<{
    member_code: string;
    customer_name: string;
    tier: string;
    points: number;
    visits: number;
  } | null>(null);

  const [lookupQuery, setLookupQuery] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [passFlipped, setPassFlipped] = useState(false);

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setJoinError('');
    setJoining(true);
    try {
      const res = await api.joinMembership({
        customerName: name,
        customerPhone: phone,
        customerEmail: email,
        birthday,
      });
      setMemberCard(res.member);
    } catch (err) {
      setJoinError(err instanceof Error ? err.message : 'Unable to register membership.');
    } finally {
      setJoining(false);
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupQuery.trim()) return;
    setLookupError('');
    setLookupLoading(true);
    try {
      const res = await api.lookupMembership(lookupQuery.trim());
      setMemberCard(res.member);
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : 'Membership not found.');
    } finally {
      setLookupLoading(false);
    }
  };

  return (
    <div className="pt-28 pb-20 px-4 sm:px-6 max-w-7xl mx-auto space-y-12">
      <header className="text-center max-w-3xl mx-auto space-y-3">
        <p className="text-xs uppercase tracking-[0.25em] text-[#E6C47B] font-semibold inline-flex items-center gap-1.5">
          <Crown className="w-3.5 h-3.5" />
          Six Seasons Royal Club
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#FAF5EB]">
          VIP Dining Membership &amp; Rewards
        </h1>
        <p className="text-sm sm:text-base text-[#FAF5EB]/75 leading-relaxed">
          Join free in 10 seconds to get your digital <strong>{config.restaurant.shortName} VIP Pass</strong>, earn points on every Dhanmondi visit or online order, and unlock birthday &amp; anniversary privileges.
        </p>
      </header>

      {/* Tiers */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {TIERS.map((tier, idx) => (
          <div key={tier.name} className="glass-card-fast rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#E6C47B]">
                {idx === 2 ? <Crown className="w-4 h-4" /> : idx === 1 ? <Award className="w-4 h-4" /> : <Star className="w-4 h-4" />}
                {tier.name}
              </span>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#E6C47B]/15 text-[#E6C47B] border border-[#E6C47B]/30">
                {tier.req}
              </span>
            </div>
            <ul className="space-y-2 text-xs sm:text-sm text-[#FAF5EB]/80">
              {tier.perks.map((p) => (
                <li key={p} className="flex items-start gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-[#E6C47B] shrink-0 mt-1" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      {/* Join + 3D VIP Pass & Lookup */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form onSubmit={handleJoin} className="lg:col-span-6 glass-panel rounded-3xl p-6 sm:p-8 space-y-4">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-[0.2em] text-[#E6C47B] font-semibold inline-flex items-center gap-1.5">
              <Gift className="w-3.5 h-3.5" />
              Free Instant Registration
            </p>
            <h2 className="font-serif text-3xl font-bold text-[#FAF5EB]">
              Claim Your Digital VIP Pass
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full Name *"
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
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email (Optional)"
              className="w-full px-4 py-3 rounded-xl bg-[#190408]/80 border border-[#E6C47B]/25 text-sm text-[#FAF5EB]"
            />
            <input
              type="text"
              value={birthday}
              onChange={(e) => setBirthday(e.target.value)}
              placeholder="Birthday / Anniversary (e.g. 14 Feb)"
              className="w-full px-4 py-3 rounded-xl bg-[#190408]/80 border border-[#E6C47B]/25 text-sm text-[#FAF5EB]"
            />
          </div>

          {joinError && <p className="text-xs text-red-300">{joinError}</p>}

          <button
            type="submit"
            disabled={joining}
            className="w-full py-3.5 rounded-2xl text-sm font-semibold gold-btn"
          >
            {joining ? 'Creating VIP Pass...' : 'Join Royal Club & Get 100 Points'}
          </button>

          <form onSubmit={handleLookup} className="pt-4 border-t border-[#E6C47B]/15 space-y-2">
            <label className="block text-xs text-[#FAF5EB]/70">
              Already a member? Check your points by Member ID or Phone:
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-[#E6C47B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={lookupQuery}
                  onChange={(e) => setLookupQuery(e.target.value)}
                  placeholder="SS-VIP-XXXX or +8801..."
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#190408]/80 border border-[#E6C47B]/25 text-xs text-[#FAF5EB]"
                />
              </div>
              <button
                type="submit"
                disabled={lookupLoading}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold liquid-glass-btn text-[#E6C47B]"
              >
                {lookupLoading ? '...' : 'Check'}
              </button>
            </div>
            {lookupError && <p className="text-xs text-red-300">{lookupError}</p>}
          </form>
        </form>

        <div className="lg:col-span-6 space-y-5">
          {memberCard && (
            <div className="glass-panel rounded-3xl p-6 border border-[#E6C47B]/50 space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                  <CheckCircle2 className="w-4 h-4" />
                  Active Digital Membership
                </span>
                <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-[#E6C47B] text-[#160408]">
                  {memberCard.tier}
                </span>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p className="font-serif text-2xl font-bold text-[#FAF5EB]">
                    {memberCard.customer_name}
                  </p>
                  <p className="font-mono text-sm font-bold text-[#E6C47B]">
                    {memberCard.member_code}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-[#E6C47B]">{memberCard.points} pts</p>
                  <p className="text-xs text-[#FAF5EB]/70">{memberCard.visits} dining visits</p>
                </div>
              </div>
              <p className="text-xs text-[#FAF5EB]/75">
                Show this code at Concord Lily Heights or enter <strong>SIXSEASONS10</strong> at online checkout.
              </p>
            </div>
          )}

          <div className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-[0.2em] text-[#E6C47B] font-semibold">
                3D VIP Privilege Pass
              </span>
              <button
                type="button"
                onClick={() => setPassFlipped((f) => !f)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E6C47B] hover:underline"
              >
                <RotateCw className="w-3.5 h-3.5" />
                Flip Card
              </button>
            </div>
            <div
              role="button"
              tabIndex={0}
              onClick={() => setPassFlipped((f) => !f)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setPassFlipped((f) => !f);
                }
              }}
              className="flip-card-stage w-full aspect-[16/10] cursor-pointer"
            >
              <div className={`flip-card-inner ${passFlipped ? 'is-flipped' : ''}`}>
                <div className="flip-card-face rounded-2xl overflow-hidden border border-[#E6C47B]/40 bg-[#190408]">
                  <img
                    src={config.media.cardFrontUrl}
                    alt="Six Seasons VIP Pass Front"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flip-card-face flip-card-back rounded-2xl overflow-hidden border border-[#E6C47B]/40 bg-[#190408]">
                  <img
                    src={config.media.cardBackUrl}
                    alt="Six Seasons VIP Pass Back"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-center">
              <Link
                to="/order"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold gold-btn"
              >
                Use Member Perks on Order
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
