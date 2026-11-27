export type Region =
  | 'Africa'
  | 'Europe'
  | 'Asia'
  | 'North America'
  | 'South America'
  | 'Oceania'
  | 'Middle East';

export type ExperienceCategory =
  | 'Tropical Escapes'
  | 'Mountain & Nordic'
  | 'Luxury Travel'
  | 'City Exploration'
  | 'Wildlife Experiences'
  | 'Cultural Journeys'
  | 'Island Destinations'
  | 'Scenic Flights';

export interface Destination {
  id: string;
  city: string;
  country: string;
  region: Region;
  airportCode: string;
  airportName: string;
  lat: number;
  lng: number;
  tagline: string;
  summary: string;
  image?: string;
  accentGradient: string;
  bestSeason: string;
  timeZone: string;
  climate: string;
  highlights: string[];
  landmarks: string[];
  experiences: ExperienceCategory[];
  galleryNotes: { title: string; caption: string }[];
}

export const DESTINATIONS: Destination[] = [
  {
    id: 'nairobi',
    city: 'Nairobi',
    country: 'Kenya',
    region: 'Africa',
    airportCode: 'NBO',
    airportName: 'Jomo Kenyatta International Airport',
    lat: -1.3192,
    lng: 36.9278,
    tagline: 'Where savanna horizons meet East Africa’s modern skyline.',
    summary:
      'High-altitude gateway to Kenya’s Great Rift Valley and the only capital city bordered directly by a wildlife national park.',
    image: '/src/assets/images/dest_nairobi_savanna_1795792401034.jpg',
    accentGradient: 'from-amber-900/60 via-slate-900/70 to-slate-950',
    bestSeason: 'June – October',
    timeZone: 'EAT (UTC+3)',
    climate: 'Temperate highland · 24°C avg',
    highlights: [
      'Dawn game drives beneath the glass towers of Upper Hill',
      'Scenic bush flights toward the Maasai Mara escarpment',
      'Single-origin Kenyan coffee roasting districts in Karen'
    ],
    landmarks: ['Nairobi National Park', 'Giraffe Centre', 'Karura Forest', 'Ngong Hills'],
    experiences: ['Wildlife Experiences', 'Cultural Journeys', 'Scenic Flights'],
    galleryNotes: [
      { title: 'Acacia Plains at Dawn', caption: 'Giraffe silhouettes against the rising highland sun.' },
      { title: 'Ngong Ridge Approach', caption: 'Final descent over verdant tea estates into JKIA.' }
    ]
  },
  {
    id: 'cape-town',
    city: 'Cape Town',
    country: 'South Africa',
    region: 'Africa',
    airportCode: 'CPT',
    airportName: 'Cape Town International Airport',
    lat: -33.9715,
    lng: 18.6021,
    tagline: 'Dramatic sandstone massifs sculpted between two oceans.',
    summary:
      'Framed by Table Mountain’s flat summit and Atlantic kelp coves, Cape Town pairs dramatic coastal topography with Cape Winelands valleys.',
    image: '/src/assets/images/dest_capetown_coast_1795792401089.jpg',
    accentGradient: 'from-sky-900/60 via-slate-900/70 to-slate-950',
    bestSeason: 'November – March',
    timeZone: 'SAST (UTC+2)',
    climate: 'Mediterranean coastal · 22°C avg',
    highlights: [
      'Aerial views over Chapman’s Peak coastal pass',
      'Cableway ascent to the Table Mountain plateau',
      'Cape Peninsula coastal drive to Cape Point'
    ],
    landmarks: ['Table Mountain', 'Cape of Good Hope', 'Kirstenbosch Gardens', 'Camps Bay'],
    experiences: ['Mountain & Nordic', 'Luxury Travel', 'Scenic Flights'],
    galleryNotes: [
      { title: 'Twelve Apostles Ridge', caption: 'Late afternoon sun illuminating Atlantic sandstone cliffs.' },
      { title: 'False Bay Horizon', caption: 'Where cold Benguela currents meet warmer coastal waters.' }
    ]
  },
  {
    id: 'zanzibar',
    city: 'Zanzibar',
    country: 'Tanzania',
    region: 'Africa',
    airportCode: 'ZNZ',
    airportName: 'Abeid Amani Karume International Airport',
    lat: -6.222,
    lng: 39.2249,
    tagline: 'Coral lagoons, spice routes, and hand-rigged wooden dhows.',
    summary:
      'An Indian Ocean archipelago shaped by centuries of maritime trade, carved coral stone alleys in Stone Town, and translucent reef shallows.',
    image: '/src/assets/images/dest_zanzibar_lagoon_1795792401636.jpg',
    accentGradient: 'from-cyan-900/60 via-slate-900/70 to-slate-950',
    bestSeason: 'June – October',
    timeZone: 'EAT (UTC+3)',
    climate: 'Tropical maritime · 28°C avg',
    highlights: [
      'Low-tide sandbank walks across Nungwi and Paje reefs',
      'Historic coral-limestone architecture in Stone Town',
      'Lateen-sail dhow crossings at sunset'
    ],
    landmarks: ['Stone Town', 'Mnemba Atoll', 'Jozani Forest', 'Kendwa Coast'],
    experiences: ['Tropical Escapes', 'Island Destinations', 'Cultural Journeys'],
    galleryNotes: [
      { title: 'Mnemba Reef Flats', caption: 'Turquoise lagoon gradients shifting with the Indian Ocean tide.' },
      { title: 'Spice Island Heritage', caption: 'Cinnamon, clove, and cardamom estates inland.' }
    ]
  },
  {
    id: 'dubai',
    city: 'Dubai',
    country: 'United Arab Emirates',
    region: 'Middle East',
    airportCode: 'DXB',
    airportName: 'Dubai International Airport',
    lat: 25.2532,
    lng: 55.3657,
    tagline: 'A global aviation crossroads suspended between desert and sea.',
    summary:
      'Positioned within an eight-hour flight of two-thirds of the world, Dubai blends futuristic vertical architecture with quiet Rub’ al Khali dunes.',
    image: '/src/assets/images/dest_dubai_twilight_1795792407016.jpg',
    accentGradient: 'from-amber-800/60 via-slate-900/70 to-slate-950',
    bestSeason: 'November – March',
    timeZone: 'GST (UTC+4)',
    climate: 'Arid coastal · 29°C avg',
    highlights: [
      'Twilight arrival sweeping over Palm Jumeirah crescent',
      'Historic wind-tower courtyards in Al Fahidi',
      'Sunrise hot-air ballooning across red desert dunes'
    ],
    landmarks: ['Burj Khalifa', 'Al Fahidi Historic District', 'Palm Jumeirah', 'Dubai Creek'],
    experiences: ['Luxury Travel', 'City Exploration', 'Scenic Flights'],
    galleryNotes: [
      { title: 'Gulf Twilight Corridor', caption: 'Golden desert haze meeting illuminated coastal towers.' },
      { title: 'Superhub Concourse', caption: 'Round-the-clock wide-body departures connecting six continents.' }
    ]
  },
  {
    id: 'tokyo',
    city: 'Tokyo',
    country: 'Japan',
    region: 'Asia',
    airportCode: 'HND',
    airportName: 'Tokyo Haneda Airport',
    lat: 35.5494,
    lng: 139.7798,
    tagline: 'Precision urban rhythm framed by Mount Fuji on clear dusks.',
    summary:
      'From wooden Edo-period shrines nestled in cedar groves to serene Shinkansen concourses and Tokyo Bay’s evening reflections.',
    image: '/src/assets/images/dest_tokyo_horizon_1795792402476.jpg',
    accentGradient: 'from-indigo-900/60 via-slate-900/70 to-slate-950',
    bestSeason: 'March – May & Oct – Nov',
    timeZone: 'JST (UTC+9)',
    climate: 'Humid subtropical · 17°C avg',
    highlights: [
      'Final approach across Tokyo Bay toward Haneda runways',
      'Mount Fuji silhouettes at winter twilight',
      'Quiet tea gardens hidden steps from Shibuya and Ginza'
    ],
    landmarks: ['Meiji Jingu', 'Tokyo Bay', 'Mount Fuji Vista', 'Asakusa Senso-ji'],
    experiences: ['City Exploration', 'Cultural Journeys', 'Luxury Travel'],
    galleryNotes: [
      { title: 'Fuji at Dusk', caption: 'Crisp winter air revealing the volcanic cone west of Kanto.' },
      { title: 'Haneda Bay Approach', caption: 'Runway lighting skimming across calm Pacific waters.' }
    ]
  },
  {
    id: 'singapore',
    city: 'Singapore',
    country: 'Singapore',
    region: 'Asia',
    airportCode: 'SIN',
    airportName: 'Singapore Changi Airport',
    lat: 1.3644,
    lng: 103.9915,
    tagline: 'A botanical island city-state anchored by architectural greenery.',
    summary:
      'Equatorial gardens interwoven with maritime trade history, Peranakan shophouses, and one of aviation’s most celebrated airport terminals.',
    image: '/src/assets/images/dest_singapore_marina_1795795007084.jpg',
    accentGradient: 'from-emerald-900/60 via-slate-900/75 to-slate-950',
    bestSeason: 'February – April',
    timeZone: 'SGT (UTC+8)',
    climate: 'Equatorial tropical · 28°C avg',
    highlights: [
      'Biophilic conservatory domes at Marina Bay',
      'Changi’s glass vortex waterfall and orchid gardens',
      'Evening hawker culinary heritage across Tiong Bahru'
    ],
    landmarks: ['Gardens by the Bay', 'Jewel Changi', 'Marina Bay', 'Singapore Botanic Gardens'],
    experiences: ['City Exploration', 'Luxury Travel', 'Cultural Journeys'],
    galleryNotes: [
      { title: 'Equatorial Canopy', caption: 'Rainforest mist rising inside climate-controlled glass biomes.' }
    ]
  },
  {
    id: 'bangkok',
    city: 'Bangkok',
    country: 'Thailand',
    region: 'Asia',
    airportCode: 'BKK',
    airportName: 'Suvarnabhumi Airport',
    lat: 13.69,
    lng: 100.7501,
    tagline: 'Gilded temple spires rising beside the winding Chao Phraya.',
    summary:
      'A vibrant riverine metropolis where long-tail boats, incense-scented courtyards, and contemporary sky-rail districts coexist.',
    image: '/src/assets/images/dest_bangkok_chao_1795795008040.jpg',
    accentGradient: 'from-amber-900/60 via-slate-900/75 to-slate-950',
    bestSeason: 'November – February',
    timeZone: 'ICT (UTC+7)',
    climate: 'Tropical savanna · 29°C avg',
    highlights: [
      'Sunrise river ferries past Wat Arun porcelain spires',
      'Canal communities along Thonburi waterways',
      'Gateway for short hops to Andaman limestone islands'
    ],
    landmarks: ['Wat Arun', 'Grand Palace', 'Chao Phraya River', 'Chatuchak'],
    experiences: ['Cultural Journeys', 'City Exploration', 'Tropical Escapes'],
    galleryNotes: [
      { title: 'River of Kings', caption: 'Golden morning light across gilded chedis and river barges.' }
    ]
  },
  {
    id: 'london',
    city: 'London',
    country: 'United Kingdom',
    region: 'Europe',
    airportCode: 'LHR',
    airportName: 'London Heathrow Airport',
    lat: 51.47,
    lng: -0.4543,
    tagline: 'Centuries of maritime architecture along the tidal Thames.',
    summary:
      'One of the world’s busiest transatlantic aviation hubs, opening onto Georgian squares, royal parks, and riverside museums.',
    image: '/src/assets/images/dest_london_thames_1795795008694.jpg',
    accentGradient: 'from-slate-700/60 via-slate-900/75 to-slate-950',
    bestSeason: 'May – September',
    timeZone: 'GMT / BST (UTC+0/+1)',
    climate: 'Temperate maritime · 14°C avg',
    highlights: [
      'East-west approach skimming directly over central London bridges',
      'Greenwich Royal Observatory and Prime Meridian line',
      'World-class museums and historic theatre districts'
    ],
    landmarks: ['Tower Bridge', 'St Paul’s Cathedral', 'Greenwich Meridian', 'Kew Gardens'],
    experiences: ['City Exploration', 'Cultural Journeys', 'Luxury Travel'],
    galleryNotes: [
      { title: 'Thames Corridor', caption: 'Final approach alignment revealing the bend at Canary Wharf.' }
    ]
  },
  {
    id: 'paris',
    city: 'Paris',
    country: 'France',
    region: 'Europe',
    airportCode: 'CDG',
    airportName: 'Paris Charles de Gaulle Airport',
    lat: 49.0097,
    lng: 2.5479,
    tagline: 'Limestone boulevards and iron lace glowing over the Seine.',
    summary:
      'Uniform Haussmann rooftops, tree-lined river quays, and aviation history stretching from Le Bourget’s early crossings to modern long-haul jets.',
    image: '/src/assets/images/dest_paris_seine_1795792402733.jpg',
    accentGradient: 'from-amber-900/50 via-slate-900/70 to-slate-950',
    bestSeason: 'April – June & Sept – Oct',
    timeZone: 'CET (UTC+1)',
    climate: 'Temperate oceanic · 15°C avg',
    highlights: [
      'Golden hour reflections along Île de la Cité',
      'Musée de l’Air et de l’Espace at historic Le Bourget',
      'Artisan patisseries and bookstalls on the Left Bank'
    ],
    landmarks: ['Eiffel Tower', 'Seine River Quays', 'Louvre Courtyard', 'Montmartre'],
    experiences: ['Cultural Journeys', 'Luxury Travel', 'City Exploration'],
    galleryNotes: [
      { title: 'Haussmann Horizon', caption: 'Warm limestone facades catching low western sunlight.' }
    ]
  },
  {
    id: 'rome',
    city: 'Rome',
    country: 'Italy',
    region: 'Europe',
    airportCode: 'FCO',
    airportName: 'Rome Fiumicino Airport',
    lat: 41.8003,
    lng: 12.2389,
    tagline: 'Two millennia of travertine domes, pines, and Mediterranean light.',
    summary:
      'Coastal pine groves at Fiumicino give way to seven hills layered with classical forums, Renaissance fountains, and terracotta piazzas.',
    image: '/src/assets/images/dest_rome_skyline_1795795008904.jpg',
    accentGradient: 'from-orange-900/50 via-slate-900/75 to-slate-950',
    bestSeason: 'April – June & September',
    timeZone: 'CET (UTC+1)',
    climate: 'Mediterranean · 19°C avg',
    highlights: [
      'Tyrrhenian coastal descent past Ostia Antica',
      'Umbrella pines silhouetting the Appian Way',
      'Golden twilight views from the Janiculum terrace'
    ],
    landmarks: ['Colosseum', 'Pantheon', 'Villa Borghese', 'Trastevere'],
    experiences: ['Cultural Journeys', 'City Exploration'],
    galleryNotes: [
      { title: 'Eternal Skyline', caption: 'Travertine domes bathed in warm Mediterranean dusk.' }
    ]
  },
  {
    id: 'new-york',
    city: 'New York',
    country: 'United States',
    region: 'North America',
    airportCode: 'JFK',
    airportName: 'John F. Kennedy International Airport',
    lat: 40.6413,
    lng: -73.7781,
    tagline: 'Granite-anchored towers rising where the Hudson meets the Atlantic.',
    summary:
      'An unmistakable archipelago skyline anchored by historic bridges, sweeping harbour ferries, and the global cultural crossroads of five boroughs.',
    image: '/src/assets/images/dest_newyork_skyline_1795792402811.jpg',
    accentGradient: 'from-sky-900/60 via-slate-900/70 to-slate-950',
    bestSeason: 'May – June & Sept – Nov',
    timeZone: 'EST (UTC-5)',
    climate: 'Humid subtropical · 14°C avg',
    highlights: [
      'River Visual approach sweeping down the Hudson past Midtown',
      'Golden hour reflections across Lower Manhattan glass',
      'Historic TWA Flight Center architecture at JFK'
    ],
    landmarks: ['Manhattan Skyline', 'Central Park', 'Brooklyn Bridge', 'Hudson Harbour'],
    experiences: ['City Exploration', 'Luxury Travel', 'Scenic Flights'],
    galleryNotes: [
      { title: 'Hudson River Corridor', caption: 'Late sun casting long shadows across Midtown avenues.' }
    ]
  },
  {
    id: 'rio',
    city: 'Rio de Janeiro',
    country: 'Brazil',
    region: 'South America',
    airportCode: 'GIG',
    airportName: 'Rio de Janeiro/Galeão International Airport',
    lat: -22.809,
    lng: -43.2506,
    tagline: 'Emerald granite monoliths plunging straight into Atlantic surf.',
    summary:
      'Few cities rival Rio’s vertical geography—where rainforest ridges, Sugarloaf’s granite dome, and sweeping crescent beaches intertwine.',
    image: '/src/assets/images/dest_rio_harbor_1795792403323.jpg',
    accentGradient: 'from-emerald-900/60 via-slate-900/70 to-slate-950',
    bestSeason: 'May – September',
    timeZone: 'BRT (UTC-3)',
    climate: 'Tropical Atlantic · 26°C avg',
    highlights: [
      'Dramatic harbour approach circling Guanabara Bay',
      'Tijuca urban rainforest trails above Copacabana',
      'Cable ascent to Sugarloaf Peak at sunset'
    ],
    landmarks: ['Sugarloaf Mountain', 'Corcovado', 'Copacabana', 'Tijuca Forest'],
    experiences: ['Scenic Flights', 'Tropical Escapes', 'Mountain & Nordic'],
    galleryNotes: [
      { title: 'Guanabara Panorama', caption: 'Granite domes emerging from Atlantic mist at golden hour.' }
    ]
  },
  {
    id: 'sydney',
    city: 'Sydney',
    country: 'Australia',
    region: 'Oceania',
    airportCode: 'SYD',
    airportName: 'Sydney Kingsford Smith Airport',
    lat: -33.9399,
    lng: 151.1753,
    tagline: 'Sculpted harbour sails overlooking the Pacific horizon.',
    summary:
      'Built around one of the world’s largest natural harbours, Sydney pairs sandstone headlands and surf beaches with effortless Pacific connectivity.',
    image: '/src/assets/images/dest_sydney_harbour_1795795009252.jpg',
    accentGradient: 'from-sky-800/60 via-slate-900/75 to-slate-950',
    bestSeason: 'September – November & Mar – May',
    timeZone: 'AEST (UTC+10)',
    climate: 'Temperate oceanic · 20°C avg',
    highlights: [
      'Runway 34L approach extending directly into Botany Bay',
      'Ferry crossings past Sydney Opera House sails',
      'Coastal sandstone cliff walk from Bondi to Coogee'
    ],
    landmarks: ['Sydney Opera House', 'Harbour Bridge', 'Bondi Headlands', 'Blue Mountains'],
    experiences: ['Scenic Flights', 'City Exploration', 'Island Destinations'],
    galleryNotes: [
      { title: 'Port Jackson Dawn', caption: 'Morning light catching ceramic harbour shells and calm coves.' }
    ]
  },
  {
    id: 'reykjavik',
    city: 'Reykjavík',
    country: 'Iceland',
    region: 'Europe',
    airportCode: 'KEF',
    airportName: 'Keflavík International Airport',
    lat: 63.985,
    lng: -22.6056,
    tagline: 'Volcanic basalt shores beneath sub-arctic twilight skies.',
    summary:
      'Sitting astride the Mid-Atlantic Ridge, Iceland reveals braided glacial rivers, geothermal lagoons, and sweeping North Atlantic approaches.',
    image: '/src/assets/images/dest_reykjavik_fjords_1795792448722.jpg',
    accentGradient: 'from-slate-800/70 via-slate-900/80 to-slate-950',
    bestSeason: 'June – August & Feb – Mar',
    timeZone: 'GMT (UTC+0)',
    climate: 'Subpolar oceanic · 6°C avg',
    highlights: [
      'Aerial views of braided glacial deltas across black sand plains',
      'Geothermal mineral waters along the Reykjanes Peninsula',
      'Great-circle North Atlantic crossroads between Europe and America'
    ],
    landmarks: ['Hallgrímskirkja', 'Reykjanes Ridge', 'Jökulsárlón Lagoon', 'Snæfellsnes'],
    experiences: ['Mountain & Nordic', 'Scenic Flights', 'Wildlife Experiences'],
    galleryNotes: [
      { title: 'Basalt & Glacier', caption: 'Silvery glacial meltwater weaving across dark volcanic outwash.' }
    ]
  },
  {
    id: 'istanbul',
    city: 'Istanbul',
    country: 'Türkiye',
    region: 'Europe',
    airportCode: 'IST',
    airportName: 'Istanbul Airport',
    lat: 41.2753,
    lng: 28.7519,
    tagline: 'Where Europe and Asia converse across the Bosphorus Strait.',
    summary:
      'A transcontinental hub bridging Black Sea horizons and Mediterranean trade winds, crowned by Byzantine and Ottoman domes.',
    image: '/src/assets/images/dest_istanbul_bosphorus_1795792507060.jpg',
    accentGradient: 'from-amber-900/60 via-slate-900/70 to-slate-950',
    bestSeason: 'April – May & Sept – Oct',
    timeZone: 'TRT (UTC+3)',
    climate: 'Transitional Mediterranean · 16°C avg',
    highlights: [
      'Bosphorus ferry crossings between two continents in 20 minutes',
      'Golden Horn silhouettes of historic domes at sunset',
      'Massive modern aviation hub linking Europe, Africa, and Asia'
    ],
    landmarks: ['Hagia Sophia', 'Bosphorus Strait', 'Galata Tower', 'Topkapi Palace'],
    experiences: ['Cultural Journeys', 'City Exploration', 'Luxury Travel'],
    galleryNotes: [
      { title: 'Golden Horn Dusk', caption: 'Ferries tracing wake lines beneath silhouetted minarets.' }
    ]
  }
];

