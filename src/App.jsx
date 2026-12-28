/**
 * App shell & route table.
 * What it does: wires HashRouter routes, lazy-loaded pages, global trip state
 *   (via useTripState), keyboard Ctrl+K search, Navbar, Footer, and BackToTop.
 * How to change: add/rename pages inside <Routes> below, or tweak default
 *   persistence/journey handlers in src/hooks/useTripState.js.
 */
import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { HashRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import BackToTop from "./components/BackToTop.jsx";
import HomePage from "./pages/HomePage.jsx";
import { useTripState } from "./hooks/useTripState.js";

// Lazy-load secondary routes & heavy 3D Globe / Google Maps SDKs
const DestinationsPage = lazy(() => import("./pages/DestinationsPage.jsx"));
const DestinationDetailPage = lazy(() => import("./pages/DestinationDetailPage.jsx"));
const HeritagePage = lazy(() => import("./pages/HeritagePage.jsx"));
const PlannerPage = lazy(() => import("./pages/PlannerPage.jsx"));
const FavouritesPage = lazy(() => import("./pages/FavouritesPage.jsx"));
const VisitorInfoPage = lazy(() => import("./pages/VisitorInfoPage.jsx"));
const MapExplorerPage = lazy(() => import("./pages/MapExplorerPage.jsx"));
const SearchOverlay = lazy(() => import("./components/SearchOverlay.jsx"));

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
  const trip = useTripState();
  const [searchOpen, setSearchOpen] = useState(false);

  const openSearch = useCallback(() => setSearchOpen(true), []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);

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

  return (
    <>
      <ScrollToTop />
      <a
        className="skip-link"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          const main = document.getElementById("main");
          if (main) {
            main.setAttribute("tabindex", "-1");
            main.focus();
            main.scrollIntoView({ behavior: "auto", block: "start" });
          }
        }}
      >
        Skip to main content
      </a>
      <Navbar
        favCount={trip.favourites.length}
        activePlaceName={trip.customJourney?.mainPlace?.name || ""}
        onOpenSearch={openSearch}
      />
      <main id="main">
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route
              path="/"
              element={
                <HomePage
                  selectedIds={trip.itinerary.selectedIds}
                  favourites={trip.favourites}
                  customJourney={trip.customJourney}
                  customPlanItems={trip.customPlanItems}
                  origin={trip.origin}
                  routeStops={trip.routeStops}
                  onToggleStop={trip.toggleStop}
                  onToggleFav={trip.toggleFav}
                  onToggleCustomPlace={trip.toggleCustomPlace}
                  onClearCustomJourney={trip.clearCustomJourney}
                />
              }
            />
            <Route
              path="/destinations"
              element={
                <DestinationsPage
                  favourites={trip.favourites}
                  selectedIds={trip.itinerary.selectedIds}
                  customJourney={trip.customJourney}
                  customPlanItems={trip.customPlanItems}
                  onToggleFav={trip.toggleFav}
                  onToggleStop={trip.toggleStop}
                  onToggleCustomPlace={trip.toggleCustomPlace}
                  onClearCustomJourney={trip.clearCustomJourney}
                />
              }
            />
            <Route
              path="/destinations/:id"
              element={
                <DestinationDetailPage
                  favourites={trip.favourites}
                  selectedIds={trip.itinerary.selectedIds}
                  onToggleFav={trip.toggleFav}
                  onToggleStop={trip.toggleStop}
                />
              }
            />
            <Route
              path="/heritage"
              element={
                <HeritagePage
                  customJourney={trip.customJourney}
                  onClearCustomJourney={trip.clearCustomJourney}
                />
              }
            />
            <Route path="/globe" element={<Navigate to="/map" replace />} />
            <Route
              path="/map"
              element={
                <MapExplorerPage
                  customPlanItems={trip.customPlanItems}
                  origin={trip.origin}
                  selectedHub={trip.selectedHub}
                  routeStops={trip.routeStops}
                  onSelectHub={trip.setSelectedHub}
                  onSetOrigin={trip.setOrigin}
                  onToggleRouteStop={trip.toggleRouteStop}
                  onToggleCustomPlace={trip.toggleCustomPlace}
                  onSetCustomJourney={trip.setCustomJourney}
                  onResetToMaharashtra={trip.clearCustomJourney}
                />
              }
            />
            <Route
              path="/planner"
              element={
                <PlannerPage
                  itinerary={trip.itinerary}
                  savedItineraries={trip.savedItineraries}
                  customJourney={trip.customJourney}
                  customPlanItems={trip.customPlanItems}
                  origin={trip.origin}
                  routeStops={trip.routeStops}
                  selectedHub={trip.selectedHub}
                  tripPrefs={trip.tripPrefs}
                  onUpdateTripPrefs={trip.updateTripPrefs}
                  onSetOrigin={trip.setOrigin}
                  onToggleRouteStop={trip.toggleRouteStop}
                  onToggleCustomPlace={trip.toggleCustomPlace}
                  onRemoveCustomPlace={trip.removeCustomPlace}
                  onSetItinerary={trip.updateItinerary}
                  onToggleStop={trip.toggleStop}
                  onMoveStop={trip.moveStop}
                  onSaveNamedItinerary={trip.saveNamedItinerary}
                  onLoadItinerary={trip.loadItinerary}
                  onDeleteSaved={trip.deleteSavedItinerary}
                />
              }
            />
            <Route
              path="/favourites"
              element={
                <FavouritesPage
                  favourites={trip.favourites}
                  selectedIds={trip.itinerary.selectedIds}
                  onToggleFav={trip.toggleFav}
                  onToggleStop={trip.toggleStop}
                />
              }
            />
            <Route
              path="/visitor-info"
              element={
                <VisitorInfoPage
                  itinerary={trip.itinerary}
                  customJourney={trip.customJourney}
                  customPlanItems={trip.customPlanItems}
                  origin={trip.origin}
                  routeStops={trip.routeStops}
                  selectedHub={trip.selectedHub}
                  tripPrefs={trip.tripPrefs}
                />
              }
            />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      {searchOpen && (
        <Suspense fallback={null}>
          <SearchOverlay
            open={searchOpen}
            onClose={closeSearch}
            customJourney={trip.customJourney}
            onSelectHub={trip.setSelectedHub}
            onSetCustomJourney={trip.setCustomJourney}
          />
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
