export interface AircraftHotspot {
  id: string;
  label: string;
  category: string;
  position: [number, number, number];
  cameraOffset: [number, number, number];
  targetOffset: [number, number, number];
  summary: string;
  fact: string;
}

export interface LiveryScheme {
  id: string;
  name: string;
  airlineLabel: string;
  fuselageTop: string;
  fuselageBelly: string;
  tailColor: string;
  accentStripe: string;
  engineCowl: string;
  wingletColor: string;
}

export interface AircraftFleetEntry {
  id: string;
  model: string;
  manufacturer: string;
  category:
    | 'Narrow-Body'
    | 'Wide-Body'
    | 'Regional Jet'
    | 'Private Jet'
    | 'Cargo'
    | 'Turboprop'
    | 'Supersonic (Historical)';
  description: string;
  specs: {
    range: string;
    cruiseSpeed: string;
    capacity: string;
    length: string;
    wingspan: string;
  };
  liveryId: string;
  highlight: string;
  scalePreset: 'widebody' | 'narrowbody' | 'regional' | 'private' | 'turboprop' | 'supersonic';
}

export const LIVERY_SCHEMES: LiveryScheme[] = [
  {
    id: 'midnight-meridian',
    name: 'Midnight Meridian',
    airlineLabel: 'AEROVOYAGE Flagship',
    fuselageTop: '#f1f5f9',
    fuselageBelly: '#0f172a',
    tailColor: '#0b192c',
    accentStripe: '#38bdf8',
    engineCowl: '#1e293b',
    wingletColor: '#38bdf8'
  },
  {
    id: 'horizon-sunset',
    name: 'Horizon Amber',
    airlineLabel: 'AEROVOYAGE Solar',
    fuselageTop: '#f8fafc',
    fuselageBelly: '#1c1917',
    tailColor: '#b45309',
    accentStripe: '#f59e0b',
    engineCowl: '#292524',
    wingletColor: '#f59e0b'
  },
  {
    id: 'nordic-silver',
    name: 'Nordic Titanium',
    airlineLabel: 'AEROVOYAGE Arctic',
    fuselageTop: '#e2e8f0',
    fuselageBelly: '#334155',
    tailColor: '#1e293b',
    accentStripe: '#94a3b8',
    engineCowl: '#475569',
    wingletColor: '#e2e8f0'
  },
  {
    id: 'pacific-cobalt',
    name: 'Pacific Cobalt',
    airlineLabel: 'AEROVOYAGE Oceanic',
    fuselageTop: '#f8fafc',
    fuselageBelly: '#0c2340',
    tailColor: '#0369a1',
    accentStripe: '#0ea5e9',
    engineCowl: '#0c2340',
    wingletColor: '#0ea5e9'
  },
  {
    id: 'emerald-savanna',
    name: 'Highland Emerald',
    airlineLabel: 'AEROVOYAGE Meridian',
    fuselageTop: '#f5f5f4',
    fuselageBelly: '#064e3b',
    tailColor: '#065f46',
    accentStripe: '#10b981',
    engineCowl: '#064e3b',
    wingletColor: '#10b981'
  }
];

