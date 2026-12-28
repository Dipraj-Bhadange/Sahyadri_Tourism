/**
 * Global site footer.
 * What it does: renders brand summary, Discover/Plan links, and project credits.
 * How to change: edit footer links, tagline, or participant/competition credits
 *   directly in the JSX below.
 */
import { Link } from "react-router-dom";
import { PlaneIcon } from "./Icons.jsx";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link className="brand" to="/" style={{ color: "#fff" }}>
              <span className="brand-mark" aria-hidden="true">
                <PlaneIcon size={18} />
              </span>
              <span className="brand-wordmark">
                <strong>SAHYADRI</strong>
                <small style={{ color: "var(--ink-on-dark-muted)" }}>Discover Beyond Destinations</small>
              </span>
            </Link>
            <p>
              A regional tourism and local heritage platform highlighting Sangamner, Ahilyanagar district, and storied landscapes across Maharashtra.
            </p>
          </div>

          <div>
            <h4>Discover</h4>
            <ul className="footer-links">
              <li><Link to="/destinations">All Destinations</Link></li>
              <li><Link to="/map">Explore Map &amp; 3D Globe</Link></li>
              <li><Link to="/heritage">Heritage &amp; Culture</Link></li>
              <li><Link to="/favourites">Saved Places</Link></li>
              <li><Link to="/#follow-the-journey">Follow the Journey</Link></li>
            </ul>
          </div>

          <div>
            <h4>Plan</h4>
            <ul className="footer-links">
              <li><Link to="/planner">Itinerary Planner</Link></li>
              <li><Link to="/visitor-info">Visitor Information</Link></li>
              <li><Link to="/visitor-info#seasons">Seasonal Guidance</Link></li>
              <li><Link to="/visitor-info#enquiry">Travel Enquiry</Link></li>
            </ul>
          </div>

          <div>
            <h4>Competition &amp; Content Note</h4>
            <p className="footer-note">
              Built for the <strong>AI-Powered Web Design &amp; Prompt Engineering Challenge</strong> (Technofest 2026–27), B. N. Sarda Science College, Sangamner. Participant: <em>[Dipraj Bhadange &middot; Roll No 06]</em>. No live schedules, fees, or reviews are fabricated; illustrative route lines and planning notes are clearly labelled. See <code>PROMPT_LOG.md</code>.
            </p>
          </div>
        </div>

        <div className="footer-bottom">
          <span>SAHYADRI &middot; Discover Beyond Destinations</span>
          <span>React &middot; React Router &middot; Vite &middot; Lucide Icons &middot; localStorage</span>
        </div>
      </div>
    </footer>
  );
}
