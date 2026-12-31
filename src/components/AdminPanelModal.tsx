import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Download,
  LogOut,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  DestinationCountry,
  PackageTierKey,
  TourPackage,
} from '../data/travelData';
import type { MutationResult } from '../hooks/usePackages';
import { formatInr } from '../utils/whatsapp';

interface AdminPanelModalProps {
  isOpen: boolean;
  adminEmail: string | null;
  packages: TourPackage[];
  initialPackageId?: string | null;
  onClose: () => void;
  onSignOut: () => void;
  onUnauthorized: () => void;
  onSavePackage: (pkg: TourPackage, isNew: boolean) => Promise<MutationResult>;
  onDeletePackage: (id: string) => Promise<MutationResult>;
  onResetPackages: () => Promise<MutationResult>;
  onExportPackages: () => void;
  onImportPackages: (jsonText: string) => Promise<MutationResult>;
}

const IMAGE_PRESETS = [
  {
    label: 'Krabi Cliffs',
    url: '/src/assets/images/dest_thailand_krabi_1798699192158.jpg',
  },
  {
    label: 'Bangkok River',
    url: '/src/assets/images/dest_thailand_bangkok_1798699426217.jpg',
  },
  {
    label: 'Ubud Terraces',
    url: '/src/assets/images/dest_bali_ubud_1798699193137.jpg',
  },
  {
    label: 'Nusa Penida',
    url: '/src/assets/images/dest_bali_coast_1798699192720.jpg',
  },
  {
    label: 'Ha Long Bay',
    url: '/src/assets/images/dest_vietnam_halong_1798699193231.jpg',
  },
  {
    label: 'Phu Quoc Beach',
    url: '/src/assets/images/dest_vietnam_phuquoc_1798699425504.jpg',
  },
];

const TIER_KEYS: PackageTierKey[] = ['value', 'comfort', 'luxury'];

function createEmptyPackage(): TourPackage {
  return {
    id: `pkg-${Date.now()}`,
    country: 'Thailand',
    title: 'New Custom Tour Package',
    route: 'City · Island · Beach',
    duration: '4 Nights / 5 Days',
    nights: 4,
    days: 5,
    bestFor: 'Couples & Families',
    season: 'Nov – Apr',
    image: IMAGE_PRESETS[0].url,
    imageAlt: 'Scenic coastal destination view',
    summary:
      'Brief overview of the journey, key stops, and pace for travelers.',
    inclusions: [
      'Private airport transfers',
      'Daily breakfast at verified hotels',
      'Guided sightseeing tours',
    ],
    exclusions: [
      'International flights',
      'Personal expenses and travel insurance',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Arrival & Hotel Check-In',
        summary: 'Private pickup from airport and relaxed evening at leisure.',
      },
      {
        day: 2,
        title: 'Guided Sightseeing Day',
        summary: 'Full-day guided exploration covering key local highlights.',
      },
    ],
    tiers: {
      value: {
        key: 'value',
        label: 'Smart Value',
        stayLabel: '3-Star Boutique Hotels',
        pricePerPerson: 29500,
        highlights: ['Clean central stays', 'Airport transfers'],
      },
      comfort: {
        key: 'comfort',
        label: 'Comfort Plus',
        stayLabel: '4-Star Resorts',
        pricePerPerson: 42500,
        highlights: ['Poolside resort stays', 'Private sightseeing'],
      },
      luxury: {
        key: 'luxury',
        label: 'Signature Luxury',
        stayLabel: '5-Star Villas & Suites',
        pricePerPerson: 69500,
        highlights: ['Ocean-view suites', 'Dedicated concierge'],
      },
    },
  };
}

function clonePackage(pkg: TourPackage): TourPackage {
  return JSON.parse(JSON.stringify(pkg)) as TourPackage;
}

