import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Compass, RotateCcw, Trophy } from 'lucide-react';
import {
  calculateGreatCircleDistanceKm,
  DESTINATIONS,
  Destination,
  estimateIllustrativeDuration
} from '../data/destinations';
import { mountWorldGlobeScene, WorldGlobeController } from '../three/worldGlobeEngine';
import { isWebGLAvailable, QualityPreference } from '../three/webglUtils';
import { DestinationVisual } from '../components/DestinationVisual';

interface WorldExplorerViewProps {
  quality: QualityPreference;
  initialFromId?: string;
  initialToId?: string;
  onOpenDestination: (destId: string) => void;
  onPlanRoute: (fromId: string, toId: string) => void;
}

const ICONIC_ROUTES = [
  { from: 'nairobi', to: 'london', label: 'Nairobi → London' },
  { from: 'tokyo', to: 'new-york', label: 'Tokyo → New York' },
  { from: 'paris', to: 'rio', label: 'Paris → Rio' },
  { from: 'dubai', to: 'sydney', label: 'Dubai → Sydney' }
];

const ROUTE_CHALLENGES = [
  {
    prompt: 'Select the shorter great-circle transoceanic crossing from Tokyo (HND):',
    options: [
      { from: 'tokyo', to: 'sydney', label: 'Tokyo → Sydney' },
      { from: 'tokyo', to: 'new-york', label: 'Tokyo → New York' }
    ],
    winnerIndex: 0
  },
  {
    prompt: 'Which African-European corridor is shorter by great-circle distance?',
    options: [
      { from: 'nairobi', to: 'rome', label: 'Nairobi → Rome' },
      { from: 'cape-town', to: 'london', label: 'Cape Town → London' }
    ],
    winnerIndex: 0
  }
];

