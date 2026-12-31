/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import {
  AGENCY_CONTACT,
  AGENCY_SERVICES,
  type DestinationCountry,
  type PackageTierKey,
  type TourPackage,
} from './data/travelData';
import { usePackages } from './hooks/usePackages';
import { AdminAuthModal } from './components/AdminAuthModal';
import { AdminPanelModal } from './components/AdminPanelModal';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { PackageCard } from './components/PackageCard';
import { PackageModal } from './components/PackageModal';
import { GroupCorporateSection } from './components/GroupCorporateSection';
import { ForexCalculator } from './components/ForexCalculator';
import {
  ItineraryForm,
  mapTierToBudget,
  type PrefillInquiry,
} from './components/ItineraryForm';
import { Footer } from './components/Footer';
import { buildWhatsAppUrl } from './utils/whatsapp';

type FilterOption = 'All' | DestinationCountry;

const FILTER_OPTIONS: FilterOption[] = ['All', 'Thailand', 'Bali', 'Vietnam'];

export default function App() {
  // Keep session Bearer token strictly in React memory (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminInitialPackageId, setAdminInitialPackageId] = useState<
    string | null
  >(null);

  const {
    packages,
    savePackage,
    deletePackage,
    resetPackages,
    importPackages,
    exportPackages,
  } = usePackages(adminToken);

  const [selectedFilter, setSelectedFilter] = useState<FilterOption>('All');
  const [activePackageId, setActivePackageId] = useState<string | null>(null);
  const [inquiryPrefill, setInquiryPrefill] = useState<PrefillInquiry | null>(
    null
  );

  const isAdminAuthenticated = Boolean(adminToken);

  const openAdminFlow = (packageId: string | null = null) => {
    setAdminInitialPackageId(packageId);
    if (adminToken) {
      setAdminOpen(true);
    } else {
      setAuthModalOpen(true);
    }
  };

  const handleAdminAuthenticated = (token: string, email: string) => {
    setAdminToken(token);
    setAdminEmail(email);
    setAuthModalOpen(false);
    setAdminOpen(true);
  };

  const handleAdminSignOut = async () => {
    const tokenToRevoke = adminToken;
    setAdminToken(null);
    setAdminEmail(null);
    setAdminOpen(false);
    if (tokenToRevoke) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${tokenToRevoke}` },
        });
      } catch {
        // Session cleared client-side regardless
      }
    }
  };

  const handleSessionExpired = () => {
    setAdminToken(null);
    setAdminEmail(null);
    setAdminOpen(false);
    setAuthModalOpen(true);
  };

  const activePackage = useMemo(
    () => packages.find((pkg) => pkg.id === activePackageId) ?? null,
    [packages, activePackageId]
  );

  const visiblePackages = useMemo(() => {
    if (selectedFilter === 'All') return packages;
    return packages.filter((pkg) => pkg.country === selectedFilter);
  }, [selectedFilter, packages]);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCustomizeFromModal = (
    pkg: TourPackage,
    tier: PackageTierKey,
    travelers: number
  ) => {
    setActivePackageId(null);
    setInquiryPrefill({
      destination: pkg.country,
      tripType: travelers >= 8 ? 'Friends Group' : 'Couple / Honeymoon',
      budget: mapTierToBudget(tier),
      travelers,
      notes: `Customizing "${pkg.title}" (${pkg.duration}) with the ${pkg.tiers[tier].label} tier.`,
    });
    setTimeout(() => scrollToSection('plan-trip'), 80);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFB] text-[#102428]">
      <Navbar
        onPlanTripClick={() => scrollToSection('plan-trip')}
        isAdminAuthenticated={isAdminAuthenticated}
        onOpenAdmin={() => openAdminFlow(null)}
      />

      <main className="flex-1">
        <Hero onExploreClick={() => scrollToSection('destinations')} />

        {/* Signature Destinations & Packages */}
        <section
          id="destinations"
          className="py-20 sm:py-24 bg-[#F8FAFB] border-b border-slate-200"
        >
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-xl">
                <p className="text-xs font-medium text-[#0E6B62]">
                  Curated Holiday Packages
                </p>
                <h2 className="mt-2.5 font-display text-3xl sm:text-4xl font-medium text-[#0D2428] leading-[1.15] tracking-tight">
                  Thailand, Bali &amp; Vietnam itineraries ready to customize.
                </h2>
              </div>

              {/* Functional Destination Filter Tabs */}
              <div
                role="tablist"
                aria-label="Filter packages by destination"
                className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start md:self-auto"
              >
                {FILTER_OPTIONS.map((option) => {
                  const isActive = selectedFilter === option;
                  return (
                    <button
                      key={option}
                      role="tab"
                      type="button"
                      aria-selected={isActive}
                      onClick={() => setSelectedFilter(option)}
                      className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E6B62] ${
                        isActive
                          ? 'bg-white text-[#0D2428] shadow-xs'
                          : 'text-slate-600 hover:text-[#0D2428]'
                      }`}
                    >
                      {option === 'All' ? 'All Packages' : option}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-7">
              {visiblePackages.map((pkg, idx) => (
                <PackageCard
                  key={pkg.id}
                  pkg={pkg}
                  featured={
                    selectedFilter === 'All' &&
                    (idx === 0 || idx === visiblePackages.length - 1)
                  }
                  onSelect={(selected) => setActivePackageId(selected.id)}
                />
              ))}
            </div>

            <div className="mt-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-8 border-t border-slate-200">
              <p className="text-sm text-slate-600">
                Prices shown are indicative land package estimates per person
                and exclude live international airfare unless bundled on your
                custom quote.
              </p>
              <button
                type="button"
                onClick={() => scrollToSection('plan-trip')}
                className="text-sm font-medium text-[#0E6B62] hover:text-[#0A534C] border-b border-[#0E6B62]/40 hover:border-[#0E6B62] pb-0.5 transition-colors self-start sm:self-auto whitespace-nowrap shrink-0 cursor-pointer"
              >
                Need a different route or duration?
              </button>
            </div>
            <div className="mt-5 flex items-center justify-end gap-4">
              {isAdminAuthenticated ? (
                <>
                  <button
                    type="button"
                    onClick={() => openAdminFlow(null)}
                    className="text-xs font-medium text-[#0E6B62] hover:text-[#0A534C] underline underline-offset-4 transition-colors cursor-pointer"
                  >
                    Manage Packages
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleAdminSignOut()}
                    className="text-xs font-medium text-slate-500 hover:text-[#0D2428] transition-colors cursor-pointer"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => openAdminFlow(null)}
                  className="text-xs font-medium text-slate-600 hover:text-[#0E6B62] underline underline-offset-4 transition-colors cursor-pointer"
                >
                  Admin Login
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Core Services — Editorial Numbered Grid */}
        <section
          id="services"
          className="py-20 sm:py-24 bg-white border-b border-slate-200"
        >
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
            <div className="max-w-2xl mb-14">
              <p className="text-xs font-medium text-[#0E6B62]">
                End-to-End Travel Desk
              </p>
              <h2 className="mt-2.5 font-display text-3xl sm:text-4xl font-medium text-[#0D2428] leading-[1.15] tracking-tight">
                Everything needed for a seamless booking experience.
              </h2>
              <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                Instead of coordinating airlines, hotels, local guides, and
                money changers separately, handle your entire trip through one
                responsive desk with transparent pricing.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-10">
              {AGENCY_SERVICES.map((service) => (
                <div
                  key={service.number}
                  className="pt-6 border-t border-slate-200 flex flex-col justify-between"
                >
                  <div>
                    <span className="text-xs font-semibold text-[#0E6B62] tabular-nums">
                      {service.number}.
                    </span>
                    <h3 className="mt-2 font-display text-xl font-medium text-[#0D2428]">
                      {service.title}
                    </h3>
                    <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                      {service.description}
                    </p>
                  </div>
                  <p className="mt-4 text-xs font-medium text-slate-500">
                    {service.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <GroupCorporateSection />

        <ForexCalculator />

        <ItineraryForm prefill={inquiryPrefill} />
      </main>

      <Footer
        isAdminAuthenticated={isAdminAuthenticated}
        onOpenAdmin={() => openAdminFlow(null)}
        onSignOutAdmin={() => void handleAdminSignOut()}
      />

      {/* Subtle Floating WhatsApp Business Shortcut */}
      <a
        href={buildWhatsAppUrl(
          `Hello ${AGENCY_CONTACT.name}, I would like to inquire about tour packages or forex.`
        )}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Hamsika Tours & Travels on WhatsApp"
        title="Chat on WhatsApp"
        className="fixed bottom-5 right-5 z-30 inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#0E6B62] hover:bg-[#0A534C] text-white shadow-lg transition-transform duration-150 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E6B62]"
      >
        <MessageCircle className="w-5 h-5" />
      </a>

      <PackageModal
        pkg={activePackage}
        onClose={() => setActivePackageId(null)}
        onCustomize={handleCustomizeFromModal}
        onEdit={
          isAdminAuthenticated
            ? (pkg) => {
                setActivePackageId(null);
                openAdminFlow(pkg.id);
              }
            : undefined
        }
      />

      <AdminAuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={handleAdminAuthenticated}
      />

      <AdminPanelModal
        isOpen={adminOpen && isAdminAuthenticated}
        adminEmail={adminEmail}
        packages={packages}
        initialPackageId={adminInitialPackageId}
        onClose={() => setAdminOpen(false)}
        onSignOut={() => void handleAdminSignOut()}
        onUnauthorized={handleSessionExpired}
        onSavePackage={savePackage}
        onDeletePackage={deletePackage}
        onResetPackages={resetPackages}
        onExportPackages={exportPackages}
        onImportPackages={importPackages}
      />
    </div>
  );
}
