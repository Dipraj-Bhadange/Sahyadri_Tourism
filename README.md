# SAHYADRI — Discover Beyond Destinations

An editorial regional tourism and global travel discovery platform built with **React 18, Vite 6, React Router, globe.gl, and Google Maps Platform**. Originally designed around **Sangamner, Ahilyanagar district, and Maharashtra heritage**, SAHYADRI lets visitors explore any country or city worldwide — switching hero photography, live weather, heritage stories, interactive map pins, routes, budget estimates, and visitor readiness guidance dynamically without reloading.

Created for the **AI-Powered Web Design & Prompt Engineering Challenge (Technofest 2026–27)**, Department of Computer Science, Sangamner Nagarpalika Arts, D. J. Malpani Commerce and B. N. Sarda Science College (Empowered Autonomous), Sangamner, Dist. Ahilyanagar – 422 605 (MS).

| Field | Details |
| --- | --- |
| **Participant** | Diraj Bhadange |
| **Class / Roll No.** | T.Y.B.Sc (CS), Roll No. 06 |
| **Live Demo** | https://dipraj-bhadange.github.io/Sahyadri_Tourism/ |
| **Repository** | https://github.com/Dipraj-Bhadange/Sahyadri_Tourism |
| **License** | See [LICENSE](LICENSE) |

---

## Routes & Surface Overview

| Route | Page | Purpose |
| --- | --- | --- |
| `/` | `HomePage` | Editorial hero (Maharashtra default or active world destination), live weather chip, featured stories, scroll-driven paper-plane journey (`#follow-the-journey`), twilight spotlight, and food/stays preview. |
| `/destinations` | `DestinationsPage` | Filterable, sortable Maharashtra archive or live nearby landmarks, food, and stays for the active world destination with Grid/List view toggle and planner actions. |
| `/destinations/:id` | `DestinationDetailPage` | Full regional heritage guide with image gallery switcher, overview, history, cultural significance, visitor info, travel tips, nearby links, and save/plan actions. |
| `/map` | `MapExplorerPage` | Unified **3D World Globe** (`globe.gl` + 177-country TopoJSON atlas) and **Google Maps** (`@vis.gl/react-google-maps` + Places API New) workspace with live Open-Meteo/Wikipedia fallback. |
| `/heritage` | `HeritagePage` | Alternating editorial chapters covering basalt architecture, forts, wadas, crafts, festivals, and cuisine — adapts live to any selected world destination. |
| `/planner` | `PlannerPage` | Multi-stop itinerary builder with reordering, dates, notes, saved trips (`localStorage`), **How to Reach** 7-mode comparison, multi-currency budget optimizer, Copy Summary, and Print / Save PDF. |
| `/favourites` | `FavouritesPage` | Saved destination shortlist stored in `localStorage` with one-click handoff to the planner. |
| `/visitor-info` | `VisitorInfoPage` | Itinerary-aware travel readiness snapshot, weather, transport outlook, 4 contextual guide cards, interactive checklist (`localStorage`), and classic Maharashtra guide toggle. |

---

## Core Capabilities

### 1. Editorial Heritage Discovery & Scroll-Linked Paper Plane
- **Default regional launch:** Opens on Sangamner, Ahilyanagar, and Maharashtra with curated local WebP photography (`public/assets/*.webp`).
- **Follow the Journey (`#follow-the-journey`):** Custom folded SVG paper plane synchronized to scroll progress along a curved cubic-Bezier route using direct DOM ref updates inside `requestAnimationFrame` (zero React re-renders per scroll tick).
- **Connected branch trees:** Stops expand into connected **Sub-place**, **Food**, and **Stay** nodes. Clicking the Hero CTA or selected-tree action flies the exact same paper-plane stage across all selected locations.
- **Dynamic twilight spotlight:** Showcases **Mukundgarh Haveli** on the Maharashtra default and automatically transitions to a top story and photo for any selected worldwide destination.

### 2. Interactive 3D World Globe & Google Maps Integration
- **3D World Globe (`GlobeView.jsx`):** Renders 177 selectable countries using lazy-loaded `world-atlas/countries-110m.json`, subtle graticules, animated route arcs, hub markers, hover labels, reduced-motion support, and sidebar search combining preset hubs, atlas countries, and live Open-Meteo geocoding.
- **Google Maps Workspace (`GoogleMapWorkspace.jsx`):** Integrates `@vis.gl/react-google-maps` with **Places API (New)** to discover nearby stops, food, and lodging around any clicked point on Earth and add ticked items directly to the itinerary.
- **Honest fallback layer:** When no API key is configured or daily quota (`429`) is reached, the app clearly informs the user and falls back to live **Wikipedia/Wikimedia** landmark queries rather than fabricating place data.

