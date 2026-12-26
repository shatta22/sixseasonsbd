import { MapPin, Clock, Phone, Mail, ShieldCheck, ExternalLink, Utensils, Users, Coffee } from 'lucide-react';
import CountUp from '../components/reactbits/CountUp/CountUp';
import { useConfig } from '../context/ConfigContext';

export function AboutPage() {
  const { config } = useConfig();
  const { restaurant } = config;

  const mapsQuery = encodeURIComponent(
    'Concord Lily Heights, Plot-8, Road-16 (Old-27), Dhanmondi, Dhaka 1209'
  );
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;
  const mapsEmbedUrl = `https://maps.google.com/maps?q=${mapsQuery}&t=&z=16&ie=UTF8&iwloc=&output=embed`;

  return (
    <div className="pt-28 pb-20 px-4 sm:px-6 max-w-7xl mx-auto space-y-14">
      {/* Story & Brand */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-xs uppercase tracking-[0.25em] text-[#9A6B1F] font-semibold">
            Our Story &amp; Philosophy
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#2B050B] leading-tight">
            {config.restaurant.tagline} — {config.restaurant.name}
          </h1>
          <p className="text-sm sm:text-base text-[#2B050B]/80 leading-relaxed">
            {config.restaurant.aboutStory1}
          </p>
          <p className="text-sm sm:text-base text-[#2B050B]/80 leading-relaxed">
            {config.restaurant.aboutStory2}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="glass-panel-light rounded-2xl p-4">
              <Utensils className="w-5 h-5 text-[#9A6B1F] mb-2" />
              <p className="text-sm font-semibold text-[#2B050B]">
                <CountUp to={190} duration={1.4} className="text-sm font-semibold text-[#2B050B]" />
                + Dishes
              </p>
              <p className="text-xs text-[#2B050B]/65">Curated by our Executive Chef</p>
            </div>
            <div className="glass-panel-light rounded-2xl p-4">
              <Coffee className="w-5 h-5 text-[#9A6B1F] mb-2" />
              <p className="text-sm font-semibold text-[#2B050B]">Coffee &amp; Kids Zone</p>
              <p className="text-xs text-[#2B050B]/65">Family lounge &amp; dessert bar</p>
            </div>
            <div className="glass-panel-light rounded-2xl p-4">
              <Users className="w-5 h-5 text-[#9A6B1F] mb-2" />
              <p className="text-sm font-semibold text-[#2B050B]">Outside Catering</p>
              <p className="text-xs text-[#2B050B]/65">Corporate &amp; private events</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div className="glass-panel rounded-3xl p-3 overflow-hidden">
            <img
              src={config.media.aboutTeamUrl}
              alt={`${config.restaurant.name} Culinary & Leadership Team`}
              className="gsap-parallax-img w-full h-56 object-cover rounded-2xl scale-[1.15]"
            />
          </div>
        </div>
      </div>

      {/* Location & Map */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5 space-y-4">
          <p className="text-xs uppercase tracking-[0.25em] text-[#9A6B1F] font-semibold">
            Find Us in Dhanmondi
          </p>
          <h2 className="font-serif text-3xl font-bold text-[#2B050B]">
            Level-5, Concord Lily Heights
          </h2>

          <div className="space-y-3 text-sm text-[#2B050B]/80">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#9A6B1F] shrink-0 mt-1" />
              <span>{restaurant.address}</span>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-[#9A6B1F] shrink-0 mt-1" />
              <span>Open Everyday: 11:00 AM – 11:00 PM</span>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-[#9A6B1F] shrink-0 mt-1" />
              <div>
                <p>Hotline: {restaurant.hotlines.join(' / ')}</p>
                <p className="text-xs text-[#2B050B]/60 mt-0.5">
                  Managing Director ({restaurant.managingDirector}):{' '}
                  {restaurant.managementPhones.join(' / ')}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#9A6B1F] shrink-0 mt-1" />
              <span>
                {restaurant.email} · {restaurant.managementEmail}
              </span>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-4 h-4 text-[#9A6B1F] shrink-0 mt-1" />
              <span>No Service Charge · 5% VAT Applicable · Non-Smoking Family Venue</span>
            </div>
          </div>

          <a
            href={mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold gold-btn"
          >
            <span>Open in Google Maps</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>

        <div className="lg:col-span-7 rounded-2xl overflow-hidden border border-[#E6C47B]/25 h-80 sm:h-96 bg-[#190408]">
          <iframe
            title="Six Seasons Restaurant Dhanmondi Map"
            src={mapsEmbedUrl}
            className="w-full h-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>

      {/* Leadership & Culinary Team (Official Roles from sixseasonsrestaurant.com) */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <p className="text-xs uppercase tracking-[0.25em] text-[#E6C47B] font-semibold">
            Leadership &amp; Culinary Craft
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#FAF5EB]">
            Meet the Team Behind Six Seasons
          </h2>
          <p className="text-xs sm:text-sm text-[#FAF5EB]/70">
            Affiliated concern of Restaurant &amp; Hospitality Management, Concord Lily Heights, Dhanmondi.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              name: restaurant.managingDirector || 'PM Selim Ahmed',
              initials: 'SA',
              role: 'Managing Director',
              dept: 'Hospitality & Operations',
              bio: 'Leads guest hospitality, corporate catering standards, and our 100% family-friendly dining vision.',
            },
            {
              name: 'Nurul Islam',
              initials: 'NI',
              role: 'Director',
              dept: 'Management & Guest Relations',
              bio: 'Oversees private event floor hosting, quality assurance, and daily dining hall operations.',
            },
            {
              name: 'Md. Rois Uddin',
              initials: 'RU',
              role: 'Executive Chef',
              dept: 'Multi-Cuisine Kitchen Lead',
              bio: 'Curates our 190+ Halal dishes across Chinese sizzlers, Thai broths, Korean wok, and Continental grills.',
            },
            {
              name: 'Md. Hasan Sheikh',
              initials: 'HS',
              role: 'Chef',
              dept: 'Sizzlers, Kabab & Hot Line',
              bio: 'Specializes in piping-hot cast-iron platters, charcoal kababs, and custom spice preparation.',
            },
          ].map((member) => (
            <div
              key={member.name}
              className="glass-card-fast rounded-3xl p-5 space-y-4 flex flex-col items-center text-center"
            >
              <div className="arch-frame w-full h-36 bg-gradient-to-br from-[#5a1220] via-[#320810] to-[#1e0309] flex items-center justify-center relative overflow-hidden">
                <div className="w-20 h-20 rounded-full border border-[#E6C47B]/55 bg-[#2B050B]/80 flex items-center justify-center shadow-[0_8px_24px_rgba(0,0,0,0.4)]">
                  <span className="font-serif text-2xl font-bold tracking-widest text-[#E6C47B]">
                    {member.initials}
                  </span>
                </div>
              </div>
              <div className="space-y-1.5 flex-1">
                <span className="inline-block text-[10px] uppercase tracking-wider font-semibold px-2.5 py-0.5 rounded-full bg-[#E6C47B]/15 text-[#E6C47B] border border-[#E6C47B]/30">
                  {member.role}
                </span>
                <h3 className="font-serif text-xl font-bold text-[#FAF5EB] pt-0.5">
                  {member.name}
                </h3>
                <p className="text-[11px] font-medium text-[#E6C47B]/85">{member.dept}</p>
                <p className="text-xs text-[#FAF5EB]/70 leading-relaxed pt-1">{member.bio}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}
