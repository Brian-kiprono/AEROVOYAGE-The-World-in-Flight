import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  Lightbulb,
  Play,
  RotateCcw,
  Square,
  X
} from 'lucide-react';
import {
  AIRCRAFT_FLEET,
  AIRCRAFT_HOTSPOTS,
  LIVERY_SCHEMES,
  LiveryScheme
} from '../data/aircraft';
import { AircraftVariant } from '../three/aircraftBuilder';
import {
  AircraftInspectorController,
  HangarEnvironmentMode,
  mountAircraftInspectorScene,
  ProjectedHotspot
} from '../three/aircraftInspectorEngine';
import {
  CabinInteriorController,
  CabinMood,
  CabinZone,
  mountCabinInteriorScene,
  WindowVista
} from '../three/cabinInteriorEngine';
import { isWebGLAvailable, QualityPreference } from '../three/webglUtils';

interface AircraftViewProps {
  quality: QualityPreference;
  onStartFlight: () => void;
}

type AircraftSubTab = 'exterior' | 'interior' | 'collection';

const COCKPIT_INSTRUMENT_NOTES = [
  {
    id: 'pfd',
    label: 'Primary Flight Display (PFD)',
    detail: 'Displays pitch/roll attitude, calibrated airspeed tape, barometric altitude, and flight director guidance.'
  },
  {
    id: 'nd',
    label: 'Navigation Display (ND)',
    detail: 'Shows active magenta great-circle route waypoints, magnetic heading rose, wind vector, and weather radar overlays.'
  },
  {
    id: 'thrust',
    label: 'Autothrottle & Thrust Levers',
    detail: 'Twin gated thrust levers command Climb, Cruise, Idle, and Reverse Thrust detents across both turbofans.'
  },
  {
    id: 'window',
    label: 'Passenger Window Seat Experience',
    detail: 'Switch to Window Seat View to experience the view across the swept wingtip and sunlit cloud horizon.'
  }
];

const QUICK_SEATS = [
  { id: '1A', label: '1A · First Suite' },
  { id: '1K', label: '1K · First Suite' },
  { id: '4A', label: '4A · Business' },
  { id: '5D', label: '5D · Business' },
  { id: '10A', label: '10A · Economy Window' },
  { id: '12E', label: '12E · Economy Aisle' }
];

