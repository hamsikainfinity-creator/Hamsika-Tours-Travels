import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AGENCY_CONTACT } from '../data/travelData';

interface NavbarProps {
  onPlanTripClick: () => void;
  isAdminAuthenticated?: boolean;
  onOpenAdmin?: () => void;
}

const NAV_LINKS = [
  { label: 'Destinations', href: '#destinations' },
  { label: 'Services', href: '#services' },
  { label: 'Groups', href: '#groups' },
  { label: 'Forex', href: '#forex' },
  { label: 'Contact', href: '#plan-trip' },
];

export function Navbar({
  onPlanTripClick,
  isAdminAuthenticated = false,
  onOpenAdmin,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element brand wordmark */}
        <a
          href="#top"
          className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[#0D2428] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0E6B62]"
        >
          {AGENCY_CONTACT.name}
        </a>

        {/* Zone 2: 5 concise single-line text links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 py-1 hover:text-[#0D2428] transition-colors relative after:absolute after:left-0 after:right-0 after:bottom-0 after:h-px after:bg-[#0E6B62] after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:origin-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0E6B62]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="hidden md:flex items-center shrink-0">
          <button
            type="button"
            onClick={onPlanTripClick}
            className="px-4 py-2 text-sm font-medium text-white bg-[#0E6B62] hover:bg-[#0A534C] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E6B62]"
          >
            Plan My Trip
          </button>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden inline-flex items-center justify-center w-10 h-10 text-[#0D2428] rounded-md hover:bg-slate-100 transition-colors cursor-pointer"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile slide-down drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-5 py-4 space-y-1">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block py-2.5 text-base font-medium text-slate-700 hover:text-[#0E6B62] border-b border-slate-100 last:border-b-0"
            >
              {link.label}
            </a>
          ))}
          {onOpenAdmin && (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAdmin();
              }}
              className="w-full text-left py-2.5 text-base font-medium text-slate-600 hover:text-[#0E6B62] cursor-pointer"
            >
              {isAdminAuthenticated ? 'Manage Packages' : 'Admin Login'}
            </button>
          )}
          <div className="pt-3">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onPlanTripClick();
              }}
              className="w-full py-3 px-4 text-sm font-medium text-white bg-[#0E6B62] hover:bg-[#0A534C] rounded-md transition-colors cursor-pointer"
            >
              Plan My Trip
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
