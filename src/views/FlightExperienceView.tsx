import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX
} from 'lucide-react';
import {
  FLIGHT_STAGES,
  FlightCameraView,
  FlightExperienceController,
  FlightTelemetry,
  mountFlightExperienceScene,
  WeatherAtmosphere
} from '../three/flightExperienceEngine';
import { isWebGLAvailable, QualityPreference } from '../three/webglUtils';
import { FlightAudioEngine } from '../utils/flightAudio';

interface FlightExperienceViewProps {
  quality: QualityPreference;
}

const CAMERA_VIEWS: { id: FlightCameraView; label: string }[] = [
  { id: 'tracking', label: 'Tracking' },
  { id: 'front', label: 'Front' },
  { id: 'side', label: 'Side' },
  { id: 'wing', label: 'Wing View' },
  { id: 'window', label: 'Window Seat' },
  { id: 'cockpit', label: 'Cockpit' },
  { id: 'aerial', label: 'Aerial Orbit' }
];

const WEATHER_OPTIONS: { id: WeatherAtmosphere; label: string }[] = [
  { id: 'daylight', label: 'Clear Daylight' },
  { id: 'sunset', label: 'Golden Sunset' },
  { id: 'twilight', label: 'Twilight' },
  { id: 'overcast', label: 'Cloud Overcast' }
];

