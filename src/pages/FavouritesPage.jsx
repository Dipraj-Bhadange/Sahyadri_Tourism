/**
 * Saved Destinations page ("/favourites").
 * What it does: lists Maharashtra destinations the user hearted (persisted in
 *   localStorage) with quick links to remove or add them to the Travel Planner.
 * How to change: edit the card layout below or change storage keys inside
 *   src/utils/storage.js.
 */
import { Link } from "react-router-dom";
import { Check, Heart, MapPin, Plus } from "lucide-react";
import { DESTINATIONS } from "../data/heritageData.js";

export default function FavouritesPage({ favourites, selectedIds, onToggleFav, onToggleStop }) {
  const saved = DESTINATIONS.filter((d) => favourites.includes(d.id));

  return (
    <div className="page-shell">
      <div className="container">
        <div className="page-intro">
          <h1>Saved Destinations</h1>
          <p>Your personal shortlist stored privately in localStorage — jump straight back in or move favourites into your travel planner.</p>
        </div>

        {saved.length === 0 ? (
          <div className="empty-state">
            <Heart size={28} style={{ margin: "0 auto 12px", color: "var(--accent)" }} aria-hidden="true" />
            <p>You have not saved any destinations yet.</p>
            <Link className="btn btn-primary" to="/destinations" style={{ marginTop: 16 }}>
              Explore Destinations
            </Link>
          </div>
        ) : (
          <div className="dest-grid">
            {saved.map((d) => {
              const isAdded = selectedIds.includes(d.id);
              return (
                <article className="dest-card" key={d.id}>
                  <Link className="dest-card-media" to={`/destinations/${d.id}`}>
                    <img src={d.image} alt={d.imageAlt} width="960" height="720" />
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
                        className="icon-btn is-faved"
                        type="button"
                        aria-label={`Remove ${d.name} from saved`}
                        onClick={() => onToggleFav(d.id)}
                      >
                        <Heart size={16} fill="currentColor" />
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
