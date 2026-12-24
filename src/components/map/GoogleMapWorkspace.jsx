import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useMap,
  useMapsLibrary
} from "@vis.gl/react-google-maps";
import {
  BedDouble,
  Check,
  ExternalLink,
  Globe,
  Landmark,
  Loader2,
  MapPin,
  Navigation,
  Search,
  Send,
  Utensils
} from "lucide-react";
import {
  fetchHeroPhoto,
  fetchNearbyLandmarksWiki,
  fetchPlaceSummary,
  fetchWorldHeritageStories,
  resolvePlacePhoto
} from "../../services/worldPlacesApi.js";

const DEFAULT_CENTER = { lat: 19.5678, lng: 74.2115 }; // Sangamner, Maharashtra

const QUICK_LOCATIONS = [
  { label: "France", lat: 46.6034, lng: 1.8883, zoom: 6, radius: 50000 },
  { label: "Paris, France", lat: 48.8566, lng: 2.3522, zoom: 12, radius: 15000 },
  { label: "Kyoto, Japan", lat: 35.0116, lng: 135.7681, zoom: 12, radius: 15000 },
  { label: "Rome, Italy", lat: 41.9028, lng: 12.4964, zoom: 12, radius: 15000 },
  { label: "Jaipur, India", lat: 26.9124, lng: 75.7873, zoom: 12, radius: 15000 },
  { label: "Sangamner, India", lat: 19.5678, lng: 74.2115, zoom: 11, radius: 12000 }
];

const PLACE_GROUPS = [
  {
    id: "stop",
    label: "Popular Places & Stops",
    icon: Landmark,
    pinBg: "#a8432a",
    pinGlyph: "#ffffff",
    includedPrimaryTypes: ["tourist_attraction", "historical_landmark", "museum", "park"]
  },
  {
    id: "food",
    label: "Food & Local Dining",
    icon: Utensils,
    pinBg: "#2d4a3e",
    pinGlyph: "#ffffff",
    includedPrimaryTypes: ["restaurant", "cafe"]
  },
  {
    id: "stay",
    label: "Stays & Lodging",
    icon: BedDouble,
    pinBg: "#1e3a5f",
    pinGlyph: "#ffffff",
    includedPrimaryTypes: ["hotel", "lodging"]
  }
];

function serializeCoord(c) {
  return `${c.lat.toFixed(4)},${c.lng.toFixed(4)}`;
}

function safeGooglePhoto(place) {
  try {
    const photo = place?.photos?.[0];
    if (!photo) return { photoUrl: null, attribution: "", attributionUrl: "" };
    const photoUrl =
      typeof photo.getURI === "function"
        ? photo.getURI({ maxWidth: 1400, maxHeight: 1050 })
        : typeof photo.getUrl === "function"
          ? photo.getUrl({ maxWidth: 1400, maxHeight: 1050 })
          : null;
    const author = photo.authorAttributions?.[0];
    return {
      photoUrl: photoUrl || null,
      attribution: author?.displayName || "",
      attributionUrl: author?.uri || ""
    };
  } catch {
    return { photoUrl: null, attribution: "", attributionUrl: "" };
  }
}

/**
 * Interactive Google Maps + Places API (New) discovery workspace.
 * Falls back honestly to Wikipedia Geosearch landmarks if Places hits daily quota (429).
 */
