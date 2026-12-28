/**
 * Destinations explorer page ("/destinations").
 * What it does: displays either live nearby places/food/stays for the active
 *   world destination OR the filterable/sortable Maharashtra archive with Grid
 *   and List views, search, category/region filters, favourites, and planner ticks.
 * How to change: edit filter tabs in LIVE_TABS below, or add/edit default
 *   places, categories, and regions in src/data/heritageData.js.
 */
import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  BedDouble,
  Check,
  ExternalLink,
  Globe,
  Grid2X2,
  Heart,
  Landmark,
  List,
  MapPin,
  Plus,
  RotateCcw,
  Search,
  Utensils
} from "lucide-react";
import { CATEGORIES, DESTINATIONS, REGIONS } from "../data/heritageData.js";
import SmartPlaceImage from "../components/SmartPlaceImage.jsx";

const LIVE_TABS = [
  { id: "all", label: "All Nearby" },
  { id: "stop", label: "Popular Stops" },
  { id: "food", label: "Food & Dining" },
  { id: "stay", label: "Stays & Lodging" }
];

export default function DestinationsPage({
  favourites,
  selectedIds,
  customJourney,
  customPlanItems = [],
  onToggleFav,
  onToggleStop,
  onToggleCustomPlace,
  onClearCustomJourney
}) {
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get("category") || "All";
  const hasCustom = Boolean(customJourney && customJourney.mainPlace);

  const [sourceMode, setSourceMode] = useState(hasCustom ? "world" : "maharashtra");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(CATEGORIES.includes(initialCategory) ? initialCategory : "All");
  const [region, setRegion] = useState("All Regions");
  const [liveType, setLiveType] = useState("all");
  const [sortBy, setSortBy] = useState("featured");
  const [viewMode, setViewMode] = useState("grid");

  const activeWorldMode = hasCustom && sourceMode === "world";
  const tickedIds = useMemo(() => new Set(customPlanItems.map((i) => i.id)), [customPlanItems]);

  const liveAll = useMemo(() => {
    if (!hasCustom) return [];
    return [
      ...(customJourney.stops || []),
      ...(customJourney.food || []),
      ...(customJourney.stays || [])
    ];
  }, [hasCustom, customJourney]);

  const filteredLive = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = liveAll.filter((item) => {
      const matchType = liveType === "all" || item.type === liveType;
      const matchQ =
        !q ||
        item.name.toLowerCase().includes(q) ||
        (item.address || "").toLowerCase().includes(q);
      return matchType && matchQ;
    });
    if (sortBy === "name") return [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sortBy === "rating") return [...list].sort((a, b) => (b.rating || 0) - (a.rating || 0));
    return list;
  }, [liveAll, liveType, query, sortBy]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = DESTINATIONS.filter((d) => {
      const matchQuery =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.location.toLowerCase().includes(q) ||
        d.brief.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q);
      const matchCategory =
        category === "All" ||
        d.category === category ||
        (category === "Hidden gems" && d.hiddenGem);
      const matchRegion = region === "All Regions" || d.region === region;
      return matchQuery && matchCategory && matchRegion;
    });

    if (sortBy === "name") return [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sortBy === "elevation") {
      const elev = (s) => parseInt(s.replace(/[^\d]/g, ""), 10) || 0;
      return [...list].sort((a, b) => elev(b.elevation) - elev(a.elevation));
    }
    if (sortBy === "journey") {
      return [...list].sort((a, b) => (a.journeyOrder ?? 99) - (b.journeyOrder ?? 99));
    }
    return list;
  }, [query, category, region, sortBy]);

  const placeName = hasCustom ? customJourney.mainPlace.name : "";

  return (
    <div className="page-shell">
      <div className="container">
        <div className="page-intro">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 16, flexWrap: "wrap" }}>
            <div>
              <h1>{activeWorldMode ? `Destinations in ${placeName}` : "Discover Destinations"}</h1>
              <p>
                {activeWorldMode
                  ? `Showing live popular stops, restaurants, and stays discovered around ${placeName} via Google Maps.`
                  : "Browse curated Maharashtra heritage stops, or choose any country or city worldwide on Explore Map."}
              </p>
            </div>
            <div className="stop-actions">
              {hasCustom && (
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setSourceMode(activeWorldMode ? "maharashtra" : "world")}
                >
                  {activeWorldMode ? "View Maharashtra Archive" : `Back to ${placeName.split(",")[0]}`}
                </button>
              )}
              <Link className="btn btn-primary btn-sm" to="/map">
                <Globe size={15} />
                {hasCustom ? "Change Country / City" : "Pick Worldwide Location"}
              </Link>
              {hasCustom && (
                <button type="button" className="icon-btn" title="Reset to Maharashtra" aria-label="Reset to Maharashtra" onClick={() => { onClearCustomJourney(); setSourceMode("maharashtra"); }}>
                  <RotateCcw size={15} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Search, Filter, Sort & View Controls */}
        <div className="filter-bar">
          <div className="search-field">
            <Search size={17} aria-hidden="true" />
            <input
              type="search"
              placeholder={activeWorldMode ? `Search stops, food, or stays in ${placeName}...` : "Search by place, district, or keyword..."}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Filter destinations"
            />
          </div>

          {!activeWorldMode && (
            <select
              className="filter-select"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              aria-label="Filter by region"
            >
              {REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          )}

          <select
            className="filter-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort destinations"
          >
            <option value="featured">Sort: Popularity / Curated</option>
            {activeWorldMode && <option value="rating">Sort: Highest rating</option>}
            {!activeWorldMode && <option value="journey">Sort: Journey sequence</option>}
            <option value="name">Sort: Name (A–Z)</option>
            {!activeWorldMode && <option value="elevation">Sort: Elevation (high–low)</option>}
          </select>

          <div className="view-toggle" role="group" aria-label="View layout">
            <button
              type="button"
              className={viewMode === "grid" ? "is-active" : ""}
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
            >
              <Grid2X2 size={16} />
            </button>
            <button
              type="button"
              className={viewMode === "list" ? "is-active" : ""}
              onClick={() => setViewMode("list")}
              aria-label="Editorial list view"
            >
              <List size={16} />
            </button>
          </div>
        </div>

        {/* Category Strip */}
        <div className="category-strip" role="group" aria-label="Filter by category">
          {activeWorldMode
            ? LIVE_TABS.map((t) => (
                <button
                  key={t.id}
                  className={`chip-btn${liveType === t.id ? " is-active" : ""}`}
                  type="button"
                  onClick={() => setLiveType(t.id)}
                >
                  {t.label}
                </button>
              ))
            : CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  className={`chip-btn${category === cat ? " is-active" : ""}`}
                  type="button"
                  onClick={() => setCategory(cat)}
                >
                  {cat}
                </button>
              ))}
        </div>

        {activeWorldMode ? (
          <>
            <p className="results-count tabular">
              Showing {filteredLive.length} of {liveAll.length} live places around {placeName}
            </p>
            {filteredLive.length === 0 ? (
              <div className="empty-state">
                <p>
                  {query
                    ? `No live places matched "${query}".`
                    : `No ${liveType === "food" ? "food spots" : liveType === "stay" ? "stays" : "places"} loaded yet for ${placeName}. Open Explore Map to query Google Places directly.`}
                </p>
                {!query && (
                  <Link className="btn btn-primary btn-sm" to="/map" style={{ marginTop: 12 }}>
                    <Globe size={14} />
                    Open Explore Map
                  </Link>
                )}
              </div>
            ) : (
              <div className={viewMode === "grid" ? "dest-grid" : "dest-list"}>
                {filteredLive.map((item) => {
                  const isAdded = tickedIds.has(item.id);
                  const Icon = item.type === "food" ? Utensils : item.type === "stay" ? BedDouble : Landmark;
                  const typeLabel = item.type === "food" ? "Food & Dining" : item.type === "stay" ? "Stay & Lodging" : "Popular Stop";
                  return (
                    <article className={`dest-card${viewMode === "list" ? " is-list" : ""}`} key={item.id}>
                      <a className="dest-card-media" href={item.googleMapsURI} target="_blank" rel="noopener noreferrer">
                        <SmartPlaceImage
                          src={item.photoUrl || ""}
                          alt={item.name}
                          fallbackQuery={item.name}
                          cityHint={placeName}
                          width="960"
                          height="720"
                          badge={typeLabel}
                          fallbackStyle={{ minHeight: 200 }}
                          fallbackIcon={Icon}
                        />
                      </a>
                      <div className="dest-card-body">
                        <div className="dest-card-meta">
                          <span>
                            <MapPin size={13} aria-hidden="true" />
                            {placeName.split(",")[0]}
                          </span>
                          <span className="tabular">
                            {typeof item.rating === "number"
                              ? `★ ${item.rating.toFixed(1)}`
                              : item.source === "wikipedia"
                                ? "Wikipedia"
                                : "Google Maps"}
                          </span>
                        </div>
                        <h2>
                          <a href={item.googleMapsURI} target="_blank" rel="noopener noreferrer">
                            {item.name}
                          </a>
                        </h2>
                        <p>{item.address || `Discovered near ${placeName}.`}</p>
                        <div className="stop-actions">
                          <button
                            className={`btn btn-sm ${isAdded ? "btn-outline is-added" : "btn-primary"}`}
                            type="button"
                            onClick={() => onToggleCustomPlace(item)}
                          >
                            {isAdded ? <Check size={14} /> : <Plus size={14} />}
                            {isAdded ? "Added to Planner" : "Tick to Add"}
                          </button>
                          <a className="btn btn-outline btn-sm" href={item.googleMapsURI} target="_blank" rel="noopener noreferrer">
                            Google Maps
                            <ExternalLink size={13} />
                          </a>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          <>
            <p className="results-count tabular">
              Showing {filtered.length} of {DESTINATIONS.length} destinations
            </p>
            {filtered.length === 0 ? (
              <div className="empty-state">
                <p>No destinations match your current search or filter selection.</p>
                <button
                  className="btn btn-outline btn-sm"
                  type="button"
                  style={{ marginTop: 12 }}
                  onClick={() => {
                    setQuery("");
                    setCategory("All");
                    setRegion("All Regions");
                  }}
                >
                  Reset all filters
                </button>
              </div>
            ) : (
              <div className={viewMode === "grid" ? "dest-grid" : "dest-list"}>
                {filtered.map((d) => {
                  const isFav = favourites.includes(d.id);
                  const isAdded = selectedIds.includes(d.id);
                  return (
                    <article className={`dest-card${viewMode === "list" ? " is-list" : ""}`} key={d.id}>
                      <Link className="dest-card-media" to={`/destinations/${d.id}`}>
                        <img src={d.image} alt={d.imageAlt} width="960" height="720" loading="lazy" decoding="async" />
                        <span className="stop-order-badge">{d.category}</span>
                      </Link>
                      <div className="dest-card-body">
                        <div className="dest-card-meta">
                          <span>
                            <MapPin size={13} aria-hidden="true" />
                            {d.region}
                          </span>
                          <span className="tabular">{d.elevation}</span>
                        </div>
                        <h2>
                          <Link to={`/destinations/${d.id}`}>{d.name}</Link>
                        </h2>
                        <p>{d.brief}</p>
                        <div className="stop-actions">
                          <Link className="btn btn-primary btn-sm" to={`/destinations/${d.id}`}>
                            Explore
                          </Link>
                          <button
                            className={`btn btn-outline btn-sm${isAdded ? " is-added" : ""}`}
                            type="button"
                            onClick={() => onToggleStop(d.id)}
                          >
                            {isAdded ? <Check size={14} /> : <Plus size={14} />}
                            {isAdded ? "Planned" : "Add to trip"}
                          </button>
                          <button
                            className={`icon-btn${isFav ? " is-faved" : ""}`}
                            type="button"
                            aria-label={isFav ? `Unsave ${d.name}` : `Save ${d.name}`}
                            onClick={() => onToggleFav(d.id)}
                          >
                            <Heart size={16} fill={isFav ? "currentColor" : "none"} />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
