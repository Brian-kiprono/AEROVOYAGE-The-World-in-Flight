export type AppView =
  | 'home'
  | 'aircraft'
  | 'flight'
  | 'destinations'
  | 'world'
  | 'airport'
  | 'planner'
  | 'about';

export type CabinClassOption = 'Economy' | 'Premium Economy' | 'Business' | 'First Class';

export interface SavedItinerary {
  id: string;
  fromId: string;
  toId: string;
  departureDate: string;
  returnDate: string;
  passengers: number;
  cabinClass: CabinClassOption;
  notes: string;
  distanceKm: number;
  durationLabel: string;
  createdAt: string;
}
