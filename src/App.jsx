import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { HashRouter, Route, Routes, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import BackToTop from "./components/BackToTop.jsx";
import HomePage from "./pages/HomePage.jsx";

// Lazy-load secondary routes & heavy Google Maps SDK so the homepage renders fast
const DestinationsPage = lazy(() => import("./pages/DestinationsPage.jsx"));
const DestinationDetailPage = lazy(() => import("./pages/DestinationDetailPage.jsx"));
const HeritagePage = lazy(() => import("./pages/HeritagePage.jsx"));
const PlannerPage = lazy(() => import("./pages/PlannerPage.jsx"));
const FavouritesPage = lazy(() => import("./pages/FavouritesPage.jsx"));
const VisitorInfoPage = lazy(() => import("./pages/VisitorInfoPage.jsx"));
const MapExplorerPage = lazy(() => import("./pages/MapExplorerPage.jsx"));
const SearchOverlay = lazy(() => import("./components/SearchOverlay.jsx"));

const FAV_KEY = "sahyadri_favourites_v1";
const ITIN_KEY = "sahyadri_itinerary_v1";
const SAVED_KEY = "sahyadri_saved_itineraries_v1";
const CUSTOM_KEY = "sahyadri_custom_map_items_v1";
const JOURNEY_KEY = "sahyadri_custom_journey_v1";

const DEFAULT_ITINERARY = {
  title: "Sangamner to Ellora Heritage Loop",
  selectedIds: ["sangamner", "bhandardara", "ratanwadi", "harishchandragad", "ellora"],
  startDate: "",
  days: 4,
  notes: ""
};

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.querySelector(hash);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname, hash]);
  return null;
}

function RouteFallback() {
  return (
    <div className="page-shell">
      <div className="container route-loading" role="status" aria-live="polite">
        <span className="route-spinner" aria-hidden="true" />
        <span>Loading view...</span>
      </div>
    </div>
  );
}

