export type DestinationCountry = 'Thailand' | 'Bali' | 'Vietnam';

export type PackageTierKey = 'value' | 'comfort' | 'luxury';

export interface PackageTier {
  key: PackageTierKey;
  label: string;
  stayLabel: string;
  pricePerPerson: number;
  highlights: string[];
}

export interface ItineraryDay {
  day: number;
  title: string;
  summary: string;
}

export interface TourPackage {
  id: string;
  country: DestinationCountry;
  title: string;
  route: string;
  duration: string;
  nights: number;
  days: number;
  bestFor: string;
  season: string;
  image?: string;
  imageAlt?: string;
  editorialTheme?: {
    from: string;
    to: string;
    accent: string;
    coordinates: string;
  };
  summary: string;
  inclusions: string[];
  exclusions: string[];
  itinerary: ItineraryDay[];
  tiers: Record<PackageTierKey, PackageTier>;
}

export const DEFAULT_TOUR_PACKAGES: TourPackage[] = [
  {
    id: 'thailand-phuket-krabi',
    country: 'Thailand',
    title: 'Phuket, Phi Phi & Krabi Islands',
    route: 'Phuket · Phi Phi · Krabi',
    duration: '5 Nights / 6 Days',
    nights: 5,
    days: 6,
    bestFor: 'Couples & Families',
    season: 'Nov – Apr',
    image: '/src/assets/images/dest_thailand_krabi_1798699192158.jpg',
    imageAlt:
      'Longtail boats resting in turquoise shallow water framed by limestone cliffs in Krabi, Thailand',
    summary:
      'Island-hopping by speedboat through limestone lagoons, sunset viewpoints in Phuket, and relaxed beachfront evenings along Ao Nang.',
    inclusions: [
      'Return airport transfers & inter-city private transfers',
      'Daily breakfast at verified hotels or pool resorts',
      'Phi Phi Islands speedboat tour with Maya Bay & lunch',
      'Krabi Four Islands tour by longtail boat',
      'Phuket Old Town & Big Buddha guided sightseeing',
      '24/7 WhatsApp trip coordinator & local guide support',
    ],
    exclusions: [
      'International airfare (arranged separately at best live fares)',
      'National marine park entry fee payable locally',
      'Personal shopping, optional water sports & travel insurance',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Arrival in Phuket & Coastal Check-In',
        summary:
          'Meet your driver at Phuket International Airport, transfer to your beachside hotel, and unwind along Patong or Kata shoreline.',
      },
      {
        day: 2,
        title: 'Phi Phi Islands & Maya Bay Speedboat Tour',
        summary:
          'Full-day island expedition visiting Maya Bay, Pileh Lagoon, Viking Cave, and Monkey Beach with snorkeling stops and buffet lunch.',
      },
      {
        day: 3,
        title: 'Phuket Heritage & Viewpoints',
        summary:
          'Guided visit to Big Buddha, Wat Chalong, Karon Viewpoint, and pastel Sino-Portuguese lanes of Phuket Old Town.',
      },
      {
        day: 4,
        title: 'Scenic Transfer to Krabi',
        summary:
          'Private drive or coastal ferry to Krabi. Afternoon at leisure by Ao Nang beach with sunset dining recommendations.',
      },
      {
        day: 5,
        title: 'Krabi Four Islands Longtail Excursion',
        summary:
          'Glide across emerald shallows to Poda Island, Chicken Island, Tup sandbar, and Phra Nang Cave Beach with guided stops.',
      },
      {
        day: 6,
        title: 'Departure Transfer',
        summary:
          'Breakfast at the resort, relaxed morning packing, and punctual private transfer to Krabi Airport for your return flight.',
      },
    ],
    tiers: {
      value: {
        key: 'value',
        label: 'Smart Value',
        stayLabel: '3-Star Boutique Hotels',
        pricePerPerson: 34900,
        highlights: ['Clean central hotels', 'Shared island tours', 'Private airport transfers'],
      },
      comfort: {
        key: 'comfort',
        label: 'Comfort Plus',
        stayLabel: '4-Star Beach Resorts',
        pricePerPerson: 48500,
        highlights: ['Poolside resort stays', 'Guided sightseeing', 'Priority speedboat seating'],
      },
      luxury: {
        key: 'luxury',
        label: 'Signature Luxury',
        stayLabel: '5-Star Cliffside & Pool Villas',
        pricePerPerson: 78900,
        highlights: ['Ocean-view suites', 'Private longtail charter option', 'Concierge dinner bookings'],
      },
    },
  },
  {
    id: 'bali-ubud-highlands',
    country: 'Bali',
    title: 'Ubud Highlands, Temples & Culture',
    route: 'Ubud · Kintamani · Seminyak',
    duration: '5 Nights / 6 Days',
    nights: 5,
    days: 6,
    bestFor: 'Couples & Honeymoons',
    season: 'Apr – Oct',
    image: '/src/assets/images/dest_bali_ubud_1798699193137.jpg',
    imageAlt:
      'Morning mist drifting over terraced green rice fields and palm trees in Ubud, Bali',
    summary:
      'Private pool villas tucked among emerald rice terraces, ancient water temples, volcano viewpoints, and golden sunset coastlines.',
    inclusions: [
      'Private AC vehicle with dedicated English-speaking driver-guide',
      'Daily breakfast & one floating breakfast upgrade on luxury tier',
      'Tegallalang rice terraces, Tirta Empul & Kintamani tour',
      'Uluwatu Cliff Temple & traditional Kecak fire dance',
      'Tanah Lot sunset visit & Seminyak beach club recommendations',
      '24/7 WhatsApp concierge throughout your stay',
    ],
    exclusions: [
      'International flights & Bali visa-on-arrival fee',
      'Optional Bali Swing tickets & spa treatments',
      'Lunches, dinners & personal expenses',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Arrive in Denpasar & Drive to Ubud',
        summary:
          'Warm airport welcome, SIM card & forex check assistance, and scenic transfer into the tranquil green heart of Ubud.',
      },
      {
        day: 2,
        title: 'Rice Terraces, Coffee Estates & Water Temple',
        summary:
          'Early walk through Tegallalang terraces, tasting session at a highland coffee farm, and purification ritual grounds at Tirta Empul.',
      },
      {
        day: 3,
        title: 'Kintamani Volcano & Tegenungan Falls',
        summary:
          'Panoramic breakfast view of Mount Batur and Lake Batur followed by a relaxed afternoon visit to lush jungle waterfalls.',
      },
      {
        day: 4,
        title: 'Transfer to Seminyak & Tanah Lot Sunset',
        summary:
          'Check into your coastal resort and enjoy the dramatic sea-cliff temple of Tanah Lot as the sun sets into the Indian Ocean.',
      },
      {
        day: 5,
        title: 'Uluwatu Cliffs & Kecak Fire Dance',
        summary:
          'South Bali drive to Padang Padang beach, cliffside Uluwatu Temple, and an evening amphitheatre Kecak performance.',
      },
      {
        day: 6,
        title: 'Souvenirs & Airport Departure',
        summary:
          'Unrushed morning for local craft markets in Seminyak followed by your private drop to Ngurah Rai Airport.',
      },
    ],
    tiers: {
      value: {
        key: 'value',
        label: 'Smart Value',
        stayLabel: '3-Star Garden Resorts',
        pricePerPerson: 31500,
        highlights: ['Private car & driver', 'Handpicked clean stays', 'Core temple sightseeing'],
      },
      comfort: {
        key: 'comfort',
        label: 'Comfort Plus',
        stayLabel: '4-Star Boutique & Pool Villa',
        pricePerPerson: 44900,
        highlights: ['2 nights private pool villa', 'Flexible daily start times', 'Dedicated local guide'],
      },
      luxury: {
        key: 'luxury',
        label: 'Signature Luxury',
        stayLabel: '5-Star Jungle & Cliff Resorts',
        pricePerPerson: 74500,
        highlights: ['Floating breakfast & spa credit', 'Premium SUV transfers', 'Private sunset dinner setup'],
      },
    },
  },
  {
    id: 'vietnam-hanoi-halong',
    country: 'Vietnam',
    title: 'Hanoi, Ha Long Bay & Da Nang',
    route: 'Hanoi · Ha Long · Da Nang',
    duration: '6 Nights / 7 Days',
    nights: 6,
    days: 7,
    bestFor: 'Families & Explorers',
    season: 'Oct – Apr',
    image: '/src/assets/images/dest_vietnam_halong_1798699193231.jpg',
    imageAlt:
      'Traditional wooden cruise ship sailing through misty limestone islets in Ha Long Bay, Vietnam at sunset',
    summary:
      'Old Quarter street walks, an overnight cruise across misty Ha Long Bay karst islands, and golden bridges in central Vietnam.',
    inclusions: [
      'Domestic flight guidance & airport transfers in Hanoi and Da Nang',
      '1 night on a Ha Long Bay cruise with all onboard meals',
      'Guided Hanoi Old Quarter, Train Street & Temple of Literature tour',
      'Ba Na Hills cable car & Golden Bridge excursion',
      'Lantern-lit Hoi An Ancient Town evening walk',
      '24/7 WhatsApp support & expert local guides',
    ],
    exclusions: [
      'International flights & Vietnam e-visa fee',
      'Meals not specified in the daily plan',
      'Optional personal tips & insurance',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Arrival in Hanoi & Old Quarter Stroll',
        summary:
          'Private pickup from Noi Bai Airport, check-in near Hoan Kiem Lake, and guided evening coffee & heritage walk.',
      },
      {
        day: 2,
        title: 'Hanoi Landmarks & Ninh Binh Option',
        summary:
          'Explore Ho Chi Minh Mausoleum complex, Temple of Literature, One Pillar Pagoda, and scenic lakeside cafes.',
      },
      {
        day: 3,
        title: 'Board Overnight Ha Long Bay Cruise',
        summary:
          'Scenic highway transfer to the pier, welcome lunch onboard, kayaking through jade bays, and sunset deck dinner.',
      },
      {
        day: 4,
        title: 'Sunrise Tai Chi & Fly to Da Nang',
        summary:
          'Morning limestone cave excursion, brunch onboard, return to Hanoi Airport, and short flight to coastal Da Nang.',
      },
      {
        day: 5,
        title: 'Ba Na Hills & Golden Bridge',
        summary:
          'Ascend via record-setting cable car to the iconic Golden Bridge held by stone hands, French Village, and mountain gardens.',
      },
      {
        day: 6,
        title: 'Marble Mountains & Hoi An Lantern Town',
        summary:
          'Afternoon exploration of Marble Mountains followed by a timeless evening amid glowing silk lanterns in Hoi An.',
      },
      {
        day: 7,
        title: 'Departure from Da Nang',
        summary:
          'Leisurely coastal breakfast and private drop to Da Nang International Airport.',
      },
    ],
    tiers: {
      value: {
        key: 'value',
        label: 'Smart Value',
        stayLabel: '3-Star Central Hotels + Cruise',
        pricePerPerson: 39800,
        highlights: ['Overnight bay cruise cabin', 'All key sightseeing tickets', 'Reliable airport transfers'],
      },
      comfort: {
        key: 'comfort',
        label: 'Comfort Plus',
        stayLabel: '4-Star Boutique + Balcony Cabin',
        pricePerPerson: 56400,
        highlights: ['Ocean-balcony cruise suite', 'English-speaking expert guides', 'Curated dining stops'],
      },
      luxury: {
        key: 'luxury',
        label: 'Signature Luxury',
        stayLabel: '5-Star Heritage & Luxury Cruise',
        pricePerPerson: 86900,
        highlights: ['5-star Ha Long cruise vessel', 'All private car transfers', 'Priority lounge assistance'],
      },
    },
  },
  {
    id: 'bali-nusa-penida',
    country: 'Bali',
    title: 'Nusa Penida & South Bali Escape',
    route: 'Nusa Penida · Kuta · Uluwatu',
    duration: '4 Nights / 5 Days',
    nights: 4,
    days: 5,
    bestFor: 'Friends & Adventure',
    season: 'May – Oct',
    image: '/src/assets/images/dest_bali_coast_1798699192720.jpg',
    imageAlt:
      'Dramatic green coastal cliffs curving around a secluded pale sand cove and blue ocean in Nusa Penida, Bali',
    summary:
      'Fast-boat day trips to Kelingking Cliff and Angel’s Billabong, turquoise cove views, beach clubs, and water sports along Nusa Dua.',
    inclusions: [
      'Return fast-boat tickets from Sanur to Nusa Penida',
      'Private AC vehicle for West Nusa Penida cliff circuit',
      'Tanjung Benoa water sports session (selected activities)',
      '4 nights hotel stay with daily breakfast',
      'Private airport pickup & drop-off',
      '24/7 WhatsApp assistance for timings & ferry updates',
    ],
    exclusions: [
      'International flights & visa-on-arrival',
      'Retribution tax on Nusa Penida & optional snorkeling upgrade',
      'Personal expenses, lunches & dinners',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Arrival in South Bali',
        summary:
          'Airport welcome and private transfer to Kuta, Legian, or Seminyak hotel with free evening by the beach.',
      },
      {
        day: 2,
        title: 'West Nusa Penida Island Expedition',
        summary:
          'Early fast boat to Nusa Penida covering Kelingking Beach viewpoint, Broken Beach, Angel’s Billabong, and Crystal Bay.',
      },
      {
        day: 3,
        title: 'Nusa Dua Water Sports & Uluwatu',
        summary:
          'Morning sea adventures at Tanjung Benoa followed by dramatic limestone cliff sunsets at Uluwatu.',
      },
      {
        day: 4,
        title: 'Free Leisure Day or Optional ATV',
        summary:
          'Enjoy cafes, surfing lessons, spa sessions, or customize with an optional jungle ATV & waterfall excursion.',
      },
      {
        day: 5,
        title: 'Departure Transfer',
        summary:
          'Checkout after breakfast and smooth transfer back to Denpasar Airport.',
      },
    ],
    tiers: {
      value: {
        key: 'value',
        label: 'Smart Value',
        stayLabel: '3-Star Coastal Hotels',
        pricePerPerson: 26900,
        highlights: ['Fast-boat included', 'Private island car', 'Flexible pacing'],
      },
      comfort: {
        key: 'comfort',
        label: 'Comfort Plus',
        stayLabel: '4-Star Beachfront Resorts',
        pricePerPerson: 37800,
        highlights: ['Steps from the beach', '1-night Nusa Penida upgrade option', 'Guided coastal spots'],
      },
      luxury: {
        key: 'luxury',
        label: 'Signature Luxury',
        stayLabel: '5-Star Cliffside Resorts',
        pricePerPerson: 62500,
        highlights: ['Private boat charter option', 'Ocean-view suite', 'Reserved sunset club seating'],
      },
    },
  },
  {
    id: 'thailand-bangkok-pattaya',
    country: 'Thailand',
    title: 'Bangkok & Pattaya Classic',
    route: 'Bangkok · Coral Island · Pattaya',
    duration: '4 Nights / 5 Days',
    nights: 4,
    days: 5,
    bestFor: 'Groups & First-Timers',
    season: 'Year-Round',
    image: '/src/assets/images/dest_thailand_bangkok_1798699426217.jpg',
    imageAlt:
      'Wat Arun temple across the Chao Phraya River in Bangkok with a traditional wooden boat at golden afternoon light',
    editorialTheme: {
      from: '#0E2E35',
      to: '#164E54',
      accent: '#7DD3C8',
      coordinates: '13.7563° N · 100.5018° E',
    },
    summary:
      'A crisp budget-friendly getaway balancing Coral Island sea breezes, Pattaya shows, Bangkok temples, river cruises, and shopping districts.',
    inclusions: [
      'Private airport transfers & Bangkok–Pattaya highway transfer',
      'Coral Island speedboat tour with Indian lunch',
      'Bangkok city temple tour (Golden Buddha & Reclining Buddha)',
      'Chao Phraya Princess dinner cruise option',
      'Daily breakfast & vetted centrally located hotels',
      '24/7 WhatsApp helpline',
    ],
    exclusions: [
      'International flights',
      'Personal shopping, optional Alcazar show or Safari World tickets',
      'Travel insurance & gratuities',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Bangkok Arrival & Transfer to Pattaya',
        summary:
          'Meet your representative at Suvarnabhumi or Don Mueang Airport and proceed by private coach to Pattaya.',
      },
      {
        day: 2,
        title: 'Coral Island (Koh Larn) Tour',
        summary:
          'Speedboat crossing for swimming, parasailing options, beach lounging, and included lunch.',
      },
      {
        day: 3,
        title: 'Return to Bangkok & Temple Circuit',
        summary:
          'Morning checkout, drive to Bangkok, and guided visits to Golden Buddha and Wat Pho with evening free at Pratunam or Siam.',
      },
      {
        day: 4,
        title: 'Safari World or Free Shopping Day',
        summary:
          'Choose between a full-day Safari World & Marine Park excursion or curated retail exploration across Bangkok.',
      },
      {
        day: 5,
        title: 'Airport Drop-Off',
        summary:
          'Breakfast at hotel and timely private drop for your departure flight.',
      },
    ],
    tiers: {
      value: {
        key: 'value',
        label: 'Smart Value',
        stayLabel: '3-Star Central Hotels',
        pricePerPerson: 24900,
        highlights: ['Ideal budget group option', 'Central shopping locations', 'Indian meal choices'],
      },
      comfort: {
        key: 'comfort',
        label: 'Comfort Plus',
        stayLabel: '4-Star City & Beach Hotels',
        pricePerPerson: 34500,
        highlights: ['Includes dinner cruise', 'Spacious modern rooms', 'Private sightseeing van'],
      },
      luxury: {
        key: 'luxury',
        label: 'Signature Luxury',
        stayLabel: '5-Star Riverside & Resort Stays',
        pricePerPerson: 58900,
        highlights: ['Riverside suite in Bangkok', 'Executive van transfers', 'VIP cabaret & cruise seating'],
      },
    },
  },
  {
    id: 'vietnam-south-phu-quoc',
    country: 'Vietnam',
    title: 'Ho Chi Minh & Phu Quoc Island',
    route: 'Saigon · Cu Chi · Phu Quoc',
    duration: '5 Nights / 6 Days',
    nights: 5,
    days: 6,
    bestFor: 'Couples & Corporate Groups',
    season: 'Nov – Apr',
    image: '/src/assets/images/dest_vietnam_phuquoc_1798699425504.jpg',
    imageAlt:
      'Sunny palm-lined beach with wooden fishing boats resting in clear aquamarine water on Phu Quoc Island, Vietnam',
    editorialTheme: {
      from: '#12262E',
      to: '#1E464D',
      accent: '#94DDD3',
      coordinates: '10.2899° N · 103.9840° E',
    },
    summary:
      'Vibrant Saigon cafés and Cu Chi history paired seamlessly with calm island resorts, Hon Thom cable car rides, and sunset beaches on Phu Quoc.',
    inclusions: [
      'Private airport transfers in Ho Chi Minh City & Phu Quoc',
      'Cu Chi Tunnels & Saigon city guided day tour',
      'Phu Quoc 4-island boat hopping with Hon Thom cable car',
      'Daily breakfast at verified hotels or beachfront resorts',
      'Custom Indian/local dining recommendations',
      '24/7 WhatsApp concierge',
    ],
    exclusions: [
      'International & domestic flight tickets (quoted live on request)',
      'Vietnam e-visa fee',
      'Optional VinWonders or Safari park passes',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Arrival in Ho Chi Minh City',
        summary:
          'Airport pickup and check-in near District 1 with time to explore Ben Thanh Market and Saigon coffee culture.',
      },
      {
        day: 2,
        title: 'Cu Chi Tunnels & City Heritage',
        summary:
          'Guided morning excursion to the historic Cu Chi Tunnels followed by Notre-Dame Cathedral, Post Office, and War Remnants Museum.',
      },
      {
        day: 3,
        title: 'Fly to Phu Quoc Island',
        summary:
          'Short morning flight to Vietnam’s tropical island sanctuary; sunset check-in along Long Beach or Sunset Town.',
      },
      {
        day: 4,
        title: 'Southern Islands & Hon Thom Cable Car',
        summary:
          'Snorkeling boat trip across four islets topped off by the scenic over-sea cable car back to Phu Quoc.',
      },
      {
        day: 5,
        title: 'Island Leisure or Grand World',
        summary:
          'Spend a relaxed beach day or visit Vinpearl Safari and evening light shows at Grand World.',
      },
      {
        day: 6,
        title: 'Departure from Phu Quoc',
        summary:
          'Morning breakfast and smooth private transfer to Phu Quoc International Airport.',
      },
    ],
    tiers: {
      value: {
        key: 'value',
        label: 'Smart Value',
        stayLabel: '3-Star Boutique Stays',
        pricePerPerson: 36500,
        highlights: ['Central Saigon location', 'Island boat tour included', 'Balanced pace'],
      },
      comfort: {
        key: 'comfort',
        label: 'Comfort Plus',
        stayLabel: '4-Star Beachfront Resorts',
        pricePerPerson: 49900,
        highlights: ['Phu Quoc pool resort', 'Private guide in Saigon', 'Hon Thom cable car passes'],
      },
      luxury: {
        key: 'luxury',
        label: 'Signature Luxury',
        stayLabel: '5-Star Island Villas',
        pricePerPerson: 79500,
        highlights: ['Private ocean villa', 'Chauffeured transfers', 'Custom sunset yacht add-on'],
      },
    },
  },
];
