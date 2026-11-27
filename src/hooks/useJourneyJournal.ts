import { useCallback, useEffect, useState } from 'react';
import { SavedItinerary } from '../types/navigation';

const ITINERARIES_KEY = 'aerovoyage_itineraries_v1';
const FAVORITES_KEY = 'aerovoyage_favorites_v1';

export function useJourneyJournal() {
  const [itineraries, setItineraries] = useState<SavedItinerary[]>(() => {
    try {
      const raw = localStorage.getItem(ITINERARIES_KEY);
      return raw ? (JSON.parse(raw) as SavedItinerary[]) : [];
    } catch {
      return [];
    }
  });

  const [favoriteDestinationIds, setFavoriteDestinationIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(FAVORITES_KEY);
      return raw ? (JSON.parse(raw) as string[]) : ['nairobi', 'tokyo'];
    } catch {
      return ['nairobi', 'tokyo'];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(ITINERARIES_KEY, JSON.stringify(itineraries));
    } catch {
      // Storage quota or private mode fallback
    }
  }, [itineraries]);

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favoriteDestinationIds));
    } catch {
      // Storage quota or private mode fallback
    }
  }, [favoriteDestinationIds]);

  const saveItinerary = useCallback((item: SavedItinerary) => {
    setItineraries((prev) => [item, ...prev]);
  }, []);

  const deleteItinerary = useCallback((id: string) => {
    setItineraries((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toggleFavorite = useCallback((destId: string) => {
    setFavoriteDestinationIds((prev) =>
      prev.includes(destId) ? prev.filter((id) => id !== destId) : [...prev, destId]
    );
  }, []);

  return {
    itineraries,
    favoriteDestinationIds,
    saveItinerary,
    deleteItinerary,
    toggleFavorite
  };
}
