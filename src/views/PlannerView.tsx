import { FormEvent, useMemo, useState } from 'react';
import { Bookmark, Globe, Plane, Trash2 } from 'lucide-react';
import {
  calculateGreatCircleDistanceKm,
  DESTINATIONS,
  estimateIllustrativeDuration
} from '../data/destinations';
import { CabinClassOption, SavedItinerary } from '../types/navigation';

interface PlannerViewProps {
  initialFromId?: string;
  initialToId?: string;
  itineraries: SavedItinerary[];
  favoriteIds: string[];
  onSaveItinerary: (item: SavedItinerary) => void;
  onDeleteItinerary: (id: string) => void;
  onPreviewOnGlobe: (fromId: string, toId: string) => void;
  onOpenDestination: (destId: string) => void;
}

const CABIN_MULTIPLIER: Record<CabinClassOption, number> = {
  Economy: 1.0,
  'Premium Economy': 1.55,
  Business: 2.8,
  'First Class': 4.4
};

export function PlannerView({
  initialFromId = 'nairobi',
  initialToId = 'tokyo',
  itineraries,
  favoriteIds,
  onSaveItinerary,
  onDeleteItinerary,
  onPreviewOnGlobe,
  onOpenDestination
}: PlannerViewProps) {
  const todayStr = new Date().toISOString().split('T')[0];

  const [fromId, setFromId] = useState(initialFromId);
  const [toId, setToId] = useState(initialToId);
  const [departureDate, setDepartureDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().split('T')[0];
  });
  const [returnDate, setReturnDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 21);
    return d.toISOString().split('T')[0];
  });
  const [passengers, setPassengers] = useState(2);
  const [cabinClass, setCabinClass] = useState<CabinClassOption>('Business');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const fromDest = useMemo(() => DESTINATIONS.find((d) => d.id === fromId)!, [fromId]);
  const toDest = useMemo(() => DESTINATIONS.find((d) => d.id === toId)!, [toId]);

  const metrics = useMemo(() => {
    if (!fromDest || !toDest || fromDest.id === toDest.id) return null;
    const distanceKm = calculateGreatCircleDistanceKm(fromDest, toDest);
    const duration = estimateIllustrativeDuration(distanceKm);
    // Clearly labeled illustrative demonstration estimate only
    const basePerPax = Math.round(140 + distanceKm * 0.085);
    const illustrativeTotal = Math.round(
      basePerPax * CABIN_MULTIPLIER[cabinClass] * passengers
    );
    return { distanceKm, duration, illustrativeTotal };
  }, [fromDest, toDest, cabinClass, passengers]);

  const validateAndSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSavedNotice(null);

    if (fromId === toId) {
      setErrorMsg('Departure and arrival destinations cannot be identical.');
      return;
    }
    if (!departureDate || !returnDate) {
      setErrorMsg('Please select both departure and return dates.');
      return;
    }
    if (departureDate < todayStr) {
      setErrorMsg('Departure date must be today or in the future.');
      return;
    }
    if (returnDate < departureDate) {
      setErrorMsg('Return date cannot be earlier than the departure date.');
      return;
    }
    if (!Number.isInteger(passengers) || passengers < 1 || passengers > 9) {
      setErrorMsg('Passenger count must be between 1 and 9.');
      return;
    }

    setErrorMsg(null);
    const distanceKm = metrics?.distanceKm ?? 0;
    const durationLabel = metrics?.duration.label ?? '0h 00m';

    const newItem: SavedItinerary = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      fromId,
      toId,
      departureDate,
      returnDate,
      passengers,
      cabinClass,
      notes: notes.trim(),
      distanceKm,
      durationLabel,
      createdAt: new Date().toLocaleDateString()
    };

    onSaveItinerary(newItem);
    setNotes('');
    setSavedNotice(
      `Saved ${fromDest.airportCode} → ${toDest.airportCode} itinerary to your local browser journal.`
    );
  };

  const favoriteDestinations = useMemo(
    () => DESTINATIONS.filter((d) => favoriteIds.includes(d.id)),
    [favoriteIds]
  );

  return (
    <div className="min-h-screen bg-[#060B14] pt-16">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Travel Planner & Journey Journal
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
            Design a custom multi-day itinerary, preview the great-circle route on the 3D globe, and save proposed trips locally. All route estimates and fares are illustrative demonstration figures—no live tickets or payments are processed.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Left: Planner Form */}
          <form
            onSubmit={validateAndSubmit}
            noValidate
            className="rounded-2xl border border-white/10 bg-[#0B1220] p-6 sm:p-8 lg:col-span-7"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="font-display text-lg font-semibold text-white">
                Build Proposed Journey
              </h2>
              <span className="text-xs text-amber-300">Local Demonstration Tool</span>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="plan-from" className="block text-xs font-medium text-slate-300">
                  Departure City
                </label>
                <select
                  id="plan-from"
                  value={fromId}
                  onChange={(e) => {
                    setFromId(e.target.value);
                    setErrorMsg(null);
                  }}
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#111B2E] px-3 py-2.5 text-sm text-white"
                >
                  {DESTINATIONS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.airportCode} · {d.city}, {d.country}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="plan-to" className="block text-xs font-medium text-slate-300">
                  Arrival City
                </label>
                <select
                  id="plan-to"
                  value={toId}
                  onChange={(e) => {
                    setToId(e.target.value);
                    setErrorMsg(null);
                  }}
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#111B2E] px-3 py-2.5 text-sm text-white"
                >
                  {DESTINATIONS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.airportCode} · {d.city}, {d.country}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="plan-dep" className="block text-xs font-medium text-slate-300">
                  Departure Date
                </label>
                <input
                  id="plan-dep"
                  type="date"
                  min={todayStr}
                  value={departureDate}
                  onChange={(e) => {
                    setDepartureDate(e.target.value);
                    setErrorMsg(null);
                  }}
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#111B2E] px-3 py-2.5 font-mono-tabular text-sm text-white"
                />
              </div>

              <div>
                <label htmlFor="plan-ret" className="block text-xs font-medium text-slate-300">
                  Return Date
                </label>
                <input
                  id="plan-ret"
                  type="date"
                  min={departureDate || todayStr}
                  value={returnDate}
                  onChange={(e) => {
                    setReturnDate(e.target.value);
                    setErrorMsg(null);
                  }}
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#111B2E] px-3 py-2.5 font-mono-tabular text-sm text-white"
                />
              </div>

              <div>
                <label htmlFor="plan-pax" className="block text-xs font-medium text-slate-300">
                  Passengers (1–9)
                </label>
                <input
                  id="plan-pax"
                  type="number"
                  min={1}
                  max={9}
                  value={passengers}
                  onChange={(e) => setPassengers(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#111B2E] px-3 py-2.5 font-mono-tabular text-sm text-white"
                />
              </div>

              <div>
                <label htmlFor="plan-cabin" className="block text-xs font-medium text-slate-300">
                  Cabin Class
                </label>
                <select
                  id="plan-cabin"
                  value={cabinClass}
                  onChange={(e) => setCabinClass(e.target.value as CabinClassOption)}
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#111B2E] px-3 py-2.5 text-sm text-white"
                >
                  <option value="Economy">Economy</option>
                  <option value="Premium Economy">Premium Economy</option>
                  <option value="Business">Business Class</option>
                  <option value="First Class">First Class Suite</option>
                </select>
              </div>
            </div>

            <div className="mt-5">
              <label htmlFor="plan-notes" className="block text-xs font-medium text-slate-300">
                Itinerary Notes & Stops (Optional)
              </label>
              <textarea
                id="plan-notes"
                rows={3}
                maxLength={280}
                placeholder="Day 1: Arrival & sunset harbour walk · Day 3: Highland scenic flight..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#111B2E] px-3 py-2.5 text-sm text-white placeholder:text-slate-500"
              />
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mt-4 rounded-lg border border-rose-400/40 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-200"
              >
                {errorMsg}
              </div>
            )}

            {savedNotice && (
              <div
                role="status"
                className="mt-4 rounded-lg border border-emerald-400/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-200"
              >
                {savedNotice}
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-sky-400 px-5 py-2.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-300 cursor-pointer"
              >
                <span>Save Itinerary Locally</span>
              </button>
              <button
                type="button"
                disabled={fromId === toId}
                onClick={() => onPreviewOnGlobe(fromId, toId)}
                className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#111B2E] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:border-sky-400/50 disabled:opacity-40 cursor-pointer"
              >
                <Globe className="h-4 w-4 text-sky-300" />
                <span>View Route on 3D Globe</span>
              </button>
            </div>
          </form>

          {/* Right: Live Route Summary + Saved Journal */}
          <div className="flex flex-col gap-6 lg:col-span-5">
            {/* Live Summary */}
            <div className="rounded-2xl border border-white/10 bg-[#0B1220] p-6">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-sky-300">Selected Journey Summary</p>
                <Plane className="h-4 w-4 text-slate-400" aria-hidden="true" />
              </div>

              {metrics ? (
                <>
                  <div className="mt-3 flex items-baseline justify-between gap-2">
                    <p className="font-display text-2xl font-semibold text-white">
                      {fromDest.airportCode} → {toDest.airportCode}
                    </p>
                    <p className="font-mono-tabular text-xs text-slate-400">
                      {cabinClass} · {passengers} {passengers === 1 ? 'Traveler' : 'Travelers'}
                    </p>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    {fromDest.city} to {toDest.city}
                  </p>

                  <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-white/10 pt-4 text-xs">
                    <div>
                      <dt className="text-slate-500">Distance</dt>
                      <dd className="mt-0.5 font-mono-tabular font-semibold text-white">
                        {metrics.distanceKm.toLocaleString()} km
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Est. Flight</dt>
                      <dd className="mt-0.5 font-mono-tabular font-semibold text-white">
                        {metrics.duration.label}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Demo Fare*</dt>
                      <dd className="mt-0.5 font-mono-tabular font-semibold text-amber-300">
                        ${metrics.illustrativeTotal.toLocaleString()}
                      </dd>
                    </div>
                  </dl>
                  <p className="mt-3 text-[11px] text-slate-500">
                    *Illustrative demonstration calculation only. Not a live airline fare or booking engine.
                  </p>
                </>
              ) : (
                <p className="mt-3 text-xs text-amber-300">
                  Choose distinct departure and arrival cities to compute route distance.
                </p>
              )}
            </div>

            {/* Saved Itineraries */}
            <div className="rounded-2xl border border-white/10 bg-[#0B1220] p-6">
              <h2 className="font-display text-base font-semibold text-white">
                Saved Itineraries ({itineraries.length})
              </h2>

              {itineraries.length === 0 ? (
                <p className="mt-3 text-xs leading-relaxed text-slate-400">
                  No saved itineraries yet. Build a trip on the left to store it in your browser’s local Journey Journal.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {itineraries.map((item) => {
                    const a = DESTINATIONS.find((d) => d.id === item.fromId);
                    const b = DESTINATIONS.find((d) => d.id === item.toId);
                    if (!a || !b) return null;
                    return (
                      <div
                        key={item.id}
                        className="rounded-xl border border-white/10 bg-[#111B2E] p-3.5 text-xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-display text-sm font-semibold text-white">
                              {a.city} ({a.airportCode}) → {b.city} ({b.airportCode})
                            </p>
                            <p className="mt-0.5 font-mono-tabular text-[11px] text-slate-400">
                              {item.departureDate} to {item.returnDate} · {item.cabinClass} · {item.passengers} pax
                            </p>
                          </div>
                          <button
                            type="button"
                            aria-label="Delete saved itinerary"
                            onClick={() => onDeleteItinerary(item.id)}
                            className="rounded p-1 text-slate-400 hover:bg-white/5 hover:text-rose-300 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        {item.notes && (
                          <p className="mt-2 text-slate-300">{item.notes}</p>
                        )}
                        <div className="mt-2.5 flex items-center justify-between border-t border-white/10 pt-2 text-[11px] text-slate-400">
                          <span className="font-mono-tabular">
                            {item.distanceKm.toLocaleString()} km · {item.durationLabel}
                          </span>
                          <button
                            type="button"
                            onClick={() => onPreviewOnGlobe(item.fromId, item.toId)}
                            className="font-medium text-sky-300 hover:text-sky-200 cursor-pointer"
                          >
                            Show on Globe
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Saved Favorite Destinations */}
              <div className="mt-6 border-t border-white/10 pt-4">
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                  <Bookmark className="h-3.5 w-3.5 text-amber-300" />
                  <span>Saved Destinations ({favoriteDestinations.length})</span>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {favoriteDestinations.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => onOpenDestination(d.id)}
                      className="rounded-md border border-white/10 bg-[#111B2E] px-2.5 py-1 text-xs text-slate-200 hover:border-sky-400/50 cursor-pointer"
                    >
                      {d.city} ({d.airportCode})
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
