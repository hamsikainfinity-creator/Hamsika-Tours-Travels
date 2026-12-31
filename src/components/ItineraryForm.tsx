import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, MessageCircle, RotateCcw } from 'lucide-react';
import {
  AGENCY_CONTACT,
  type PackageTierKey,
} from '../data/travelData';
import { buildWhatsAppUrl } from '../utils/whatsapp';

export interface PrefillInquiry {
  destination: string;
  tripType: string;
  budget: string;
  travelers: number;
  notes: string;
}

interface SavedInquiry {
  id: string;
  createdAt: string;
  name: string;
  phone: string;
  email: string;
  destination: string;
  tripType: string;
  travelers: number;
  travelMonth: string;
  duration: string;
  budget: string;
  notes: string;
}

interface ItineraryFormProps {
  prefill: PrefillInquiry | null;
}

const STORAGE_KEY = 'hamsika_recent_inquiries_v1';

export function mapTierToBudget(tier: PackageTierKey): string {
  if (tier === 'value') return '₹25,000 – ₹40,000 / person';
  if (tier === 'comfort') return '₹40,000 – ₹65,000 / person';
  return '₹65,000+ / person';
}

export function ItineraryForm({ prefill }: ItineraryFormProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [destination, setDestination] = useState('Thailand');
  const [tripType, setTripType] = useState('Couple / Honeymoon');
  const [travelers, setTravelers] = useState('2');
  const [travelMonth, setTravelMonth] = useState('Flexible');
  const [duration, setDuration] = useState('5 Nights / 6 Days');
  const [budget, setBudget] = useState('₹40,000 – ₹65,000 / person');
  const [notes, setNotes] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState<SavedInquiry | null>(null);
  const [recentInquiries, setRecentInquiries] = useState<SavedInquiry[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SavedInquiry[];
        if (Array.isArray(parsed)) {
          setRecentInquiries(parsed.slice(0, 3));
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (!prefill) return;
    setDestination(prefill.destination);
    setTripType(prefill.tripType);
    setBudget(prefill.budget);
    setTravelers(String(prefill.travelers));
    setNotes(prefill.notes);
    setSubmitted(null);
  }, [prefill]);

  const validate = () => {
    const nextErrors: Record<string, string> = {};
    if (!name.trim() || name.trim().length < 2) {
      nextErrors.name = 'Please enter your full name.';
    }
    const digitsOnly = phone.replace(/\D/g, '');
    if (digitsOnly.length < 10 || digitsOnly.length > 13) {
      nextErrors.phone = 'Enter a valid 10-digit WhatsApp or mobile number.';
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    const count = Number.parseInt(travelers, 10);
    if (Number.isNaN(count) || count < 1 || count > 200) {
      nextErrors.travelers = 'Enter between 1 and 200 travelers.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!validate()) return;

    const entry: SavedInquiry = {
      id: `HT-${Date.now().toString().slice(-5)}`,
      createdAt: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      destination,
      tripType,
      travelers: Number.parseInt(travelers, 10),
      travelMonth,
      duration,
      budget,
      notes: notes.trim(),
    };

    const updated = [entry, ...recentInquiries].slice(0, 3);
    setRecentInquiries(updated);
    setSubmitted(entry);

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore storage quota errors
    }
  };

  const buildInquiryWhatsApp = (entry: SavedInquiry) =>
    buildWhatsAppUrl(
      [
        `Hello ${AGENCY_CONTACT.name},`,
        `Custom Trip Inquiry (${entry.id})`,
        `Name: ${entry.name}`,
        `Phone: ${entry.phone}`,
        entry.email ? `Email: ${entry.email}` : '',
        `Destination: ${entry.destination}`,
        `Trip Type: ${entry.tripType}`,
        `Travelers: ${entry.travelers}`,
        `Duration: ${entry.duration}`,
        `Preferred Month: ${entry.travelMonth}`,
        `Budget Range: ${entry.budget}`,
        entry.notes ? `Notes: ${entry.notes}` : '',
      ]
        .filter(Boolean)
        .join('\n')
    );

  return (
    <section id="plan-trip" className="py-20 sm:py-24 bg-white">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left direct contact column */}
          <div className="lg:col-span-4 space-y-6">
            <div>
              <p className="text-xs font-medium text-[#0E6B62]">
                Customized Itinerary Desk
              </p>
              <h2 className="mt-2.5 font-display text-3xl sm:text-4xl font-medium text-[#0D2428] leading-[1.15] tracking-tight">
                Tell us how you want to travel.
              </h2>
              <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                Share your dates, preferred destination, and budget range. We
                craft a clear day-by-day plan with flight, hotel, sightseeing,
                and forex options.
              </p>
            </div>

            <div className="pt-6 border-t border-slate-200 space-y-4">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  WhatsApp Business Desk
                </p>
                <p className="mt-1 text-sm font-medium text-[#0D2428]">
                  Direct instant chat for itineraries, bookings &amp; live forex
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-500">
                  Support Hours
                </p>
                <p className="mt-1 text-sm font-medium text-[#0D2428]">
                  {AGENCY_CONTACT.hours} — Pre-trip, on-trip &amp; emergencies
                </p>
              </div>

              <a
                href={buildWhatsAppUrl(
                  `Hello ${AGENCY_CONTACT.name}, I would like to discuss a custom itinerary for Thailand, Bali, or Vietnam.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#0E6B62] border border-[#0E6B62] hover:bg-[#0E6B62] hover:text-white rounded-md transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                Chat on WhatsApp Now
              </a>
            </div>

            {recentInquiries.length > 0 && (
              <div className="pt-6 border-t border-slate-200">
                <p className="text-xs font-medium text-slate-500 mb-3">
                  Your Recent Drafts (Saved on This Device)
                </p>
                <ul className="space-y-3">
                  {recentInquiries.map((item) => (
                    <li
                      key={item.id}
                      className="text-xs text-slate-600 flex items-center justify-between gap-3 border-b border-slate-100 pb-2.5 last:border-b-0"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-[#0D2428] truncate">
                          {item.destination} · {item.travelers}{' '}
                          {item.travelers === 1 ? 'guest' : 'guests'}
                        </p>
                        <p className="text-slate-500 tabular-nums">
                          {item.id} · {item.createdAt}
                        </p>
                      </div>
                      <a
                        href={buildInquiryWhatsApp(item)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#0E6B62] font-medium hover:underline whitespace-nowrap shrink-0"
                      >
                        Send
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right Form or Confirmation */}
          <div className="lg:col-span-8 bg-[#F8FAFB] border border-slate-200 rounded-lg p-6 sm:p-8">
            {submitted ? (
              <div className="space-y-6">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-[#0E6B62] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-medium text-[#0E6B62] tabular-nums">
                      Reference {submitted.id}
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-medium text-[#0D2428]">
                      Your custom trip brief is ready.
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      Send this summary directly to our WhatsApp Business desk
                      for a fast, itemized quote covering flights, stays,
                      sightseeing, and forex.
                    </p>
                  </div>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-5 border-y border-slate-200 text-sm">
                  <div>
                    <dt className="text-xs text-slate-500">Traveler Name</dt>
                    <dd className="mt-0.5 font-medium text-[#0D2428]">
                      {submitted.name}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Phone / WhatsApp</dt>
                    <dd className="mt-0.5 font-medium text-[#0D2428] tabular-nums">
                      {submitted.phone}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Destination</dt>
                    <dd className="mt-0.5 font-medium text-[#0D2428]">
                      {submitted.destination}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">
                      Trip Type &amp; Group
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#0D2428]">
                      {submitted.tripType} · {submitted.travelers}{' '}
                      {submitted.travelers === 1 ? 'traveler' : 'travelers'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Duration &amp; Month</dt>
                    <dd className="mt-0.5 font-medium text-[#0D2428]">
                      {submitted.duration} · {submitted.travelMonth}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Budget Range</dt>
                    <dd className="mt-0.5 font-medium text-[#0D2428]">
                      {submitted.budget}
                    </dd>
                  </div>
                </dl>

                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={buildInquiryWhatsApp(submitted)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[#0E6B62] hover:bg-[#0A534C] rounded-md transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Send on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmitted(null)}
                    className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-medium text-slate-700 hover:text-[#0D2428] cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Edit Inquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="inquiry-name"
                      className="block text-xs font-medium text-slate-600 mb-1.5"
                    >
                      Full Name *
                    </label>
                    <input
                      id="inquiry-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Ananya Reddy"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0E6B62]"
                    />
                    {errors.name && (
                      <p className="mt-1 text-xs text-red-700">{errors.name}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-phone"
                      className="block text-xs font-medium text-slate-600 mb-1.5"
                    >
                      WhatsApp / Mobile Number *
                    </label>
                    <input
                      id="inquiry-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md tabular-nums focus:outline-none focus:border-[#0E6B62]"
                    />
                    {errors.phone && (
                      <p className="mt-1 text-xs text-red-700">{errors.phone}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <div>
                    <label
                      htmlFor="inquiry-destination"
                      className="block text-xs font-medium text-slate-600 mb-1.5"
                    >
                      Destination
                    </label>
                    <select
                      id="inquiry-destination"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0E6B62]"
                    >
                      <option>Thailand</option>
                      <option>Bali</option>
                      <option>Vietnam</option>
                      <option>Multi-Country Combo</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-type"
                      className="block text-xs font-medium text-slate-600 mb-1.5"
                    >
                      Trip Type
                    </label>
                    <select
                      id="inquiry-type"
                      value={tripType}
                      onChange={(e) => setTripType(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0E6B62]"
                    >
                      <option>Couple / Honeymoon</option>
                      <option>Family Holiday</option>
                      <option>Friends Group</option>
                      <option>Corporate Tour / Offsite</option>
                      <option>Solo Traveler</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-travelers"
                      className="block text-xs font-medium text-slate-600 mb-1.5"
                    >
                      Travelers
                    </label>
                    <input
                      id="inquiry-travelers"
                      type="number"
                      min={1}
                      max={200}
                      value={travelers}
                      onChange={(e) => setTravelers(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md tabular-nums focus:outline-none focus:border-[#0E6B62]"
                    />
                    {errors.travelers && (
                      <p className="mt-1 text-xs text-red-700">
                        {errors.travelers}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <div>
                    <label
                      htmlFor="inquiry-duration"
                      className="block text-xs font-medium text-slate-600 mb-1.5"
                    >
                      Duration
                    </label>
                    <select
                      id="inquiry-duration"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0E6B62]"
                    >
                      <option>3 Nights / 4 Days</option>
                      <option>4 Nights / 5 Days</option>
                      <option>5 Nights / 6 Days</option>
                      <option>6 Nights / 7 Days</option>
                      <option>7+ Nights Custom</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-month"
                      className="block text-xs font-medium text-slate-600 mb-1.5"
                    >
                      Travel Month
                    </label>
                    <input
                      id="inquiry-month"
                      type="text"
                      value={travelMonth}
                      onChange={(e) => setTravelMonth(e.target.value)}
                      placeholder="e.g. February 2027"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0E6B62]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-budget"
                      className="block text-xs font-medium text-slate-600 mb-1.5"
                    >
                      Budget Range
                    </label>
                    <select
                      id="inquiry-budget"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0E6B62]"
                    >
                      <option>₹25,000 – ₹40,000 / person</option>
                      <option>₹40,000 – ₹65,000 / person</option>
                      <option>₹65,000+ / person</option>
                      <option>Flexible / Quote Both</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="inquiry-email"
                    className="block text-xs font-medium text-slate-600 mb-1.5"
                  >
                    Email Address (Optional)
                  </label>
                  <input
                    id="inquiry-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0E6B62]"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-red-700">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="inquiry-notes"
                    className="block text-xs font-medium text-slate-600 mb-1.5"
                  >
                    Preferences, Departure City or Forex Needs
                  </label>
                  <textarea
                    id="inquiry-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Share departure city, hotel star preference, vegetarian/Indian meal requests, or if you need foreign currency exchange."
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0E6B62] resize-none"
                  />
                </div>

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <button
                    type="submit"
                    className="px-6 py-3 text-sm font-medium text-white bg-[#0E6B62] hover:bg-[#0A534C] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E6B62]"
                  >
                    Prepare Custom Itinerary Quote
                  </button>
                  <p className="text-xs text-slate-500">
                    Secure booking via UPI, bank transfer, or card once you
                    approve the plan.
                  </p>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
