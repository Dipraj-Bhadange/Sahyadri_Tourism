import { useEffect, useState } from "react";
import { HashRouter, Route, Routes, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import SearchOverlay from "./components/SearchOverlay.jsx";
import BackToTop from "./components/BackToTop.jsx";
import HomePage from "./pages/HomePage.jsx";
import DestinationsPage from "./pages/DestinationsPage.jsx";
import DestinationDetailPage from "./pages/DestinationDetailPage.jsx";
import HeritagePage from "./pages/HeritagePage.jsx";
import PlannerPage from "./pages/PlannerPage.jsx";
import FavouritesPage from "./pages/FavouritesPage.jsx";
import VisitorInfoPage from "./pages/VisitorInfoPage.jsx";
import MapExplorerPage from "./pages/MapExplorerPage.jsx";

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
        // Persist non-expiring metadata only (never cache Google Maps photo URIs in localStorage)
        const stripPhotos = (arr = []) =>
          arr.map(({ photoUrl, ...rest }) => rest);
        const { photoUrl: _mainPhoto, ...mainMeta } = customJourney.mainPlace || {};
        localStorage.setItem(
          JOURNEY_KEY,
          JSON.stringify({
            mainPlace: mainMeta,
            stops: stripPhotos(customJourney.stops),
            food: stripPhotos(customJourney.food),
            stays: stripPhotos(customJourney.stays),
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

  const toggleFav = (id) => {
    setFavourites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleStop = (id) => {
    setItinerary((prev) => ({
      ...prev,
      selectedIds: prev.selectedIds.includes(id)
        ? prev.selectedIds.filter((x) => x !== id)
        : [...prev.selectedIds, id]
    }));
  };

  const moveStop = (index, delta) => {
    setItinerary((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.selectedIds.length) return prev;
      const next = [...prev.selectedIds];
      [next[index], next[target]] = [next[target], next[index]];
      return { ...prev, selectedIds: next };
    });
  };

  const saveNamedItinerary = (title) => {
    const entry = {
      ...itinerary,
      title,
      savedId: `${Date.now()}`,
      savedAt: new Date().toLocaleDateString("en-IN")
    };
    setSavedItineraries((prev) => [entry, ...prev]);
  };

  const deleteSavedItinerary = (savedId) => {
    setSavedItineraries((prev) => prev.filter((item) => item.savedId !== savedId));
  };

  const toggleCustomPlace = (place) => {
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
  };

  return (
    <>
      <ScrollToTop />
      <a className="skip-link" href="#main">
        Skip to main content
      </a>
      <Navbar favCount={favourites.length} onOpenSearch={() => setSearchOpen(true)} />
      <main id="main">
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
                onClearCustomJourney={() => setCustomJourney(null)}
              />
            }
          />
          <Route
            path="/destinations"
            element={
              <DestinationsPage
                favourites={favourites}
                selectedIds={itinerary.selectedIds}
                onToggleFav={toggleFav}
                onToggleStop={toggleStop}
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
          <Route path="/heritage" element={<HeritagePage />} />
          <Route
            path="/map"
            element={
              <MapExplorerPage
                customPlanItems={customPlanItems}
                onToggleCustomPlace={toggleCustomPlace}
                onSetCustomJourney={setCustomJourney}
              />
            }
          />
          <Route
            path="/planner"
            element={
              <PlannerPage
                itinerary={itinerary}
                savedItineraries={savedItineraries}
                customPlanItems={customPlanItems}
                onRemoveCustomPlace={(id) => setCustomPlanItems((prev) => prev.filter((x) => x.id !== id))}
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
      </main>
      <Footer />
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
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
