# DESIGN.md — SAHYADRI (Discover Beyond Destinations)

Design contract, visual tokens, interaction choreography, and quality guardrails for **SAHYADRI — Discover Beyond Destinations**.

---

## 1. Product Context & Surface Modes

- **Event:** AI-Powered Web Design & Prompt Engineering Challenge — Technofest 2026–27
- **Institution:** Sangamner Nagarpalika Arts, D. J. Malpani Commerce and B. N. Sarda Science College (Empowered Autonomous), Sangamner, Dist. Ahilyanagar – 422 605 (MS)
- **Topic:** Tourism and Local Heritage, expanded into a dynamic global travel discovery platform that opens on **Sangamner, Ahilyanagar, and Maharashtra** by default.
- **Audience:** Domestic and international travelers, students, developers, and competition judges reviewing visual craft, real interactivity, and engineering honesty.

| Surface | Design Mode | Register | Interaction Depth |
| --- | --- | --- | --- |
| Home (`/`), Heritage (`/heritage`), Twilight Story | **Persuade + Experience** | R3 Expressive (editorial travel publication) | Scroll-driven paper plane, live destination switching, lazy-loaded storytelling bands |
| Destinations (`/destinations`), Detail (`/destinations/:id`), Favourites (`/favourites`) | **Read + Operate** | R2 Calm Utility | Search, filters, sorting, Grid/List toggle, gallery switcher, persistent favourites |
| Explore Map & 3D Globe (`/map`) | **Operate + Experience** | R3 Spatial | Interactive 177-country 3D globe, animated route arcs, Google Maps + Places API (New) checklist |
| Travel Planner (`/planner`), Visitor Info (`/visitor-info`) | **Operate** | R2 Structured Clarity | Multi-stop builder, reordering, 7-mode transport comparison, budget optimizer, live weather, packing checklist, Copy/Print export |

---

## 2. Visual Direction & Anti-Slop Principles

SAHYADRI borrows the restraint of modern editorial travel publications rather than generic SaaS templates or travel-agency card walls.

### Reference Synthesis
- **Split-screen atmospheric hero:** High-resolution monument photography paired with a high-contrast slate scrim (`--sky-scrim` / `--sky-scrim-deep`), crisp white headline typography, live weather chip, concise fact trio, and a clear primary CTA (`Follow the Journey`).
- **Warm sandstone accent on cool limestone ground:** Cool gallery limestone (`#f4f6f8`) lets warm terracotta (`#a8432a`), ochre gold (`#e6b44c`), and heritage photography carry visual warmth without muddy beige saturation.
- **Intimate twilight editorial band:** Deep charcoal-umber photography (`#161412`) anchors the **Mukundgarh Haveli** spotlight (or the active worldwide story) with legible light typography.

### Anti-Slop Refusals Enforced
- **No fabricated metrics or fake reviews:** Replaced marketing fluff with real geographic context, elevations, distances, and clearly labeled **sample estimates**.
- **No eyebrow/kicker labels** stacked above headings.
- **No gradient text, neon glows, or glassmorphic card overload.** Surfaces rely on solid tones, crisp `1px` borders, and subtle offset elevation shadows.
- **No one-sided accent stripes** on rounded boxes.
- **No emoji icons:** Consistent `lucide-react` stroke icons paired with custom authored SVG paper-plane marks (`src/components/Icons.jsx`, `public/favicon.svg`).
- **No empty or broken card holes:** Shared `<SmartPlaceImage />` resolves and recovers missing photos across every destination and stop using throttled Wikimedia queries.

---

## 3. Design Tokens (`src/styles.css` `:root`)

All colors, typography, radii, and elevation values live in CSS custom properties inside `src/styles.css` so themes and surfaces stay consistent.

### Color Palette

