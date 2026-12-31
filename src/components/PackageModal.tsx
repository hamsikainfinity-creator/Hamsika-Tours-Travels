import { useEffect, useState } from 'react';
import { Check, MessageCircle, Minus, Plus, X } from 'lucide-react';
import {
  AGENCY_CONTACT,
  type PackageTierKey,
  type TourPackage,
} from '../data/travelData';
import { buildWhatsAppUrl, formatInr } from '../utils/whatsapp';

interface PackageModalProps {
  pkg: TourPackage | null;
  onClose: () => void;
  onCustomize: (pkg: TourPackage, tier: PackageTierKey, travelers: number) => void;
  onEdit?: (pkg: TourPackage) => void;
}

const TIER_ORDER: PackageTierKey[] = ['value', 'comfort', 'luxury'];

export function PackageModal({
  pkg,
  onClose,
  onCustomize,
  onEdit,
}: PackageModalProps) {
  const [selectedTier, setSelectedTier] = useState<PackageTierKey>('comfort');
  const [travelers, setTravelers] = useState(2);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setSelectedTier('comfort');
    setTravelers(2);
    setImageError(false);
  }, [pkg?.id]);

  useEffect(() => {
    if (!pkg) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [pkg, onClose]);

  if (!pkg) return null;

  const activeTier = pkg.tiers[selectedTier];
  const estimatedTotal = activeTier.pricePerPerson * travelers;

  const whatsappMessage = [
    `Hello ${AGENCY_CONTACT.name},`,
    `I'm interested in booking the "${pkg.title}" package.`,
    `Duration: ${pkg.duration}`,
    `Package Tier: ${activeTier.label} (${activeTier.stayLabel})`,
    `Travelers: ${travelers}`,
    `Estimated Land Cost: ${formatInr(estimatedTotal)} (${formatInr(activeTier.pricePerPerson)} per person)`,
    `Please share flight options, exact inclusions, and availability.`,
  ].join('\n');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="package-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#08191C]/65 backdrop-blur-xs p-0 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-4xl max-h-[92vh] bg-white sm:rounded-xl rounded-t-xl overflow-hidden flex flex-col border border-slate-200 shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 px-6 sm:px-8 py-5 border-b border-slate-200 shrink-0 bg-white">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {pkg.country} · {pkg.duration} · Best Season: {pkg.season}
            </p>
            <h2
              id="package-modal-title"
              className="mt-1 font-display text-2xl sm:text-3xl font-medium text-[#0D2428] leading-tight"
            >
              {pkg.title}
            </h2>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(pkg)}
                className="px-3 py-1.5 text-xs font-medium text-slate-600 border border-slate-200 hover:border-[#0E6B62] hover:text-[#0E6B62] rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                Edit
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close package details"
              className="w-10 h-10 rounded-md inline-flex items-center justify-center text-slate-500 hover:text-[#0D2428] hover:bg-slate-100 transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto flex-1 px-6 sm:px-8 py-6 space-y-8">
          {pkg.image && !imageError && (
            <div className="aspect-[16/9] max-h-[280px] w-full rounded-lg overflow-hidden bg-[#0D2428]">
              <img
                src={pkg.image}
                alt={pkg.imageAlt || pkg.title}
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Budget Tier Selector & Travelers */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <h3 className="text-sm font-semibold text-[#0D2428]">
                Select Stay &amp; Budget Tier
              </h3>
              <div className="inline-flex items-center gap-3 self-start sm:self-auto">
                <span className="text-xs font-medium text-slate-500">
                  Travelers
                </span>
                <div className="inline-flex items-center border border-slate-200 rounded-md">
                  <button
                    type="button"
                    aria-label="Decrease travelers"
                    onClick={() => setTravelers((n) => Math.max(1, n - 1))}
                    className="w-9 h-9 inline-flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold text-[#0D2428] tabular-nums">
                    {travelers}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase travelers"
                    onClick={() => setTravelers((n) => Math.min(40, n + 1))}
                    className="w-9 h-9 inline-flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {TIER_ORDER.map((tierKey) => {
                const tier = pkg.tiers[tierKey];
                const isSelected = selectedTier === tierKey;
                return (
                  <button
                    key={tierKey}
                    type="button"
                    onClick={() => setSelectedTier(tierKey)}
                    className={`text-left p-4 rounded-lg border transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#0E6B62] bg-[#0E6B62]/[0.04]'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <p className="text-sm font-semibold text-[#0D2428]">
                      {tier.label}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {tier.stayLabel}
                    </p>
                    <p className="mt-3 text-base font-semibold text-[#0E6B62] tabular-nums">
                      {formatInr(tier.pricePerPerson)}{' '}
                      <span className="text-xs font-normal text-slate-500">
                        / person
                      </span>
                    </p>
                  </button>
                );
              })}
            </div>

            <p className="text-xs text-slate-600">
              {activeTier.label} highlights: {activeTier.highlights.join(' · ')}
            </p>
          </div>

          {/* Day-by-Day Itinerary */}
          <div className="pt-2 border-t border-slate-200">
            <h3 className="font-display text-xl font-medium text-[#0D2428]">
              Day-by-Day Itinerary
            </h3>
            <ol className="mt-4 divide-y divide-slate-100">
              {pkg.itinerary.map((step) => (
                <li
                  key={step.day}
                  className="py-4 grid grid-cols-1 sm:grid-cols-[88px_1fr] gap-2 sm:gap-4"
                >
                  <span className="text-xs font-semibold text-[#0E6B62] tabular-nums pt-0.5">
                    Day {String(step.day).padStart(2, '0')}
                  </span>
                  <div>
                    <h4 className="text-sm font-semibold text-[#0D2428]">
                      {step.title}
                    </h4>
                    <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                      {step.summary}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Inclusions & Exclusions */}
          <div className="pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-8">
            <div>
              <h3 className="text-sm font-semibold text-[#0D2428] mb-3">
                Included in Package
              </h3>
              <ul className="space-y-2.5">
                {pkg.inclusions.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-slate-600"
                  >
                    <Check className="w-4 h-4 text-[#0E6B62] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#0D2428] mb-3">
                Not Included (Optional Add-Ons)
              </h3>
              <ul className="space-y-2.5">
                {pkg.exclusions.map((item) => (
                  <li
                    key={item}
                    className="text-sm text-slate-500 flex items-start gap-2.5"
                  >
                    <span aria-hidden="true" className="text-slate-300 mt-0.5">
                      —
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Sticky Modal Footer */}
        <div className="px-6 sm:px-8 py-4 border-t border-slate-200 bg-[#F8FAFB] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shrink-0">
          <div>
            <p className="text-xs text-slate-500">
              Estimated total for {travelers}{' '}
              {travelers === 1 ? 'traveler' : 'travelers'} ({activeTier.label})
            </p>
            <p className="text-xl font-semibold text-[#0D2428] tabular-nums">
              {formatInr(estimatedTotal)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onCustomize(pkg, selectedTier, travelers)}
              className="px-4 py-2.5 text-sm font-medium text-[#0D2428] border border-slate-300 hover:border-[#0D2428] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Customize Plan
            </button>
            <a
              href={buildWhatsAppUrl(whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#0E6B62] hover:bg-[#0A534C] rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-4 h-4" />
              Book on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
