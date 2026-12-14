import { MapPin, Clock, Phone, Mail, ShieldCheck, ExternalLink, Utensils, Users, Coffee } from 'lucide-react';
import { useConfig } from '../context/ConfigContext';
import { SocialLinksBar } from '../components/SocialLinksBar';
import { FlipCard3D } from '../components/FlipCard3D';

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
          <p className="text-xs uppercase tracking-[0.25em] text-[#E6C47B] font-semibold">
            Our Story &amp; Philosophy
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#FAF5EB] leading-tight">
            {config.restaurant.tagline} — {config.restaurant.name}
          </h1>
          <p className="text-sm sm:text-base text-[#FAF5EB]/80 leading-relaxed">
            {config.restaurant.aboutStory1}
          </p>
          <p className="text-sm sm:text-base text-[#FAF5EB]/80 leading-relaxed">
            {config.restaurant.aboutStory2}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="glass-panel-light rounded-2xl p-4">
              <Utensils className="w-5 h-5 text-[#E6C47B] mb-2" />
              <p className="text-sm font-semibold text-[#FAF5EB]">190+ Dishes</p>
              <p className="text-xs text-[#FAF5EB]/65">Curated by our Executive Chef</p>
            </div>
            <div className="glass-panel-light rounded-2xl p-4">
              <Coffee className="w-5 h-5 text-[#E6C47B] mb-2" />
              <p className="text-sm font-semibold text-[#FAF5EB]">Coffee &amp; Kids Zone</p>
              <p className="text-xs text-[#FAF5EB]/65">Family lounge &amp; dessert bar</p>
            </div>
            <div className="glass-panel-light rounded-2xl p-4">
              <Users className="w-5 h-5 text-[#E6C47B] mb-2" />
              <p className="text-sm font-semibold text-[#FAF5EB]">Outside Catering</p>
              <p className="text-xs text-[#FAF5EB]/65">Corporate &amp; private events</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <FlipCard3D />
          <div className="glass-panel rounded-3xl p-3">
            <img
              src={config.media.aboutTeamUrl}
              alt={`${config.restaurant.name} Culinary & Leadership Team`}
              className="w-full h-56 object-cover rounded-2xl"
            />
          </div>
        </div>
      </div>

      {/* Location & Map */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5 space-y-4">
          <p className="text-xs uppercase tracking-[0.25em] text-[#E6C47B] font-semibold">
            Find Us in Dhanmondi
          </p>
          <h2 className="font-serif text-3xl font-bold text-[#FAF5EB]">
            Level-5, Concord Lily Heights
          </h2>

          <div className="space-y-3 text-sm text-[#FAF5EB]/80">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#E6C47B] shrink-0 mt-1" />
              <span>{restaurant.address}</span>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-[#E6C47B] shrink-0 mt-1" />
              <span>Open Everyday: 11:00 AM – 11:00 PM</span>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-[#E6C47B] shrink-0 mt-1" />
              <div>
                <p>Hotline: {restaurant.hotlines.join(' / ')}</p>
                <p className="text-xs text-[#FAF5EB]/60 mt-0.5">
                  Managing Director ({restaurant.managingDirector}):{' '}
                  {restaurant.managementPhones.join(' / ')}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#E6C47B] shrink-0 mt-1" />
              <span>
                {restaurant.email} · {restaurant.managementEmail}
              </span>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-4 h-4 text-[#E6C47B] shrink-0 mt-1" />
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

        <div className="lg:col-span-7 rounded-2xl overflow-hidden border border-[#E6C47B]/25 h-80 sm:h-96 bg-[#120306]">
          <iframe
            title="Six Seasons Restaurant Dhanmondi Map"
            src={mapsEmbedUrl}
            className="w-full h-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>

      {/* Social Link Boxes */}
      <div className="space-y-4">
        <h2 className="font-serif text-3xl font-bold text-[#FAF5EB]">
          Connect With Six Seasons Online
        </h2>
        <SocialLinksBar />
      </div>
    </div>
  );
}