| Role | Token | Value | Usage |
| --- | --- | --- | --- |
| Page background | `--bg-page` | `#f4f6f8` | Primary limestone canvas |
| Band background | `--bg-sand` | `#e9eef2` | Secondary alternating sections & scroll track |
| Card surface | `--bg-card` | `#ffffff` | Elevated cards, inputs, panels, navbar |
| Dark feature surface | `--bg-ink` / `--bg-ink-soft` | `#161412` / `#221d19` | Footer, twilight spotlight, dark fallbacks |
| Primary ink | `--ink` | `#171b20` | Headings and body text |
| Muted ink | `--ink-muted` | `#4b5560` | Captions, metadata, secondary descriptions |
| On-dark ink | `--ink-on-dark` / `--ink-on-dark-muted` | `#f7f9fa` / `#d5dce3` | Legible copy over hero scrims & footer |
| Primary brand accent | `--accent` / `--accent-hover` | `#a8432a` / `#87321d` | Primary CTAs, active route ink, focus ring, favicon |
| Accent tint | `--accent-tint` | `#f8ebe7` | Subtle active chips and selected state fills |
| Heritage gold | `--gold` / `--gold-hover` | `#e6b44c` / `#d19e36` | Secondary highlight on dark photographic bands |
| Hero scrim | `--sky-scrim` / `--sky-scrim-deep` | `rgba(28, 52, 72, 0.42)` / `rgba(22, 39, 54, 0.56)` | Guarantees AA+ contrast across bright skies |
| Borders | `--border` / `--border-strong` | `#d5dde4` / `#b6c2cd` | `1px` crisp structural dividers |

### Typography

| Role | Token | Font Stack | Notes |
| --- | --- | --- | --- |
| Display / Headings | `--font-display` | `"Newsreader", Georgia, "Times New Roman", serif` | Optical travel serif (`500`, `600`, `700`) loaded via Google Fonts with graceful fallback |
| Body / UI | `--font-body` | `"Source Sans 3", system-ui, -apple-system, BlinkMacSystemFont, sans-serif` | Crisp humanist sans (`400`, `500`, `600`, `700`) |
| Numeric alignment | `.tabular` | `font-variant-numeric: tabular-nums` | Applied to distances, elevations, weather, percentages, and budgets |

### Shape, Spacing & Elevation

- **Base rhythm:** `4px` spacing family (`4 / 8 / 12 / 16 / 24 / 32px+`), generous section whitespace, max container `--container: 1240px`, sticky header `--nav-h: 72px`.
- **Border radii:** `--radius-sm: 8px` (compact inputs/buttons), `--radius-md: 12px` (cards/panels), `--radius-lg: 16px` (feature media), `--radius-pill: 999px` (only for pill CTAs, chips, and route dots).
- **Elevation:**
  - `--shadow-sm`: `0 2px 8px rgba(18, 26, 36, 0.06)`
  - `--shadow-md`: `0 10px 28px rgba(18, 26, 36, 0.09)`
  - `--shadow-lg`: `0 18px 44px rgba(18, 26, 36, 0.14)`
- **Browser surface theming:** Custom `::selection` (`#a8432a` / `#faf6f0`), `caret-color`, `scrollbar-color`, `text-underline-offset: 0.22em`, and visible keyboard focus rings (`outline: 2px solid var(--ring); outline-offset: 3px`).

---

## 4. Signature Interaction Mechanics

### A. Scroll-Linked Paper Plane (`src/components/FlightRoute.jsx`)
- **Curved cubic-Bezier SVG trail:** Connects **8 Maharashtra heritage stops** by default (*Sangamner → Bhandardara → Ratanwadi → Harishchandragad → Ahilyanagar → Chhatrapati Sambhajinagar → Ellora Caves → Raigad Fort*), or dynamically adapts to any selected world destination or the user's combined **Selected Locations Tree**.
- **Scroll-synced motion (no scroll hijacking):** Progress maps smoothly through `easeInOutCubic` pacing along the SVG path (`getPointAtLength`), rotating and subtly banking the custom folded SVG paper plane along path tangents.
- **Zero-rerender HUD updates:** Progress percentages and marker highlights update via direct DOM refs inside `requestAnimationFrame` so scrolling stays fluid on desktop and mobile.
- **Connected branch trees:** Each stop expands into structured **Sub-place**, **Food**, and **Stay** branches that tick directly into the Travel Planner.

