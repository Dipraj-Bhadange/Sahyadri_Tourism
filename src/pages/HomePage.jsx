import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Compass, Heart, MapPin, Sparkles } from "lucide-react";
import { DESTINATIONS, HERITAGE_STORIES } from "../data/heritageData.js";
import FlightRoute from "../components/FlightRoute.jsx";
import TwilightStory from "../components/TwilightStory.jsx";
import { PlaneIcon } from "../components/Icons.jsx";

export default function HomePage({
  selectedIds,
  favourites,
  customJourney,
  customPlanItems,
  onToggleStop,
  onToggleFav,
  onToggleCustomPlace,
  onClearCustomJourney
}) {
  const featured = DESTINATIONS.filter((d) => d.featured).slice(0, 4);
  const hiddenGems = DESTINATIONS.filter((d) => d.hiddenGem);
  const [heroLead, ...heroOthers] = featured;

  return (
    <>
      {/* 1. Editorial Split-Screen Hero (preserves the approved layout) */}
      <section className="hero" id="top" aria-label="SAHYADRI — Discover Beyond Destinations">
        <img
          className="hero-bg"
          src="assets/humayuns-tomb-hero.jpg"
          alt="Warm golden afternoon architectural view under a clear azure sky"
          width="1440"
          height="960"
          fetchpriority="high"
          decoding="sync"
        />

        <div className="hero-left">
          <div>
            <h1 className="hero-title">
              Some places are visited.
              <span>Others are remembered.</span>
            </h1>
          </div>

          <div className="hero-summary-bar">
            <p>
              SAHYADRI connects Sangamner, Ahilyanagar, and Maharashtra's forts, rock-cut sanctuaries, and mountain valleys into one thoughtful regional discovery guide.
            </p>
            <Link className="btn btn-light btn-pill btn-sm" to="/destinations">
              Explore places
              <ArrowUpRight size={15} />
            </Link>
          </div>

          <div className="hero-facts" aria-label="Regional scope">
            <div className="hero-fact">
              <strong>{DESTINATIONS.length}</strong>
              <span>Curated places</span>
            </div>
            <div className="hero-fact">
              <strong>1,424 m</strong>
              <span>Harishchandragad crest</span>
            </div>
            <div className="hero-fact">
              <strong>Ahilyanagar</strong>
              <span>Primary focus</span>
            </div>
          </div>

          <Link
            className="hero-preview-card"
            to="/destinations/sangamner"
            aria-label="Explore Sangamner & Pravara Valley"
          >
            <img
              src="assets/sangamner-valley.jpg"
              alt="Golden hour light over the Pravara river valley near Sangamner"
              width="1280"
              height="960"
            />
            <span className="hero-preview-overlay">
              <span className="hero-preview-tag">Sangamner &middot; Origin</span>
              <span className="hero-preview-note">Begin discovery &rarr;</span>
            </span>
          </Link>
        </div>

        <div className="hero-right">
          <div className="hero-pin-card">
            <div className="hero-pin-card-text">
              <strong>Ellora Caves</strong>
              <span>UNESCO &middot; Marathwada</span>
              <Link className="icon-btn icon-btn-dark" to="/destinations/ellora" aria-label="Explore Ellora Caves">
                <ArrowUpRight size={16} />
              </Link>
            </div>
            <img
              className="hero-pin-thumb"
              src="assets/ellora-kailasa.jpg"
              alt="Kailasa Temple monolith at Ellora Caves"
              width="320"
              height="220"
            />
          </div>

          <p className="hero-monument-caption">
            From dry-masonry basalt temples in Akole to monolithic Kailasa at Ellora and the crowning plateau of Raigad Fort, follow an illustrative paper-plane trail across Maharashtra below.
          </p>
        </div>

        <a className="hero-launch" href="#follow-the-journey">
          <PlaneIcon size={16} />
          Follow the Journey
        </a>
      </section>

      {/* 2. Featured Destinations — Editorial Asymmetric Layout */}
      <section className="section section-sand" aria-labelledby="featured-heading">
        <div className="container">
          <div className="section-head">
            <div>
              <h2 id="featured-heading">Featured Destinations</h2>
              <p>Starting right from Sangamner and Ahilyanagar, branching outward across the Western Ghats and Marathwada.</p>
            </div>
            <Link className="btn btn-outline btn-sm" to="/destinations">
              View all destinations
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="featured-mosaic">
            {heroLead && (
              <article className="featured-lead">
                <Link to={`/destinations/${heroLead.id}`} className="featured-media-wrap">
                  <img src={heroLead.image} alt={heroLead.imageAlt} width="1100" height="825" loading="lazy" decoding="async" />
                </Link>
                <div className="featured-copy">
                  <span className="meta-loc">
                    <MapPin size={14} aria-hidden="true" />
                    {heroLead.location}
                  </span>
                  <h3>{heroLead.name}</h3>
                  <p>{heroLead.overview}</p>
                  <div className="stop-actions">
                    <Link className="btn btn-primary btn-sm" to={`/destinations/${heroLead.id}`}>
                      Explore {heroLead.shortName}
                    </Link>
                    <button
                      className={`icon-btn${favourites.includes(heroLead.id) ? " is-faved" : ""}`}
                      type="button"
                      onClick={() => onToggleFav(heroLead.id)}
                      aria-label={favourites.includes(heroLead.id) ? `Unsave ${heroLead.name}` : `Save ${heroLead.name}`}
                    >
                      <Heart size={16} fill={favourites.includes(heroLead.id) ? "currentColor" : "none"} />
                    </button>
                  </div>
                </div>
              </article>
            )}

            <div className="featured-side-stack">
              {heroOthers.map((dest) => (
                <Link className="featured-compact" key={dest.id} to={`/destinations/${dest.id}`}>
                  <img src={dest.image} alt={dest.imageAlt} width="400" height="300" loading="lazy" decoding="async" />
                  <div>
                    <span className="meta-loc-sm">{dest.category}</span>
                    <h3>{dest.name}</h3>
                    <p>{dest.brief}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Signature Experience: Follow the Journey — Discover Maharashtra */}
      <FlightRoute
        selectedIds={selectedIds}
        favourites={favourites}
        customJourney={customJourney}
        customPlanItems={customPlanItems}
        onToggleStop={onToggleStop}
        onToggleFav={onToggleFav}
        onToggleCustomPlace={onToggleCustomPlace}
        onClearCustomJourney={onClearCustomJourney}
      />

      {/* 4. Cultural Heritage & Traditions Editorial Preview */}
      <section className="section section-sand" aria-labelledby="heritage-preview-heading">
        <div className="container">
          <div className="section-head">
            <div>
              <h2 id="heritage-preview-heading">Heritage, Architecture &amp; Living Culture</h2>
              <p>Stories behind dry-masonry basalt temples, shaded timber wadas, monsoon crafts, and regional food traditions.</p>
            </div>
            <Link className="btn btn-outline btn-sm" to="/heritage">
              Read heritage stories
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="heritage-preview-grid">
            {HERITAGE_STORIES.slice(0, 3).map((story) => (
              <article className="heritage-editorial-tile" key={story.id}>
                <img src={story.image} alt={story.alt} width="960" height="640" loading="lazy" decoding="async" />
                <div>
                  <span className="meta-loc-sm">{story.label}</span>
                  <h3>{story.title}</h3>
                  <p>{story.body}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Approved Twilight Feature Band (Mukunda Haveli — Broader Discovery) */}
      <TwilightStory />

      {/* 6. Hidden Gems & Interactive Inspiration */}
      <section className="section" aria-labelledby="gems-heading">
        <div className="container">
          <div className="section-head">
            <div>
              <h2 id="gems-heading">Hidden Gems &amp; Quieter Corners</h2>
              <p>Lesser-known shrines, historic gates, and restored residences worth slowing down for.</p>
            </div>
            <Link className="btn btn-outline btn-sm" to="/destinations?category=Hidden+gems">
              Filter hidden gems
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="gems-strip">
            {hiddenGems.map((gem) => (
              <Link className="gem-item" key={gem.id} to={`/destinations/${gem.id}`}>
                <img src={gem.image} alt={gem.imageAlt} width="640" height="480" loading="lazy" decoding="async" />
                <div className="gem-item-body">
                  <span className="meta-loc-sm">
                    <Sparkles size={13} aria-hidden="true" />
                    {gem.region}
                  </span>
                  <h3>{gem.name}</h3>
                  <p>{gem.brief}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Travel Planning Call to Action */}
      <section className="section section-sand" aria-labelledby="cta-heading">
        <div className="container">
          <div className="planning-cta-band">
            <div>
              <h2 id="cta-heading">Turn inspiration into your own Maharashtra route.</h2>
              <p>
                Reorder destinations, select travel dates, keep trip notes, and save named itineraries right inside your browser with zero login required.
              </p>
            </div>
            <div className="stop-actions">
              <Link className="btn btn-primary" to="/planner">
                <Compass size={17} />
                Open Travel Planner
              </Link>
              <Link className="btn btn-outline" to="/visitor-info">
                Visitor Information
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
