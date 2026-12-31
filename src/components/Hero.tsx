import { useState } from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { AGENCY_CONTACT, HERO_IMAGE, TRUST_PILLARS } from '../data/travelData';
import { buildWhatsAppUrl } from '../utils/whatsapp';

interface HeroProps {
  onExploreClick: () => void;
}

export function Hero({ onExploreClick }: HeroProps) {
  const [imageError, setImageError] = useState(false);

  const quickWhatsAppUrl = buildWhatsAppUrl(
    `Hello ${AGENCY_CONTACT.name}, I would like to plan a trip (Thailand / Bali / Vietnam). Please share package options and availability.`
  );

  return (
    <section id="top" className="bg-white">
      <div className="relative w-full min-h-[540px] sm:min-h-[600px] lg:min-h-[650px] flex items-end overflow-hidden bg-[#0D2428]">
        {!imageError ? (
          <img
            src={HERO_IMAGE}
            alt="Calm emerald bay framed by limestone cliffs and a wooden longtail boat at sunrise in Southeast Asia"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-[#0D2428] via-[#13424A] to-[#0E6B62]"
          />
        )}

        {/* Measured contrast scrim ensuring WCAG AA+ legibility across sunlit water & cliffs */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#08191C]/90 via-[#0A2226]/50 to-[#0A2226]/20"
        />

        <div className="relative z-10 w-full max-w-[1200px] mx-auto px-5 sm:px-8 pt-28 pb-14 sm:pb-16 lg:pb-20">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-medium tracking-wide text-white/85 mb-4">
              Thailand · Bali · Vietnam · Customized Travel &amp; Forex
            </p>
            <h1
              className="font-display text-white font-medium leading-[1.08] tracking-[-0.02em]"
              style={{ fontSize: 'clamp(2.25rem, 4.4vw, 3.85rem)' }}
            >
              Thoughtfully planned journeys across Southeast Asia.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-white/88 leading-relaxed max-w-xl">
              From flights, vetted stays, and expert-guided sightseeing to group
              tours, forex exchange, and 24/7 WhatsApp support — tailored for
              every budget.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4 sm:gap-6">
              <button
                type="button"
                onClick={onExploreClick}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white bg-[#0E6B62] hover:bg-[#0A534C] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Explore Packages
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href={quickWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 py-2 text-sm font-medium text-white border-b border-white/50 hover:border-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                <MessageCircle className="w-4 h-4" />
                Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Full-width 4-column summary strip immediately below the hero */}
      <div className="border-b border-slate-200 bg-white">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/80">
            {TRUST_PILLARS.map((pillar) => (
              <div
                key={pillar.label}
                className="py-5 sm:py-6 sm:px-5 first:sm:pl-0 last:sm:pr-0"
              >
                <p className="text-xs font-medium text-slate-500">
                  {pillar.label}
                </p>
                <p className="mt-1 text-sm font-semibold text-[#0D2428]">
                  {pillar.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