export default function GoogleMapWorkspace({
  customPlanItems,
  plannerTotalCount,
  onToggleCustomPlace,
  onSetCustomJourney,
  onResetToMaharashtra,
  focusTarget,
  onSyncSelectedHub
}) {
  const map = useMap();
  const placesLib = useMapsLibrary("places");

  const [selectedCenter, setSelectedCenter] = useState(DEFAULT_CENTER);
  const [selectedRadius, setSelectedRadius] = useState(12000);
  const [locationLabel, setLocationLabel] = useState("Sangamner, Maharashtra");
  const [searchInput, setSearchInput] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [searchError, setSearchError] = useState("");
  const [nearbyError, setNearbyError] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingNearby, setIsLoadingNearby] = useState(false);
  const [activeTab, setActiveTab] = useState("stop");
  const [results, setResults] = useState({ stop: [], food: [], stay: [] });
  const [activeMarker, setActiveMarker] = useState(null);

  const sessionTokenRef = useRef(null);
  const lastSearchKeyRef = useRef("");
  const lastNearbyKeyRef = useRef("");
  const userPickedRef = useRef(false);

  const centerKey = serializeCoord(selectedCenter);

  // Debounced Places API (New) AutocompleteSuggestion
  useEffect(() => {
    if (!placesLib) return;
    const trimmed = searchInput.trim();
    if (trimmed.length < 3) {
      setSuggestions([]);
      setSearchError("");
      return;
    }
    if (lastSearchKeyRef.current === trimmed) return;

    const timer = window.setTimeout(async () => {
      try {
        setIsSearching(true);
        setSearchError("");
        if (!sessionTokenRef.current) {
          sessionTokenRef.current = new placesLib.AutocompleteSessionToken();
        }
        const { suggestions: list } = await placesLib.AutocompleteSuggestion.fetchAutocompleteSuggestions({
          input: trimmed,
          sessionToken: sessionTokenRef.current
        });
        lastSearchKeyRef.current = trimmed;
        setSuggestions(list || []);
      } catch (err) {
        lastSearchKeyRef.current = trimmed;
        setSearchError(err?.message || "Could not load autocomplete suggestions. Check Places API (New) access.");
        setSuggestions([]);
      } finally {
        setIsSearching(false);
      }
    }, 320);

    return () => window.clearTimeout(timer);
  }, [placesLib, searchInput]);

  // Nearby Search (New) with clean Wikipedia Geosearch fallback
  useEffect(() => {
    if (!placesLib || lastNearbyKeyRef.current === centerKey) return;

    let cancelled = false;
    const runSearch = async () => {
      setIsLoadingNearby(true);
      setNearbyError("");
      try {
        const { Place, SearchNearbyRankPreference } = placesLib;
        const mainSummaryPromise = fetchPlaceSummary(locationLabel);
        const heroPhotoPromise = fetchHeroPhoto(locationLabel);
        const heritagePromise = fetchWorldHeritageStories(locationLabel);

        const entries = await Promise.all(
          PLACE_GROUPS.map(async (group) => {
            const { places } = await Place.searchNearby({
              fields: ["id", "displayName", "location", "formattedAddress", "rating", "userRatingCount", "googleMapsURI", "photos"],
              locationRestriction: { center: selectedCenter, radius: selectedRadius },
              includedPrimaryTypes: group.includedPrimaryTypes,
              maxResultCount: 8,
              rankPreference: SearchNearbyRankPreference.POPULARITY
            });
            const topPlaces = (places || []).filter((p) => p.location);
            const mapped = await Promise.all(
              topPlaces.map(async (p, idx) => {
                let photoMeta = safeGooglePhoto(p);
                if (!photoMeta.photoUrl && (group.id === "stop" || idx < 4)) {
                  const resolved = await resolvePlacePhoto(p.displayName, locationLabel);
                  photoMeta = {
                    photoUrl: resolved.photoUrl,
                    attribution: resolved.attribution,
                    attributionUrl: resolved.attributionUrl
                  };
                }
                return {
                  id: `gmp_${p.id}`,
                  placeId: p.id,
                  type: group.id,
                  name: p.displayName || "Unnamed place",
                  address: p.formattedAddress || "",
                  rating: typeof p.rating === "number" ? p.rating : null,
                  ratingCount: typeof p.userRatingCount === "number" ? p.userRatingCount : null,
                  googleMapsURI: p.googleMapsURI || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.displayName || "")}`,
                  lat: typeof p.location.lat === "function" ? p.location.lat() : p.location.lat,
                  lng: typeof p.location.lng === "function" ? p.location.lng() : p.location.lng,
                  photoUrl: photoMeta.photoUrl,
                  attribution: photoMeta.attribution,
                  attributionUrl: photoMeta.attributionUrl,
                  regionLabel: locationLabel
                };
              })
            );
            return [group.id, mapped];
          })
        );

        const grouped = Object.fromEntries(entries);
        const [mainSummary, heroPhoto, heritageStories] = await Promise.all([mainSummaryPromise, heroPhotoPromise, heritagePromise]);
        if (cancelled) return;

        lastNearbyKeyRef.current = centerKey;
        setResults(grouped);
        setActiveMarker(null);

        if (userPickedRef.current && typeof onSetCustomJourney === "function") {
          const heroPhotoObj =
            (heroPhoto?.photoUrl ? heroPhoto : null) ||
            (mainSummary.photoUrl ? { photoUrl: mainSummary.photoUrl, attribution: mainSummary.attribution, attributionUrl: mainSummary.attributionUrl || mainSummary.sourceUrl } : null) ||
            grouped.stop?.find((x) => x.photoUrl) ||
            null;
          onSetCustomJourney({
            mainPlace: {
              name: locationLabel,
              description: mainSummary.description || "Selected worldwide destination",
              overview: mainSummary.extract || `Live stops, food, stays, and heritage stories fetched for ${locationLabel}.`,
              sourceUrl: mainSummary.sourceUrl || "",
              lat: selectedCenter.lat,
              lng: selectedCenter.lng,
              photoUrl: heroPhotoObj?.photoUrl || null,
              attribution: heroPhotoObj?.attribution || "",
              attributionUrl: heroPhotoObj?.attributionUrl || "",
              googleMapsURI: `https://www.google.com/maps/search/?api=1&query=${selectedCenter.lat.toFixed(5)},${selectedCenter.lng.toFixed(5)}`
            },
            stops: grouped.stop || [],
            food: grouped.food || [],
            stays: grouped.stay || [],
            heritageStories: heritageStories || [],
            updatedAt: Date.now()
          });
        }
      } catch (err) {
        if (cancelled) return;
        lastNearbyKeyRef.current = centerKey;
        const rawMsg = err?.message || "";
        const isQuota = /429|RESOURCE_EXHAUSTED|quota/i.test(rawMsg);
        const wikiStops = await fetchNearbyLandmarksWiki(selectedCenter.lat, selectedCenter.lng, locationLabel, 8);
        if (!cancelled && wikiStops.length > 0) {
          setResults({ stop: wikiStops, food: [], stay: [] });
        }
        setNearbyError(
          isQuota
            ? wikiStops.length > 0
              ? "Google Places daily quota reached — showing real nearby Wikipedia landmarks below (live dining/lodging paused until quota resets)."
              : "Google Places daily quota reached for this demo key — showing live Wikipedia overview & heritage stories for this destination instead."
            : rawMsg || "Nearby Search (New) failed. Ensure Places API (New) is enabled on your API key or Maps Demo Key."
        );
        if (userPickedRef.current && typeof onSetCustomJourney === "function") {
          const [mainSummary, heroPhoto, heritageStories] = await Promise.all([
            fetchPlaceSummary(locationLabel),
            fetchHeroPhoto(locationLabel),
            fetchWorldHeritageStories(locationLabel)
          ]);
          if (!cancelled) {
            const bestPhoto = heroPhoto?.photoUrl ? heroPhoto : mainSummary;
            onSetCustomJourney({
              mainPlace: {
                name: locationLabel,
                description: mainSummary.description || "Selected worldwide destination",
                overview: mainSummary.extract || `Selected destination: ${locationLabel}. Open Google Maps for live nearby dining and lodging.`,
                sourceUrl: mainSummary.sourceUrl || "",
                lat: selectedCenter.lat,
                lng: selectedCenter.lng,
                photoUrl: bestPhoto.photoUrl || null,
                attribution: bestPhoto.attribution || "",
                attributionUrl: bestPhoto.attributionUrl || mainSummary.sourceUrl || "",
                googleMapsURI: `https://www.google.com/maps/search/?api=1&query=${selectedCenter.lat.toFixed(5)},${selectedCenter.lng.toFixed(5)}`
              },
              stops: wikiStops,
              food: [],
              stays: [],
              heritageStories: heritageStories || [],
              updatedAt: Date.now()
            });
          }
        }
      } finally {
        if (!cancelled) setIsLoadingNearby(false);
      }
    };

    runSearch();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placesLib, centerKey]);

  const moveCamera = useCallback(
    (lat, lng, label, zoom = 12, radius = 15000) => {
      userPickedRef.current = true;
      setSelectedRadius(Math.min(50000, radius));
      setSelectedCenter({ lat, lng });
      setLocationLabel(label);
      if (map) {
        map.panTo({ lat, lng });
        map.setZoom(zoom);
      }
      if (typeof onSyncSelectedHub === "function") {
        onSyncSelectedHub({
          id: `pin_${lat.toFixed(2)}_${lng.toFixed(2)}`,
          name: label,
          shortName: label.split(",")[0].trim(),
          country: label.includes(",") ? label.split(",").slice(-1)[0].trim() : "Worldwide",
          currency: "INR",
          lat,
          lng,
          isCoastal: false,
          costIndex: 1.0,
          tag: "Selected on Google Map"
        });
      }
    },
    [map, onSyncSelectedHub]
  );

  useEffect(() => {
    if (!focusTarget) return;
    moveCamera(focusTarget.lat, focusTarget.lng, focusTarget.name, focusTarget.zoom || 12, focusTarget.radius || 15000);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusTarget?.id, focusTarget?.lat, focusTarget?.lng]);

  const handleSelectSuggestion = async (suggestion) => {
    try {
      const place = suggestion.placePrediction.toPlace();
      await place.fetchFields({ fields: ["displayName", "location", "formattedAddress", "types"] });
      sessionTokenRef.current = null;
      setSuggestions([]);
      if (place.location) {
        const lat = typeof place.location.lat === "function" ? place.location.lat() : place.location.lat;
        const lng = typeof place.location.lng === "function" ? place.location.lng() : place.location.lng;
        const label = place.displayName || place.formattedAddress || searchInput;
        const types = place.types || [];
        const isCountry = types.includes("country");
        const isState = types.includes("administrative_area_level_1");
        setSearchInput(label);
        moveCamera(lat, lng, label, isCountry ? 6 : isState ? 8 : 12, isCountry ? 50000 : isState ? 40000 : 15000);
      }
    } catch (err) {
      setSearchError(err?.message || "Could not load selected place details.");
    }
  };

  const handleMapClick = (event) => {
    const latLng = event.detail?.latLng;
    if (!latLng) return;
    const lat = Number(latLng.lat);
    const lng = Number(latLng.lng);
    moveCamera(lat, lng, `Selected Pin (${lat.toFixed(3)}, ${lng.toFixed(3)})`);
  };

  const tickedIds = new Set(customPlanItems.map((item) => item.id));
  const activeGroup = PLACE_GROUPS.find((g) => g.id === activeTab) || PLACE_GROUPS[0];
  const visibleItems = results[activeTab] || [];

  return (
    <div className="map-explorer-grid">
      <div className="map-canvas-panel">
        <div className="map-search-bar">
          <div className="search-field map-search-input">
            <Search size={17} aria-hidden="true" />
            <input
              type="search"
              placeholder="Search any city or place worldwide (e.g., Tokyo, Pune, Rome)..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              aria-label="Search worldwide destination on Google Maps"
            />
            {isSearching && <Loader2 size={16} className="spin" aria-hidden="true" />}
          </div>

          {suggestions.length > 0 && (
            <ul className="map-suggestions" role="listbox" aria-label="Place suggestions">
              {suggestions.map((s, idx) => {
                const text = s.placePrediction?.text?.toString() || "";
                return (
                  <li key={`${text}-${idx}`}>
                    <button type="button" onClick={() => handleSelectSuggestion(s)}>
                      <MapPin size={14} aria-hidden="true" />
                      <span>{text}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {searchError && <p className="map-inline-error">{searchError}</p>}
        </div>

        <div className="map-quick-chips">
          {QUICK_LOCATIONS.map((q) => (
            <button key={q.label} type="button" className="chip-btn" onClick={() => moveCamera(q.lat, q.lng, q.label, q.zoom, q.radius)}>
              <Globe size={13} aria-hidden="true" style={{ marginRight: 4, verticalAlign: "-2px" }} />
              {q.label}
            </button>
          ))}
          <button
            type="button"
            className="chip-btn"
            onClick={() => {
              userPickedRef.current = false;
              setSelectedRadius(12000);
              setSelectedCenter(DEFAULT_CENTER);
              setLocationLabel("Sangamner, Maharashtra");
              if (map) {
                map.panTo(DEFAULT_CENTER);
                map.setZoom(11);
              }
              if (typeof onResetToMaharashtra === "function") onResetToMaharashtra();
            }}
          >
            Default: Maharashtra / India
          </button>
        </div>

        <div className="map-frame">
          <GoogleMap
            mapId="DEMO_MAP_ID"
            defaultCenter={DEFAULT_CENTER}
            defaultZoom={11}
            gestureHandling="greedy"
            onClick={handleMapClick}
            internalUsageAttributionIds={["gmp_git_agentskills_v1"]}
          >
            <AdvancedMarker position={selectedCenter} title={locationLabel}>
              <Pin background="#171b20" borderColor="#ffffff" glyphColor="#e6b44c" scale={1.15} />
            </AdvancedMarker>

            {PLACE_GROUPS.flatMap((group) =>
              (results[group.id] || []).map((place) => (
                <AdvancedMarker
                  key={place.id}
                  position={{ lat: place.lat, lng: place.lng }}
                  title={place.name}
                  onClick={() => setActiveMarker(place)}
                >
                  <Pin
                    background={tickedIds.has(place.id) ? "#e6b44c" : group.pinBg}
                    borderColor="#ffffff"
                    glyphColor={tickedIds.has(place.id) ? "#171b20" : group.pinGlyph}
                  />
                </AdvancedMarker>
              ))
            )}

            {activeMarker && (
              <InfoWindow position={{ lat: activeMarker.lat, lng: activeMarker.lng }} onCloseClick={() => setActiveMarker(null)}>
                <div className="map-infowindow">
                  <strong>{activeMarker.name}</strong>
                  {activeMarker.rating !== null && (
                    <span>
                      ★ {activeMarker.rating.toFixed(1)}
                      {activeMarker.ratingCount ? ` (${activeMarker.ratingCount.toLocaleString()})` : ""}
                    </span>
                  )}
                  <p>{activeMarker.address}</p>
                  <div className="map-infowindow-actions">
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => onToggleCustomPlace(activeMarker)}>
                      {tickedIds.has(activeMarker.id) ? "Added ✓" : "Tick to add"}
                    </button>
                    <a href={activeMarker.googleMapsURI} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
                      Open
                      <ExternalLink size={13} />
                    </a>
                  </div>
                </div>
              </InfoWindow>
            )}
          </GoogleMap>
        </div>

        <p className="sample-note" style={{ marginTop: 10 }}>
          <Navigation size={13} style={{ verticalAlign: "-2px", marginRight: 5 }} aria-hidden="true" />
          Click anywhere on the map to drop a pin and discover live nearby stops, food spots, and stays via Google Maps Places API (New).
        </p>
      </div>

      <aside className="panel map-results-panel">
        <div className="map-results-head">
          <div>
            <h2>{locationLabel}</h2>
            <p>Tick any stop, food spot, or stay below to add it straight into your Travel Planner.</p>
          </div>
          <div className="map-head-btns">
            <Link className="btn btn-primary btn-sm" to="/planner">
              Planner ({plannerTotalCount})
            </Link>
            <Link className="btn btn-outline btn-sm" to="/#follow-the-journey" title="Fly the paper plane through this place on the homepage">
              <Send size={13} />
              Fly route
            </Link>
          </div>
        </div>

        <div className="map-tabs" role="tablist" aria-label="Nearby categories">
          {PLACE_GROUPS.map((g) => {
            const Icon = g.icon;
            return (
              <button
                key={g.id}
                role="tab"
                type="button"
                aria-selected={activeTab === g.id}
                className={`map-tab-btn${activeTab === g.id ? " is-active" : ""}`}
                onClick={() => setActiveTab(g.id)}
              >
                <Icon size={15} aria-hidden="true" />
                <span>{g.id === "stop" ? "Stops" : g.id === "food" ? "Food" : "Stays"}</span>
                <span className="map-tab-count tabular">{(results[g.id] || []).length}</span>
              </button>
            );
          })}
        </div>

        {isLoadingNearby ? (
          <div className="empty-state">
            <Loader2 size={22} className="spin" style={{ margin: "0 auto 8px" }} aria-hidden="true" />
            <p>Fetching live {activeGroup.label.toLowerCase()} from Google Maps...</p>
          </div>
        ) : (
          <>
            {nearbyError && (
              <div className="form-feedback is-error" style={{ marginBottom: 12 }}>
                {nearbyError}
              </div>
            )}
            {visibleItems.length === 0 ? (
              <div className="empty-state">
                <p>No {activeGroup.label.toLowerCase()} found for this pin. Try switching to Stops or clicking a nearby city.</p>
              </div>
            ) : (
              <ul className="map-place-checklist">
                {visibleItems.map((place) => {
                  const checked = tickedIds.has(place.id);
                  return (
                    <li key={place.id} className={`map-place-row${checked ? " is-ticked" : ""}`}>
                      <label className="map-place-check">
                        <input type="checkbox" checked={checked} onChange={() => onToggleCustomPlace(place)} />
                        {place.photoUrl && <img className="map-place-thumb" src={place.photoUrl} alt="" width="56" height="56" loading="lazy" />}
                        <div className="map-place-info">
                          <strong>{place.name}</strong>
                          <span>
                            {place.rating !== null
                              ? `★ ${place.rating.toFixed(1)}`
                              : place.source === "wikipedia"
                                ? "Wikipedia landmark"
                                : "Google Maps listing"}
                            {place.ratingCount ? ` (${place.ratingCount.toLocaleString()})` : ""}
                          </span>
                          <p>{place.address}</p>
                        </div>
                      </label>
                      <div className="map-place-actions">
                        {checked && (
                          <span className="map-added-tag">
                            <Check size={12} /> Added
                          </span>
                        )}
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label={`Focus ${place.name} on map`}
                          onClick={() => {
                            setActiveMarker(place);
                            if (map) map.panTo({ lat: place.lat, lng: place.lng });
                          }}
                        >
                          <MapPin size={14} />
                        </button>
                        <a className="icon-btn" href={place.googleMapsURI} target="_blank" rel="noopener noreferrer" aria-label={`Open ${place.name} on Google Maps`}>
                          <ExternalLink size={14} />
                        </a>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}

        <p className="sample-note" style={{ marginTop: 16 }}>
          Data powered live by Google Maps Platform. Subject to the{" "}
          <a href="https://maps.google.com/help/terms_maps/?utm_campaign=gmp_git_agentskills_v1" target="_blank" rel="noopener noreferrer">
            Google Maps End User Terms
          </a>
          . Never use Maps data to train AI models.
        </p>
      </aside>
    </div>
  );
}
