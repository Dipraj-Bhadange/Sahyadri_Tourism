# SAHYADRI — Discover Beyond Destinations

A regional **Tourism and Local Heritage** discovery platform built with **React, React Router, Vite, and Lucide Icons** for the **AI-Powered Web Design & Prompt Engineering Challenge (Technofest 2026–27)**, Department of Computer Science, B. N. Sarda Science College (Empowered Autonomous), Sangamner, Dist. Ahilyanagar – 422 605 (MS).

- **Participant:** `Diraj Bhadange`
- **Class / Roll No.:** `T.Y.B.Sc (CS), Roll No. 06`
- **Live URL (GitHub Pages):** `https://dipraj-bhadange.github.io/Sahyadri_Tourism/`
- **Public GitHub Repo:** `https://github.com/Dipraj-Bhadange/Sahyadri_Tourism`

## Key Features

- **Editorial Split-Screen Hero:** Architectural hero with *"Some places are visited. Others are remembered."* (Maharashtra default), high-contrast dynamic scrim, live Open-Meteo weather & local time chip, and instant worldwide updates when selecting any country or city.
- **Follow the Journey — Discover Maharashtra (`#follow-the-journey`):** Custom folded SVG paper plane synchronized with scroll progress along a curved cubic-Bezier path connecting **8 Maharashtra heritage stops** (*Sangamner → Bhandardara → Ratanwadi → Harishchandragad → Ahilyanagar → Chhatrapati Sambhajinagar → Ellora Caves → Raigad Fort*), each branching out to connected **Sub-place**, **Food**, and **Stay** nodes. Uses direct DOM ref updates in `requestAnimationFrame` for zero-re-render percentage ticks.
- **Unified Explore Map & 3D World Globe (`/map`):** Switch seamlessly between an interactive **3D World Globe** (`globe.gl` + Three.js + lazy-loaded offline `world-atlas` 177-country boundaries, atlas graticules, country hover/click selection by real name, animated route arcs, and reduced-motion support) and **Google Maps** (`@vis.gl/react-google-maps` + Places API (New)) with an honest **Wikipedia Geosearch** landmark fallback when API quota (`429`) is reached or unconfigured.
- **Destination Discovery (`/destinations`):** Live search, category & region filters, sorting, **Grid / Editorial List** view toggle, and `localStorage` favourites. Dynamically adapts to active worldwide selections and Wikipedia/Google Maps landmarks.
- **Destination Detail Pages (`/destinations/:id`):** Interactive image gallery, overview, historical background, cultural significance, geography, things to explore, honest visitor info, suggested duration, travel tips, nearby links, and save/plan actions.
- **Heritage, Culture & Stories (`/heritage`):** Editorial bands covering Hemadpanti basalt craft, wadas and river ghats, monolithic sculpture, festivals, textiles, and local food traditions — plus live Wikipedia chapters for any selected country or city.
- **Travel Itinerary Planner & Live Intelligence (`/planner`):** Add/remove destinations, reorder sequence up/down, pick start date and trip days, add trip notes, save named itineraries, review ticked map picks & 3D Globe route chain, view live destination weather & local time, compare **How to Reach** across all **7 transport modes** with browser geolocation, optimize multi-currency trip budgets, **Copy summary**, and **Print / Save PDF** (`@media print` stylesheet) — all persisted in `localStorage`.
- **Saved Favourites (`/favourites`):** Dedicated shortlist with empty state and one-click planner sync.
- **Global Search Overlay (`Ctrl+K` / Navbar Search):** Instant filtering across destinations and heritage stories.
- **Visitor Information (`/visitor-info`):** Preparation, transportation, accommodation, etiquette, seasonal table, FAQs, and validated enquiry form (no fabricated live schedules or ticket prices).

## Technology Stack

- **React 18** & **React Router (`HashRouter`)**
- **Vite 6** (`base: "./"`, `build.outDir: "dist"` for clean GitHub Actions deployment)
- **@vis.gl/react-google-maps** & **Places API (New)** + open Wikimedia/Wikipedia summary thumbnail fallback
- **Lucide React** icons + custom minimal folded paper-plane SVG
- **Modern CSS3** design tokens and **browser `localStorage`**

## Google Maps Platform API Configuration

