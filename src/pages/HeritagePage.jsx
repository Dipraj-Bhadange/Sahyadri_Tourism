import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { HERITAGE_STORIES } from "../data/heritageData.js";

export default function HeritagePage() {
  return (
    <div className="page-shell">
      <div className="container">
        <div className="page-intro">
          <h1>Heritage, Culture &amp; Regional Stories</h1>
          <p>
            Beyond monuments and viewpoints lies the lived craft of Maharashtra — interlocking basalt temples, timber-courtyard homes, handwoven textiles, festivals, and regional flavours.
          </p>
        </div>

        <div className="heritage-feature-list">
          {HERITAGE_STORIES.map((story, idx) => (
            <article className={`heritage-story-band${idx % 2 === 1 ? " is-reversed" : ""}`} key={story.id}>
              <div className="heritage-story-media">
                <img src={story.image} alt={story.alt} width="1280" height="840" loading="lazy" />
              </div>
              <div className="heritage-story-copy">
                <span className="meta-loc-sm">{story.label}</span>
                <h2>{story.title}</h2>
                <p>{story.body}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="planning-cta-band" style={{ marginTop: 64 }}>
          <div>
            <h2>Walk these stories in person.</h2>
            <p>Explore the destinations tied to each architectural and cultural chapter above.</p>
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
