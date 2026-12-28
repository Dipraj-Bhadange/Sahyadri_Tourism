/**
 * Heritage & culture page ("/heritage").
 * What it does: presents alternating editorial chapters covering history,
 *   architecture, festivals, crafts, and cuisine for either the active global
 *   destination or Maharashtra by default (with a toggle back to Maharashtra).
 * How to change: edit default Maharashtra stories in HERITAGE_STORIES inside
 *   src/data/heritageData.js; live world chapters come from src/services/worldPlacesApi.js.
 */
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ExternalLink, Globe, RotateCcw } from "lucide-react";
import { HERITAGE_STORIES } from "../data/heritageData.js";
import SmartPlaceImage from "../components/SmartPlaceImage.jsx";

export default function HeritagePage({ customJourney, onClearCustomJourney }) {
  const hasCustom = Boolean(customJourney && customJourney.heritageStories?.length);
  const [showDefault, setShowDefault] = useState(false);

  const isWorld = hasCustom && !showDefault;
  const stories = isWorld ? customJourney.heritageStories : HERITAGE_STORIES;
  const placeName = customJourney?.mainPlace?.name || "";

  return (
    <div className="page-shell">
      <div className="container">
        <div className="page-intro">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 16, flexWrap: "wrap" }}>
            <div>
              <h1>
                {isWorld
                  ? `Heritage, Culture & Cuisine — ${placeName}`
                  : "Heritage, Culture & Regional Stories"}
              </h1>
              <p>
                {isWorld
                  ? `Live encyclopaedic chapters covering the history, architecture, culture, and cuisine of ${placeName}.`
                  : "Beyond monuments and viewpoints lies the lived craft of Maharashtra — interlocking basalt temples, timber-courtyard homes, handwoven textiles, festivals, and regional flavours."}
              </p>
            </div>
            <div className="stop-actions">
              {hasCustom && (
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setShowDefault((prev) => !prev)}
                >
                  {isWorld ? "View Maharashtra Stories" : `Back to ${placeName.split(",")[0]}`}
                </button>
              )}
              <Link className="btn btn-primary btn-sm" to="/map">
                <Globe size={15} />
                Pick Any Country / City
              </Link>
              {hasCustom && (
                <button type="button" className="icon-btn" title="Reset to Maharashtra" aria-label="Reset to Maharashtra" onClick={onClearCustomJourney}>
                  <RotateCcw size={15} />
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="heritage-feature-list">
          {stories.map((story, idx) => (
            <article className={`heritage-story-band${idx % 2 === 1 ? " is-reversed" : ""}`} key={story.id}>
              <div className="heritage-story-media">
                <SmartPlaceImage
                  src={story.image || ""}
                  alt={story.alt || story.title}
                  fallbackQuery={story.title}
                  cityHint={isWorld ? placeName : ""}
                  width="1280"
                  height="840"
                  fallbackIcon={Globe}
                />
              </div>
              <div className="heritage-story-copy">
                <span className="meta-loc-sm">{story.label}</span>
                <h2>{story.title}</h2>
                <p>{story.body}</p>
                {story.sourceUrl && (
                  <a
                    className="btn btn-outline btn-sm"
                    style={{ marginTop: 18 }}
                    href={story.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Read more on Wikipedia
                    <ExternalLink size={14} />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>

        <div className="planning-cta-band" style={{ marginTop: 64 }}>
          <div>
            <h2>Walk these stories in person.</h2>
            <p>
              {isWorld
                ? `Explore popular stops, food spots, and stays around ${placeName}.`
                : "Explore the destinations tied to each architectural and cultural chapter above."}
            </p>
          </div>
          <Link className="btn btn-primary" to="/destinations">
            Browse Destinations
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
}