export function FlightExperienceView({ quality }: FlightExperienceViewProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const ctrlRef = useRef<FlightExperienceController | null>(null);
  const audioRef = useRef<FlightAudioEngine | null>(null);

  const [webglSupported] = useState(() => isWebGLAvailable());
  const [stageIndex, setStageIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [cameraView, setCameraView] = useState<FlightCameraView>('tracking');
  const [weather, setWeather] = useState<WeatherAtmosphere>('sunset');
  const [soundOn, setSoundOn] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [telemetry, setTelemetry] = useState<FlightTelemetry>({
    altitudeFt: 0,
    airspeedKts: 0,
    throttlePct: 5,
    stageIndex: 0
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'h' && document.activeElement?.tagName !== 'INPUT') {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!webglSupported || !mountRef.current) return;
    const audio = new FlightAudioEngine();
    audioRef.current = audio;

    const ctrl = mountFlightExperienceScene(mountRef.current, {
      quality,
      onTelemetry: (t) => {
        setTelemetry(t);
        audio.setThrottle(t.throttlePct / 100);
      },
      onStageChange: (idx) => {
        setStageIndex(idx);
        audio.playCabinChime();
      }
    });
    ctrlRef.current = ctrl;
    ctrl.setWeather(weather);
    ctrl.setCameraView(cameraView);
    ctrl.setPlaying(isPlaying);

    return () => {
      ctrl.dispose();
      ctrlRef.current = null;
      audio.dispose();
      audioRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quality, webglSupported]);

  const currentStage = FLIGHT_STAGES[stageIndex];

  const handleTogglePlay = () => {
    const next = !isPlaying;
    setIsPlaying(next);
    ctrlRef.current?.setPlaying(next);
  };

  const handleSelectStage = (idx: number) => {
    setStageIndex(idx);
    ctrlRef.current?.setStage(idx);
  };

  const handleToggleSound = () => {
    if (!audioRef.current) return;
    if (!soundOn) {
      audioRef.current.start();
      audioRef.current.setThrottle(telemetry.throttlePct / 100);
      setSoundOn(true);
    } else {
      audioRef.current.setMuted(true);
      setSoundOn(false);
    }
  };

  const handleRestart = () => {
    setStageIndex(0);
    setIsPlaying(true);
    ctrlRef.current?.restart();
  };

  return (
    <div className="relative h-screen min-h-[600px] w-full overflow-hidden bg-[#060B14] pt-16">
      {webglSupported ? (
        <div ref={mountRef} className="absolute inset-0 h-full w-full" />
      ) : (
        <div className="flex h-full items-center justify-center p-8 text-center">
          <p className="text-sm text-slate-400">
            WebGL is unavailable in this browser for the 3D flight simulation.
          </p>
        </div>
      )}

      {/* Top-Left Flight Stage & Telemetry HUD */}
      <div className="pointer-events-none absolute top-20 left-4 z-20 max-w-sm">
        <div className="pointer-events-auto rounded-xl border border-white/10 bg-[#0B1220]/92 p-4">
          <div className="flex items-center justify-between gap-4 text-[11px] text-slate-400">
            <span>Simulated Flight Sequence</span>
            <span className="font-mono-tabular text-sky-300">{currentStage.phase}</span>
          </div>
          <h1 className="mt-1 font-display text-lg font-semibold text-white">
            {currentStage.title}
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
            {currentStage.description}
          </p>

          <dl className="mt-3 grid grid-cols-3 gap-3 border-t border-white/10 pt-3 text-xs">
            <div>
              <dt className="text-[11px] text-slate-500">Altitude</dt>
              <dd className="font-mono-tabular font-medium text-white">
                {telemetry.altitudeFt.toLocaleString()} ft
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-slate-500">Airspeed</dt>
              <dd className="font-mono-tabular font-medium text-white">
                {telemetry.airspeedKts} kts
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-slate-500">Thrust</dt>
              <dd className="font-mono-tabular font-medium text-amber-300">
                {telemetry.throttlePct}%
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Collapsible Bottom Flight Control Dock */}
      <div className="pointer-events-none fixed bottom-4 left-1/2 z-30 w-[min(980px,95vw)] -translate-x-1/2">
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setDockCollapsed((p) => !p)}
            className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 border-white/10 bg-[#0B1220]/95 px-3 py-1 text-[11px] font-medium text-slate-300 hover:text-white cursor-pointer"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" />
                <span>Show Flight Deck Controls</span>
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
              {/* 11-Stage Progress Scrubber */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {FLIGHT_STAGES.map((st) => {
                  const active = st.index === stageIndex;
                  const passed = st.index < stageIndex;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => handleSelectStage(st.index)}
                      title={st.title}
                      className={`shrink-0 rounded-md px-2.5 py-1 font-mono-tabular text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-sky-400 text-slate-950'
                          : passed
                            ? 'bg-sky-400/20 text-sky-200 hover:bg-sky-400/30'
                            : 'bg-[#111B2E] text-slate-400 hover:text-white'
                      }`}
                    >
                      {String(st.index + 1).padStart(2, '0')}
                    </button>
                  );
                })}
              </div>

              {/* Playback + Camera Views + Weather + Audio */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-2.5">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    className="inline-flex items-center gap-1.5 rounded-md bg-sky-400 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-sky-300 whitespace-nowrap cursor-pointer"
                  >
                    {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    <span>{isPlaying ? 'Pause' : 'Play'}</span>
                  </button>

                  <button
                    type="button"
                    aria-label="Previous flight stage"
                    disabled={stageIndex === 0}
                    onClick={() => handleSelectStage(Math.max(0, stageIndex - 1))}
                    className="rounded-md border border-white/10 bg-[#111B2E] p-1.5 text-slate-200 hover:text-white disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    aria-label="Next flight stage"
                    disabled={stageIndex === FLIGHT_STAGES.length - 1}
                    onClick={() =>
                      handleSelectStage(Math.min(FLIGHT_STAGES.length - 1, stageIndex + 1))
                    }
                    className="rounded-md border border-white/10 bg-[#111B2E] p-1.5 text-slate-200 hover:text-white disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={handleRestart}
                    className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-[#111B2E] px-2.5 py-1.5 text-xs text-slate-300 hover:text-white whitespace-nowrap cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Restart</span>
                  </button>
                </div>

                {/* Camera Perspectives */}
                <div className="flex flex-wrap items-center gap-1">
                  {CAMERA_VIEWS.map((cam) => (
                    <button
                      key={cam.id}
                      type="button"
                      onClick={() => {
                        setCameraView(cam.id);
                        ctrlRef.current?.setCameraView(cam.id);
                      }}
                      className={`rounded-md px-2 py-1 text-[11px] font-medium whitespace-nowrap cursor-pointer ${
                        cameraView === cam.id
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-[#111B2E] text-slate-300 hover:text-white'
                      }`}
                    >
                      {cam.label}
                    </button>
                  ))}
                </div>

                {/* Weather & Sound Controls */}
                <div className="flex items-center gap-2">
                  <select
                    aria-label="Simulated weather atmosphere"
                    value={weather}
                    onChange={(e) => {
                      const w = e.target.value as WeatherAtmosphere;
                      setWeather(w);
                      ctrlRef.current?.setWeather(w);
                    }}
                    className="rounded-md border border-white/10 bg-[#111B2E] px-2.5 py-1.5 text-xs text-slate-200"
                  >
                    {WEATHER_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={handleToggleSound}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer ${
                      soundOn
                        ? 'border-sky-400 bg-sky-400/20 text-sky-200'
                        : 'border-white/10 bg-[#111B2E] text-slate-300 hover:text-white'
                    }`}
                  >
                    {soundOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                    <span>{soundOn ? 'Sound On' : 'Muted'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