1. **Required APIs to enable** in [Google Cloud Console](https://console.cloud.google.com/google/maps-apis/credentials?utm_campaign=gmp_git_agentskills_v1):
   - **Maps JavaScript API**
   - **Places API (New)**
   - **Geocoding API** *(optional, for reverse geocoding addresses)*
   - **Routes API** *(optional, for live turn-by-turn routing upgrades)*
2. **Environment variable:** Copy `.env.example` to `.env` (gitignored) and set:
   ```env
   VITE_GOOGLE_MAPS_API_KEY=your_restricted_api_key_here
   ```
   Never hardcode keys in source files or commit `.env`.
3. **Key restrictions:** In Google Cloud Console → **Credentials → Edit API key**:
   - **Application restrictions:** HTTP referrers (`http://localhost:5173/*` for dev, `https://dipraj-bhadange.github.io/*` for production).
   - **API restrictions:** Limit strictly to the APIs listed above.
4. **Development vs Production:**
   - **Local dev:** Reads `VITE_GOOGLE_MAPS_API_KEY` from `.env` (free Maps Demo Key available for zero-billing prototyping with daily limits).
   - **GitHub Pages production:** Add `VITE_GOOGLE_MAPS_API_KEY` as a **GitHub Actions Secret** (`Settings → Secrets and variables → Actions`). `.github/workflows/deploy.yml` injects it safely at build time.
   - If the API key is missing or hits daily quota (`429`), the app shows an honest fallback state and serves Wikipedia heritage overviews rather than fabricating live place data.

## Local Setup & Run

```bash
npm install
npm run dev      # Local dev server (http://localhost:5173)
npm run build    # Production build into dist/
npm run preview  # Preview dist/ locally
```

## Project Structure (Clean Modular Layout)

```text
src/
├── main.jsx                         # App bootstrap
├── App.jsx                          # Clean routing & layout shell
├── styles.css                       # Design tokens, layout, responsive & print styles
├── data/
│   └── heritageData.js              # Curated Maharashtra stops, heritage stories & FAQs
├── hooks/
│   └── useTripState.js              # Shared state synced across Globe, Map, Planner & Visitor Info
├── services/
│   ├── wikiClient.js                # Throttled Wikipedia queue (max 3), 429 retry & photo filters
│   ├── weatherApi.js                # Open-Meteo live weather & local time (15-min cache)
│   └── worldPlacesApi.js            # Hero photos, summaries, stories & country/city landmarks
├── utils/
│   ├── storage.js                   # Safe localStorage JSON read/write helpers
│   ├── travelIntelligence.js        # Distance, 7 transport modes & budget optimizer math
│   └── worldData.js                 # Barrel re-export for src/services/*
├── components/
│   ├── map/
│   │   ├── GoogleMapWorkspace.jsx   # Google Maps + Places API (New) checklist UI
│   │   └── MapsApiKeySetup.jsx      # API key / Maps Demo Key setup screen
│   ├── BackToTop.jsx
│   ├── FlightRoute.jsx              # Scroll-linked paper plane + tree branches
│   ├── Footer.jsx
│   ├── GlobeView.jsx                # 3D World Globe (lazy-loaded)
│   ├── Icons.jsx                    # Minimal custom SVG icons
│   ├── LiveWeatherChip.jsx          # Live °C, sky condition & local time chip
│   ├── Navbar.jsx
│   ├── SearchOverlay.jsx            # Ctrl+K global search overlay
│   ├── SmartPlaceImage.jsx          # Shared self-healing image component
│   └── TwilightStory.jsx            # Featured haveli banner
└── pages/
    ├── DestinationDetailPage.jsx
    ├── DestinationsPage.jsx
    ├── FavouritesPage.jsx
    ├── HeritagePage.jsx
    ├── HomePage.jsx
    ├── MapExplorerPage.jsx          # Unified 3D Globe ↔ Google Map switcher
    ├── PlannerPage.jsx              # Itinerary, How to Reach, Budget & Print/Copy export
    └── VisitorInfoPage.jsx          # Dynamic itinerary-aware prep guide & checklist
```

### Quick Developer Guide — Where to Edit What
- **Add/edit Maharashtra places or heritage stories:** [src/data/heritageData.js](src/data/heritageData.js)
- **Change shared itinerary / globe / map state:** [src/hooks/useTripState.js](src/hooks/useTripState.js)
- **Tune photo filtering or Wikipedia API caching:** [src/services/wikiClient.js](src/services/wikiClient.js) & [src/services/worldPlacesApi.js](src/services/worldPlacesApi.js)
- **Change weather & local time display:** [src/services/weatherApi.js](src/services/weatherApi.js) & [src/components/LiveWeatherChip.jsx](src/components/LiveWeatherChip.jsx)
- **Edit Google Maps UI or API setup:** [src/components/map/](src/components/map/)

## Deployment (GitHub Pages / Vercel / Netlify)

### GitHub Pages (GitHub Actions)
- `.github/workflows/deploy.yml` builds `dist/` automatically on every push to `main` and deploys it to GitHub Pages (keeping only one `index.html` in the repository).
- In GitHub → **Settings → Pages → Source**, choose **`GitHub Actions`**.
- Add `VITE_GOOGLE_MAPS_API_KEY` under **Settings → Secrets and variables → Actions** (never commit `.env`), and restrict the key by HTTP referrer (`https://dipraj-bhadange.github.io/*` and `http://localhost:5173/*`).

### Vercel / Netlify
- **Netlify Drop:** Run `npm run build` and drag `dist/` onto `https://app.netlify.com/drop`.
- **Vercel / Netlify (Git):** Build command `npm run build`, output directory `dist`.

## Documentation

- [PROMPT_LOG.md](PROMPT_LOG.md) — Prompt engineering log and AI-use disclosure.
- [DESIGN.md](DESIGN.md) — Design direction, tokens, and anti-slop checklist.
