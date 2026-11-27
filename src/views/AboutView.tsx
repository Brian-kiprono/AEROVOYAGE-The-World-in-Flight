import { AppView } from '../types/navigation';

interface AboutViewProps {
  onNavigate: (view: AppView) => void;
}

export function AboutView({ onNavigate }: AboutViewProps) {
  return (
    <div className="min-h-screen bg-[#060B14] pt-16">
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="text-xs font-medium tracking-widest text-sky-300 uppercase">
          About AEROVOYAGE
        </p>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
          The world is waiting. Step aboard.
        </h1>
        <p className="mt-5 text-base leading-relaxed text-slate-300">
          AEROVOYAGE is an independent interactive aviation and global travel showcase engineered to bring together 3D aircraft inspection, cabin exploration, a continuous 11-stage flight experience, and global route visualization inside one responsive web application.
        </p>

        <div className="mt-12 grid gap-8 border-t border-white/10 pt-10 sm:grid-cols-2">
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              3D Architecture & Procedural Craft
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              All interactive 3D scenes—the multi-part commercial twin-jet, cutaway cockpit and passenger cabins, runway airport sequence, and Earth globe—are built procedurally with Three.js PBR materials, studio IBL lighting, and zero external 3D asset network dependencies for instant loading and predictable performance.
            </p>
          </div>

          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              Honest Simulation Disclosures
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Flight paths use genuine Haversine great-circle calculations between real airport coordinates, while schedules, ticket estimates, weather environments, and flight stages are clearly labeled illustrative demonstrations—never live airline operations or reservations.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap gap-4 border-t border-white/10 pt-8">
          <button
            type="button"
            onClick={() => onNavigate('aircraft')}
            className="rounded-lg bg-sky-400 px-5 py-2.5 text-xs font-semibold text-slate-950 hover:bg-sky-300 cursor-pointer"
          >
            Inspect 3D Aircraft
          </button>
          <button
            type="button"
            onClick={() => onNavigate('world')}
            className="rounded-lg border border-white/15 px-5 py-2.5 text-xs font-semibold text-white hover:border-white/35 cursor-pointer"
          >
            Explore 3D Globe
          </button>
        </div>
      </div>
    </div>
  );
}
