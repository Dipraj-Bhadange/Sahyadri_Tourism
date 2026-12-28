import { ExternalLink, KeyRound } from "lucide-react";

/**
 * API key setup card shown on the Google Map tab when no key is configured.
 * What it does: lets users paste a temporary Maps Demo Key (current browser tab
 *   only) or follow links to configure VITE_GOOGLE_MAPS_API_KEY properly.
 * How to use: rendered by MapExplorerPage.jsx when `apiKey` is empty.
 * How to change: edit setup copy or helper links inside the JSX below.
 */
export default function MapsApiKeySetup({ keyDraft, onChangeDraft, onSubmit }) {
  return (
    <div className="panel map-setup-card">
      <div className="map-setup-icon" aria-hidden="true">
        <KeyRound size={24} />
      </div>
      <h2>Connect a Google Maps API Key to Activate Live Discovery</h2>
      <p>
        To keep this app compliant with Google Maps Platform terms (zero hardcoded keys and zero fabricated global place data), live map search loads using your own key via <code>VITE_GOOGLE_MAPS_API_KEY</code> in <code>.env</code> — or paste a free <strong>Maps Demo Key</strong> below for instant local testing.
      </p>
      <div className="stop-actions" style={{ marginBottom: 20 }}>
        <a
          className="btn btn-primary btn-sm"
          href="https://mapsplatform.google.com/maps-demo-key?utm_campaign=gmp_git_agentskills_v1"
          target="_blank"
          rel="noopener noreferrer"
        >
          Get Free Maps Demo Key
          <ExternalLink size={14} />
        </a>
        <a
          className="btn btn-outline btn-sm"
          href="https://console.cloud.google.com/google/maps-apis/credentials?utm_campaign=gmp_git_agentskills_v1"
          target="_blank"
          rel="noopener noreferrer"
        >
          Production Cloud Console
          <ExternalLink size={14} />
        </a>
      </div>
      <form className="map-key-form" onSubmit={onSubmit}>
        <input
          type="password"
          placeholder="Paste Maps Demo Key or API Key (stored only in this browser tab)..."
          value={keyDraft}
          onChange={(e) => onChangeDraft(e.target.value)}
          aria-label="Google Maps API Key"
        />
        <button className="btn btn-primary btn-sm" type="submit">
          Activate Map
        </button>
      </form>
      <p className="sample-note" style={{ marginTop: 14 }}>
        Prototyping with the Maps Demo Key has zero billing setup and daily quotas. Moving to production uses your Google Cloud billing account — restrict your key by HTTP referrer and API (Maps JavaScript API &amp; Places API (New)).
      </p>
    </div>
  );
}