export const AIRCRAFT_HOTSPOTS: AircraftHotspot[] = [
  {
    id: 'cockpit',
    label: 'Flight Deck & Cockpit',
    category: 'Avionics & Command',
    position: [0, 0.55, 8.6],
    cameraOffset: [4.2, 2.2, 12.2],
    targetOffset: [0, 0.4, 8.3],
    summary:
      'Dual-pilot glass cockpit equipped with Primary Flight Displays, Navigation Displays, Flight Management Computers, and fly-by-wire sidestick or yoke architecture.',
    fact: 'Heated multi-ply laminated windshields withstand high-altitude pressure differentials and bird-impact certification standards.'
  },
  {
    id: 'nose-fuselage',
    label: 'Radome & Pressurized Fuselage',
    category: 'Airframe Structure',
    position: [0, -0.1, 10.1],
    cameraOffset: [5.4, 1.3, 13.0],
    targetOffset: [0, 0, 8.5],
    summary:
      'Dielectric composite nose radome houses the forward weather radar antenna, leading into a pressurized aluminum-lithium and carbon-composite fuselage.',
    fact: 'Modern wide-body cabins maintain an equivalent cabin altitude around 6,000–8,000 ft even when cruising above 40,000 ft.'
  },
  {
    id: 'wings',
    label: 'Swept Supercritical Wings',
    category: 'Aerodynamics',
    position: [5.2, -0.15, 0.2],
    cameraOffset: [8.8, 3.6, 5.2],
    targetOffset: [3.8, -0.1, 0.2],
    summary:
      'Swept-back supercritical airfoil profile delays transonic shock waves at Mach 0.85 while storing aviation turbine fuel inside sealed structural wing tanks.',
    fact: 'Under aerodynamic load in cruise, composite wings flex smoothly upward to absorb turbulence and optimize lift-to-drag efficiency.'
  },
  {
    id: 'winglets',
    label: 'Blended Wingtips',
    category: 'Vortex Control',
    position: [9.6, 0.75, -2.5],
    cameraOffset: [12.5, 2.6, 1.2],
    targetOffset: [9.2, 0.4, -2.2],
    summary:
      'Upward-swept winglets diffuse high-pressure air curling around the wingtip, cutting induced wingtip vortex drag during climb and cruise.',
    fact: 'Blended winglets and raked wingtips typically reduce fuel burn by 3%–5% on long-range sectors.'
  },
  {
    id: 'engines',
    label: 'High-Bypass Turbofans',
    category: 'Propulsion',
    position: [3.6, -1.05, 1.85],
    cameraOffset: [6.8, -0.2, 5.6],
    targetOffset: [3.4, -0.95, 1.5],
    summary:
      'Twin high-bypass turbofan engines accelerate a massive volume of cool bypass air around the hot turbine core for quiet, fuel-efficient thrust.',
    fact: 'Modern bypass ratios exceed 9:1 to 12:1, dramatically lowering acoustic footprint near airports.'
  },
  {
    id: 'landing-gear',
    label: 'Retractable Landing Gear',
    category: 'Undercarriage',
    position: [1.65, -2.1, -0.4],
    cameraOffset: [5.8, -1.3, 4.4],
    targetOffset: [0.8, -1.8, 0.4],
    summary:
      'Oleo-pneumatic shock-absorbing struts with carbon brakes absorb touchdown loads and retract cleanly behind aerodynamic doors after liftoff.',
    fact: 'Nitrogen-charged hydraulic shock absorbers dissipate tremendous vertical kinetic energy upon runway contact.'
  },
  {
    id: 'tail',
    label: 'Empennage Tail Assembly',
    category: 'Flight Stability',
    position: [0, 3.2, -9.2],
    cameraOffset: [7.2, 4.2, -13.2],
    targetOffset: [0, 1.9, -8.8],
    summary:
      'Vertical stabilizer with yaw rudder paired with a trimmable horizontal tailplane and elevators maintains pitch and directional stability across all flight regimes.',
    fact: 'The rear pressure bulkhead seals the pressurized cabin just ahead of the tailcone and auxiliary power unit (APU).'
  },
  {
    id: 'doors',
    label: 'Passenger Boarding Doors',
    category: 'Cabin Access & Safety',
    position: [-1.15, 0.15, 5.5],
    cameraOffset: [-5.6, 1.5, 7.6],
    targetOffset: [-0.9, 0.1, 4.5],
    summary:
      'Plug-type pressurized cabin doors seat inward against fuselage frames under cabin pressure and integrate armed emergency evacuation slides.',
    fact: 'Plug doors are physically larger than their frame cutouts, making accidental opening in pressurized flight mechanically impossible.'
  },
  {
    id: 'cargo',
    label: 'Underfloor Cargo Compartment',
    category: 'Belly Freight & Baggage',
    position: [0.95, -0.75, 3.2],
    cameraOffset: [5.8, -0.9, 6.2],
    targetOffset: [0.5, -0.7, 3.2],
    summary:
      'Lower-deck pressurized cargo bays accommodate standardized ULD baggage containers, temperature-controlled pharmaceuticals, and global air freight.',
    fact: 'Commercial wide-body passenger flights carry a substantial share of global high-value air cargo in their belly holds.'
  }
];

