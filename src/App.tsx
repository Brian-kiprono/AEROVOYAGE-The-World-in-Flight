import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { useJourneyJournal } from './hooks/useJourneyJournal';
import { QualityPreference } from './three/webglUtils';
import { AppView } from './types/navigation';
import { HomeView } from './views/HomeView';

const AircraftView = lazy(() =>
  import('./views/AircraftView').then((m) => ({ default: m.AircraftView }))
);
const FlightExperienceView = lazy(() =>
  import('./views/FlightExperienceView').then((m) => ({ default: m.FlightExperienceView }))
);
const DestinationsView = lazy(() =>
  import('./views/DestinationsView').then((m) => ({ default: m.DestinationsView }))
);
const WorldExplorerView = lazy(() =>
  import('./views/WorldExplorerView').then((m) => ({ default: m.WorldExplorerView }))
);
const AirportView = lazy(() =>
  import('./views/AirportView').then((m) => ({ default: m.AirportView }))
);
const PlannerView = lazy(() =>
  import('./views/PlannerView').then((m) => ({ default: m.PlannerView }))
);
const AboutView = lazy(() =>
  import('./views/AboutView').then((m) => ({ default: m.AboutView }))
);

const VALID_VIEWS: AppView[] = [
  'home',
  'aircraft',
  'flight',
  'destinations',
  'world',
  'airport',
  'planner',
  'about'
];

function getInitialViewFromHash(): AppView {
  const hash = window.location.hash.replace('#', '') as AppView;
  return VALID_VIEWS.includes(hash) ? hash : 'home';
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>(getInitialViewFromHash);
  const [quality, setQuality] = useState<QualityPreference>('auto');
  const [selectedDestId, setSelectedDestId] = useState<string | null>(null);
  const [routeFromId, setRouteFromId] = useState<string>('nairobi');
  const [routeToId, setRouteToId] = useState<string>('london');

  const {
    itineraries,
    favoriteDestinationIds,
    saveItinerary,
    deleteItinerary,
    toggleFavorite
  } = useJourneyJournal();

  const navigate = useCallback((view: AppView) => {
    setActiveView(view);
    if (window.location.hash !== `#${view}`) {
      window.history.pushState(null, '', `#${view}`);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onHashOrPop = () => {
      setActiveView(getInitialViewFromHash());
    };
    window.addEventListener('popstate', onHashOrPop);
    window.addEventListener('hashchange', onHashOrPop);
    return () => {
      window.removeEventListener('popstate', onHashOrPop);
      window.removeEventListener('hashchange', onHashOrPop);
    };
  }, []);

  const handleOpenDestination = useCallback(
    (destId: string) => {
      setSelectedDestId(destId);
      navigate('destinations');
    },
    [navigate]
  );

  const handleViewOnGlobe = useCallback(
    (destId: string) => {
      setRouteToId(destId);
      if (destId === routeFromId) {
        setRouteFromId(destId === 'nairobi' ? 'london' : 'nairobi');
      }
      navigate('world');
    },
    [navigate, routeFromId]
  );

  const handlePlanToDestination = useCallback(
    (destId: string) => {
      setRouteToId(destId);
      if (destId === routeFromId) {
        setRouteFromId(destId === 'nairobi' ? 'london' : 'nairobi');
      }
      navigate('planner');
    },
    [navigate, routeFromId]
  );

  const handlePlanRoute = useCallback(
    (fromId: string, toId: string) => {
      setRouteFromId(fromId);
      setRouteToId(toId);
      navigate('planner');
    },
    [navigate]
  );

  const handlePreviewOnGlobe = useCallback(
    (fromId: string, toId: string) => {
      setRouteFromId(fromId);
      setRouteToId(toId);
      navigate('world');
    },
    [navigate]
  );

  const isFullscreenInteractive = activeView === 'flight';

  return (
    <div className="flex min-h-screen flex-col bg-[#060B14] text-slate-100">
      <Navbar activeView={activeView} onNavigate={navigate} />

      <main className="flex-1">
        <Suspense
          fallback={
            <div className="flex min-h-[70vh] items-center justify-center pt-16">
              <p className="text-xs font-medium tracking-wider text-slate-400">
                Loading experience...
              </p>
            </div>
          }
        >
          {activeView === 'home' && (
            <HomeView
              quality={quality}
              onNavigate={navigate}
              onOpenDestination={handleOpenDestination}
            />
          )}
          {activeView === 'aircraft' && (
            <AircraftView
              quality={quality}
              onStartFlight={() => navigate('flight')}
            />
          )}
          {activeView === 'flight' && <FlightExperienceView quality={quality} />}
          {activeView === 'destinations' && (
            <DestinationsView
              selectedDestId={selectedDestId}
              favoriteIds={favoriteDestinationIds}
              onToggleFavorite={toggleFavorite}
              onSelectDestId={setSelectedDestId}
              onViewOnGlobe={handleViewOnGlobe}
              onPlanToDestination={handlePlanToDestination}
            />
          )}
          {activeView === 'world' && (
            <WorldExplorerView
              quality={quality}
              initialFromId={routeFromId}
              initialToId={routeToId}
              onOpenDestination={handleOpenDestination}
              onPlanRoute={handlePlanRoute}
            />
          )}
          {activeView === 'airport' && (
            <AirportView onBoardFlight={() => navigate('flight')} />
          )}
          {activeView === 'planner' && (
            <PlannerView
              initialFromId={routeFromId}
              initialToId={routeToId}
              itineraries={itineraries}
              favoriteIds={favoriteDestinationIds}
              onSaveItinerary={saveItinerary}
              onDeleteItinerary={deleteItinerary}
              onPreviewOnGlobe={handlePreviewOnGlobe}
              onOpenDestination={handleOpenDestination}
            />
          )}
          {activeView === 'about' && <AboutView onNavigate={navigate} />}
        </Suspense>
      </main>

      {!isFullscreenInteractive && (
        <Footer
          onNavigate={navigate}
          quality={quality}
          onQualityChange={setQuality}
        />
      )}
    </div>
  );
}
