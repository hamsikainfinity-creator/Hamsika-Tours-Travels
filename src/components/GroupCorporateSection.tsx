import { useState } from 'react';
import { Check, MessageCircle } from 'lucide-react';
import {
  AGENCY_CONTACT,
  GROUP_CORPORATE_TIERS,
  GROUP_RETREAT_IMAGE,
} from '../data/travelData';
import { buildWhatsAppUrl } from '../utils/whatsapp';

export function GroupCorporateSection() {
  const [activeTierId, setActiveTierId] = useState<string>('corporate');
  const [imageError, setImageError] = useState(false);

  const activeTier =
    GROUP_CORPORATE_TIERS.find((t) => t.id === activeTierId) ??
    GROUP_CORPORATE_TIERS[0];

  const quoteMessage = [
    `Hello ${AGENCY_CONTACT.name},`,
    `I would like a group / corporate tour proposal.`,
    `Category: ${activeTier.label} (${activeTier.groupSize})`,
    `Preferred destination: Thailand / Bali / Vietnam`,
    `Please share custom pricing and itinerary options.`,
  ].join('\n');

  return (
    <section
      id="groups"
      className="py-20 sm:py-24 bg-[#0D2428] text-white overflow-x-clip"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left balanced photograph */}
          <div className="lg:col-span-6 relative rounded-lg overflow-hidden bg-[#13343A] min-h-[300px] sm:min-h-[380px] lg:min-h-full">
            {!imageError ? (
              <img
                src={GROUP_RETREAT_IMAGE}
                alt="Oceanfront infinity pool and teakwood resort pavilion prepared for a private group or corporate retreat at sunset"
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="w-full h-full object-cover lg:absolute lg:inset-0"
              />
            ) : (
              <div
                aria-hidden="true"
                className="w-full h-full bg-gradient-to-br from-[#13343A] to-[#0E6B62]"
              />
            )}
          </div>

          {/* Right interactive tier breakdown */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium tracking-wide text-[#8DD4CB]">
                Group Trips &amp; Corporate Tours
              </p>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl font-medium text-white leading-[1.15] tracking-tight">
                Planned end-to-end for every group size and budget.
              </h2>
              <p className="mt-4 text-sm sm:text-base text-white/80 leading-relaxed max-w-xl">
                Whether you are organizing a family reunion, friends holiday,
                annual company offsite, or incentive trip, we coordinate flights,
                rooming blocks, private coaches, banquet dinners, and on-ground
                tour leaders.
              </p>

              {/* Functional segmented control */}
              <div
                role="tablist"
                aria-label="Group tour budget tiers"
                className="mt-8 inline-flex flex-wrap gap-1 p-1 rounded-lg bg-white/10"
              >
                {GROUP_CORPORATE_TIERS.map((tier) => {
                  const selected = tier.id === activeTierId;
                  return (
                    <button
                      key={tier.id}
                      role="tab"
                      type="button"
                      aria-selected={selected}
                      onClick={() => setActiveTierId(tier.id)}
                      className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                        selected
                          ? 'bg-white text-[#0D2428]'
                          : 'text-white/80 hover:text-white'
                      }`}
                    >
                      {tier.label}
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 pt-6 border-t border-white/15">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-sm font-medium text-[#8DD4CB]">
                    {activeTier.groupSize}
                  </p>
                  <p className="text-base font-semibold text-white tabular-nums">
                    {activeTier.budgetHint}
                  </p>
                </div>

                <p className="mt-3 text-sm text-white/82 leading-relaxed">
                  {activeTier.summary}
                </p>

                <ul className="mt-5 space-y-2.5">
                  {activeTier.perks.map((perk) => (
                    <li
                      key={perk}
                      className="flex items-start gap-2.5 text-sm text-white/88"
                    >
                      <Check className="w-4 h-4 text-[#8DD4CB] shrink-0 mt-0.5" />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-white/15 flex flex-wrap items-center gap-5">
              <a
                href={buildWhatsAppUrl(quoteMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#0D2428] bg-white hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <MessageCircle className="w-4 h-4" />
                Request {activeTier.label} Quote
              </a>
              <span className="text-xs text-white/70">
                Redirects directly to WhatsApp Business
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
