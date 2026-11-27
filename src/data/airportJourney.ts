export interface AirportStage {
  id: string;
  stepNumber: string;
  title: string;
  zone: string;
  summary: string;
  details: string[];
  visualTheme: 'concourse' | 'lounge' | 'terminal-diagram';
  image?: string;
}

export const AIRPORT_STAGES: AirportStage[] = [
  {
    id: 'exterior-approach',
    stepNumber: '01',
    title: 'Airport Exterior & Curbside Approach',
    zone: 'Landside Access',
    summary:
      'Elevated departure viaducts, rail transit links, and sweeping glass canopies transition travelers smoothly from city transport into the terminal.',
    details: [
      'Direct express rail & roadway drop-off zones',
      'Wayfinding signage segmented by international and domestic wings',
      'Weather-sheltered glass canopies along the departure forecourt'
    ],
    visualTheme: 'concourse',
    image: '/src/assets/images/airport_terminal_concourse_1795792400915.jpg'
  },
  {
    id: 'terminal-concourse',
    stepNumber: '02',
    title: 'Main Departure Hall & Self-Service Check-In',
    zone: 'Check-In Concourse',
    summary:
      'Daylit timber-and-steel halls house self-service kiosks for passport scanning, seat verification, and automated luggage tag printing.',
    details: [
      'Self-service kiosks for boarding pass issuance in under 60 seconds',
      'Dedicated assistance counters for multi-leg and special-assistance travel',
      'Live illustrative flight information boards across central columns'
    ],
    visualTheme: 'concourse',
    image: '/src/assets/images/airport_terminal_concourse_1795792400915.jpg'
  },
  {
    id: 'baggage-drop',
    stepNumber: '03',
    title: 'Automated Baggage Drop',
    zone: 'Luggage Handling',
    summary:
      'Conveyor scales verify weight limits and route tagged suitcases through multi-level optical barcode scanners into underground sorting belts.',
    details: [
      'Optical RFID and barcode routing for tight international connections',
      'Automated screening bays integrated beneath the check-in floor',
      'Priority container loading for fragile and priority luggage'
    ],
    visualTheme: 'terminal-diagram'
  },
  {
    id: 'security-screening',
    stepNumber: '04',
    title: 'Security & Passport Control',
    zone: 'Airside Transition',
    summary:
      'Parallel screening lanes pair automated tray-return systems with 3D CT cabin baggage scanners and biometric e-gates.',
    details: [
      'Parallel tray loading eliminates queue bottlenecks',
      'Automated e-gate verification for biometric passports',
      'Direct transition into duty-free and airside concourses'
    ],
    visualTheme: 'terminal-diagram'
  },
  {
    id: 'departure-lounge',
    stepNumber: '05',
    title: 'Departure Lounges & Quiet Zones',
    zone: 'Airside Concourse',
    summary:
      'Panoramic floor-to-ceiling tarmac windows invite travelers to watch ground crews, refueling trucks, and pushback tugs prepare the fleet.',
    details: [
      'Natural daylight terraces overlooking active runway operations',
      'Executive twilight lounges with quiet workspaces and dining',
      'Power-equipped seating clusters positioned along every gate pier'
    ],
    visualTheme: 'lounge',
    image: '/src/assets/images/airport_boarding_lounge_1795792400748.jpg'
  },
  {
    id: 'boarding-gate',
    stepNumber: '06',
    title: 'Boarding Gate & Jetbridge',
    zone: 'Gate Bridge',
    summary:
      'Zone-ordered boarding channels travelers down articulated glass passenger boarding bridges directly into Door 1L or 2L.',
    details: [
      'Articulated enclosed jetbridges adapt to wide-body and narrow-body sill heights',
      'Climate-controlled cabin connection with external ground power connected',
      'Final load-sheet coordination with the flight deck before door closure'
    ],
    visualTheme: 'lounge',
    image: '/src/assets/images/airport_boarding_lounge_1795792400748.jpg'
  },
  {
    id: 'arrival-baggage',
    stepNumber: '07',
    title: 'Arrival Hall & Baggage Collection',
    zone: 'Arrivals & Customs',
    summary:
      'After landing and taxiing to stand, passengers clear border formalities and collect luggage from high-capacity carousel halls.',
    details: [
      'Segregated arrivals corridors prevent cross-flow with departing travelers',
      'Real-time baggage belt assignments displayed above each carousel',
      'Immediate curbside connection to regional rail and airport transfers'
    ],
    visualTheme: 'concourse',
    image: '/src/assets/images/airport_terminal_concourse_1795792400915.jpg'
  }
];

export interface IllustrativeDeparture {
  flightCode: string;
  destination: string;
  airportCode: string;
  gate: string;
  scheduled: string;
  aircraft: string;
  status: 'Boarding' | 'On Time' | 'Scheduled' | 'Final Call';
}

export const ILLUSTRATIVE_DEPARTURES: IllustrativeDeparture[] = [
  {
    flightCode: 'AV 104',
    destination: 'Tokyo Haneda',
    airportCode: 'HND',
    gate: 'B12',
    scheduled: '09:40',
    aircraft: 'Boeing 787-9',
    status: 'Boarding'
  },
  {
    flightCode: 'AV 218',
    destination: 'Nairobi',
    airportCode: 'NBO',
    gate: 'A04',
    scheduled: '10:15',
    aircraft: 'Airbus A350-900',
    status: 'Final Call'
  },
  {
    flightCode: 'AV 305',
    destination: 'New York JFK',
    airportCode: 'JFK',
    gate: 'C08',
    scheduled: '11:20',
    aircraft: 'Boeing 787-9',
    status: 'On Time'
  },
  {
    flightCode: 'AV 412',
    destination: 'Reykjavík',
    airportCode: 'KEF',
    gate: 'A11',
    scheduled: '12:05',
    aircraft: 'Airbus A321neo',
    status: 'Scheduled'
  },
  {
    flightCode: 'AV 509',
    destination: 'Cape Town',
    airportCode: 'CPT',
    gate: 'B19',
    scheduled: '13:30',
    aircraft: 'Airbus A350-900',
    status: 'On Time'
  }
];
