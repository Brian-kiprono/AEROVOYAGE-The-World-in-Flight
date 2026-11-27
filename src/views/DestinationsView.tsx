import { useMemo, useState } from 'react';
import { ArrowRight, Bookmark, Check, Compass, Globe, X } from 'lucide-react';
import {
  calculateGreatCircleDistanceKm,
  DESTINATION_REGIONS,
  DESTINATIONS,
  Destination,
  estimateIllustrativeDuration,
  EXPERIENCE_CATEGORIES,
  ExperienceCategory,
  Region
} from '../data/destinations';
import { DestinationVisual } from '../components/DestinationVisual';

interface DestinationsViewProps {
  selectedDestId: string | null;
  favoriteIds: string[];
  onToggleFavorite: (destId: string) => void;
  onSelectDestId: (destId: string | null) => void;
  onViewOnGlobe: (destId: string) => void;
  onPlanToDestination: (destId: string) => void;
}

export function DestinationsView({
  selectedDestId,
  favoriteIds,
  onToggleFavorite,
  onSelectDestId,
  onViewOnGlobe,
  onPlanToDestination
}: DestinationsViewProps) {
  const [regionFilter, setRegionFilter] = useState<'All' | Region>('All');
  const [expFilter, setExpFilter] = useState<'All' | ExperienceCategory>('All');
  const [compareIds, setCompareIds] = useState<string[]>(['nairobi', 'tokyo']);

  const filteredDestinations = useMemo(() => {
    return DESTINATIONS.filter((d) => {
      const regionOk = regionFilter === 'All' || d.region === regionFilter;
      const expOk = expFilter === 'All' || d.experiences.includes(expFilter);
      return regionOk && expOk;
    });
  }, [regionFilter, expFilter]);

  const activeDetail: Destination | null = useMemo(
    () => (selectedDestId ? DESTINATIONS.find((d) => d.id === selectedDestId) ?? null : null),
    [selectedDestId]
  );

  const comparePair = useMemo(() => {
    const a = DESTINATIONS.find((d) => d.id === compareIds[0]) ?? null;
    const b = DESTINATIONS.find((d) => d.id === compareIds[1]) ?? null;
    if (!a || !b) return null;
    const distanceKm = calculateGreatCircleDistanceKm(a, b);
    const duration = estimateIllustrativeDuration(distanceKm);
    return { a, b, distanceKm, duration };
  }, [compareIds]);

  const handleToggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  return (
    <div className="min-h-screen bg-[#060B14] pt-16">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Global Destinations & Experiences
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
              Fifteen curated cities across seven regions. Inspect landmarks, save stops to your Journey Journal, compare pairs side by side, or launch directly onto the 3D globe.
            </p>
          </div>
          <p className="font-mono-tabular text-xs text-slate-400">
            Showing {filteredDestinations.length} of {DESTINATIONS.length} destinations
          </p>
        </div>

        {/* Region Filter Tabs */}
        <div className="mt-8 flex flex-wrap gap-2">
          {DESTINATION_REGIONS.map((reg) => (
            <button
              key={reg}
              type="button"
              onClick={() => setRegionFilter(reg)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                regionFilter === reg
                  ? 'bg-sky-400 text-slate-950'
                  : 'border border-white/10 bg-[#0B1220] text-slate-300 hover:text-white'
              }`}
            >
              {reg}
            </button>
          ))}
        </div>

        {/* Travel Experience Filter */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-500">Experience:</span>
          <button
            type="button"
            onClick={() => setExpFilter('All')}
            className={`rounded-md px-2.5 py-1 text-xs cursor-pointer ${
              expFilter === 'All'
                ? 'bg-amber-400/20 text-amber-300'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            All Styles
          </button>
          {EXPERIENCE_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setExpFilter(cat.id)}
              className={`rounded-md px-2.5 py-1 text-xs cursor-pointer ${
                expFilter === cat.id
                  ? 'bg-amber-400/20 text-amber-300'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {cat.id}
            </button>
          ))}
        </div>

        {/* Destination Comparison Strip */}
        {comparePair && (
          <div className="mt-8 rounded-xl border border-white/10 bg-[#0B1220] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Compass className="h-4 w-4 text-sky-400" aria-hidden="true" />
                <h2 className="font-display text-sm font-semibold text-white">
                  Destination Comparison
                </h2>
              </div>
              <div className="font-mono-tabular text-xs text-sky-300">
                Great-Circle Separation: {comparePair.distanceKm.toLocaleString()} km · Est.{' '}
                {comparePair.duration.label}
              </div>
            </div>

            <div className="mt-4 grid gap-6 md:grid-cols-2">
              {[comparePair.a, comparePair.b].map((item) => (
                <div key={item.id} className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-mono-tabular text-xs text-sky-300">
                      {item.airportCode} · {item.timeZone}
                    </p>
                    <p className="mt-0.5 font-display text-base font-semibold text-white">
                      {item.city}, {item.country}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {item.climate} · Best: {item.bestSeason}
                    </p>
                    <p className="mt-1 text-xs text-slate-300">
                      Landmarks: {item.landmarks.slice(0, 3).join(' · ')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleCompare(item.id)}
                    aria-label={`Remove ${item.city} from comparison`}
                    className="rounded p-1 text-slate-400 hover:bg-white/5 hover:text-white cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Destinations Grid */}
        {filteredDestinations.length === 0 ? (
          <div className="mt-12 rounded-xl border border-white/10 bg-[#0B1220] p-10 text-center">
            <p className="text-sm text-slate-300">
              No destinations match both filters. Try resetting to All regions or styles.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredDestinations.map((dest) => {
              const isFav = favoriteIds.includes(dest.id);
              const isCompared = compareIds.includes(dest.id);
              return (
                <div
                  key={dest.id}
                  className="group flex flex-col justify-between overflow-hidden rounded-xl border border-white/10 bg-[#0B1220] transition-colors hover:border-sky-400/50"
                >
                  <button
                    type="button"
                    onClick={() => onSelectDestId(dest.id)}
                    className="text-left cursor-pointer"
                  >
                    <DestinationVisual destination={dest} />
                    <div className="p-5 pb-3">
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <span className="font-mono-tabular text-sky-300">{dest.airportCode}</span>
                        <span aria-hidden="true">·</span>
                        <span>{dest.region}</span>
                        <span aria-hidden="true">·</span>
                        <span>{dest.bestSeason}</span>
                      </div>
                      <h2 className="mt-1.5 font-display text-xl font-semibold text-white">
                        {dest.city}, <span className="font-normal text-slate-300">{dest.country}</span>
                      </h2>
                      <p className="mt-2 text-xs leading-relaxed text-slate-400">
                        {dest.tagline}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center justify-between border-t border-white/10 px-5 py-3 text-xs">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(dest.id)}
                        className={`inline-flex items-center gap-1 cursor-pointer ${
                          isFav ? 'text-amber-300' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <Bookmark className="h-3.5 w-3.5" />
                        <span>{isFav ? 'Saved' : 'Save'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleCompare(dest.id)}
                        className={`inline-flex items-center gap-1 cursor-pointer ${
                          isCompared ? 'text-sky-300' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {isCompared && <Check className="h-3 w-3" />}
                        <span>{isCompared ? 'Comparing' : 'Compare'}</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectDestId(dest.id)}
                      className="inline-flex items-center gap-1 font-medium text-sky-300 hover:text-sky-200 cursor-pointer"
                    >
                      <span>Details</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Destination Detail Lightbox / Drawer */}
      {activeDetail && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${activeDetail.city} destination details`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/15 bg-[#0B1220]">
            <div className="relative">
              <DestinationVisual destination={activeDetail} aspectClass="aspect-[16/9]" priority />
              <button
                type="button"
                aria-label="Close destination detail"
                onClick={() => onSelectDestId(null)}
                className="absolute top-4 right-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#060B14]/90 text-white hover:bg-[#060B14] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <span className="font-mono-tabular text-sky-300">{activeDetail.airportCode}</span>
                <span aria-hidden="true">·</span>
                <span>{activeDetail.airportName}</span>
                <span aria-hidden="true">·</span>
                <span>{activeDetail.timeZone}</span>
              </div>

              <h2 className="mt-2 font-display text-2xl font-semibold text-white sm:text-3xl">
                {activeDetail.city}, {activeDetail.country}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                {activeDetail.summary}
              </p>

              <div className="mt-6 grid gap-6 border-t border-white/10 pt-6 sm:grid-cols-2">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Notable Highlights
                  </h3>
                  <ul className="mt-2.5 space-y-2 text-sm text-slate-300">
                    {activeDetail.highlights.map((h) => (
                      <li key={h}>· {h}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Landmarks & Experiences
                  </h3>
                  <p className="mt-2.5 text-sm text-slate-300">
                    {activeDetail.landmarks.join(' · ')}
                  </p>
                  <p className="mt-3 text-xs text-slate-400">
                    Styles: {activeDetail.experiences.join(' · ')}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Climate: {activeDetail.climate}
                  </p>
                </div>
              </div>

              {activeDetail.galleryNotes.length > 0 && (
                <div className="mt-6 grid gap-3 border-t border-white/10 pt-5 sm:grid-cols-2">
                  {activeDetail.galleryNotes.map((note) => (
                    <div key={note.title} className="rounded-lg border border-white/10 bg-[#111B2E] p-3.5">
                      <p className="text-xs font-semibold text-white">{note.title}</p>
                      <p className="mt-1 text-xs text-slate-400">{note.caption}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
                <button
                  type="button"
                  onClick={() => onToggleFavorite(activeDetail.id)}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2 text-xs font-semibold text-slate-200 hover:text-white cursor-pointer"
                >
                  <Bookmark className="h-4 w-4 text-amber-300" />
                  <span>
                    {favoriteIds.includes(activeDetail.id)
                      ? 'Saved in Journey Journal'
                      : 'Save to Journey Journal'}
                  </span>
                </button>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      const id = activeDetail.id;
                      onSelectDestId(null);
                      onViewOnGlobe(id);
                    }}
                    className="inline-flex items-center gap-2 rounded-lg border border-sky-400/40 px-4 py-2 text-xs font-semibold text-sky-300 hover:bg-sky-400/10 cursor-pointer"
                  >
                    <Globe className="h-4 w-4" />
                    <span>View on 3D Globe</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const id = activeDetail.id;
                      onSelectDestId(null);
                      onPlanToDestination(id);
                    }}
                    className="inline-flex items-center gap-2 rounded-lg bg-sky-400 px-5 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-300 cursor-pointer"
                  >
                    <span>Plan Route Here</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