export function AircraftView({ quality, onStartFlight }: AircraftViewProps) {
  const [subTab, setSubTab] = useState<AircraftSubTab>('exterior');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [webglSupported] = useState(() => isWebGLAvailable());

  // Exterior state
  const extMountRef = useRef<HTMLDivElement | null>(null);
  const extCtrlRef = useRef<AircraftInspectorController | null>(null);
  const [livery, setLivery] = useState<LiveryScheme>(LIVERY_SCHEMES[0]);
  const [variant, setVariant] = useState<AircraftVariant>('widebody');
  const [variantLabel, setVariantLabel] = useState('AEROVOYAGE Wide-Body Twin-Jet');
  const [gearExtended, setGearExtended] = useState(true);
  const [lightsEnabled, setLightsEnabled] = useState(true);
  const [envMode, setEnvMode] = useState<HangarEnvironmentMode>('hangar-night');
  const [autoTour, setAutoTour] = useState(false);
  const [selectedHotspotId, setSelectedHotspotId] = useState<string | null>('engines');
  const [projectedHotspots, setProjectedHotspots] = useState<ProjectedHotspot[]>([]);

  // Interior state
  const intMountRef = useRef<HTMLDivElement | null>(null);
  const intCtrlRef = useRef<CabinInteriorController | null>(null);
  const [cabinZone, setCabinZone] = useState<CabinZone>('cockpit');
  const [selectedSeat, setSelectedSeat] = useState<string>('1A');
  const [cabinMood, setCabinMood] = useState<CabinMood>('daylight');
  const [windowVista, setWindowVista] = useState<WindowVista>('clouds');
  const [selectedInstrument, setSelectedInstrument] = useState(COCKPIT_INSTRUMENT_NOTES[0]);

  // Collection state
  const [fleetCategory, setFleetCategory] = useState<string>('All');

  // Keyboard shortcut H to toggle HUD dock
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'h' && document.activeElement?.tagName !== 'INPUT') {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Mount Exterior 3D Scene
  useEffect(() => {
    if (subTab !== 'exterior' || !webglSupported || !extMountRef.current) return;
    const ctrl = mountAircraftInspectorScene(extMountRef.current, {
      quality,
      initialLivery: livery,
      initialVariant: variant,
      onHotspotsProject: (pts) => {
        setProjectedHotspots(pts.map((p) => ({ ...p })));
      },
      onHotspotClick: (id) => {
        setSelectedHotspotId(id);
        ctrl.focusHotspot(id);
      }
    });
    extCtrlRef.current = ctrl;
    ctrl.setGearExtended(gearExtended);
    ctrl.setLightsEnabled(lightsEnabled);
    ctrl.setEnvironmentMode(envMode);
    return () => {
      ctrl.dispose();
      extCtrlRef.current = null;
    };
    // Mount once per tab/quality switch; dynamic updates flow via controller methods below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subTab, quality, webglSupported]);

  // Mount Interior 3D Scene
  useEffect(() => {
    if (subTab !== 'interior' || !webglSupported || !intMountRef.current) return;
    const ctrl = mountCabinInteriorScene(intMountRef.current, {
      quality,
      onSeatSelect: (seatId) => setSelectedSeat(seatId),
      onZoneDetected: (zone) => setCabinZone(zone)
    });
    intCtrlRef.current = ctrl;
    ctrl.setZone(cabinZone);
    ctrl.setCabinMood(cabinMood);
    ctrl.setWindowVista(windowVista);
    return () => {
      ctrl.dispose();
      intCtrlRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subTab, quality, webglSupported]);

  const selectedHotspot = useMemo(
    () => AIRCRAFT_HOTSPOTS.find((h) => h.id === selectedHotspotId) ?? null,
    [selectedHotspotId]
  );

  const fleetCategories = useMemo(
    () => ['All', ...Array.from(new Set(AIRCRAFT_FLEET.map((a) => a.category)))],
    []
  );

  const filteredFleet = useMemo(
    () =>
      fleetCategory === 'All'
        ? AIRCRAFT_FLEET
        : AIRCRAFT_FLEET.filter((a) => a.category === fleetCategory),
    [fleetCategory]
  );

  const handleSelectHotspot = (id: string) => {
    setSelectedHotspotId(id);
    setAutoTour(false);
    extCtrlRef.current?.focusHotspot(id);
  };

  const handleInspectFleetItem = (item: (typeof AIRCRAFT_FLEET)[number]) => {
    const scheme = LIVERY_SCHEMES.find((l) => l.id === item.liveryId) ?? LIVERY_SCHEMES[0];
    setVariant(item.scalePreset);
    setVariantLabel(`${item.manufacturer} ${item.model}`);
    setLivery(scheme);
    setSubTab('exterior');
    setTimeout(() => {
      extCtrlRef.current?.setVariant(item.scalePreset);
      extCtrlRef.current?.setLivery(scheme);
      extCtrlRef.current?.resetCamera();
    }, 60);
  };

  return (
    <div className="min-h-screen bg-[#060B14] pt-16">
      {/* Sub-navigation bar */}
      <div className="border-b border-white/10 bg-[#080F1D]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-1 rounded-lg bg-[#0F172A] p-1">
            {[
              { id: 'exterior' as AircraftSubTab, label: 'Exterior 3D Inspector' },
              { id: 'interior' as AircraftSubTab, label: 'Enter the Aircraft' },
              { id: 'collection' as AircraftSubTab, label: 'Aircraft Collection' }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubTab(tab.id)}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  subTab === tab.id
                    ? 'bg-sky-400 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-400">
            <span className="hidden sm:inline font-mono-tabular text-slate-300">
              {variantLabel}
            </span>
            <button
              type="button"
              onClick={onStartFlight}
              className="rounded-lg border border-sky-400/40 px-3 py-1.5 font-semibold text-sky-300 transition-colors hover:bg-sky-400/10 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Experience a Flight
            </button>
          </div>
        </div>
      </div>

      {/* ==================== TAB 1: EXTERIOR 3D INSPECTOR ==================== */}
      {subTab === 'exterior' && (
        <div className="relative h-[calc(100vh-7.5rem)] min-h-[540px] w-full overflow-hidden">
          {webglSupported ? (
            <div ref={extMountRef} className="absolute inset-0 h-full w-full" />
          ) : (
            <div className="flex h-full items-center justify-center bg-[#091221] p-8 text-center">
              <div className="max-w-md">
                <p className="font-display text-xl font-semibold text-white">
                  WebGL Unavailable
                </p>
                <p className="mt-2 text-sm text-slate-400">
                  Your browser has WebGL disabled. Use the Aircraft Collection tab to explore verified specifications.
                </p>
              </div>
            </div>
          )}

          {/* Projected 3D Hotspot Markers */}
          {webglSupported &&
            projectedHotspots.map((pt) => {
              if (!pt.visible) return null;
              const active = selectedHotspotId === pt.id;
              return (
                <button
                  key={pt.id}
                  type="button"
                  onClick={() => handleSelectHotspot(pt.id)}
                  style={{
                    transform: `translate(${pt.x}px, ${pt.y}px) translate(-50%, -50%)`
                  }}
                  aria-label={`Inspect ${pt.label}`}
                  className={`absolute top-0 left-0 z-10 flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'border-amber-400 bg-amber-400 text-slate-950'
                      : 'border-white/20 bg-[#0B1220]/90 text-slate-100 hover:border-sky-400'
                  }`}
                >
                  <span>{pt.label}</span>
                </button>
              );
            })}

          {/* Top-Left Compact Spec / Hotspot Inspector Info (never covers center) */}
          <div className="pointer-events-none absolute top-4 left-4 right-4 z-20 flex flex-col gap-3 sm:right-auto sm:max-w-sm">
            <div className="pointer-events-auto rounded-xl border border-white/10 bg-[#0B1220]/92 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-medium text-sky-300">
                    {selectedHotspot ? selectedHotspot.category : 'Interactive 3D Airframe'}
                  </p>
                  <h2 className="mt-0.5 font-display text-base font-semibold text-white">
                    {selectedHotspot ? selectedHotspot.label : variantLabel}
                  </h2>
                </div>
                {selectedHotspot && (
                  <button
                    type="button"
                    aria-label="Close component note"
                    onClick={() => setSelectedHotspotId(null)}
                    className="rounded-md p-1 text-slate-400 hover:bg-white/5 hover:text-white cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {selectedHotspot ? (
                <>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    {selectedHotspot.summary}
                  </p>
                  <p className="mt-2 border-t border-white/10 pt-2 text-[11px] leading-relaxed text-slate-400">
                    {selectedHotspot.fact}
                  </p>
                </>
              ) : (
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  Drag to orbit, scroll or pinch to zoom, or select any component tag to inspect its engineering role.
                </p>
              )}

              <p className="mt-2 text-[10px] text-slate-500">
                Procedural multi-part Three.js PBR aircraft model · Livery: {livery.name}
              </p>
            </div>
          </div>

          {/* Collapsible Bottom Control Dock */}
          <div className="pointer-events-none fixed bottom-4 left-1/2 z-30 w-[min(960px,95vw)] -translate-x-1/2">
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setDockCollapsed((p) => !p)}
                className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 border-white/10 bg-[#0B1220]/95 px-3 py-1 text-[11px] font-medium text-slate-300 hover:text-white cursor-pointer"
              >
                {dockCollapsed ? (
                  <>
                    <ChevronUp className="h-3.5 w-3.5" />
                    <span>Show Controls (H)</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-3.5 w-3.5" />
                    <span>Hide Controls (H)</span>
                  </>
                )}
              </button>
            </div>

            {!dockCollapsed && (
              <div className="pointer-events-auto rounded-xl border border-white/10 bg-[#0B1220]/95 p-3 sm:p-4">
                <div className="flex flex-col gap-3">
                  {/* Row 1: Camera Presets + Tour + Reset */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 text-[11px] font-medium text-slate-400">Camera</span>
                    {(
                      [
                        ['overview', 'Overview'],
                        ['cockpit', 'Cockpit'],
                        ['wing', 'Wings'],
                        ['engines', 'Engines'],
                        ['tail', 'Tail'],
                        ['gear', 'Gear']
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          setAutoTour(false);
                          extCtrlRef.current?.setCameraPreset(id);
                        }}
                        className="rounded-md border border-white/10 bg-[#111B2E] px-2.5 py-1 text-xs font-medium text-slate-200 hover:border-sky-400/60 hover:text-white whitespace-nowrap cursor-pointer"
                      >
                        {label}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        const next = !autoTour;
                        setAutoTour(next);
                        extCtrlRef.current?.setAutoTour(next);
                      }}
                      className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium whitespace-nowrap cursor-pointer ${
                        autoTour
                          ? 'border-amber-400 bg-amber-400/20 text-amber-300'
                          : 'border-white/10 bg-[#111B2E] text-slate-200 hover:border-sky-400/60'
                      }`}
                    >
                      {autoTour ? <Square className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                      <span>Auto Tour</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAutoTour(false);
                        extCtrlRef.current?.resetCamera();
                      }}
                      className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-[#111B2E] px-2.5 py-1 text-xs font-medium text-slate-300 hover:text-white whitespace-nowrap cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Reset</span>
                    </button>
                  </div>

                  {/* Row 2: Liveries + Mechanical & Lighting Controls */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-2.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="mr-1 text-[11px] font-medium text-slate-400">Livery</span>
                      {LIVERY_SCHEMES.map((scheme) => (
                        <button
                          key={scheme.id}
                          type="button"
                          onClick={() => {
                            setLivery(scheme);
                            extCtrlRef.current?.setLivery(scheme);
                          }}
                          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs transition-colors whitespace-nowrap cursor-pointer ${
                            livery.id === scheme.id
                              ? 'border-sky-400 bg-sky-400/15 text-white'
                              : 'border-white/10 bg-[#111B2E] text-slate-300 hover:text-white'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className="h-2.5 w-2.5 rounded-sm border border-white/30"
                            style={{ backgroundColor: scheme.accentStripe }}
                          />
                          <span>{scheme.name}</span>
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const next = !gearExtended;
                          setGearExtended(next);
                          extCtrlRef.current?.setGearExtended(next);
                        }}
                        className={`rounded-md border px-2.5 py-1 text-xs font-medium whitespace-nowrap cursor-pointer ${
                          gearExtended
                            ? 'border-sky-400/60 bg-sky-400/15 text-sky-200'
                            : 'border-white/10 bg-[#111B2E] text-slate-300'
                        }`}
                      >
                        Gear: {gearExtended ? 'Down' : 'Up'}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const next = !lightsEnabled;
                          setLightsEnabled(next);
                          extCtrlRef.current?.setLightsEnabled(next);
                        }}
                        className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium whitespace-nowrap cursor-pointer ${
                          lightsEnabled
                            ? 'border-amber-400/60 bg-amber-400/15 text-amber-200'
                            : 'border-white/10 bg-[#111B2E] text-slate-300'
                        }`}
                      >
                        <Lightbulb className="h-3 w-3" />
                        <span>Beacons</span>
                      </button>

                      <select
                        aria-label="Hangar lighting environment"
                        value={envMode}
                        onChange={(e) => {
                          const mode = e.target.value as HangarEnvironmentMode;
                          setEnvMode(mode);
                          extCtrlRef.current?.setEnvironmentMode(mode);
                        }}
                        className="rounded-md border border-white/10 bg-[#111B2E] px-2.5 py-1 text-xs text-slate-200"
                      >
                        <option value="hangar-night">Night Hangar</option>
                        <option value="daylight">Daylight Ramp</option>
                        <option value="golden">Golden Hour</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== TAB 2: ENTER THE AIRCRAFT (INTERIOR) ==================== */}
      {subTab === 'interior' && (
        <div className="relative h-[calc(100vh-7.5rem)] min-h-[540px] w-full overflow-hidden">
          {webglSupported ? (
            <div ref={intMountRef} className="absolute inset-0 h-full w-full" />
          ) : (
            <div className="flex h-full items-center justify-center bg-[#091221] p-8 text-center">
              <p className="text-sm text-slate-400">
                WebGL is required for interactive 3D cabin exploration.
              </p>
            </div>
          )}

          {/* Top-Left Cabin / Cockpit Guide Panel */}
          <div className="pointer-events-none absolute top-4 left-4 z-20 max-w-sm">
            <div className="pointer-events-auto rounded-xl border border-white/10 bg-[#0B1220]/92 p-4">
              <p className="text-[11px] font-medium text-sky-300">
                Interior Cutaway · Selected Seat {selectedSeat}
              </p>
              <h2 className="mt-0.5 font-display text-base font-semibold text-white">
                {cabinZone === 'cockpit' && 'Flight Deck & Avionics'}
                {cabinZone === 'first' && 'First Class Private Suites'}
                {cabinZone === 'business' && 'Business Class Cabin'}
                {cabinZone === 'economy' && 'Economy Class Cabin'}
                {cabinZone === 'window-seat' && 'Window Seat Perspective'}
              </h2>

              {cabinZone === 'cockpit' ? (
                <div className="mt-2.5 space-y-2">
                  <div className="flex flex-wrap gap-1">
                    {COCKPIT_INSTRUMENT_NOTES.slice(0, 3).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedInstrument(item)}
                        className={`rounded px-2 py-1 text-[11px] font-medium cursor-pointer ${
                          selectedInstrument.id === item.id
                            ? 'bg-sky-400 text-slate-950'
                            : 'bg-[#131F36] text-slate-300 hover:text-white'
                        }`}
                      >
                        {item.id.toUpperCase()}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs leading-relaxed text-slate-300">
                    <span className="font-semibold text-white">{selectedInstrument.label}:</span>{' '}
                    {selectedInstrument.detail}
                  </p>
                </div>
              ) : (
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  Click any seat directly in the 3D cabin or use the quick seat picker below to test sightlines, overhead bins, and window views.
                </p>
              )}
            </div>
          </div>

          {/* Collapsible Interior Control Dock */}
          <div className="pointer-events-none fixed bottom-4 left-1/2 z-30 w-[min(960px,95vw)] -translate-x-1/2">
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setDockCollapsed((p) => !p)}
                className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 border-white/10 bg-[#0B1220]/95 px-3 py-1 text-[11px] font-medium text-slate-300 hover:text-white cursor-pointer"
              >
                {dockCollapsed ? (
                  <>
                    <ChevronUp className="h-3.5 w-3.5" />
                    <span>Show Cabin Controls</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-3.5 w-3.5" />
                    <span>Hide Cabin Controls</span>
                  </>
                )}
              </button>
            </div>

            {!dockCollapsed && (
              <div className="pointer-events-auto rounded-xl border border-white/10 bg-[#0B1220]/95 p-3 sm:p-4">
                <div className="flex flex-col gap-3">
                  {/* Zone Tabs */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 text-[11px] font-medium text-slate-400">Zone</span>
                    {(
                      [
                        ['cockpit', 'Cockpit'],
                        ['first', 'First Class'],
                        ['business', 'Business Class'],
                        ['economy', 'Economy Class'],
                        ['window-seat', 'Window Seat View']
                      ] as [CabinZone, string][]
                    ).map(([zId, zLabel]) => (
                      <button
                        key={zId}
                        type="button"
                        onClick={() => {
                          setCabinZone(zId);
                          intCtrlRef.current?.setZone(zId);
                        }}
                        className={`rounded-md border px-2.5 py-1 text-xs font-medium whitespace-nowrap cursor-pointer ${
                          cabinZone === zId
                            ? 'border-sky-400 bg-sky-400 text-slate-950'
                            : 'border-white/10 bg-[#111B2E] text-slate-200 hover:border-sky-400/50'
                        }`}
                      >
                        {zLabel}
                      </button>
                    ))}
                  </div>

                  {/* Seat Quick Pick + Cabin Mood + Exterior Window Vista */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-2.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="mr-1 text-[11px] font-medium text-slate-400">Seats</span>
                      {QUICK_SEATS.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            setSelectedSeat(s.id);
                            intCtrlRef.current?.selectSeat(s.id);
                          }}
                          className={`rounded-md border px-2 py-1 font-mono-tabular text-xs cursor-pointer ${
                            selectedSeat === s.id
                              ? 'border-amber-400 bg-amber-400/20 text-amber-300'
                              : 'border-white/10 bg-[#111B2E] text-slate-300 hover:text-white'
                          }`}
                        >
                          {s.id}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label="Cabin mood lighting"
                        value={cabinMood}
                        onChange={(e) => {
                          const m = e.target.value as CabinMood;
                          setCabinMood(m);
                          intCtrlRef.current?.setCabinMood(m);
                        }}
                        className="rounded-md border border-white/10 bg-[#111B2E] px-2.5 py-1 text-xs text-slate-200"
                      >
                        <option value="daylight">Cabin Light: Daylight</option>
                        <option value="sunset">Cabin Light: Amber Sunset</option>
                        <option value="starlight">Cabin Light: Starlight Sleep</option>
                      </select>

                      <select
                        aria-label="Simulated window vista"
                        value={windowVista}
                        onChange={(e) => {
                          const v = e.target.value as WindowVista;
                          setWindowVista(v);
                          intCtrlRef.current?.setWindowVista(v);
                        }}
                        className="rounded-md border border-white/10 bg-[#111B2E] px-2.5 py-1 text-xs text-slate-200"
                      >
                        <option value="clouds">Window Vista: Cloud Deck</option>
                        <option value="sunset-ocean">Window Vista: Ocean Sunset</option>
                        <option value="night-city">Window Vista: Night Metropolis</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== TAB 3: AIRCRAFT COLLECTION ==================== */}
      {subTab === 'collection' && (
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="font-display text-3xl font-semibold tracking-tight text-white">
                Aircraft Collection
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-400">
                Reference profiles across commercial, regional, private, cargo, turboprop, and historical supersonic aviation. Specifications reflect published manufacturer reference figures.
              </p>
            </div>
          </div>

          {/* Category Filter */}
          <div className="mt-8 flex flex-wrap gap-2">
            {fleetCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFleetCategory(cat)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  fleetCategory === cat
                    ? 'bg-sky-400 text-slate-950'
                    : 'border border-white/10 bg-[#0B1220] text-slate-300 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Fleet Grid */}
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {filteredFleet.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#0B1220] p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                    <span>{item.manufacturer}</span>
                    <span className="text-sky-300">{item.category}</span>
                  </div>
                  <h2 className="mt-1.5 font-display text-xl font-semibold text-white">
                    {item.model}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    {item.description}
                  </p>

                  <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-white/10 pt-4 text-xs sm:grid-cols-3">
                    <div>
                      <dt className="text-slate-500">Range</dt>
                      <dd className="mt-0.5 font-mono-tabular font-medium text-white">
                        {item.specs.range}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Cruise</dt>
                      <dd className="mt-0.5 font-mono-tabular font-medium text-white">
                        {item.specs.cruiseSpeed}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Capacity</dt>
                      <dd className="mt-0.5 font-mono-tabular font-medium text-white">
                        {item.specs.capacity}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Length</dt>
                      <dd className="mt-0.5 font-mono-tabular font-medium text-white">
                        {item.specs.length}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Wingspan</dt>
                      <dd className="mt-0.5 font-mono-tabular font-medium text-white">
                        {item.specs.wingspan}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/10 pt-4">
                  <span className="text-xs text-amber-300">{item.highlight}</span>
                  <button
                    type="button"
                    onClick={() => handleInspectFleetItem(item)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-sky-400 px-3.5 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-300 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Inspect 3D Airframe</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
