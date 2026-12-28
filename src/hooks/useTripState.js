import { useCallback, useEffect, useState } from "react";
import { GLOBAL_HUBS } from "../utils/travelIntelligence.js";
import { readStorage, removeStorage, writeStorage } from "../utils/storage.js";

const KEYS = {
  favourites: "sahyadri_favourites_v1",
  itinerary: "sahyadri_itinerary_v1",
  savedItineraries: "sahyadri_saved_itineraries_v1",
  customPlanItems: "sahyadri_custom_map_items_v1",
  customJourney: "sahyadri_custom_journey_v1",
  origin: "sahyadri_origin_v1",
  routeStops: "sahyadri_globe_route_v1",
  tripPrefs: "sahyadri_trip_prefs_v1"
};

const DEFAULT_ITINERARY = {
  title: "Sangamner to Ellora Heritage Loop",
  selectedIds: ["sangamner", "bhandardara", "ratanwadi", "harishchandragad", "ellora"],
  startDate: "",
  days: 5,
  notes: ""
};

const DEFAULT_PREFS = {
  currency: "INR",
  travellers: 2,
  tierId: "comfort",
  preferredMode: "auto",
  targetBudgetDisplay: ""
};

// Per Google Maps Platform terms, avoid caching Google photo URIs in localStorage.
// Open Wikimedia/Wikipedia URLs remain cached for fast repeat loads.
function stripNonWikimediaPhoto(item) {
  if (
    item?.photoUrl &&
    !item.photoUrl.includes("wikimedia.org") &&
    !item.photoUrl.includes("wikipedia.org")
  ) {
    const { photoUrl, ...rest } = item;
    return rest;
  }
  return item;
}

/**
 * Central state hook connecting every view in SAHYADRI:
 * Home ↔ Destinations ↔ Heritage ↔ 3D Globe / Google Map ↔ Travel Planner ↔ Visitor Info.
 * What it does: manages favourites, itinerary, saved trips, ticked map items,
 *   active world destination (customJourney), departure origin, globe route, and budget prefs.
 * How to use: call `const trip = useTripState()` once in App.jsx and pass props down.
 * How to change: edit DEFAULT_ITINERARY, DEFAULT_PREFS, or storage KEYS above.
 */
