# SAHYADRI — Discover Beyond Destinations

**SAHYADRI** is a responsive tourism and heritage discovery platform focused primarily on Sangamner, Ahilyanagar district, and Maharashtra. It combines editorial destination storytelling with a worldwide 3D globe, live maps and places, weather, trip planning, and accessible browser-based persistence.

**Live application:** https://dipraj-bhadange.github.io/Sahyadri_Tourism/

## Project Context

This project was developed for the **AI-Powered Web Design & Prompt Engineering Challenge — Technofest 2026–27** at:

Sangamner Nagarpalika Arts, D. J. Malpani Commerce and B. N. Sarda Science College (Empowered Autonomous), Sangamner, Ahilyanagar, Maharashtra 422 605.

| Field | Details |
| --- | --- |
| Participant | Dipraj Bhadange |
| Program | T.Y.B.Sc. (Computer Science) |
| Roll number | 06 |
| Repository | https://github.com/Dipraj-Bhadange/Sahyadri_Tourism |

## Features

- Editorial heritage discovery centered on Maharashtra
- Worldwide destination search and dynamic page content
- Interactive 177-country 3D globe
- Google Maps and Places integration for nearby destinations, food, and stays
- Live weather and local time from Open-Meteo
- Open Wikipedia and Wikimedia fallbacks
- Scroll-linked “Follow the Journey” paper-plane experience
- Multi-stop itinerary builder with saved trips
- Seven transport-mode estimates and multi-currency budgets
- Favourites and visitor preparation checklists
- Responsive desktop, tablet, and mobile layouts
- Reduced-motion support and print-friendly itineraries
- Local browser persistence through `localStorage` and `sessionStorage`

## Application Routes

| Route | Purpose |
| --- | --- |
| `/` | Main editorial experience and featured destinations |
| `/destinations` | Searchable and sortable destination archive |
| `/destinations/:id` | Destination overview, gallery, history, and visitor guidance |
| `/map` | 3D globe and Google Maps discovery workspace |
| `/heritage` | Editorial chapters on architecture, festivals, crafts, and cuisine |
| `/planner` | Multi-stop itinerary, travel estimates, budget tools, and export |
| `/favourites` | Saved destinations |
| `/visitor-info` | Weather, travel readiness, and preparation checklist |

## Technology Stack

| Area | Technology |
| --- | --- |
| Interface | React 18, React Router 7, Lucide React |
| Build | Vite 6 |
| Mapping | globe.gl, Three.js, TopoJSON, Google Maps Platform |
| Live data | Open-Meteo, Wikipedia, Wikimedia |
| Styling | Custom CSS design tokens, responsive and print rules |
| Storage | Browser `localStorage` and `sessionStorage` |
| Deployment | GitHub Actions and GitHub Pages |

## Local Development

### Requirements

- Node.js 18 or later (Node.js 20 is used in CI)
- npm

### Setup

```bash
git clone https://github.com/Dipraj-Bhadange/Sahyadri_Tourism.git
cd Sahyadri_Tourism
npm install
npm run dev
```

The development server is available at `http://localhost:5173` by default.

### Available Commands

```bash
npm run dev      # Start the development server
npm run build    # Create a production build in dist/
npm run preview  # Preview the production build locally
npm run lint     # Run configured lint checks
```

## Google Maps Configuration

Google Maps features are optional. The application continues to operate with the 3D globe and open live-data providers when no Maps key is configured.

1. Create or select a Google Cloud project.
2. Enable the following APIs:
   - Maps JavaScript API
   - Places API (New)
   - Geocoding API, if reverse-geocoding support is needed
   - Routes API, if live route features are implemented later
3. Copy `.env.example` to `.env`:

```env
VITE_GOOGLE_MAPS_API_KEY=your_restricted_api_key
```

4. Restrict the key by allowed HTTP referrers:
   - `http://localhost:5173/*`
   - `https://dipraj-bhadange.github.io/*`
5. Limit the key to only the APIs enabled for this project.
6. For production, add `VITE_GOOGLE_MAPS_API_KEY` to the GitHub Actions repository secrets. The deployment workflow injects it during the build.

Never commit API keys or `.env` files to source control.

## Project Structure

```text
.
├── .github/workflows/deploy.yml
├── public/
│   ├── assets/                 # Optimized local imagery
│   ├── favicon.svg
│   └── 404.html
├── src/
│   ├── components/             # Shared interface and map components
│   ├── data/                   # Curated heritage and destination data
│   ├── hooks/                  # Shared application state
│   ├── pages/                  # Route-level views
│   ├── services/               # Weather, geocoding, maps, and media providers
│   ├── utils/                  # Storage and travel calculation helpers
│   ├── App.jsx
│   └── styles.css
├── DESIGN.md
├── PROMPT_LOG.md
├── SECURITY.md
└── vite.config.js
```

## Deployment

### GitHub Pages

Pushing to `main` triggers `.github/workflows/deploy.yml`, which installs dependencies, creates the production build, and deploys `dist/` to GitHub Pages.

In repository settings:

1. Open **Settings → Pages**.
2. Set **Source** to **GitHub Actions**.
3. Configure required environment secrets before deployment.

### Vercel or Netlify

- Build command: `npm run build`
- Output directory: `dist`
- Environment variable: `VITE_GOOGLE_MAPS_API_KEY` (optional)

## Content and Estimate Integrity

- Regional heritage content should be verified before publication.
- Transport and budget values are clearly presented as sample estimates rather than live schedules or guaranteed prices.
- The application does not fabricate destination records, opening hours, ticket prices, testimonials, or availability.
- When an external provider is unavailable or limited, the interface presents a fallback or explanatory state.

## Documentation

- [DESIGN.md](DESIGN.md) — Visual system, interaction contract, and quality standards
- [PROMPT_LOG.md](PROMPT_LOG.md) — Prompt engineering and AI-assisted development record
- [SECURITY.md](SECURITY.md) — Security policy and vulnerability reporting
- [LICENSE](LICENSE) — Project license
