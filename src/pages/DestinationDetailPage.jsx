/**
 * Single destination guide page ("/destinations/:id").
 * What it does: shows a gallery switcher, overview, history, cultural notes,
 *   visitor info, travel tips, nearby attractions, and save/add-to-planner actions.
 * How to change: edit any destination's text, images, tips, or nearby links in
 *   DESTINATIONS inside src/data/heritageData.js.
 */
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Calendar, Check, Clock, Compass, Heart, Info, MapPin, Plus } from "lucide-react";
import { DESTINATIONS } from "../data/heritageData.js";

export default function DestinationDetailPage({ favourites, selectedIds, onToggleFav, onToggleStop }) {
  const { id } = useParams();
  const dest = DESTINATIONS.find((d) => d.id === id);
  const [activeImg, setActiveImg] = useState(dest?.image || "");

  useEffect(() => {
    if (dest) setActiveImg(dest.image);
  }, [dest]);

  if (!dest) {
    return (
      <div className="page-shell">
        <div className="container empty-state">
          <h1>Destination not found</h1>
          <p style={{ margin: "12px auto 20px" }}>We could not find a heritage guide for that address.</p>
          <Link className="btn btn-primary" to="/destinations">
            Browse all destinations
          </Link>
        </div>
      </div>
    );
  }

  const isFav = favourites.includes(dest.id);
  const isAdded = selectedIds.includes(dest.id);
  const nearbyPlaces = dest.nearby.map((nid) => DESTINATIONS.find((x) => x.id === nid)).filter(Boolean);

  return (
    <div className="page-shell">
      <div className="container">
        <Link className="back-link" to="/destinations">
          <ArrowLeft size={16} />
          Back to destinations
        </Link>

        <div className="detail-header">
          <div>
            <h1>{dest.name}</h1>
            <div className="detail-meta-strip">
              <span>
                <MapPin size={15} aria-hidden="true" />
                {dest.location}
              </span>
              <span>
                <Calendar size={15} aria-hidden="true" />
                Best season: {dest.season}
              </span>
              <span>
                <Clock size={15} aria-hidden="true" />
                Suggested stay: {dest.duration}
              </span>
              <span>
                <Compass size={15} aria-hidden="true" />
                {dest.elevation}
              </span>
            </div>
          </div>

          <div className="stop-actions">
            <button
              className={`btn btn-primary btn-sm${isAdded ? " is-added" : ""}`}
              type="button"
              onClick={() => onToggleStop(dest.id)}
            >
              {isAdded ? <Check size={15} /> : <Plus size={15} />}
              {isAdded ? "In My Itinerary" : "Add to Itinerary"}
            </button>
            <button
              className={`btn btn-outline btn-sm${isFav ? " is-added" : ""}`}
              type="button"
              onClick={() => onToggleFav(dest.id)}
            >
              <Heart size={15} fill={isFav ? "currentColor" : "none"} />
              {isFav ? "Saved" : "Save Destination"}
            </button>
          </div>
        </div>

        {/* Interactive Image Gallery */}
        <div className="detail-gallery">
          <div className="detail-main-photo">
            <img src={activeImg || dest.image} alt={dest.imageAlt} width="1280" height="720" />
          </div>
          <div className="detail-thumbs">
            {dest.gallery.map((src, idx) => (
              <button
                key={`${src}-${idx}`}
                className={`detail-thumb-btn${(activeImg || dest.image) === src ? " is-active" : ""}`}
                type="button"
                onClick={() => setActiveImg(src)}
                aria-label={`View gallery photo ${idx + 1} for ${dest.name}`}
              >
                <img src={src} alt="" width="320" height="220" />
              </button>
            ))}
          </div>
        </div>

        {/* Two-column editorial narrative */}
        <div className="detail-content-grid">
          <div className="detail-narrative">
            <section>
              <h2>Overview</h2>
              <p>{dest.overview}</p>
            </section>
            <section>
              <h2>Historical Background</h2>
              <p>{dest.history}</p>
            </section>
            <section>
              <h2>Cultural Significance</h2>
              <p>{dest.significance}</p>
            </section>
            <section>
              <h2>Things to Explore</h2>
              <ul className="detail-list">
                {dest.thingsToExplore.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          </div>

          <aside className="detail-sidebar">
            <div className="panel">
              <h3>Visitor Information</h3>
              <p className="detail-sidebar-note">
                <Info size={16} aria-hidden="true" />
                {dest.visitorInfo}
              </p>
              <div className="detail-fact-rows">
                <div>
                  <span>Geographical Location</span>
                  <strong>{dest.geography}</strong>
                </div>
                <div>
                  <span>Category</span>
                  <strong>{dest.category}</strong>
                </div>
                <div>
                  <span>Reference Span</span>
                  <strong>{dest.distanceLabel}</strong>
                </div>
                <div>
                  <span>Suggested Duration</span>
                  <strong>{dest.duration}</strong>
                </div>
              </div>
            </div>

            <div className="panel">
              <h3>Travel Tips</h3>
              <ul className="detail-list">
                {dest.tips.map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            </div>
          </aside>
        </div>

        {nearbyPlaces.length > 0 && (
          <section className="detail-nearby">
            <h2>Nearby &amp; Connected Stops</h2>
            <div className="gems-strip">
              {nearbyPlaces.map((np) => (
                <Link className="gem-item" key={np.id} to={`/destinations/${np.id}`}>
                  <img src={np.image} alt={np.imageAlt} width="640" height="480" loading="lazy" />
                  <div className="gem-item-body">
                    <span className="meta-loc-sm">{np.region}</span>
                    <h3>{np.name}</h3>
                    <p>{np.brief}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
