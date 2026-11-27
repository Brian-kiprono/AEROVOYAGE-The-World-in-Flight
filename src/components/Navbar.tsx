import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AppView } from '../types/navigation';

interface NavbarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
}

const PRIMARY_NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'aircraft', label: 'Aircraft' },
  { id: 'flight', label: 'Flight' },
  { id: 'destinations', label: 'Destinations' },
  { id: 'world', label: 'World' },
  { id: 'airport', label: 'Airport' }
];

const MOBILE_ALL_ITEMS: { id: AppView; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'aircraft', label: 'Aircraft' },
  { id: 'flight', label: 'Experience a Flight' },
  { id: 'destinations', label: 'Destinations' },
  { id: 'world', label: 'Explore the World' },
  { id: 'airport', label: 'Airport Journey' },
  { id: 'planner', label: 'Travel Planner' },
  { id: 'about', label: 'About' }
];

export function Navbar({ activeView, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (view: AppView) => {
    setMobileOpen(false);
    onNavigate(view);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-white/10 bg-[#060B14]/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="font-display text-lg font-semibold tracking-wider text-white transition-colors hover:text-sky-300 whitespace-nowrap shrink-0 cursor-pointer"
        >
          AEROVOYAGE
        </button>

        {/* Zone 2: Clean Single-Line Nav Links */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
          {PRIMARY_NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive ? 'text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-sky-400"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleSelect('planner')}
            className={`hidden sm:inline-flex items-center justify-center rounded-lg px-4 py-2 text-xs font-semibold tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'planner'
                ? 'bg-amber-400 text-slate-950'
                : 'bg-sky-400 text-slate-950 hover:bg-sky-300'
            }`}
          >
            Plan Journey
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/10 text-slate-200 hover:bg-white/5 md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-white/10 bg-[#060B14] px-4 py-4 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {MOBILE_ALL_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`flex min-h-11 items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-sky-400/15 text-sky-300'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && <span className="text-xs text-sky-400">Active</span>}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