export function AdminPanelModal({
  isOpen,
  adminEmail,
  packages,
  initialPackageId,
  onClose,
  onSignOut,
  onUnauthorized,
  onSavePackage,
  onDeletePackage,
  onResetPackages,
  onExportPackages,
  onImportPackages,
}: AdminPanelModalProps) {
  const [selectedId, setSelectedId] = useState<string>('');
  const [draft, setDraft] = useState<TourPackage | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [busy, setBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const target =
      (initialPackageId && packages.find((p) => p.id === initialPackageId)) ||
      packages[0] ||
      null;
    if (target) {
      setSelectedId(target.id);
      setDraft(clonePackage(target));
      setIsNew(false);
    } else {
      const fresh = createEmptyPackage();
      setSelectedId(fresh.id);
      setDraft(fresh);
      setIsNew(true);
    }
    setStatusMessage(null);
    setConfirmDeleteId(null);
    setConfirmReset(false);
  }, [isOpen, initialPackageId, packages.length]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSelectPackage = (pkg: TourPackage) => {
    setSelectedId(pkg.id);
    setDraft(clonePackage(pkg));
    setIsNew(false);
    setStatusMessage(null);
    setConfirmDeleteId(null);
  };

  const handleAddNew = () => {
    const fresh = createEmptyPackage();
    setSelectedId(fresh.id);
    setDraft(fresh);
    setIsNew(true);
    setStatusMessage(null);
    setConfirmDeleteId(null);
  };

  const handleSave = async () => {
    if (!draft || busy) return;
    const cleanTitle = draft.title.trim();
    const cleanDuration = draft.duration.trim();
    if (!cleanTitle) {
      setStatusMessage({ type: 'error', text: 'Package title is required.' });
      return;
    }
    if (!cleanDuration) {
      setStatusMessage({ type: 'error', text: 'Duration is required.' });
      return;
    }
    const invalidPrice = TIER_KEYS.some(
      (k) =>
        Number.isNaN(draft.tiers[k].pricePerPerson) ||
        draft.tiers[k].pricePerPerson <= 0
    );
    if (invalidPrice) {
      setStatusMessage({
        type: 'error',
        text: 'All three tier prices must be greater than zero.',
      });
      return;
    }

    const sanitized: TourPackage = {
      ...draft,
      title: cleanTitle,
      route: draft.route.trim() || draft.country,
      duration: cleanDuration,
      bestFor: draft.bestFor.trim() || 'All Travelers',
      season: draft.season.trim() || 'Year-Round',
      summary: draft.summary.trim(),
      image: draft.image?.trim() || IMAGE_PRESETS[0].url,
      imageAlt: draft.imageAlt?.trim() || cleanTitle,
      inclusions: draft.inclusions.map((i) => i.trim()).filter(Boolean),
      exclusions: draft.exclusions.map((i) => i.trim()).filter(Boolean),
      tiers: {
        value: {
          ...draft.tiers.value,
          label: draft.tiers.value.label.trim() || 'Smart Value',
          stayLabel: draft.tiers.value.stayLabel.trim(),
          highlights: draft.tiers.value.highlights.map((h) => h.trim()).filter(Boolean),
        },
        comfort: {
          ...draft.tiers.comfort,
          label: draft.tiers.comfort.label.trim() || 'Comfort Plus',
          stayLabel: draft.tiers.comfort.stayLabel.trim(),
          highlights: draft.tiers.comfort.highlights.map((h) => h.trim()).filter(Boolean),
        },
        luxury: {
          ...draft.tiers.luxury,
          label: draft.tiers.luxury.label.trim() || 'Signature Luxury',
          stayLabel: draft.tiers.luxury.stayLabel.trim(),
          highlights: draft.tiers.luxury.highlights.map((h) => h.trim()).filter(Boolean),
        },
      },
      itinerary: draft.itinerary
        .map((day, idx) => ({
          day: idx + 1,
          title: day.title.trim() || `Day ${idx + 1}`,
          summary: day.summary.trim(),
        }))
        .filter((d) => d.title || d.summary),
    };

    setBusy(true);
    const result = await onSavePackage(sanitized, isNew);
    setBusy(false);

    if (result.unauthorized) {
      onUnauthorized();
      return;
    }

    if (result.ok) {
      setIsNew(false);
      setSelectedId(sanitized.id);
      setDraft(clonePackage(sanitized));
    }
    setStatusMessage({
      type: result.ok ? 'success' : 'error',
      text: result.message,
    });
  };

  const handleConfirmDelete = async (id: string) => {
    if (busy) return;
    if (packages.length <= 1) {
      setStatusMessage({
        type: 'error',
        text: 'Keep at least one package in the catalog.',
      });
      setConfirmDeleteId(null);
      return;
    }
    setBusy(true);
    const result = await onDeletePackage(id);
    setBusy(false);
    setConfirmDeleteId(null);

    if (result.unauthorized) {
      onUnauthorized();
      return;
    }

    if (result.ok) {
      const remaining = packages.filter((p) => p.id !== id);
      if (remaining[0]) {
        setSelectedId(remaining[0].id);
        setDraft(clonePackage(remaining[0]));
        setIsNew(false);
      }
    }
    setStatusMessage({
      type: result.ok ? 'success' : 'error',
      text: result.message,
    });
  };

  const handleReset = async () => {
    if (busy) return;
    setBusy(true);
    const result = await onResetPackages();
    setBusy(false);
    setConfirmReset(false);

    if (result.unauthorized) {
      onUnauthorized();
      return;
    }

    setStatusMessage({
      type: result.ok ? 'success' : 'error',
      text: result.message,
    });
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      setBusy(true);
      const result = await onImportPackages(content);
      setBusy(false);

      if (result.unauthorized) {
        onUnauthorized();
        return;
      }

      setStatusMessage({
        type: result.ok ? 'success' : 'error',
        text: result.message,
      });
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const updateTier = (
    tierKey: PackageTierKey,
    field: 'label' | 'stayLabel' | 'pricePerPerson' | 'highlights',
    value: string
  ) => {
    if (!draft) return;
    setDraft({
      ...draft,
      tiers: {
        ...draft.tiers,
        [tierKey]: {
          ...draft.tiers[tierKey],
          [field]:
            field === 'pricePerPerson'
              ? Math.max(0, Number.parseInt(value || '0', 10) || 0)
              : field === 'highlights'
              ? value.split('\n')
              : value,
        },
      },
    });
  };

  const updateItineraryDay = (
    index: number,
    field: 'title' | 'summary',
    value: string
  ) => {
    if (!draft) return;
    const next = draft.itinerary.map((day, i) =>
      i === index ? { ...day, [field]: value } : day
    );
    setDraft({ ...draft, itinerary: next });
  };

  const addItineraryDay = () => {
    if (!draft) return;
    const nextDayNum = draft.itinerary.length + 1;
    setDraft({
      ...draft,
      itinerary: [
        ...draft.itinerary,
        {
          day: nextDayNum,
          title: '',
          summary: '',
        },
      ],
    });
  };

  const removeItineraryDay = (index: number) => {
    if (!draft) return;
    const next = draft.itinerary
      .filter((_, i) => i !== index)
      .map((item, idx) => ({ ...item, day: idx + 1 }));
    setDraft({ ...draft, itinerary: next });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-panel-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#08191C]/70 backdrop-blur-xs p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-6xl h-full sm:h-[90vh] bg-white sm:rounded-xl overflow-hidden flex flex-col border border-slate-200 shadow-2xl">
        {/* Top bar */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 bg-white flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <h2
              id="admin-panel-title"
              className="font-display text-xl sm:text-2xl font-medium text-[#0D2428] truncate"
            >
              Manage Packages
            </h2>
            <p className="text-xs text-slate-500">
              {adminEmail ? `Signed in as ${adminEmail}` : 'Protected Admin Panel'} · Live backend storage
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onExportPackages}
              title="Export packages as JSON"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 border border-slate-200 hover:border-slate-300 rounded-md cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Import packages JSON"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 border border-slate-200 hover:border-slate-300 rounded-md cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Import
            </button>
            <button
              type="button"
              onClick={onSignOut}
              title="Sign out of admin session"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 border border-slate-200 hover:border-red-300 hover:text-red-700 rounded-md cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close package manager"
              className="w-9 h-9 inline-flex items-center justify-center rounded-md text-slate-500 hover:text-[#0D2428] hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body split */}
        <div className="flex-1 min-h-0 flex flex-col md:flex-row">
          {/* Sidebar package list */}
          <aside className="md:w-72 border-b md:border-b-0 md:border-r border-slate-200 bg-[#F8FAFB] flex flex-col shrink-0 max-h-[210px] md:max-h-none">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-600">
                Packages ({packages.length})
              </span>
              <button
                type="button"
                onClick={handleAddNew}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-white bg-[#0E6B62] hover:bg-[#0A534C] rounded-md cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Package
              </button>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-slate-200/70">
              {packages.map((pkg) => {
                const active = !isNew && selectedId === pkg.id;
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => handleSelectPackage(pkg)}
                    className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer ${
                      active ? 'bg-white' : 'hover:bg-white/70'
                    }`}
                  >
                    <p
                      className={`text-sm font-medium truncate ${
                        active ? 'text-[#0E6B62]' : 'text-[#0D2428]'
                      }`}
                    >
                      {pkg.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                      {pkg.country} · From {formatInr(pkg.tiers.value.pricePerPerson)}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="p-3 border-t border-slate-200 bg-[#F8FAFB]">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 hover:text-[#0D2428] border border-slate-200 bg-white rounded-md cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset to Defaults
                </button>
              ) : (
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-700 font-medium">Restore all?</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-2 py-1 text-slate-600 hover:text-[#0D2428] cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="px-2.5 py-1 bg-red-700 text-white rounded cursor-pointer"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              )}
            </div>
          </aside>

          {/* Main editor canvas */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-8">
            {statusMessage && (
              <div
                role="status"
                className={`px-4 py-3 rounded-md text-sm flex items-center justify-between gap-3 border ${
                  statusMessage.type === 'success'
                    ? 'bg-[#0E6B62]/[0.06] border-[#0E6B62]/30 text-[#0A534C]'
                    : 'bg-red-50 border-red-200 text-red-800'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  {statusMessage.type === 'success' && (
                    <Check className="w-4 h-4 shrink-0" />
                  )}
                  {statusMessage.text}
                </span>
                <button
                  type="button"
                  onClick={() => setStatusMessage(null)}
                  className="text-xs opacity-70 hover:opacity-100 cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}

            {draft && (
              <>
                {/* Basics */}
                <section className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-sm font-semibold text-[#0D2428]">
                      {isNew ? 'New Package Details' : 'Package Details'}
                    </h3>
                    {!isNew && (
                      <div>
                        {confirmDeleteId !== draft.id ? (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(draft.id)}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 hover:text-red-800 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete Package
                          </button>
                        ) : (
                          <div className="inline-flex items-center gap-2 text-xs">
                            <span className="text-slate-600">Delete this package?</span>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1 text-slate-600 hover:text-[#0D2428] cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => handleConfirmDelete(draft.id)}
                              className="px-2.5 py-1 bg-red-700 text-white rounded cursor-pointer"
                            >
                              Confirm Delete
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Package Title *
                      </label>
                      <input
                        type="text"
                        value={draft.title}
                        onChange={(e) =>
                          setDraft({ ...draft, title: e.target.value })
                        }
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0E6B62]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Country
                      </label>
                      <select
                        value={draft.country}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            country: e.target.value as DestinationCountry,
                          })
                        }
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#0E6B62]"
                      >
                        <option value="Thailand">Thailand</option>
                        <option value="Bali">Bali</option>
                        <option value="Vietnam">Vietnam</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Duration Label *
                      </label>
                      <input
                        type="text"
                        value={draft.duration}
                        onChange={(e) =>
                          setDraft({ ...draft, duration: e.target.value })
                        }
                        placeholder="e.g. 5 Nights / 6 Days"
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0E6B62]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Route Stops
                      </label>
                      <input
                        type="text"
                        value={draft.route}
                        onChange={(e) =>
                          setDraft({ ...draft, route: e.target.value })
                        }
                        placeholder="Phuket · Phi Phi · Krabi"
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0E6B62]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Best For
                      </label>
                      <input
                        type="text"
                        value={draft.bestFor}
                        onChange={(e) =>
                          setDraft({ ...draft, bestFor: e.target.value })
                        }
                        placeholder="Couples & Families"
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0E6B62]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Best Season
                      </label>
                      <input
                        type="text"
                        value={draft.season}
                        onChange={(e) =>
                          setDraft({ ...draft, season: e.target.value })
                        }
                        placeholder="Nov – Apr"
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0E6B62]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Nights
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={30}
                          value={draft.nights}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              nights: Math.max(1, Number.parseInt(e.target.value || '1', 10) || 1),
                            })
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md tabular-nums focus:outline-none focus:border-[#0E6B62]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Days
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={31}
                          value={draft.days}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              days: Math.max(1, Number.parseInt(e.target.value || '1', 10) || 1),
                            })
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md tabular-nums focus:outline-none focus:border-[#0E6B62]"
                        />
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Short Summary
                      </label>
                      <textarea
                        rows={2}
                        value={draft.summary}
                        onChange={(e) =>
                          setDraft({ ...draft, summary: e.target.value })
                        }
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0E6B62] resize-none"
                      />
                    </div>
                  </div>
                </section>

                {/* Photo Selector */}
                <section className="pt-6 border-t border-slate-200 space-y-3">
                  <h3 className="text-sm font-semibold text-[#0D2428]">
                    Cover Photograph
                  </h3>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                    {IMAGE_PRESETS.map((preset) => {
                      const active = draft.image === preset.url;
                      return (
                        <button
                          key={preset.url}
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              image: preset.url,
                              imageAlt: `${preset.label} travel photography`,
                            })
                          }
                          className={`group rounded-md overflow-hidden border-2 text-left cursor-pointer transition-colors ${
                            active
                              ? 'border-[#0E6B62]'
                              : 'border-transparent hover:border-slate-300'
                          }`}
                        >
                          <div className="aspect-[4/3] bg-slate-100">
                            <img
                              src={preset.url}
                              alt={preset.label}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <p className="text-[11px] font-medium text-slate-600 py-1 px-1 truncate text-center">
                            {preset.label}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Or Paste Custom Image URL
                    </label>
                    <input
                      type="text"
                      value={draft.image || ''}
                      onChange={(e) =>
                        setDraft({ ...draft, image: e.target.value })
                      }
                      placeholder="https://... or /src/assets/images/..."
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0E6B62]"
                    />
                  </div>
                </section>

                {/* Pricing Tiers */}
                <section className="pt-6 border-t border-slate-200 space-y-4">
                  <h3 className="text-sm font-semibold text-[#0D2428]">
                    Pricing &amp; Stay Tiers (INR / Person)
                  </h3>
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {TIER_KEYS.map((tierKey) => {
                      const tier = draft.tiers[tierKey];
                      return (
                        <div
                          key={tierKey}
                          className="p-4 border border-slate-200 rounded-lg space-y-3 bg-[#F8FAFB]"
                        >
                          <input
                            type="text"
                            aria-label={`${tierKey} tier label`}
                            value={tier.label}
                            onChange={(e) =>
                              updateTier(tierKey, 'label', e.target.value)
                            }
                            className="w-full px-2.5 py-1.5 text-sm font-semibold bg-white border border-slate-300 rounded focus:outline-none focus:border-[#0E6B62]"
                          />
                          <div>
                            <label className="block text-[11px] text-slate-500 mb-1">
                              Price per person (₹)
                            </label>
                            <input
                              type="number"
                              min={1}
                              value={tier.pricePerPerson}
                              onChange={(e) =>
                                updateTier(
                                  tierKey,
                                  'pricePerPerson',
                                  e.target.value
                                )
                              }
                              className="w-full px-2.5 py-1.5 text-sm font-semibold bg-white border border-slate-300 rounded tabular-nums focus:outline-none focus:border-[#0E6B62]"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-slate-500 mb-1">
                              Stay Category
                            </label>
                            <input
                              type="text"
                              value={tier.stayLabel}
                              onChange={(e) =>
                                updateTier(tierKey, 'stayLabel', e.target.value)
                              }
                              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded focus:outline-none focus:border-[#0E6B62]"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-slate-500 mb-1">
                              Highlights (one per line)
                            </label>
                            <textarea
                              rows={3}
                              value={tier.highlights.join('\n')}
                              onChange={(e) =>
                                updateTier(tierKey, 'highlights', e.target.value)
                              }
                              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded focus:outline-none focus:border-[#0E6B62] resize-none"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Inclusions & Exclusions */}
                <section className="pt-6 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-semibold text-[#0D2428] mb-2">
                      Inclusions (one per line)
                    </label>
                    <textarea
                      rows={5}
                      value={draft.inclusions.join('\n')}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          inclusions: e.target.value.split('\n'),
                        })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0E6B62]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#0D2428] mb-2">
                      Exclusions (one per line)
                    </label>
                    <textarea
                      rows={5}
                      value={draft.exclusions.join('\n')}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          exclusions: e.target.value.split('\n'),
                        })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0E6B62]"
                    />
                  </div>
                </section>

                {/* Itinerary Editor */}
                <section className="pt-6 border-t border-slate-200 space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-sm font-semibold text-[#0D2428]">
                      Day-by-Day Itinerary ({draft.itinerary.length} days)
                    </h3>
                    <button
                      type="button"
                      onClick={addItineraryDay}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#0E6B62] border border-[#0E6B62] hover:bg-[#0E6B62] hover:text-white rounded-md transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Day
                    </button>
                  </div>

                  <div className="space-y-3">
                    {draft.itinerary.map((day, idx) => (
                      <div
                        key={`day-${idx}`}
                        className="p-4 border border-slate-200 rounded-lg bg-[#F8FAFB] space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#0E6B62] tabular-nums">
                            Day {String(idx + 1).padStart(2, '0')}
                          </span>
                          {draft.itinerary.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeItineraryDay(idx)}
                              aria-label={`Remove day ${idx + 1}`}
                              className="text-xs text-slate-500 hover:text-red-700 cursor-pointer"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                        <input
                          type="text"
                          value={day.title}
                          onChange={(e) =>
                            updateItineraryDay(idx, 'title', e.target.value)
                          }
                          placeholder="Day headline"
                          className="w-full px-3 py-1.5 text-sm font-medium bg-white border border-slate-300 rounded focus:outline-none focus:border-[#0E6B62]"
                        />
                        <textarea
                          rows={2}
                          value={day.summary}
                          onChange={(e) =>
                            updateItineraryDay(idx, 'summary', e.target.value)
                          }
                          placeholder="Activities and plan for this day"
                          className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded focus:outline-none focus:border-[#0E6B62] resize-none"
                        />
                      </div>
                    ))}
                  </div>
                </section>
              </>
            )}
          </div>
        </div>

        {/* Sticky Footer Bar */}
        <div className="px-5 sm:px-6 py-4 border-t border-slate-200 bg-[#F8FAFB] flex items-center justify-between gap-4 shrink-0">
          <p className="text-xs text-slate-500 hidden sm:block">
            Changes save directly to the backend and update the live site for all
            visitors.
          </p>
          <div className="flex items-center gap-3 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-300 hover:border-[#0D2428] rounded-md cursor-pointer"
            >
              Done
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleSave()}
              className="px-5 py-2 text-sm font-medium text-white bg-[#0E6B62] hover:bg-[#0A534C] disabled:opacity-60 rounded-md transition-colors cursor-pointer"
            >
              {busy ? 'Saving...' : 'Save Package'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