### B. Unified 3D World Globe & Google Maps (`src/pages/MapExplorerPage.jsx`)
- **3D Globe (`GlobeView.jsx`):** Renders a dark atmospheric sphere with 177 selectable TopoJSON country polygons (`polygonAltitude: 0.008`, `polygonCapCurvatureResolution: 4`, `antialias: true`), subtle graticules, animated route arcs, and hover labels. Dynamically imports `world-atlas` so the sphere mounts immediately without blocking initial page load.
- **Live search synchronization:** Searching any country or city in the Globe sidebar, Search Overlay (`Ctrl+K`), or Google Map updates the entire app — Hero, Weather, Destinations, Heritage, Twilight Story, Planner, and Visitor Info — using shared state in `src/hooks/useTripState.js`.
- **Two-way itinerary binding:** Ticking stops, food, or stays inside the Map, Globe, or Paper-Plane Tree immediately persists them in `localStorage` and surfaces them in the Planner and Visitor Info checklist.

### C. Self-Healing Media Pipeline (`SmartPlaceImage.jsx` + `wikiClient.js`)
- Local hero and default Maharashtra assets ship as **11 optimized WebP images** in `public/assets/` (`humayuns-tomb-hero.webp` preloaded with `fetchpriority="high"`).
- Live global photos pull at high resolution (`1600px+` for heroes, `1280px` summaries, `1024px` heritage stories) with a **max-3 concurrent request queue**, single HTTP `429` retry (`750 ms`), multilingual flag/map exclusion filters, and **zero caching of failed/empty responses** in `sessionStorage`.

---

## 5. Responsive Layout, Accessibility & Print Design

- **Responsive viewports:** Tuned across desktop (`1280px+`), tablet, and mobile (`390×844`). Mobile uses a single-column editorial flow, slide-out navigation drawer, compact `.flight-hud`, `38×38px` floating back-to-top button with footer clearance, unclipped 4-item `.globe-legend`, 2×2 selected hub buttons, and `white-space: nowrap` Planner actions with zero horizontal overflow.
- **Accessibility:**
  - Semantic HTML landmarks, skip-to-content link (HashRouter-safe), proper button/dialog labels, and native `<dialog>` for Search Overlay.
  - WCAG 2.2 AA contrast targets (`>= 4.5:1` body/UI, `>= 3:1` display headings).
  - Respects `prefers-reduced-motion: reduce` across CSS smooth scroll, animations, and 3D globe auto-rotation.
- **Print / Save PDF (`@media print`):** Hides navigation chrome, overlays, and action buttons on `/planner` so users can export clean, readable itineraries directly from the browser.

---

## 6. Content Integrity & Honest Fallbacks

- **Default regional content** (`src/data/heritageData.js`) uses verified Maharashtra heritage context with no fabricated opening hours, ticket prices, or fake testimonials.
- **Budget & transport outputs** (`src/utils/travelIntelligence.js`) are explicitly labeled **Sample estimates** across currencies and travel tiers (`Backpacker`, `Comfort`, `Heritage Stay`).
- **API transparency:** When `VITE_GOOGLE_MAPS_API_KEY` is absent or quota-limited, the interface displays a clear setup/fallback message and pulls open Wikipedia/Wikimedia data instead of pretending live Google Places data loaded.
- **Privacy & client-side persistence:** Favorites, ticked stops, custom itineraries, active destination state, and packing checklists reside exclusively in browser `localStorage` / `sessionStorage` with no backend tracking.