export function WorldExplorerView({
  quality,
  initialFromId = 'nairobi',
  initialToId = 'london',
  onOpenDestination,
  onPlanRoute
}: WorldExplorerViewProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const ctrlRef = useRef<WorldGlobeController | null>(null);
  const [webglSupported] = useState(() => isWebGLAvailable());

  const [fromId, setFromId] = useState<string>(initialFromId);
  const [toId, setToId] = useState<string>(initialToId);
  const [selectedDest, setSelectedDest] = useState<Destination>(
    () => DESTINATIONS.find((d) => d.id === initialToId) ?? DESTINATIONS[0]
  );
  const [autoRotate, setAutoRotate] = useState(true);
  const [challengeOpen, setChallengeOpen] = useState(false);
  const [challengeIdx, setChallengeIdx] = useState(0);
  const [challengeAnswer, setChallengeAnswer] = useState<number | null>(null);

  useEffect(() => {
    if (!webglSupported || !mountRef.current) return;
    const ctrl = mountWorldGlobeScene(mountRef.current, {
      quality,
      selectedDestinationId: selectedDest.id,
      onSelectDestination: (dest) => {
        setSelectedDest(dest);
        setAutoRotate(false);
      }
    });
    ctrlRef.current = ctrl;
    if (fromId && toId && fromId !== toId) {
      ctrl.setRoute(fromId, toId);
    }
    return () => {
      ctrl.dispose();
      ctrlRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quality, webglSupported]);

  useEffect(() => {
    if (fromId && toId && fromId !== toId) {
      ctrlRef.current?.setRoute(fromId, toId);
    } else {
      ctrlRef.current?.setRoute(null, null);
    }
  }, [fromId, toId]);

  const fromDest = useMemo(() => DESTINATIONS.find((d) => d.id === fromId) ?? null, [fromId]);
  const toDest = useMemo(() => DESTINATIONS.find((d) => d.id === toId) ?? null, [toId]);

  const routeMetrics = useMemo(() => {
    if (!fromDest || !toDest || fromDest.id === toDest.id) return null;
    const km = calculateGreatCircleDistanceKm(fromDest, toDest);
    const nm = Math.round(km * 0.539957);
    const dur = estimateIllustrativeDuration(km);
    return { km, nm, dur };
  }, [fromDest, toDest]);

  const activeChallenge = ROUTE_CHALLENGES[challengeIdx];

  return (
    <div className="min-h-screen bg-[#060B14] pt-16">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left/Main 3D Globe Viewport */}
        <div className="relative h-[540px] overflow-hidden rounded-xl border border-white/10 bg-[#040812] lg:col-span-8 lg:h-[calc(100vh-7.5rem)] lg:min-h-[620px]">
          {webglSupported ? (
            <div ref={mountRef} className="h-full w-full" />
          ) : (
            <div className="flex h-full items-center justify-center p-8 text-center">
              <p className="text-sm text-slate-400">
                WebGL is unavailable. Select destinations in the right panel to calculate great-circle distances.
              </p>
            </div>
          )}

          {/* Top-Left Globe Context Bar */}
          <div className="pointer-events-none absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
            <div className="pointer-events-auto rounded-lg border border-white/10 bg-[#0B1220]/92 px-3 py-2 text-xs">
              <p className="font-medium text-white">Simulated Great-Circle Route Visualization</p>
              <p className="text-[11px] text-slate-400">
                Drag to rotate Earth · Click any amber pin to inspect destination
              </p>
            </div>

            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const next = !autoRotate;
                  setAutoRotate(next);
                  ctrlRef.current?.setAutoRotate(next);
                }}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  autoRotate
                    ? 'border-sky-400/50 bg-[#0B1220]/92 text-sky-300'
                    : 'border-white/10 bg-[#0B1220]/92 text-slate-300'
                }`}
              >
                {autoRotate ? 'Auto-Spin: On' : 'Auto-Spin: Off'}
              </button>
              <button
                type="button"
                onClick={() => setChallengeOpen((p) => !p)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-[#0B1220]/92 px-3 py-1.5 text-xs font-medium text-amber-300 hover:bg-amber-400/10 cursor-pointer"
              >
                <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Route Challenge</span>
              </button>
            </div>
          </div>

          {/* Optional Route Challenge Overlay */}
          {challengeOpen && (
            <div className="absolute bottom-4 left-4 right-4 z-20 rounded-xl border border-amber-400/30 bg-[#0B1220]/95 p-4 sm:max-w-md">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-amber-300">
                  Flight Route Challenge ({challengeIdx + 1}/{ROUTE_CHALLENGES.length})
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setChallengeAnswer(null);
                    setChallengeIdx((i) => (i + 1) % ROUTE_CHALLENGES.length);
                  }}
                  className="text-xs text-sky-300 hover:text-sky-200 cursor-pointer"
                >
                  Next Question
                </button>
              </div>
              <p className="mt-1.5 text-xs text-slate-200">{activeChallenge.prompt}</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {activeChallenge.options.map((opt, idx) => {
                  const a = DESTINATIONS.find((d) => d.id === opt.from)!;
                  const b = DESTINATIONS.find((d) => d.id === opt.to)!;
                  const km = calculateGreatCircleDistanceKm(a, b);
                  const chosen = challengeAnswer === idx;
                  const isCorrect = idx === activeChallenge.winnerIndex;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => {
                        setChallengeAnswer(idx);
                        setFromId(opt.from);
                        setToId(opt.to);
                      }}
                      className={`rounded-lg border p-2.5 text-left text-xs transition-colors cursor-pointer ${
                        challengeAnswer !== null && isCorrect
                          ? 'border-emerald-400 bg-emerald-400/15 text-white'
                          : chosen
                            ? 'border-rose-400 bg-rose-400/15 text-white'
                            : 'border-white/10 bg-[#111B2E] text-slate-200 hover:border-sky-400/50'
                      }`}
                    >
                      <p className="font-medium">{opt.label}</p>
                      {challengeAnswer !== null && (
                        <p className="mt-1 font-mono-tabular text-[11px] text-slate-300">
                          {km.toLocaleString()} km
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Interactive Route Selector + Selected Destination */}
        <div className="flex flex-col gap-5 lg:col-span-4">
          {/* Route Calculator Card */}
          <div className="rounded-xl border border-white/10 bg-[#0B1220] p-5">
            <div className="flex items-center justify-between">
              <h1 className="font-display text-lg font-semibold text-white">
                Flight Route Map
              </h1>
              <button
                type="button"
                onClick={() => {
                  setFromId('nairobi');
                  setToId('london');
                }}
                className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset</span>
              </button>
            </div>

            <div className="mt-4 grid gap-3">
              <div>
                <label htmlFor="globe-from" className="block text-[11px] font-medium text-slate-400">
                  Departure Airport
                </label>
                <select
                  id="globe-from"
                  value={fromId}
                  onChange={(e) => setFromId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-white/10 bg-[#111B2E] px-3 py-2 text-xs text-white"
                >
                  {DESTINATIONS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.airportCode} · {d.city}, {d.country}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="globe-to" className="block text-[11px] font-medium text-slate-400">
                  Arrival Airport
                </label>
                <select
                  id="globe-to"
                  value={toId}
                  onChange={(e) => {
                    setToId(e.target.value);
                    const found = DESTINATIONS.find((x) => x.id === e.target.value);
                    if (found) setSelectedDest(found);
                  }}
                  className="mt-1 w-full rounded-lg border border-white/10 bg-[#111B2E] px-3 py-2 text-xs text-white"
                >
                  {DESTINATIONS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.airportCode} · {d.city}, {d.country}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Iconic Quick Routes */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {ICONIC_ROUTES.map((r) => (
                <button
                  key={r.label}
                  type="button"
                  onClick={() => {
                    setFromId(r.from);
                    setToId(r.to);
                    const found = DESTINATIONS.find((x) => x.id === r.to);
                    if (found) setSelectedDest(found);
                  }}
                  className={`rounded-md border px-2 py-1 text-[11px] transition-colors cursor-pointer ${
                    fromId === r.from && toId === r.to
                      ? 'border-sky-400 bg-sky-400/15 text-sky-200'
                      : 'border-white/10 bg-[#111B2E] text-slate-300 hover:text-white'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>

            {/* Route Metrics */}
            {routeMetrics ? (
              <div className="mt-4 border-t border-white/10 pt-4">
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <p className="text-[11px] text-slate-500">Great-Circle</p>
                    <p className="mt-0.5 font-mono-tabular font-semibold text-white">
                      {routeMetrics.km.toLocaleString()} km
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">Nautical</p>
                    <p className="mt-0.5 font-mono-tabular font-semibold text-white">
                      {routeMetrics.nm.toLocaleString()} NM
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">Est. Duration*</p>
                    <p className="mt-0.5 font-mono-tabular font-semibold text-amber-300">
                      {routeMetrics.dur.label}
                    </p>
                  </div>
                </div>
                <p className="mt-2 text-[10px] text-slate-500">
                  *Illustrative flight time computed at Mach 0.85 great-circle cruise.
                </p>
                <button
                  type="button"
                  onClick={() => onPlanRoute(fromId, toId)}
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-sky-400 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-300 cursor-pointer"
                >
                  <span>Build Itinerary for This Route</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <p className="mt-4 text-xs text-amber-300">
                Select two distinct airports to visualize a flight arc.
              </p>
            )}
          </div>

          {/* Selected Destination Card */}
          <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0B1220]">
            <DestinationVisual destination={selectedDest} aspectClass="aspect-[16/9]" />
            <div className="p-5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>
                  {selectedDest.airportCode} · {selectedDest.region}
                </span>
                <button
                  type="button"
                  onClick={() => ctrlRef.current?.focusDestination(selectedDest.id)}
                  className="inline-flex items-center gap-1 text-sky-300 hover:text-sky-200 cursor-pointer"
                >
                  <Compass className="h-3.5 w-3.5" />
                  <span>Center Pin</span>
                </button>
              </div>
              <h2 className="mt-1 font-display text-lg font-semibold text-white">
                {selectedDest.city}, {selectedDest.country}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                {selectedDest.summary}
              </p>
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => onOpenDestination(selectedDest.id)}
                  className="flex-1 rounded-lg border border-white/15 bg-[#111B2E] px-3 py-2 text-xs font-semibold text-white hover:border-sky-400/50 cursor-pointer"
                >
                  Explore Guide
                </button>
                <button
                  type="button"
                  onClick={() => setToId(selectedDest.id)}
                  className="rounded-lg border border-amber-400/40 px-3 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-400/10 cursor-pointer"
                >
                  Set Arrival
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