### 3. Dynamic Global Search & Self-Healing Media Pipeline
- **Global Search Overlay (`Ctrl+K` / `Cmd+K`):** Queries active destination items, live **Open-Meteo Geocoding** results worldwide, and the Maharashtra archive. Selecting any result updates the entire site immediately without a page reload.
- **Throttled Wikipedia client (`wikiClient.js`):** Caps concurrent requests at 3, retries HTTP `429` once after `750 ms`, filters out flags/locator maps/low-resolution images across multiple languages, and never caches empty or failed responses in `sessionStorage`.
- **Shared `<SmartPlaceImage />`:** Automatically recovers missing or broken images consistently across Home, FlightRoute, Destinations, Heritage, TwilightStory, and SearchOverlay.

### 4. Travel Planner, Live Weather & Budget Intelligence
- **Multi-stop itinerary builder:** Add, remove, reorder stops, set start date and duration, attach trip notes, and save/reopen named itineraries via `localStorage`.
- **Live weather & local time (`LiveWeatherChip.jsx`):** Uses Open-Meteo with a 15-minute cache to display current temperature, sky condition, and local time for the active destination.
- **How to Reach & Budget Optimizer (`travelIntelligence.js`):** Estimates distances from departure city or browser geolocation, evaluates 7 transport modes (flight, train, bus, car, taxi, walking, ferry), supports multi-currency trip tiers (`Backpacker`, `Comfort`, `Heritage Stay`), copies a plain-text summary, and prints cleanly via `@media print` CSS.

### 5. Accessibility, Responsiveness & Performance
- Responsive layouts tuned across desktop, tablet, and mobile (`390×844` verified with no horizontal overflow).
- Honors `prefers-reduced-motion` across scrolling, transitions, and 3D globe motion.
- Route-level lazy loading and manual vendor chunk splitting (`vite.config.js`) keep the initial bundle lightweight while deferring `globe.gl`, `world-atlas`, and Google Maps SDKs.
- All 11 bundled hero/heritage assets are optimized WebP files served locally for instant first paint and offline reliability.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend & Routing** | React 18, React Router 7 (`HashRouter`), Lucide React |
| **Build Tooling** | Vite 6 (`base: "./"`, `outDir: "dist"`, manual chunk splitting) |
| **3D Globe & Geography** | `globe.gl`, Three.js, `topojson-client`, `world-atlas` (`110m` countries) |
| **Maps & Places** | `@vis.gl/react-google-maps`, Google Maps JavaScript API, Places API (New) |
| **Open Live Data** | Open-Meteo Geocoding API, Open-Meteo Weather API, Wikipedia / Wikimedia REST & Action APIs |
| **Styling & Persistence** | Custom CSS3 design tokens (`styles.css`), responsive + `@media print` rules, browser `localStorage` & `sessionStorage` |

---

## Local Setup & Run

**Prerequisites:** Node.js 18+ (Node 20 used in CI) and npm.

```bash
git clone https://github.com/Dipraj-Bhadange/Sahyadri_Tourism.git
cd Sahyadri_Tourism
npm install
npm run dev      # Start local dev server at http://localhost:5173
npm run build    # Build production bundle into dist/
npm run preview  # Preview dist/ locally
```

---

## Google Maps Platform API Configuration

Google Maps features are optional — the app remains fully usable without a key via the 3D World Globe, Open-Meteo, and Wikipedia fallback.