export const DESTINATION_REGIONS: ('All' | Region)[] = [
  'All',
  'Africa',
  'Europe',
  'Asia',
  'Middle East',
  'North America',
  'South America',
  'Oceania'
];

export const EXPERIENCE_CATEGORIES: {
  id: ExperienceCategory;
  subtitle: string;
  featuredDestinationId: string;
}[] = [
  {
    id: 'Tropical Escapes',
    subtitle: 'Coral lagoons, trade winds, and coastal archipelagos.',
    featuredDestinationId: 'zanzibar'
  },
  {
    id: 'Mountain & Nordic',
    subtitle: 'Volcanic fjords, sandstone ridges, and high-latitude light.',
    featuredDestinationId: 'reykjavik'
  },
  {
    id: 'Wildlife Experiences',
    subtitle: 'Savanna migrations and protected highland ecosystems.',
    featuredDestinationId: 'nairobi'
  },
  {
    id: 'City Exploration',
    subtitle: 'Iconic skylines, architecture, and cultural capitals.',
    featuredDestinationId: 'tokyo'
  },
  {
    id: 'Cultural Journeys',
    subtitle: 'Historic crossroads, centuries of craft, and culinary heritage.',
    featuredDestinationId: 'istanbul'
  },
  {
    id: 'Scenic Flights',
    subtitle: 'Unforgettable aerial approaches over harbours and peaks.',
    featuredDestinationId: 'rio'
  }
];

/**
 * Great-circle Haversine distance in kilometers.
 */
export function calculateGreatCircleDistanceKm(a: Destination, b: Destination): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;

  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h =
    sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return Math.round(R * c);
}

/**
 * Illustrative flight duration based on typical Mach 0.84-0.85 cruise (870 km/h) + 35 min climb/descent.
 */
export function estimateIllustrativeDuration(distanceKm: number): {
  hours: number;
  minutes: number;
  label: string;
} {
  if (distanceKm <= 0) return { hours: 0, minutes: 0, label: '0h 00m' };
  const totalMinutes = Math.round((distanceKm / 865) * 60 + 35);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return {
    hours,
    minutes,
    label: `${hours}h ${String(minutes).padStart(2, '0')}m`
  };
}
