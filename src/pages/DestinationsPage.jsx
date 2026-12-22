import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Check, Grid2X2, Heart, List, MapPin, Plus, Search } from "lucide-react";
import { CATEGORIES, DESTINATIONS, REGIONS } from "../data/heritageData.js";

export default function DestinationsPage({ favourites, selectedIds, onToggleFav, onToggleStop }) {
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get("category") || "All";

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(CATEGORIES.includes(initialCategory) ? initialCategory : "All");
  const [region, setRegion] = useState("All Regions");
  const [sortBy, setSortBy] = useState("featured");
  const [viewMode, setViewMode] = useState("grid");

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

  return (
    <div className="page-shell">
      <div className="container">
        <div className="page-intro">
          <h1>Discover Destinations</h1>
          <p>
            Browse historic towns, hill forts, basalt temples, and landscapes across Sangamner, Ahilyanagar, Maharashtra, and selected broader Indian heritage extensions.
          </p>
        </div>

        {/* Search, Region, Sort & View Controls */}
        <div className="filter-bar">
          <div className="search-field">
            <Search size={17} aria-hidden="true" />
            <input
              type="search"
              placeholder="Search by place, district, or keyword..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Filter destinations"
            />
          </div>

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

          <select
            className="filter-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort destinations"
          >
            <option value="featured">Sort: Curated order</option>
            <option value="journey">Sort: Journey sequence</option>
            <option value="name">Sort: Name (A–Z)</option>
            <option value="elevation">Sort: Elevation (high–low)</option>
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

        {/* Category Filter Strip */}
        <div className="category-strip" role="group" aria-label="Filter by category">
          {CATEGORIES.map((cat) => (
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
                    <img src={d.image} alt={d.imageAlt} width="960" height="720" loading="lazy" />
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
      </div>
    </div>
  );
}
