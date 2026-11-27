import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Compass, Globe, Plane, Navigation } from 'lucide-react';
import type { HeroSceneController } from '../three/heroFlightEngine';
import { QualityPreference } from '../three/webglUtils';
import { DESTINATIONS, EXPERIENCE_CATEGORIES } from '../data/destinations';
import { AppView } from '../types/navigation';
import { DestinationVisual } from '../components/DestinationVisual';
import heroFallbackImg from '../assets/images/hero_aerial_jet_1795792400467.jpg';

interface HomeViewProps {
  quality: QualityPreference;
  onNavigate: (view: AppView) => void;
  onOpenDestination: (destId: string) => void;
}

const HERO_FALLBACK_IMG = heroFallbackImg;

export function HomeView({ quality, onNavigate, onOpenDestination }: HomeViewProps) {
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<HeroSceneController | null>(null);
  const [canvasReady, setCanvasReady] = useState(false);
  const [heroImgError, setHeroImgError] = useState(false);

  // Dynamically load Three.js Hero scene after initial paint so entry JS bundle stays ultra-light
  useEffect(() => {
    let cancelled = false;
    let idleHandle: ReturnType<typeof setTimeout> | number = 0;
    let observer: IntersectionObserver | null = null;

    const bootHero3D = async () => {
      if (cancelled || !mountRef.current) return;
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const saveData = Boolean(
        (navigator as unknown as { connection?: { saveData?: boolean } }).connection?.saveData
      );
      if (prefersReduced || saveData || quality === 'reduced') {
        return;
      }

      const [{ isWebGLAvailable }, { mountHeroFlightScene }] = await Promise.all([
        import('../three/webglUtils'),
        import('../three/heroFlightEngine')
      ]);

      if (cancelled || !mountRef.current || !isWebGLAvailable()) return;

      const ctrl = mountHeroFlightScene(mountRef.current, quality, () => {
        if (!cancelled) setCanvasReady(true);
      });
      controllerRef.current = ctrl;

      if (heroSectionRef.current && 'IntersectionObserver' in window) {
        observer = new IntersectionObserver(
          (entries) => {
            const visible = entries[0]?.isIntersecting ?? true;
            ctrl.setPaused(!visible);
          },
          { threshold: 0.05 }
        );
        observer.observe(heroSectionRef.current);
      }
    };

    const requestIdle = (
      window as Window & {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      }
    ).requestIdleCallback;
    const cancelIdle = (
      window as Window & {
        cancelIdleCallback?: (id: number) => void;
      }
    ).cancelIdleCallback;

    if (typeof requestIdle === 'function') {
      idleHandle = requestIdle(() => void bootHero3D(), { timeout: 350 });
    } else {
      idleHandle = globalThis.setTimeout(() => void bootHero3D(), 80);
    }

    return () => {
      cancelled = true;
      if (typeof cancelIdle === 'function') {
        cancelIdle(idleHandle as number);
      } else {
        globalThis.clearTimeout(idleHandle);
      }
      observer?.disconnect();
      controllerRef.current?.dispose();
      controllerRef.current = null;
      setCanvasReady(false);
    };
  }, [quality]);

  const featuredDestinations = ['nairobi', 'tokyo', 'paris', 'rio']
    .map((id) => DESTINATIONS.find((d) => d.id === id))
    .filter((d): d is NonNullable<typeof d> => Boolean(d));

  return (
    <div>
      {/* 1. CINEMATIC HERO */}
      <section
        ref={heroSectionRef}
        className="relative flex min-h-screen items-end overflow-hidden bg-[#060B14] pt-16"
      >
        {/* Instant Photographic Fallback / Preloaded First-Paint Layer */}
        {!heroImgError && (
          <img
            src={HERO_FALLBACK_IMG}
            alt="Twin-aisle commercial aircraft cruising above sunlit clouds"
            referrerPolicy="no-referrer"
            fetchPriority="high"
            decoding="async"
            onError={() => setHeroImgError(true)}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
              canvasReady ? 'opacity-0 pointer-events-none' : 'opacity-100'
            }`}
          />
        )}

        {/* Isolated Deferred WebGL Mount Container */}
        <div
          ref={mountRef}
          aria-label="Interactive 3D cruising passenger aircraft above sunlit clouds"
          className="absolute inset-0 h-full w-full"
        />

        {/* Measured Contrast Scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060B14] via-[#060B14]/45 to-transparent"
        />

        {/* Semantic Foreground Content */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-14 pt-28 sm:px-6 lg:px-8 lg:pb-20">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-widest text-sky-300 uppercase">
              The world is waiting · Step aboard
            </p>
            <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-white sm:text-6xl [text-wrap:balance]">
              THE WORLD IS YOURS TO EXPLORE.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Inspect a sculpted commercial twin-jet inside and out, experience every phase of flight from gate pushback to touchdown, and chart routes across a 3D globe.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('aircraft')}
                className="inline-flex items-center gap-2.5 rounded-lg bg-sky-400 px-6 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-300 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>EXPLORE THE EXPERIENCE</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('planner')}
                className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-[#0B1220]/90 px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-white/40 hover:bg-[#111B2E] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>PLAN YOUR JOURNEY</span>
              </button>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-2 gap-6 border-t border-white/10 pt-6 sm:grid-cols-4">
            <div>
              <p className="text-xs text-slate-400">Cruising Altitude</p>
              <p className="mt-1 font-mono-tabular text-lg font-medium text-white">38,000 ft</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Transonic Cruise</p>
              <p className="mt-1 font-mono-tabular text-lg font-medium text-white">Mach 0.85</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Global Destinations</p>
              <p className="mt-1 font-mono-tabular text-lg font-medium text-white">15 Cities · 7 Regions</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Flight Experience</p>
              <p className="mt-1 font-mono-tabular text-lg font-medium text-white">11 Interactive Stages</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FOUR CORE EXPERIENCES PORTAL */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Step inside the world of flight
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-400">
              Move effortlessly between interactive 3D engineering inspection, cabin exploration, full-flight cinema, and global route discovery.
            </p>
          </div>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[
            {
              view: 'aircraft' as AppView,
              icon: Plane,
              title: '3D Aircraft & Cabin',
              subtitle: 'Exterior hotspots, custom liveries, flight deck instruments, and First-to-Economy seating.',
              action: 'Inspect Aircraft'
            },
            {
              view: 'flight' as AppView,
              icon: Navigation,
              title: 'Experience a Flight',
              subtitle: 'Eleven continuous stages from gate boarding and runway takeoff to high-altitude cruise and landing.',
              action: 'Board Flight'
            },
            {
              view: 'world' as AppView,
              icon: Globe,
              title: 'Interactive 3D Globe',
              subtitle: 'Rotate the Earth, measure great-circle distances, and animate arcs between 15 global hubs.',
              action: 'Explore Globe'
            },
            {
              view: 'airport' as AppView,
              icon: Compass,
              title: 'Airport Journey',
              subtitle: 'Walk through check-in concourses, automated baggage drops, departure lounges, and jetbridges.',
              action: 'Tour Terminal'
            }
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => onNavigate(item.view)}
                className="group flex flex-col justify-between rounded-xl border border-white/10 bg-[#0B1220] p-6 text-left transition-colors hover:border-sky-400/50 hover:bg-[#0F192D] cursor-pointer"
              >
                <div>
                  <Icon className="h-5 w-5 text-sky-400" aria-hidden="true" />
                  <h3 className="mt-5 font-display text-lg font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    {item.subtitle}
                  </p>
                </div>
                <span className="mt-6 inline-flex items-center gap-2 text-xs font-semibold text-sky-300 group-hover:text-sky-200">
                  <span>{item.action}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. FEATURED DESTINATIONS EDITORIAL GRID */}
      <section className="border-t border-white/10 bg-[#080E1A]">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Featured global horizons
              </h2>
              <p className="mt-2 max-w-xl text-sm text-slate-400">
                Select any city to inspect landmarks, seasonal rhythms, and plan great-circle flight paths.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('destinations')}
              className="inline-flex items-center gap-2 text-sm font-medium text-sky-300 hover:text-sky-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>View all 15 destinations</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredDestinations.map((dest) => (
              <button
                key={dest.id}
                type="button"
                onClick={() => onOpenDestination(dest.id)}
                className="group overflow-hidden rounded-xl border border-white/10 bg-[#0B1220] text-left transition-colors hover:border-sky-400/50 cursor-pointer"
              >
                <DestinationVisual destination={dest} />
                <div className="p-5">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span className="font-mono-tabular text-sky-300">{dest.airportCode}</span>
                    <span aria-hidden="true">·</span>
                    <span>{dest.region}</span>
                  </div>
                  <h3 className="mt-1.5 font-display text-lg font-semibold text-white">
                    {dest.city}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400 line-clamp-2">
                    {dest.tagline}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 4. TRAVEL EXPERIENCES & AVIATION INSIGHTS */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl [text-wrap:balance]">
              Curated journeys by atmosphere and landscape
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Whether tracing volcanic North Atlantic fjords, East African highland savannas, or dusk approaches into Tokyo Bay, every route opens a distinct chapter.
            </p>
            <div className="mt-8 space-y-4 border-t border-white/10 pt-6">
              <div>
                <p className="font-mono-tabular text-sm font-semibold text-amber-400">6,000 – 8,000 ft</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  Modern composite wide-body cabins maintain lower equivalent cabin pressure altitudes to ease long-haul fatigue.
                </p>
              </div>
              <div>
                <p className="font-mono-tabular text-sm font-semibold text-sky-300">3% – 5% Drag Savings</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  Blended winglets and raked wingtips diffuse high-pressure wingtip vortices during climb and cruise.
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {EXPERIENCE_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onOpenDestination(cat.featuredDestinationId)}
                className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#0B1220] p-5 text-left transition-colors hover:border-amber-400/50 hover:bg-[#10192D] cursor-pointer"
              >
                <div>
                  <h3 className="font-display text-base font-semibold text-white">
                    {cat.id}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                    {cat.subtitle}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-amber-300">
                  <span>Explore destination</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