export function useTripState() {
  const [favourites, setFavourites] = useState(() => readStorage(KEYS.favourites, ["sangamner", "ellora"]));
  const [itinerary, setItinerary] = useState(() => readStorage(KEYS.itinerary, DEFAULT_ITINERARY));
  const [savedItineraries, setSavedItineraries] = useState(() => readStorage(KEYS.savedItineraries, []));
  const [customPlanItems, setCustomPlanItems] = useState(() => readStorage(KEYS.customPlanItems, []));
  const [customJourney, setCustomJourney] = useState(() => readStorage(KEYS.customJourney, null));

  const [origin, setOrigin] = useState(() => readStorage(KEYS.origin, GLOBAL_HUBS[0])); // Sangamner, India
  const [selectedHub, setSelectedHub] = useState(GLOBAL_HUBS[5]); // Paris preview on 3D Globe
  const [routeStops, setRouteStops] = useState(() => readStorage(KEYS.routeStops, [GLOBAL_HUBS[5], GLOBAL_HUBS[6]]));
  const [tripPrefs, setTripPrefs] = useState(() => readStorage(KEYS.tripPrefs, DEFAULT_PREFS));

  useEffect(() => { writeStorage(KEYS.favourites, favourites); }, [favourites]);
  useEffect(() => { writeStorage(KEYS.savedItineraries, savedItineraries); }, [savedItineraries]);
  useEffect(() => { writeStorage(KEYS.customPlanItems, customPlanItems); }, [customPlanItems]);
  useEffect(() => { writeStorage(KEYS.origin, origin); }, [origin]);
  useEffect(() => { writeStorage(KEYS.routeStops, routeStops); }, [routeStops]);
  useEffect(() => { writeStorage(KEYS.tripPrefs, tripPrefs); }, [tripPrefs]);

  // Debounce itinerary writes so typing trip notes never blocks the main thread
  useEffect(() => {
    const timer = window.setTimeout(() => writeStorage(KEYS.itinerary, itinerary), 250);
    return () => window.clearTimeout(timer);
  }, [itinerary]);

  useEffect(() => {
    if (!customJourney) {
      removeStorage(KEYS.customJourney);
      return;
    }
    writeStorage(KEYS.customJourney, {
      mainPlace: stripNonWikimediaPhoto(customJourney.mainPlace || {}),
      stops: (customJourney.stops || []).map(stripNonWikimediaPhoto),
      food: (customJourney.food || []).map(stripNonWikimediaPhoto),
      stays: (customJourney.stays || []).map(stripNonWikimediaPhoto),
      heritageStories: customJourney.heritageStories || [],
      updatedAt: customJourney.updatedAt
    });
  }, [customJourney]);

  const toggleFav = useCallback((id) => {
    setFavourites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }, []);

  const toggleStop = useCallback((id) => {
    setItinerary((prev) => ({
      ...prev,
      selectedIds: prev.selectedIds.includes(id)
        ? prev.selectedIds.filter((x) => x !== id)
        : [...prev.selectedIds, id]
    }));
  }, []);

  const moveStop = useCallback((index, delta) => {
    setItinerary((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.selectedIds.length) return prev;
      const next = [...prev.selectedIds];
      [next[index], next[target]] = [next[target], next[index]];
      return { ...prev, selectedIds: next };
    });
  }, []);

  const updateItinerary = useCallback((patch) => {
    setItinerary((prev) => ({ ...prev, ...patch }));
  }, []);

  const loadItinerary = useCallback((saved) => {
    setItinerary({
      title: saved.title,
      selectedIds: [...saved.selectedIds],
      startDate: saved.startDate || "",
      days: saved.days || 3,
      notes: saved.notes || ""
    });
  }, []);

  const saveNamedItinerary = useCallback((title) => {
    setItinerary((current) => {
      const entry = {
        ...current,
        title,
        savedId: `${Date.now()}`,
        savedAt: new Date().toLocaleDateString("en-IN")
      };
      setSavedItineraries((prev) => [entry, ...prev]);
      return current;
    });
  }, []);

  const deleteSavedItinerary = useCallback((savedId) => {
    setSavedItineraries((prev) => prev.filter((item) => item.savedId !== savedId));
  }, []);

  const toggleRouteStop = useCallback((hub) => {
    setRouteStops((prev) =>
      prev.some((s) => s.id === hub.id) ? prev.filter((s) => s.id !== hub.id) : [...prev, hub]
    );
  }, []);

  const toggleCustomPlace = useCallback((place) => {
    setCustomPlanItems((prev) => {
      if (prev.some((item) => item.id === place.id)) {
        return prev.filter((item) => item.id !== place.id);
      }
      return [
        ...prev,
        {
          id: place.id,
          type: place.type,
          name: place.name,
          address: place.address,
          regionLabel: place.regionLabel,
          googleMapsURI: place.googleMapsURI,
          lat: place.lat,
          lng: place.lng
        }
      ];
    });
  }, []);

  const removeCustomPlace = useCallback((id) => {
    setCustomPlanItems((prev) => prev.filter((x) => x.id !== id));
  }, []);

  const updateTripPrefs = useCallback((patch) => {
    setTripPrefs((prev) => ({ ...prev, ...patch }));
  }, []);

  const clearCustomJourney = useCallback(() => setCustomJourney(null), []);

  return {
    favourites,
    itinerary,
    savedItineraries,
    customPlanItems,
    customJourney,
    origin,
    selectedHub,
    routeStops,
    tripPrefs,
    setSelectedHub,
    setOrigin,
    setCustomJourney,
    clearCustomJourney,
    toggleFav,
    toggleStop,
    moveStop,
    updateItinerary,
    loadItinerary,
    saveNamedItinerary,
    deleteSavedItinerary,
    toggleRouteStop,
    toggleCustomPlace,
    removeCustomPlace,
    updateTripPrefs
  };
}
