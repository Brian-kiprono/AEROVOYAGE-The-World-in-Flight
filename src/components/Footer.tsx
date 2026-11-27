import { AppView } from '../types/navigation';
import { QualityPreference } from '../three/webglUtils';

interface FooterProps {
  onNavigate: (view: AppView) => void;
  quality: QualityPreference;
  onQualityChange: (q: QualityPreference) => void;
}

export function Footer({ onNavigate, quality, onQualityChange }: FooterProps) {
  return (
    <footer className="border-t border-white/10 bg-[#060B14] text-slate-400">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-12 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div>
          <p className="font-display text-base font-semibold tracking-wider text-white">
            AEROVOYAGE
          </p>
          <p className="mt-2 max-w-md text-xs leading-relaxed text-slate-400">
            Independent interactive aviation and global travel showcase. Routes, schedules, and atmospheric flight stages are simulated demonstrations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium">
          <button
            type="button"
            onClick={() => onNavigate('aircraft')}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Aircraft
          </button>
          <button
            type="button"
            onClick={() => onNavigate('flight')}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Flight
          </button>
          <button
            type="button"
            onClick={() => onNavigate('world')}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            World Globe
          </button>
          <button
            type="button"
            onClick={() => onNavigate('destinations')}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Destinations
          </button>
          <button
            type="button"
            onClick={() => onNavigate('airport')}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Airport
          </button>
          <button
            type="button"
            onClick={() => onNavigate('planner')}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Planner
          </button>
          <button
            type="button"
            onClick={() => onNavigate('about')}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            About
          </button>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className="text-slate-500 whitespace-nowrap">3D Quality</span>
          <div className="inline-flex rounded-lg border border-white/10 bg-[#0B1220] p-0.5">
            {(['auto', 'high', 'reduced'] as QualityPreference[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => onQualityChange(mode)}
                className={`rounded-md px-2.5 py-1 capitalize transition-colors whitespace-nowrap cursor-pointer ${
                  quality === mode
                    ? 'bg-sky-400/20 text-sky-300'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
