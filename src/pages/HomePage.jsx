import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BedDouble,
  Check,
  Compass,
  ExternalLink,
  Globe,
  Heart,
  MapPin,
  Plus,
  RotateCcw,
  Sparkles,
  Utensils
} from "lucide-react";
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
  const isCustom = Boolean(customJourney && customJourney.mainPlace);
  const activeName = isCustom ? customJourney.mainPlace.name : "Sangamner & Maharashtra";
  const shortName = isCustom ? activeName.split(",")[0].trim() : "Sangamner";

  // Dynamic Hero media & content when user picks ANY country/city worldwide
  const heroBg = isCustom && customJourney.mainPlace.photoUrl
    ? customJourney.mainPlace.photoUrl
    : "assets/humayuns-tomb-hero.jpg";

  const originThumb = isCustom
    ? customJourney.mainPlace.photoUrl || customJourney.stops?.[0]?.photoUrl || "assets/sangamner-valley.jpg"
    : "assets/sangamner-valley.jpg";

  const topCustomStop = isCustom ? customJourney.stops?.[0] : null;
  const heroPinTitle = isCustom ? (topCustomStop?.name || shortName) : "Ellora Caves";
  const heroPinMeta = isCustom
    ? (topCustomStop?.rating ? `★ ${topCustomStop.rating.toFixed(1)} · Popular stop` : "Selected worldwide stop")
    : "UNESCO · Marathwada";
  const heroPinThumb = isCustom
    ? (topCustomStop?.photoUrl || customJourney.mainPlace.photoUrl || "assets/ellora-kailasa.jpg")
    : "assets/ellora-kailasa.jpg";

  const customStops = isCustom ? customJourney.stops || [] : [];
  const customFood = isCustom ? customJourney.food || [] : [];
  const customStays = isCustom ? customJourney.stays || [] : [];
  const customStories = isCustom ? customJourney.heritageStories || [] : [];
  const tickedIds = new Set((customPlanItems || []).map((x) => x.id));

  // Default Maharashtra fallbacks
  const featured = DESTINATIONS.filter((d) => d.featured).slice(0, 4);
  const hiddenGems = DESTINATIONS.filter((d) => d.hiddenGem);
  const [heroLead, ...heroOthers] = featured;

  const displayedStories = isCustom && customStories.length > 0 ? customStories.slice(0, 3) : HERITAGE_STORIES.slice(0, 3);

  return (
    <>
      {/* 1. Dynamic Editorial Split-Screen Hero */}
      <section className="hero" id="top" aria-label={`SAHYADRI — ${activeName}`}>
        <img
          className="hero-bg"
          src={heroBg}
          alt={isCustom ? `${activeName} landmark view` : "Warm golden afternoon architectural view under a clear azure sky"}
          width="1440"
          height="960"
          fetchpriority="high"
          decoding="sync"
        />

        <div className="hero-left">
          <div>
            <h1 className="hero-title">
              {isCustom ? (
                <>
                  {shortName}
                  <span>Discover beyond destinations.</span>
                </>
              ) : (
                <>
                  Some places are visited.
                  <span>Others are remembered.</span>
                </>
              )}
            </h1>
          </div>

          <div className="hero-summary-bar">
            <p>
              {isCustom
                ? (customJourney.mainPlace.overview?.slice(0, 175) + (customJourney.mainPlace.overview?.length > 175 ? "…" : ""))
                : "SAHYADRI connects Sangamner, Ahilyanagar, and any country or city worldwide into one live discovery guide."}
            </p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <Link className="btn btn-light btn-pill btn-sm" to="/map">
                <Globe size={14} />
                {isCustom ? "Change place" : "Pick any place"}
              </Link>
              <Link className="btn btn-gold btn-pill btn-sm" to="/destinations">
                Explore
                <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>

          <div className="hero-facts" aria-label="Live discovery metrics">
            {isCustom ? (
              <>
                <div className="hero-fact">
                  <strong>{customStops.length}</strong>
                  <span>Popular stops</span>
                </div>
                <div className="hero-fact">
                  <strong>{customFood.length}</strong>
                  <span>Food spots</span>
                </div>
                <div className="hero-fact">
                  <strong>{customStays.length}</strong>
                  <span>Stays found</span>
                </div>
              </>
            ) : (
              <>
                <div className="hero-fact">
                  <strong>{DESTINATIONS.length}</strong>
                  <span>Curated places</span>
                </div>
                <div className="hero-fact">
                  <strong>1,424 m</strong>
                  <span>Harishchandragad crest</span>
                </div>
                <div className="hero-fact">
                  <strong>Worldwide</strong>
                  <span>Live map enabled</span>
                </div>
              </>
            )}
          </div>

          {isCustom ? (
            <div style={{ display: "flex", gap: 12, alignItems: "flex-end", flexWrap: "wrap" }}>
              <Link className="hero-preview-card" to="/destinations" aria-label={`Explore ${activeName}`}>
                <img src={originThumb} alt={`${activeName} preview`} width="1100" height="825" />
                <span className="hero-preview-overlay">
                  <span className="hero-preview-tag">{shortName} &middot; Active</span>
                  <span className="hero-preview-note">Explore all &rarr;</span>
                </span>
              </Link>
              <button className="btn btn-outline btn-sm" style={{ color: "#fff", borderColor: "rgba(255,255,255,0.45)" }} type="button" onClick={onClearCustomJourney}>
                <RotateCcw size={14} />
                Reset to Maharashtra
              </button>
            </div>
          ) : (
            <Link className="hero-preview-card" to="/destinations/sangamner" aria-label="Explore Sangamner & Pravara Valley">
              <img src={originThumb} alt="Golden hour light over the Pravara river valley near Sangamner" width="1280" height="960" />
              <span className="hero-preview-overlay">
                <span className="hero-preview-tag">Sangamner &middot; Origin</span>
                <span className="hero-preview-note">Begin discovery &rarr;</span>
              </span>
            </Link>
          )}
        </div>

        <div className="hero-right">
          <div className="hero-pin-card">
            <div className="hero-pin-card-text">
              <strong>{heroPinTitle}</strong>
              <span>{heroPinMeta}</span>
              {isCustom && topCustomStop?.googleMapsURI ? (
                <a className="icon-btn icon-btn-dark" href={topCustomStop.googleMapsURI} target="_blank" rel="noopener noreferrer" aria-label={`Open ${heroPinTitle} in Google Maps`}>
                  <ExternalLink size={15} />
                </a>
              ) : (
                <Link className="icon-btn icon-btn-dark" to="/destinations/ellora" aria-label="Explore Ellora Caves">
                  <ArrowUpRight size={16} />
                </Link>
              )}
            </div>
            <img className="hero-pin-thumb" src={heroPinThumb} alt={heroPinTitle} width="320" height="220" />
          </div>

          <p className="hero-monument-caption">
            {isCustom
              ? `Every section across Destinations, Heritage, Follow the Journey, and Travel Planner is now adapted live for ${activeName}. Select another country or city on Explore Map anytime.`
              : "Pick any country or city worldwide on Explore Map to transform the entire website — Hero, Destinations, Heritage stories, Paper Plane journey, and Travel Planner — live for that place."}
          </p>
        </div>

        <a className="hero-launch" href="#follow-the-journey">
          <PlaneIcon size={16} />
          Follow the Journey
        </a>
      </section>

      {/* 2. Featured Destinations — Adapts to Selected Country/City! */}
      <section className="section section-sand" aria-labelledby="featured-heading">
        <div className="container">
          <div className="section-head">
            <div>
              <h2 id="featured-heading">
                {isCustom ? `Top Places to See in ${shortName}` : "Featured Destinations"}
              </h2>
              <p>
                {isCustom
                  ? `Live popular attractions, food spots, and stays discovered around ${activeName}.`
                  : "Starting right from Sangamner and Ahilyanagar, or pick any destination worldwide on Explore Map."}
              </p>
            </div>
            <Link className="btn btn-outline btn-sm" to="/destinations">
              View all destinations
              <ArrowRight size={15} />
            </Link>
          </div>

          {isCustom ? (
            <div className="featured-mosaic">
              {topCustomStop && (
                <article className="featured-lead">
                  <a href={topCustomStop.googleMapsURI} target="_blank" rel="noopener noreferrer" className="featured-media-wrap">
                    <img
                      src={topCustomStop.photoUrl || heroBg}
                      alt={topCustomStop.name}
                      width="1100"
                      height="825"
                      loading="lazy"
                      decoding="async"
                    />
                  </a>
                  <div className="featured-copy">
                    <span className="meta-loc">
                      <MapPin size={14} aria-hidden="true" />
                      {topCustomStop.address || activeName}
                    </span>
                    <h3>{topCustomStop.name}</h3>
                    <p>
                      {topCustomStop.rating ? `Rated ★ ${topCustomStop.rating.toFixed(1)}` : "Popular Google Maps attraction"}
                      {topCustomStop.ratingCount ? ` (${topCustomStop.ratingCount.toLocaleString()} reviews)` : ""}
                      {" · Top highlight discovered near "}
                      {shortName}.
                    </p>
                    <div className="stop-actions">
                      <button
                        className={`btn btn-primary btn-sm${tickedIds.has(topCustomStop.id) ? " is-added" : ""}`}
                        type="button"
                        onClick={() => onToggleCustomPlace(topCustomStop)}
                      >
                        {tickedIds.has(topCustomStop.id) ? <Check size={14} /> : <Plus size={14} />}
                        {tickedIds.has(topCustomStop.id) ? "Added to Planner" : "Add to Planner"}
                      </button>
                      <a className="btn btn-outline btn-sm" href={topCustomStop.googleMapsURI} target="_blank" rel="noopener noreferrer">
                        Open in Maps
                        <ExternalLink size={14} />
                      </a>
                    </div>
                  </div>
                </article>
              )}

              <div className="featured-side-stack">
                {customStops.slice(1, 4).map((stop) => (
                  <a
                    className="featured-compact"
                    key={stop.id}
                    href={stop.googleMapsURI}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <img
                      src={stop.photoUrl || heroBg}
                      alt={stop.name}
                      width="400"
                      height="300"
                      loading="lazy"
                      decoding="async"
                    />
                    <div>
                      <span className="meta-loc-sm">
                        {stop.rating ? `★ ${stop.rating.toFixed(1)}` : "Popular stop"}
                      </span>
                      <h3>{stop.name}</h3>
                      <p>{stop.address || `Near ${shortName}`}</p>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          ) : (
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
          )}
        </div>
      </section>

      {/* 3. Signature Experience: Dynamic Paper Plane Journey + Tree Branches */}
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

      {/* 4. Cultural Heritage & Traditions Editorial Preview (Dynamic Worldwide!) */}
      <section className="section section-sand" aria-labelledby="heritage-preview-heading">
        <div className="container">
          <div className="section-head">
            <div>
              <h2 id="heritage-preview-heading">
                {isCustom ? `Heritage, Culture & Cuisine of ${shortName}` : "Heritage, Architecture & Living Culture"}
              </h2>
              <p>
                {isCustom
                  ? `Real encyclopaedic chapters fetched live for ${activeName} — history, architecture, culture, and food.`
                  : "Stories behind dry-masonry basalt temples, shaded timber wadas, monsoon crafts, and regional food traditions."}
              </p>
            </div>
            <Link className="btn btn-outline btn-sm" to="/heritage">
              Read all stories
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="heritage-preview-grid">
            {displayedStories.map((story) => (
              <article className="heritage-editorial-tile" key={story.id}>
                {story.image && (
                  <img src={story.image} alt={story.alt || story.title} width="960" height="640" loading="lazy" decoding="async" />
                )}
                <div>
                  <span className="meta-loc-sm">{story.label}</span>
                  <h3>{story.title}</h3>
                  <p>{story.body?.length > 210 ? `${story.body.slice(0, 210)}…` : story.body}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Approved Twilight Feature Band (kept intact on default; links cleanly) */}
      <TwilightStory />

      {/* 6. Food & Stays Snapshot (Dynamic when worldwide!) OR Hidden Gems (default) */}
      <section className="section" aria-labelledby="gems-heading">
        <div className="container">
          <div className="section-head">
            <div>
              <h2 id="gems-heading">
                {isCustom ? `Food & Stays Around ${shortName}` : "Hidden Gems & Quieter Corners"}
              </h2>
              <p>
                {isCustom
                  ? `Tick restaurants or lodging around ${activeName} to include them right inside your Travel Planner.`
                  : "Lesser-known shrines, historic gates, and restored residences worth slowing down for."}
              </p>
            </div>
            <Link className="btn btn-outline btn-sm" to={isCustom ? "/map" : "/destinations?category=Hidden+gems"}>
              {isCustom ? "Open full map" : "Filter hidden gems"}
              <ArrowRight size={15} />
            </Link>
          </div>

          {isCustom ? (
            <div className="gems-strip">
              {[...customFood.slice(0, 2), ...customStays.slice(0, 1)].map((item) => {
                const isFood = item.type === "food";
                const checked = tickedIds.has(item.id);
                return (
                  <div className="gem-item" key={item.id}>
                    <img
                      src={item.photoUrl || heroBg}
                      alt={item.name}
                      width="640"
                      height="480"
                      loading="lazy"
                      decoding="async"
                    />
                    <div className="gem-item-body">
                      <span className="meta-loc-sm">
                        {isFood ? <Utensils size={13} aria-hidden="true" /> : <BedDouble size={13} aria-hidden="true" />}
                        {isFood ? "Food & Dining" : "Stay & Lodging"}
                      </span>
                      <h3>{item.name}</h3>
                      <p>{item.address || `Near ${shortName}`}</p>
                      <button
                        type="button"
                        className={`btn btn-sm ${checked ? "btn-outline is-added" : "btn-primary"}`}
                        style={{ marginTop: 12 }}
                        onClick={() => onToggleCustomPlace(item)}
                      >
                        {checked ? <Check size={14} /> : <Plus size={14} />}
                        {checked ? "In Planner" : "Tick to Add"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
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
          )}
        </div>
      </section>

      {/* 7. Travel Planning Call to Action */}
      <section className="section section-sand" aria-labelledby="cta-heading">
        <div className="container">
          <div className="planning-cta-band">
            <div>
              <h2 id="cta-heading">
                {isCustom ? `Plan your ${shortName} itinerary.` : "Turn inspiration into your own journey anywhere on Earth."}
              </h2>
              <p>
                Reorder stops, select travel dates, keep trip notes, and save named itineraries right inside your browser with zero login required.
              </p>
            </div>
            <div className="stop-actions">
              <Link className="btn btn-primary" to="/planner">
                <Compass size={17} />
                Open Travel Planner
              </Link>
              <Link className="btn btn-outline" to="/map">
                Explore World Map
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
