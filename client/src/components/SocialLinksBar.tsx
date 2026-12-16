import { Facebook, Instagram, ExternalLink, Clock3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useConfig } from '../context/ConfigContext';

export function SocialLinksBar({ compact = false }: { compact?: boolean }) {
  const { config } = useConfig();
  const { facebookUrl, instagramUrl } = config.socials;

  const items = [
    {
      name: 'Facebook',
      url: facebookUrl,
      icon: Facebook,
      placeholder: 'Facebook page link box — ready to connect',
    },
    {
      name: 'Instagram',
      url: instagramUrl,
      icon: Instagram,
      placeholder: 'Instagram page link box — ready to connect',
    },
  ];

  return (
    <div className={`grid ${compact ? 'grid-cols-1 sm:grid-cols-2 gap-3' : 'grid-cols-1 md:grid-cols-2 gap-4'}`}>
      {items.map((social) => {
        const Icon = social.icon;
        if (social.url) {
          return (
            <a
              key={social.name}
              href={social.url}
              target="_blank"
              rel="noreferrer"
              className="group glass-panel-light rounded-2xl p-4 flex items-center justify-between gap-3 hover:border-[#E6C47B]/55 transition"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#E6C47B]/15 border border-[#E6C47B]/30 flex items-center justify-center text-[#9A6B1F]">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#2B050B]">
                    Six Seasons on {social.name}
                  </p>
                  <p className="text-xs text-[#9A6B1F]/85 truncate max-w-[200px]">
                    {social.url}
                  </p>
                </div>
              </div>
              <ExternalLink className="w-4 h-4 text-[#9A6B1F] group-hover:translate-x-0.5 transition" />
            </a>
          );
        }

        return (
          <Link
            key={social.name}
            to="/admin"
            className="group glass-panel-light rounded-2xl p-4 flex items-center justify-between gap-3 border-dashed border-[#E6C47B]/30 hover:border-[#E6C47B]/60 transition"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FAF5EB]/5 border border-[#E6C47B]/25 flex items-center justify-center text-[#9A6B1F]/80">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#2B050B] flex items-center gap-2">
                  {social.name} Page
                  <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#E6C47B]/15 text-[#9A6B1F]">
                    Slot Ready
                  </span>
                </p>
                <p className="text-xs text-[#2B050B]/60">{social.placeholder}</p>
              </div>
            </div>
            <Clock3 className="w-4 h-4 text-[#9A6B1F]/60 group-hover:text-[#9A6B1F] transition" />
          </Link>
        );
      })}
    </div>
  );
}