export const AIRCRAFT_FLEET: AircraftFleetEntry[] = [
  {
    id: 'b787-9',
    model: 'Boeing 787-9 Dreamliner',
    manufacturer: 'Boeing',
    category: 'Wide-Body',
    description:
      'Carbon-fiber composite long-haul twinjet engineered for point-to-point transoceanic routes with lower cabin altitude and raked wingtips.',
    specs: {
      range: '14,010 km',
      cruiseSpeed: 'Mach 0.85 (~903 km/h)',
      capacity: '296 passengers (2-class typical)',
      length: '62.8 m',
      wingspan: '60.1 m'
    },
    liveryId: 'midnight-meridian',
    highlight: '50% composite primary structure by weight',
    scalePreset: 'widebody'
  },
  {
    id: 'a350-900',
    model: 'Airbus A350-900',
    manufacturer: 'Airbus',
    category: 'Wide-Body',
    description:
      'Ultra-long-range wide-body flagship featuring distinctive curved Sharklet wingtips, six-screen panoramic flight deck, and quiet cabin acoustics.',
    specs: {
      range: '15,372 km',
      cruiseSpeed: 'Mach 0.85 (~903 km/h)',
      capacity: '300–350 passengers',
      length: '66.8 m',
      wingspan: '64.75 m'
    },
    liveryId: 'pacific-cobalt',
    highlight: 'Capable of 19-hour non-stop ultra-long-haul sectors',
    scalePreset: 'widebody'
  },
  {
    id: 'a321neo',
    model: 'Airbus A321neo',
    manufacturer: 'Airbus',
    category: 'Narrow-Body',
    description:
      'High-efficiency single-aisle workhorse bridging regional corridors and transatlantic routes with geared turbofan propulsion.',
    specs: {
      range: '7,400 km',
      cruiseSpeed: 'Mach 0.78 (~833 km/h)',
      capacity: '180–220 passengers',
      length: '44.5 m',
      wingspan: '35.8 m'
    },
    liveryId: 'horizon-sunset',
    highlight: '20% lower fuel burn per seat vs previous generation',
    scalePreset: 'narrowbody'
  },
  {
    id: 'e195-e2',
    model: 'Embraer E195-E2',
    manufacturer: 'Embraer',
    category: 'Regional Jet',
    description:
      'Modern regional narrow-body eliminating middle seats with 2-2 seating, high-aspect-ratio wings, and steep approach certification.',
    specs: {
      range: '4,815 km',
      cruiseSpeed: 'Mach 0.82 (~870 km/h)',
      capacity: '120–146 passengers',
      length: '41.5 m',
      wingspan: '35.1 m'
    },
    liveryId: 'emerald-savanna',
    highlight: 'Full fly-by-wire flight controls in the regional class',
    scalePreset: 'regional'
  },
  {
    id: 'g700',
    model: 'Gulfstream G700',
    manufacturer: 'Gulfstream Aerospace',
    category: 'Private Jet',
    description:
      'Ultra-long-range twin-engine business jet capable of linking continents non-stop with five living zones and high-speed cruise.',
    specs: {
      range: '14,353 km',
      cruiseSpeed: 'Mach 0.90 (high-speed)',
      capacity: 'Up to 19 passengers',
      length: '33.48 m',
      wingspan: '31.39 m'
    },
    liveryId: 'nordic-silver',
    highlight: 'Industry-leading low cabin altitude at 41,000 ft',
    scalePreset: 'private'
  },
  {
    id: 'atr72-600',
    model: 'ATR 72-600',
    manufacturer: 'ATR',
    category: 'Turboprop',
    description:
      'High-wing regional turboprop built for island hopping, short mountain strips, and low-emission regional connectivity.',
    specs: {
      range: '1,370 km',
      cruiseSpeed: '510 km/h',
      capacity: '68–78 passengers',
      length: '27.17 m',
      wingspan: '27.05 m'
    },
    liveryId: 'emerald-savanna',
    highlight: 'Operates from short 1,300 m regional runways',
    scalePreset: 'turboprop'
  },
  {
    id: 'b777f',
    model: 'Boeing 777 Freighter',
    manufacturer: 'Boeing',
    category: 'Cargo',
    description:
      'Long-range twin-engine freighter engineered for intercontinental express logistics, perishables, and outsized main-deck cargo.',
    specs: {
      range: '9,200 km',
      cruiseSpeed: 'Mach 0.84 (~896 km/h)',
      capacity: '102 metric tons payload',
      length: '63.7 m',
      wingspan: '64.8 m'
    },
    liveryId: 'nordic-silver',
    highlight: 'Powered by twin GE90-110B1 high-thrust turbofans',
    scalePreset: 'widebody'
  },
  {
    id: 'concorde',
    model: 'Concorde (Historical)',
    manufacturer: 'Aérospatiale / BAC',
    category: 'Supersonic (Historical)',
    description:
      'Iconic Mach 2.02 delta-wing supersonic transport (1976–2003) that crossed the Atlantic in under three and a half hours at 60,000 ft.',
    specs: {
      range: '7,223 km',
      cruiseSpeed: 'Mach 2.02 (~2,179 km/h)',
      capacity: '92–128 passengers',
      length: '61.66 m',
      wingspan: '25.6 m'
    },
    liveryId: 'midnight-meridian',
    highlight: 'Droop-nose visor lowered for takeoff and landing visibility',
    scalePreset: 'supersonic'
  }
];
