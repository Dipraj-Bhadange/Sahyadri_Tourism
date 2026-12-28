import { lazy, Suspense, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { APIProvider } from "@vis.gl/react-google-maps";
import { Globe, Map as MapIcon } from "lucide-react";
import MapsApiKeySetup from "../components/map/MapsApiKeySetup.jsx";
import GoogleMapWorkspace from "../components/map/GoogleMapWorkspace.jsx";
import { buildDestinationJourney } from "../services/geocodingApi.js";

// Lazy-load 3D globe chunk only when user switches to the 3D Globe tab
const GlobeView = lazy(() => import("../components/GlobeView.jsx"));

const SESSION_KEY_STORAGE = "sahyadri_demo_maps_key";

/**
 * Unified Explore Map & 3D World Globe page ("/map").
 * What it does: toggles between the lazy-loaded 3D World Globe and Google Maps
 *   workspace, syncing picked places with Travel Planner, How to Reach, and Budget.
 * How to use: rendered by App.jsx at "/map" with shared state from useTripState.
 * How to change: change default landing tab in `useState(envKey ? "map" : "globe")`.
 */
export default function MapExplorerPage({
  customPlanItems,
  origin,
  selectedHub,
  routeStops,
  onSelectHub,
  onSetOrigin,
  onToggleRouteStop,
  onToggleCustomPlace,
  onSetCustomJourney,
  onResetToMaharashtra
}) {
  const navigate = useNavigate();
  const envKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "";
  const [sessionKey, setSessionKey] = useState(() => {
    try {
      return window.sessionStorage.getItem(SESSION_KEY_STORAGE) || "";
    } catch {
      return "";
    }
  });
  const [keyDraft, setKeyDraft] = useState("");
  const [activeView, setActiveView] = useState(envKey ? "map" : "globe");
  const [switchingPlace, setSwitchingPlace] = useState(false);
  const [mapFocusTarget, setMapFocusTarget] = useState(null);
  const apiKey = envKey || sessionKey;

  const saveSessionKey = (e) => {
    e.preventDefault();
    const cleaned = keyDraft.trim();
    if (!cleaned) return;
    try {
      window.sessionStorage.setItem(SESSION_KEY_STORAGE, cleaned);
    } catch {
      /* ignore */
    }
    setSessionKey(cleaned);
    setKeyDraft("");
  };

  const clearSessionKey = () => {
    try {
      window.sessionStorage.removeItem(SESSION_KEY_STORAGE);
    } catch {
      /* ignore */
    }
    setSessionKey("");
  };

  const handleExploreFullSite = async (hub) => {
    if (!hub || typeof onSetCustomJourney !== "function") return;
    setSwitchingPlace(true);
    try {
      const journey = await buildDestinationJourney(hub, routeStops);
      onSetCustomJourney(journey);
      navigate("/");
    } finally {
      setSwitchingPlace(false);
    }
  };

  return (
    <div className="page-shell">
      <div className="container">
        <div className="page-intro">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 16, flexWrap: "wrap" }}>
            <div>
              <h1>Explore Map &amp; 3D World Globe</h1>
              <p>
                Rotate the interactive 3D Earth or switch to Google Maps to discover live Stops, Food &amp; Stays. Everything you pick updates your <strong>Travel Planner</strong>, <strong>How to Reach</strong>, and <strong>Budget Optimizer</strong> in real time.
              </p>
            </div>
            <div className="map-view-switch" role="tablist" aria-label="Map view mode">
              <button type="button" role="tab" aria-selected={activeView === "globe"} className={activeView === "globe" ? "is-active" : ""} onClick={() => setActiveView("globe")}>
                <Globe size={15} aria-hidden="true" />
                3D Globe
              </button>
              <button type="button" role="tab" aria-selected={activeView === "map"} className={activeView === "map" ? "is-active" : ""} onClick={() => setActiveView("map")}>
                <MapIcon size={15} aria-hidden="true" />
                Google Map
              </button>
              <Link className="map-switch-planner-link" to="/planner">
                Planner ({routeStops.length + customPlanItems.length})
              </Link>
            </div>
          </div>
        </div>

        {activeView === "globe" ? (
          <Suspense
            fallback={
              <div className="panel route-loading">
                <span className="route-spinner" aria-hidden="true" />
                <span>Loading 3D World Globe...</span>
              </div>
            }
          >
            <GlobeView
              origin={origin}
              selectedHub={selectedHub}
              routeStops={routeStops}
              onSelectHub={onSelectHub}
              onSetOrigin={onSetOrigin}
              onToggleRouteStop={onToggleRouteStop}
              onExploreFullSite={handleExploreFullSite}
              onSwitchToGoogleMap={(hub) => {
                setMapFocusTarget(hub);
                setActiveView("map");
              }}
              switchingPlace={switchingPlace}
            />
          </Suspense>
        ) : !apiKey ? (
          <MapsApiKeySetup keyDraft={keyDraft} onChangeDraft={setKeyDraft} onSubmit={saveSessionKey} />
        ) : (
          <>
            {!envKey && (
              <div className="map-key-status">
                <span>Using session Maps API key (cleared when this tab closes).</span>
                <button type="button" className="chip-btn" onClick={clearSessionKey}>
                  Change key
                </button>
              </div>
            )}
            <APIProvider apiKey={apiKey} libraries={["places"]}>
              <GoogleMapWorkspace
                customPlanItems={customPlanItems}
                plannerTotalCount={routeStops.length + customPlanItems.length}
                onToggleCustomPlace={onToggleCustomPlace}
                onSetCustomJourney={onSetCustomJourney}
                onResetToMaharashtra={onResetToMaharashtra}
                focusTarget={mapFocusTarget}
                onSyncSelectedHub={onSelectHub}
              />
            </APIProvider>
          </>
        )}
      </div>
    </div>
  );
}
