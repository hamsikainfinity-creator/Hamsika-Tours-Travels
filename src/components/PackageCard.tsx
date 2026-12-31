import { useState } from 'react';
import { ArrowUpRight, Compass } from 'lucide-react';
import type { TourPackage } from '../data/travelData';
import { formatInr } from '../utils/whatsapp';

interface PackageCardProps {
  pkg: TourPackage;
  featured?: boolean;
  onSelect: (pkg: TourPackage) => void;
}

export function PackageCard({ pkg, featured = false, onSelect }: PackageCardProps) {
  const [imageError, setImageError] = useState(false);
  const startingPrice = pkg.tiers.value.pricePerPerson;

  return (
    <article
      className={`group flex flex-col bg-white border border-slate-200 rounded-lg overflow-hidden transition-colors duration-200 hover:border-[#0E6B62]/50 ${
        featured ? 'md:col-span-2 lg:grid lg:grid-cols-12' : ''
      }`}
    >
      {/* Visual header: generated image with fallback OR refined typographic route cover */}
      <div
        className={`relative overflow-hidden bg-[#0D2428] ${
          featured ? 'lg:col-span-7 aspect-[4/3] lg:aspect-auto lg:min-h-[320px]' : 'aspect-[4/3]'
        }`}
      >
        {pkg.image && !imageError ? (
          <img
            src={pkg.image}
            alt={pkg.imageAlt || pkg.title}
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div
            className="w-full h-full p-7 sm:p-8 flex flex-col justify-between text-white relative"
            style={{
              background: pkg.editorialTheme
                ? `linear-gradient(135deg, ${pkg.editorialTheme.from}, ${pkg.editorialTheme.to})`
                : 'linear-gradient(135deg, #0D2428, #0E6B62)',
            }}
          >
            {/* Subtle architectural topographic rings */}
            <svg
              aria-hidden="true"
              viewBox="0 0 400 300"
              className="absolute right-0 bottom-0 w-3/4 h-auto opacity-[0.14] pointer-events-none"
              fill="none"
            >
              <circle cx="340" cy="240" r="80" stroke="currentColor" strokeWidth="1" />
              <circle cx="340" cy="240" r="130" stroke="currentColor" strokeWidth="1" />
              <circle cx="340" cy="240" r="180" stroke="currentColor" strokeWidth="1" />
              <circle cx="340" cy="240" r="230" stroke="currentColor" strokeWidth="1" />
            </svg>

            <div className="relative z-10 flex items-center justify-between text-xs text-white/80">
              <span>{pkg.country} Route Sheet</span>
              <Compass className="w-4 h-4 opacity-80" />
            </div>

            <div className="relative z-10">
              <p className="font-display text-2xl sm:text-3xl font-medium leading-tight tracking-tight max-w-xs">
                {pkg.route}
              </p>
              <p className="mt-3 text-xs text-white/70 tabular-nums">
                {pkg.editorialTheme?.coordinates || pkg.season}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Content body with unboxed metadata */}
      <div
        className={`flex flex-col justify-between p-6 sm:p-7 ${
          featured ? 'lg:col-span-5' : 'flex-1'
        }`}
      >
        <div>
          <p className="text-xs font-medium text-slate-500">
            <span>{pkg.country}</span>
            <span aria-hidden="true" className="mx-1.5">·</span>
            <span>{pkg.duration}</span>
            <span aria-hidden="true" className="mx-1.5">·</span>
            <span>{pkg.bestFor}</span>
          </p>

          <h3
            className={`mt-2.5 font-display font-medium text-[#0D2428] leading-snug tracking-tight ${
              featured ? 'text-2xl sm:text-[1.75rem]' : 'text-xl'
            }`}
          >
            {pkg.title}
          </h3>

          <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
            {pkg.summary}
          </p>

          <p className="mt-4 text-xs text-slate-500">
            Route: {pkg.route} · Best season: {pkg.season}
          </p>
        </div>

        <div className="mt-6 pt-5 border-t border-slate-100 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500">Starting from</p>
            <p className="mt-0.5 text-lg font-semibold text-[#0D2428] tabular-nums">
              {formatInr(startingPrice)}{' '}
              <span className="text-xs font-normal text-slate-500">/ person</span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => onSelect(pkg)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0E6B62] hover:text-[#0A534C] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0E6B62]"
          >
            View Itinerary
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
