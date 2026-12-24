import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export default function TwilightStory() {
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
