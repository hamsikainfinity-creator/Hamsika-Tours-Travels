import { MessageCircle } from 'lucide-react';
import { AGENCY_CONTACT } from '../data/travelData';
import { buildWhatsAppUrl } from '../utils/whatsapp';

interface FooterProps {
  isAdminAuthenticated: boolean;
  onOpenAdmin: () => void;
  onSignOutAdmin: () => void;
}

export function Footer({
  isAdminAuthenticated,
  onOpenAdmin,
  onSignOutAdmin,
}: FooterProps) {
  const whatsAppUrl = buildWhatsAppUrl(
    `Hello ${AGENCY_CONTACT.name}, I would like help planning my next trip.`
  );

  return (
    <footer className="bg-[#0D2428] text-white border-t border-white/10">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/12">
          <div className="md:col-span-5">
            <p className="font-display text-2xl font-medium tracking-tight text-white">
              {AGENCY_CONTACT.name}
            </p>
            <p className="mt-3 text-sm text-white/75 leading-relaxed max-w-sm">
              Tailor-made Thailand, Bali, and Vietnam holiday packages, flights,
              stays, guided sightseeing, corporate tours, and foreign currency
              exchange backed by 24/7 WhatsApp support.
            </p>
          </div>

          <div className="md:col-span-2">
            <p className="text-xs font-semibold text-white/90 mb-3">
              Explore
            </p>
            <ul className="space-y-2.5 text-sm text-white/70">
              <li>
                <a href="#destinations" className="hover:text-white transition-colors">
                  Destinations
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-white transition-colors">
                  Services
                </a>
              </li>
              <li>
                <a href="#groups" className="hover:text-white transition-colors">
                  Group &amp; Corporate
                </a>
              </li>
              <li>
                <a href="#forex" className="hover:text-white transition-colors">
                  Forex Exchange
                </a>
              </li>
              <li>
                <a href="#plan-trip" className="hover:text-white transition-colors">
                  Plan My Trip
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <p className="text-xs font-semibold text-white/90 mb-3">
              Destinations
            </p>
            <ul className="space-y-2.5 text-sm text-white/70">
              <li>Thailand Packages</li>
              <li>Bali Packages</li>
              <li>Vietnam Packages</li>
              <li>Multi-Country Combos</li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-semibold text-white/90 mb-3">
              WhatsApp Business Desk
            </p>
            <div className="space-y-2.5 text-sm">
              <a
                href={whatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-white/10 hover:bg-[#0E6B62] text-white transition-colors font-medium"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                Chat on WhatsApp
              </a>
              <p className="text-xs text-white/60 pt-1">
                {AGENCY_CONTACT.hours}
              </p>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-white/60">
          <p>© {new Date().getFullYear()} {AGENCY_CONTACT.name}. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <span>Flights · Hotels · Sightseeing · Forex · Secure Payments</span>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="text-white/85 hover:text-white underline underline-offset-4 transition-colors cursor-pointer font-medium"
            >
              {isAdminAuthenticated ? 'Manage Packages' : 'Admin Login'}
            </button>
            {isAdminAuthenticated && (
              <button
                type="button"
                onClick={onSignOutAdmin}
                className="text-white/65 hover:text-white transition-colors cursor-pointer"
              >
                Sign Out
              </button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
