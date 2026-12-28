/**
 * Global search modal (Ctrl+K / Cmd+K or navbar search button).
 * What it does: searches active destination items, live worldwide places via
 *   Open-Meteo Geocoding, and the Maharashtra archive; clicking a world result
 *   activates the full site for that place without reloading.
 * How to change: tweak geocoding/journey hydration in src/services/geocodingApi.js.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Globe, Loader2, MapPin, Search, X } from "lucide-react";
import { DESTINATIONS, HERITAGE_STORIES } from "../data/heritageData.js";
import SmartPlaceImage from "./SmartPlaceImage.jsx";
import { buildDestinationJourney, searchGlobalPlaces } from "../services/geocodingApi.js";

export default function SearchOverlay({
  open,
  onClose,
  customJourney = null,
  onSelectHub,
  onSetCustomJourney
}) {
  const [query, setQuery] = useState("");
  const [worldMatches, setWorldMatches] = useState([]);
  const [isSearchingWorld, setIsSearchingWorld] = useState(false);
  const [activatingId, setActivatingId] = useState("");
  const dialogRef = useRef(null);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      setTimeout(() => inputRef.current?.focus(), 40);
    } else if (!open && dialog.open) {
      dialog.close();
      setQuery("");
      setWorldMatches([]);
    }
  }, [open]);

  // Debounced live worldwide city & country search via Open-Meteo Geocoding (free, zero API key)
  useEffect(() => {
    const trimmed = query.trim();
    if (!open || trimmed.length < 2) {
      setWorldMatches([]);
      setIsSearchingWorld(false);
      return;
    }

    let cancelled = false;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setIsSearchingWorld(true);
      try {
        const list = await searchGlobalPlaces(trimmed, { count: 6, signal: controller.signal });
        if (!cancelled) setWorldMatches(list);
      } catch {
        if (!cancelled) setWorldMatches([]);
      } finally {
        if (!cancelled) setIsSearchingWorld(false);
      }
    }, 260);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [open, query]);

  const q = query.trim().toLowerCase();
  const hasCustom = Boolean(customJourney && customJourney.mainPlace);
  const activeName = hasCustom ? customJourney.mainPlace.name : "";

  const activePlaceItems = useMemo(() => {
    if (!hasCustom) return [];
    const all = [
      ...(customJourney.stops || []),
      ...(customJourney.food || []),
      ...(customJourney.stays || [])
    ];
    return all.filter(
      (item) =>
        !q ||
        (item.name || "").toLowerCase().includes(q) ||
        (item.address || "").toLowerCase().includes(q) ||
        (item.type || "").toLowerCase().includes(q)
    );
  }, [hasCustom, customJourney, q]);

  const activeStories = useMemo(() => {
    if (!hasCustom || !q) return [];
    return (customJourney.heritageStories || []).filter(
      (s) =>
        (s.title || "").toLowerCase().includes(q) ||
        (s.label || "").toLowerCase().includes(q) ||
        (s.body || "").toLowerCase().includes(q)
    );
  }, [hasCustom, customJourney, q]);

  const matchedDestinations = useMemo(
    () =>
      DESTINATIONS.filter(
        (d) =>
          !q ||
          d.name.toLowerCase().includes(q) ||
          d.location.toLowerCase().includes(q) ||
          d.category.toLowerCase().includes(q) ||
          d.region.toLowerCase().includes(q) ||
          d.brief.toLowerCase().includes(q)
      ),
    [q]
  );

  const matchedStories = useMemo(
    () =>
      q
        ? HERITAGE_STORIES.filter(
            (s) =>
              s.title.toLowerCase().includes(q) ||
              s.label.toLowerCase().includes(q) ||
              s.body.toLowerCase().includes(q)
          )
        : [],
    [q]
  );

  const go = (path) => {
    onClose();
    navigate(path);
  };

  const activateWorldPlace = async (place) => {
    if (!place || activatingId) return;
    setActivatingId(place.id);
    try {
      if (typeof onSelectHub === "function") onSelectHub(place);
      if (typeof onSetCustomJourney === "function") {
        const journey = await buildDestinationJourney(place);
        onSetCustomJourney(journey);
      }
      go("/");
    } finally {
      setActivatingId("");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    if (activePlaceItems.length > 0 && q) {
      go("/destinations");
    } else if (worldMatches.length > 0) {
      activateWorldPlace(worldMatches[0]);
    } else if (matchedDestinations.length > 0) {
      go(`/destinations/${matchedDestinations[0].id}`);
    }
  };

  const totalMatches =
    activePlaceItems.length + activeStories.length + worldMatches.length + matchedDestinations.length + matchedStories.length;

  return (
    <dialog
      className="modal search-modal"
      ref={dialogRef}
      aria-label="Search destinations and heritage stories"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="search-modal-head">
        <Search size={19} className="search-modal-icon" aria-hidden="true" />
        <input
          ref={inputRef}
          type="search"
          placeholder="Search any city, country, landmark, or story..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          aria-label="Search query"
        />
        {isSearchingWorld && <Loader2 size={16} className="spin" aria-hidden="true" />}
        <button className="icon-btn" type="button" onClick={onClose} aria-label="Close search">
          <X size={18} />
        </button>
      </div>

      <div className="search-modal-body">
        {/* 1. Active Destination Items (when user picked a worldwide place!) */}
        {activePlaceItems.length > 0 && (
          <>
            <div className="search-group-label">
              {q ? `In ${activeName} (${activePlaceItems.length})` : `Highlights in ${activeName}`}
            </div>
            <ul className="search-results">
              {activePlaceItems.slice(0, q ? 6 : 4).map((item) => (
                <li key={item.id}>
                  <button type="button" className="search-result-item" onClick={() => go("/destinations")}>
                    <SmartPlaceImage
                      src={item.photoUrl || ""}
                      alt=""
                      fallbackQuery={item.name}
                      cityHint={activeName}
                      width="72"
                      height="54"
                    />
                    <div className="search-result-text">
                      <strong>{item.name}</strong>
                      <span>
                        <MapPin size={13} aria-hidden="true" />
                        {item.type === "food" ? "Food" : item.type === "stay" ? "Stay" : "Stop"}
                        {item.address ? ` · ${item.address}` : ""}
                      </span>
                    </div>
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}

        {/* 2. Live Worldwide City & Country Search */}
        {q.length >= 2 && (worldMatches.length > 0 || isSearchingWorld) && (
          <>
            <div className="search-group-label" style={{ marginTop: activePlaceItems.length > 0 ? 18 : 0 }}>
              {isSearchingWorld && worldMatches.length === 0
                ? "Searching worldwide..."
                : `Worldwide Destinations (${worldMatches.length})`}
            </div>
            {worldMatches.length > 0 && (
              <ul className="search-results">
                {worldMatches.map((place) => {
                  const loading = activatingId === place.id;
                  return (
                    <li key={place.id}>
                      <button
                        type="button"
                        className="search-result-item"
                        disabled={Boolean(activatingId)}
                        onClick={() => activateWorldPlace(place)}
                      >
                        <div className="journey-media-fallback" style={{ width: 72, height: 54, minHeight: 0, padding: 0, borderRadius: 6 }}>
                          {loading ? <Loader2 size={18} className="spin" aria-hidden="true" /> : <Globe size={20} aria-hidden="true" />}
                        </div>
                        <div className="search-result-text">
                          <strong>{place.name}</strong>
                          <span>
                            <Globe size={13} aria-hidden="true" />
                            {loading ? "Loading destination..." : `${place.isCountry ? "Country" : "Explore"} · ${place.tag}`}
                          </span>
                        </div>
                        <ArrowRight size={16} aria-hidden="true" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}

        {/* 3. Curated Maharashtra Stops */}
        {matchedDestinations.length > 0 && (
          <>
            <div className="search-group-label" style={{ marginTop: activePlaceItems.length > 0 || worldMatches.length > 0 ? 18 : 0 }}>
              {q ? `Maharashtra Archive (${matchedDestinations.length})` : "Popular Maharashtra stops"}
            </div>
            <ul className="search-results">
              {matchedDestinations.slice(0, hasCustom && !q ? 4 : 6).map((d) => (
                <li key={d.id}>
                  <button type="button" className="search-result-item" onClick={() => go(`/destinations/${d.id}`)}>
                    <img src={d.image} alt="" width="72" height="54" />
                    <div className="search-result-text">
                      <strong>{d.name}</strong>
                      <span>
                        <MapPin size={13} aria-hidden="true" />
                        {d.location} &middot; {d.category}
                      </span>
                    </div>
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}

        {/* 4. Active Destination & Maharashtra Heritage Stories */}
        {(activeStories.length > 0 || matchedStories.length > 0) && (
          <>
            <div className="search-group-label" style={{ marginTop: 18 }}>
              Heritage &amp; Culture Stories ({activeStories.length + matchedStories.length})
            </div>
            <ul className="search-results">
              {[...activeStories, ...matchedStories].slice(0, 6).map((s) => (
                <li key={s.id}>
                  <button type="button" className="search-result-item" onClick={() => go("/heritage")}>
                    <SmartPlaceImage
                      src={s.image || ""}
                      alt=""
                      fallbackQuery={s.title}
                      cityHint={activeName}
                      width="72"
                      height="54"
                    />
                    <div className="search-result-text">
                      <strong>{s.title}</strong>
                      <span>Heritage &middot; {s.label}</span>
                    </div>
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}

        {q && !isSearchingWorld && totalMatches === 0 && (
          <p className="search-empty">
            No destinations or stories matched &ldquo;{query}&rdquo;. Try a city, country, fort, or temple name.
          </p>
        )}
      </div>
    </dialog>
  );
}
