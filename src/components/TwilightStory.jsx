/**
 * Full-bleed evening editorial spotlight on the Home page.
 * What it does: highlights the Mukundgarh haveli story on Maharashtra default,
 *   or switches automatically to a top story + photo for any active global place.
 * How to change: edit the default title, copy, link, or photo path
 *   ("assets/mukundgarh-haveli.webp") inside the !isCustom branch below.
 */
import { Link } from "react-router-dom";
import { ArrowRight, ExternalLink } from "lucide-react";
import SmartPlaceImage from "./SmartPlaceImage.jsx";

function trimExcerpt(text = "", maxLen = 220) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return "";
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).replace(/\s+\S*$/, "")}…`;
}

export default function TwilightStory({ customJourney = null }) {
  const isCustom = Boolean(customJourney && customJourney.mainPlace);

  if (!isCustom) {
    return (
      <section className="twilight-feature" id="twilight-story" aria-labelledby="twilight-heading">
        <img
          className="twilight-feature-bg"
          src="assets/mukundgarh-haveli.webp"
          alt="Candlelit twilight courtyard of a restored 1860s Shekhawati haveli with frescoed walls and rose-petal lotus pool"
          width="1440"
          height="810"
          loading="lazy"
          decoding="async"
        />
        <div className="container">
          <div className="twilight-card">
            <h2 id="twilight-heading">Mukunda</h2>
            <p className="twilight-sub">Broader India &middot; Haveli of living tales</p>
            <p>
              Beyond Maharashtra, our broader heritage trail reaches Mukundgarh in Rajasthan's Shekhawati belt, where restored 1860s merchant mansions glow with brass diyas across mineral-pigment frescoes and carved jharokha balconies.
            </p>
            <Link className="btn btn-gold" to="/destinations/mukundgarh-haveli">
              Read haveli guide
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const main = customJourney.mainPlace;
  const stories = customJourney.heritageStories || [];
  // Prefer an illustrated Architecture/Culture story (or 4th story not already in the top 3 preview grid)
  const featured =
    stories[3] ||
    stories.find((s) => s.image && /architecture|culture/i.test(s.label || "")) ||
    stories.find((s) => s.image) ||
    stories[0] ||
    null;

  const title = featured?.title || main.name.split(",")[0].trim();
  const subtitle = `${main.name} · ${featured?.label || "Cultural spotlight"}`;
  const body = trimExcerpt(featured?.body || main.overview || `Discover architecture, culture, and heritage across ${main.name}.`);
  const imgSrc = featured?.image || main.photoUrl || "";
  const linkUrl = featured?.sourceUrl || main.sourceUrl || "";

  return (
    <section className="twilight-feature" id="twilight-story" aria-labelledby="twilight-heading">
      <SmartPlaceImage
        className="twilight-feature-bg"
        src={imgSrc}
        alt={featured?.alt || `${title} landmark view`}
        fallbackQuery={title}
        cityHint={main.name}
        width="1440"
        height="810"
      />
      <div className="container">
        <div className="twilight-card">
          <h2 id="twilight-heading">{title}</h2>
          <p className="twilight-sub">{subtitle}</p>
          <p>{body}</p>
          {linkUrl ? (
            <a className="btn btn-gold" href={linkUrl} target="_blank" rel="noopener noreferrer">
              Read story guide
              <ExternalLink size={16} />
            </a>
          ) : (
            <Link className="btn btn-gold" to="/heritage">
              Explore heritage
              <ArrowRight size={16} />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