1. **Enable APIs** in [Google Cloud Console](https://console.cloud.google.com/google/maps-apis/credentials?utm_campaign=gmp_git_agentskills_v1):
   - **Maps JavaScript API**
   - **Places API (New)**
   - **Geocoding API** *(optional, for reverse geocoding)*
   - **Routes API** *(optional, for future live turn-by-turn upgrades)*
2. **Configure environment variable:** Copy `.env.example` to `.env` (gitignored):
   ```env
   VITE_GOOGLE_MAPS_API_KEY=your_restricted_api_key_here
   ```
   Never commit `.env` or hardcode keys inside source files.
3. **Restrict the key** in **Credentials → Edit API key**:
   - **Application restrictions (HTTP referrers):** `http://localhost:5173/*` and `https://dipraj-bhadange.github.io/*`
   - **API restrictions:** Limit strictly to the enabled APIs above.
4. **Production secret:** Store `VITE_GOOGLE_MAPS_API_KEY` under **GitHub → Settings → Secrets and variables → Actions**. `.github/workflows/deploy.yml` injects it at build time.

---

## Project Structure

```text
├── index.html                        # Single root HTML entry (favicon, preload, font links)
├── vite.config.js                    # Vite build config (base: "./", chunk splitting)
├── .github/workflows/deploy.yml      # GitHub Actions build & Pages deployment
├── public/
│   ├── favicon.svg                   # Terracotta paper-plane favicon
│   ├── 404.html & .nojekyll          # GitHub Pages SPA helpers
│   └── assets/*.webp                 # 11 optimized local heritage images
└── src/
    ├── main.jsx                      # React root mount & global stylesheet import
    ├── App.jsx                       # Route table, lazy pages, global search & shell
    ├── styles.css                    # Design tokens, layout, responsive & print styles
    ├── data/
    │   └── heritageData.js           # Curated Maharashtra stops, stories, guides & FAQs
    ├── hooks/
    │   └── useTripState.js           # Shared state synced across Globe, Map, Planner & Info
    ├── services/
    │   ├── geocodingApi.js           # Open-Meteo global search & destination journey builder
    │   ├── wikiClient.js             # Throttled Wikipedia queue (max 3), 429 retry & filters
    │   ├── weatherApi.js             # Open-Meteo live weather & local time (15-min cache)
    │   └── worldPlacesApi.js         # Hero photos, summaries, stories & country/city landmarks
    ├── utils/
    │   ├── storage.js                # Safe localStorage JSON read/write helpers
    │   └── travelIntelligence.js     # Distance math, 7 transport modes & budget optimizer
    ├── components/
    │   ├── map/
    │   │   ├── GoogleMapWorkspace.jsx  # Google Maps + Places API (New) checklist workspace
    │   │   └── MapsApiKeySetup.jsx     # API key setup & fallback guidance view
    │   ├── BackToTop.jsx             # Scroll-activated return-to-top control
    │   ├── FlightRoute.jsx           # Scroll-linked paper plane + connected location tree
    │   ├── Footer.jsx                # Brand summary, navigation links & project credits
    │   ├── GlobeView.jsx             # Lazy-loaded 3D World Globe (177 countries + search)
    │   ├── Icons.jsx                 # Custom SAHYADRI SVG paper-plane marks
    │   ├── LiveWeatherChip.jsx       # Compact °C, condition & local time indicator
    │   ├── Navbar.jsx                # Sticky nav, search trigger, favourites badge & drawer
    │   ├── SearchOverlay.jsx         # Ctrl+K global search modal
    │   ├── SmartPlaceImage.jsx       # Self-healing image loader with fallback resolution
    │   └── TwilightStory.jsx         # Full-bleed evening spotlight (dynamic worldwide)
    └── pages/
        ├── HomePage.jsx
        ├── DestinationsPage.jsx
        ├── DestinationDetailPage.jsx
        ├── MapExplorerPage.jsx
        ├── HeritagePage.jsx
        ├── PlannerPage.jsx
        ├── FavouritesPage.jsx
        └── VisitorInfoPage.jsx
```

### Quick Developer Customization Guide

Every entry, page, component, service, hook, and data file includes a header comment explaining **what it does** and **how to change it**.

| Goal | File to Edit |
| --- | --- |
| Edit hero headline, default CTA, or landing sections | `src/pages/HomePage.jsx` |
| Add/edit Maharashtra destinations, paper-plane stops, or FAQs | `src/data/heritageData.js` |
| Change colors, typography, spacing, or print layout | `src/styles.css` (`:root` tokens) |
| Add or rename routes / navigation links | `src/App.jsx` & `src/components/Navbar.jsx` |
| Adjust travel tiers, currencies, daily costs, or transport rules | `src/utils/travelIntelligence.js` |
| Change global search or destination hydration | `src/services/geocodingApi.js` |
| Tune Wikipedia throttling, caching, or photo filters | `src/services/wikiClient.js` & `src/services/worldPlacesApi.js` |
| Update live weather formatting or cache window | `src/services/weatherApi.js` & `src/components/LiveWeatherChip.jsx` |
| Customize footer links or competition credits | `src/components/Footer.jsx` |

---

## Deployment

### GitHub Pages (Automated via GitHub Actions)
- Pushing to `main` triggers [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which runs `npm ci && npm run build` and publishes `dist/` directly.
- Set **Settings → Pages → Source** to **`GitHub Actions`**.
- Only a single root [`index.html`](index.html) is kept in the repository; `dist/` is gitignored and built cleanly in CI.

### Vercel / Netlify
- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Environment variable:** `VITE_GOOGLE_MAPS_API_KEY` (optional)

---

## Documentation & Governance

- [DESIGN.md](DESIGN.md) — Visual direction, exact CSS tokens, motion mechanics, accessibility, and anti-slop rules.
- [PROMPT_LOG.md](PROMPT_LOG.md) — Prompt engineering log and AI-assisted development disclosure.
- [SECURITY.md](SECURITY.md) — Security policy and API key handling practices.
- [LICENSE](LICENSE) — Repository license.