function AppShell() {
  const [favourites, setFavourites] = useState(() => readJson(FAV_KEY, ["sangamner", "ellora"]));
  const [itinerary, setItinerary] = useState(() => readJson(ITIN_KEY, DEFAULT_ITINERARY));
  const [savedItineraries, setSavedItineraries] = useState(() => readJson(SAVED_KEY, []));
  const [customPlanItems, setCustomPlanItems] = useState(() => readJson(CUSTOM_KEY, []));
  const [customJourney, setCustomJourney] = useState(() => readJson(JOURNEY_KEY, null));
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(FAV_KEY, JSON.stringify(favourites));
    } catch { /* ignore */ }
  }, [favourites]);

  useEffect(() => {
    try {
      localStorage.setItem(ITIN_KEY, JSON.stringify(itinerary));
    } catch { /* ignore */ }
  }, [itinerary]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(savedItineraries));
    } catch { /* ignore */ }
  }, [savedItineraries]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_KEY, JSON.stringify(customPlanItems));
    } catch { /* ignore */ }
  }, [customPlanItems]);

  useEffect(() => {
    try {
      if (customJourney) {
        // Persist non-expiring metadata & Wikipedia heritage stories (never cache Google photo URIs)
        const stripGooglePhotos = (arr = []) =>
          arr.map((item) => {
            if (item?.photoUrl && !item.photoUrl.includes("wikimedia.org") && !item.photoUrl.includes("wikipedia.org")) {
              const { photoUrl, ...rest } = item;
              return rest;
            }
            return item;
          });
        const mainMeta = { ...(customJourney.mainPlace || {}) };
        if (mainMeta.photoUrl && !mainMeta.photoUrl.includes("wikimedia.org") && !mainMeta.photoUrl.includes("wikipedia.org")) {
          delete mainMeta.photoUrl;
        }
        localStorage.setItem(
          JOURNEY_KEY,
          JSON.stringify({
            mainPlace: mainMeta,
            stops: stripGooglePhotos(customJourney.stops),
            food: stripGooglePhotos(customJourney.food),
            stays: stripGooglePhotos(customJourney.stays),
            heritageStories: customJourney.heritageStories || [],
            updatedAt: customJourney.updatedAt
          })
        );
      } else {
        localStorage.removeItem(JOURNEY_KEY);
      }
    } catch { /* ignore */ }
  }, [customJourney]);

  // Ctrl+K / Cmd+K opens global search cleanly
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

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

  const toggleCustomPlace = useCallback((place) => {
    setCustomPlanItems((prev) => {
      const exists = prev.some((item) => item.id === place.id);
      if (exists) return prev.filter((item) => item.id !== place.id);
      return [
        ...prev,
        {
          id: place.id,
          type: place.type,
          name: place.name,
          address: place.address,
          regionLabel: place.regionLabel,
          googleMapsURI: place.googleMapsURI
        }
      ];
    });
  }, []);

  const removeCustomPlace = useCallback((id) => {
    setCustomPlanItems((prev) => prev.filter((x) => x.id !== id));
  }, []);

  const clearCustomJourney = useCallback(() => setCustomJourney(null), []);
  const openSearch = useCallback(() => setSearchOpen(true), []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);

  return (
    <>
      <ScrollToTop />
      <a className="skip-link" href="#main">
        Skip to main content
      </a>
      <Navbar
        favCount={favourites.length}
        activePlaceName={customJourney?.mainPlace?.name || ""}
        onOpenSearch={openSearch}
      />
      <main id="main">
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route
              path="/"
              element={
                <HomePage
                  selectedIds={itinerary.selectedIds}
                  favourites={favourites}
                  customJourney={customJourney}
                  customPlanItems={customPlanItems}
                  onToggleStop={toggleStop}
                  onToggleFav={toggleFav}
                  onToggleCustomPlace={toggleCustomPlace}
                  onClearCustomJourney={clearCustomJourney}
                />
              }
            />
            <Route
              path="/destinations"
              element={
                <DestinationsPage
                  favourites={favourites}
                  selectedIds={itinerary.selectedIds}
                  customJourney={customJourney}
                  customPlanItems={customPlanItems}
                  onToggleFav={toggleFav}
                  onToggleStop={toggleStop}
                  onToggleCustomPlace={toggleCustomPlace}
                  onClearCustomJourney={clearCustomJourney}
                />
              }
            />
            <Route
              path="/destinations/:id"
              element={
                <DestinationDetailPage
                  favourites={favourites}
                  selectedIds={itinerary.selectedIds}
                  onToggleFav={toggleFav}
                  onToggleStop={toggleStop}
                />
              }
            />
            <Route
              path="/heritage"
              element={
                <HeritagePage
                  customJourney={customJourney}
                  onClearCustomJourney={clearCustomJourney}
                />
              }
            />
            <Route
              path="/map"
              element={
                <MapExplorerPage
                  customPlanItems={customPlanItems}
                  onToggleCustomPlace={toggleCustomPlace}
                  onSetCustomJourney={setCustomJourney}
                  onResetToMaharashtra={clearCustomJourney}
                />
              }
            />
            <Route
              path="/planner"
              element={
                <PlannerPage
                  itinerary={itinerary}
                  savedItineraries={savedItineraries}
                  customJourney={customJourney}
                  customPlanItems={customPlanItems}
                  onToggleCustomPlace={toggleCustomPlace}
                  onRemoveCustomPlace={removeCustomPlace}
                  onSetItinerary={(patch) => setItinerary((prev) => ({ ...prev, ...patch }))}
                  onToggleStop={toggleStop}
                  onMoveStop={moveStop}
                  onSaveNamedItinerary={saveNamedItinerary}
                  onLoadItinerary={(saved) =>
                    setItinerary({
                      title: saved.title,
                      selectedIds: [...saved.selectedIds],
                      startDate: saved.startDate || "",
                      days: saved.days || 3,
                      notes: saved.notes || ""
                    })
                  }
                  onDeleteSaved={deleteSavedItinerary}
                />
              }
            />
            <Route
              path="/favourites"
              element={
                <FavouritesPage
                  favourites={favourites}
                  selectedIds={itinerary.selectedIds}
                  onToggleFav={toggleFav}
                  onToggleStop={toggleStop}
                />
              }
            />
            <Route path="/visitor-info" element={<VisitorInfoPage />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      {searchOpen && (
        <Suspense fallback={null}>
          <SearchOverlay open={searchOpen} onClose={closeSearch} />
        </Suspense>
      )}
      <BackToTop />
    </>
  );
}

export default function App() {
  return (
    <HashRouter>
      <AppShell />
    </HashRouter>
  );
}
