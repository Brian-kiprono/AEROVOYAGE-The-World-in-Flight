import { useState } from 'react';
import { Compass } from 'lucide-react';
import { Destination } from '../data/destinations';

interface DestinationVisualProps {
  destination: Destination;
  className?: string;
  aspectClass?: string;
  priority?: boolean;
}

export function DestinationVisual({
  destination,
  className = '',
  aspectClass = 'aspect-[4/3]',
  priority = false
}: DestinationVisualProps) {
  const [imgError, setImgError] = useState(false);
  const showPhoto = Boolean(destination.image) && !imgError;

  return (
    <div
      className={`relative overflow-hidden bg-slate-900 ${aspectClass} ${className}`}
    >
      {showPhoto ? (
        <img
          src={destination.image}
          alt={`${destination.city}, ${destination.country} aerial travel view`}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      ) : (
        <div
          className={`flex h-full w-full flex-col justify-between bg-gradient-to-br ${destination.accentGradient} p-5`}
        >
          {/* Bespoke Aviation Cartography Fallback / Elevation Vista */}
          <svg
            aria-hidden="true"
            viewBox="0 0 400 260"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id={`grad-${destination.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#060b14" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M0 190 Q 70 155, 130 175 T 260 145 T 400 170 L 400 260 L 0 260 Z"
              fill={`url(#grad-${destination.id})`}
            />
            <path
              d="M0 190 Q 70 155, 130 175 T 260 145 T 400 170"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="1.2"
              strokeOpacity="0.45"
            />
            <path
              d="M0 218 Q 110 190, 210 205 T 400 192"
              fill="none"
              stroke="#fbbf24"
              strokeWidth="1"
              strokeOpacity="0.35"
            />
            <circle cx="315" cy="70" r="34" fill="none" stroke="#94a3b8" strokeOpacity="0.25" strokeDasharray="3 4" />
            <circle cx="315" cy="70" r="3" fill="#fbbf24" fillOpacity="0.8" />
          </svg>

          <div className="relative z-10 flex items-center justify-between text-xs text-slate-300">
            <span className="font-mono-tabular tracking-wider text-sky-300">
              {destination.airportCode}
            </span>
            <Compass className="h-4 w-4 text-slate-400" aria-hidden="true" />
          </div>

          <div className="relative z-10">
            <p className="font-mono-tabular text-[11px] text-slate-400">
              {destination.lat.toFixed(2)}° / {destination.lng.toFixed(2)}°
            </p>
            <p className="mt-1 font-display text-xl font-semibold text-white">
              {destination.city}
            </p>
            <p className="text-xs text-slate-300">{destination.country}</p>
          </div>
        </div>
      )}
    </div>
  );
}
