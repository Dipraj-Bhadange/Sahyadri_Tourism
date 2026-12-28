# SAHYADRI Design Specification

**Product:** SAHYADRI — Discover Beyond Destinations

This document defines the visual system, interaction principles, accessibility requirements, and content standards for the SAHYADRI tourism platform. It applies to existing screens and future implementation work.

## 1. Product Context

**Competition:** AI-Powered Web Design & Prompt Engineering Challenge — Technofest 2026–27

**Institution:** Sangamner Nagarpalika Arts, D. J. Malpani Commerce and B. N. Sarda Science College (Empowered Autonomous), Sangamner, Ahilyanagar, Maharashtra 422 605.

**Primary audience:** Travelers, students, educators, local heritage researchers, and competition reviewers.

**Primary default:** Sangamner, Ahilyanagar district, and Maharashtra.

**Extended scope:** Worldwide destination discovery while preserving Maharashtra as the default experience.

## 2. Experience Modes

| Surface | Mode | Visual Register | Interaction Depth |
| --- | --- | --- | --- |
| Home, Heritage, and Twilight Story | Editorial experience | Expressive travel publication | Scrolling narratives, imagery, and live destination transitions |
| Destinations, Detail, and Favourites | Browse and operate | Calm, structured utility | Search, filtering, sorting, galleries, and persistence |
| Globe and Map | Explore and operate | Spatial discovery | Globe navigation, place search, and itinerary selection |
| Planner and Visitor Info | Operate | Structured clarity | Itinerary editing, estimates, weather, and checklists |

## 3. Visual Direction

The interface uses a restrained editorial travel style rather than a generic agency or SaaS layout.

### Core Principles

- Favor intentional asymmetry, editorial photography, strong typography, and generous whitespace.
- Use a warm terracotta accent with a cool limestone canvas and charcoal text.
- Keep surfaces solid, crisp, and structurally clear.
- Use restrained depth: subtle borders and modest offset shadows.
- Prioritize recognizable destination content and real interaction over decorative motion.
- Avoid gradient text, neon effects, excessive glassmorphism, repeated card grids, fake statistics, fake reviews, and decorative emoji.

### Signature Treatments

- Atmospheric photographic heroes with a controlled contrast scrim.
- A warm terracotta accent on a cool limestone background.
- A dark charcoal-umber twilight feature for evening heritage stories.
- A custom, minimal SVG paper-plane motif for journey navigation.
- Lucide icons for interface actions and Lucide-compatible SVG marks for brand graphics.

## 4. Design Tokens

Design tokens are maintained in `src/styles.css` under `:root`.

### Color Palette

| Role | Token | Value | Usage |
| --- | --- | --- | --- |
| Page background | `--bg-page` | `#f4f6f8` | Primary page canvas |
| Secondary band | `--bg-sand` | `#e9eef2` | Alternating sections and track surfaces |
| Card surface | `--bg-card` | `#ffffff` | Panels, inputs, and cards |
| Dark surface | `--bg-ink` | `#161412` | Dark editorial bands and footer |
| Primary text | `--ink` | `#171b20` | Headings and body text |
| Muted text | `--ink-muted` | `#4b5560` | Captions and metadata |
| Brand accent | `--accent` | `#a8432a` | Primary actions and active states |
| Accent hover | `--accent-hover` | `#87321d` | Hover and pressed states |
| Heritage gold | `--gold` | `#e6b44c` | Highlight color on dark photography |
| Border | `--border` | `#d5dde4` | Structural dividers |
| Strong border | `--border-strong` | `#b6c2cd` | Emphasis and active controls |

### Typography

| Role | Token | Font Stack |
| --- | --- | --- |
| Display and headings | `--font-display` | `"Newsreader", Georgia, "Times New Roman", serif` |
| Body and interface | `--font-body` | `"Source Sans 3", system-ui, sans-serif` |

Numeric data such as distances, elevations, weather, and budgets uses tabular numerals.

### Shape and Elevation

- Base spacing unit: 4 px
- Standard spacing scale: 4, 8, 12, 16, 24, 32 px and larger multiples
- Maximum content width: `--container: 1240px`
- Navigation height: `--nav-h: 72px`
- Compact radius: `--radius-sm: 8px`
- Card and panel radius: `--radius-md: 12px`
- Feature-media radius: `--radius-lg: 16px`
- Pill controls: `--radius-pill: 999px`

Shadows remain subtle and do not replace borders for structural hierarchy.

## 5. Interaction System

### Scroll-Linked Journey

- Journey progress follows a real SVG path and user scrolling.
- Destination markers become active at their corresponding scroll position.
- The animation uses direct DOM updates inside `requestAnimationFrame` to avoid React re-renders on every scroll event.
- Motion stops naturally at the end of the journey and never hijacks normal page scrolling.
- Reduced-motion mode replaces complex movement with static panels and a simple progress indicator.

### Globe and Map

- The globe supports hover, selection, route arcs, country search, and global place discovery.
- Globe, search, map, and itinerary controls synchronize through shared trip state.
- Missing API configuration or provider quota limits must be communicated visibly.
- Provider fallbacks must never be presented as live Google Places data.

### Media Reliability

- Local hero and heritage assets are preferred.
- `SmartPlaceImage` handles missing or failed media consistently.
- Wikimedia and Wikipedia requests are throttled, retry limited, filtered, and deduplicated.
- Failed or empty image responses are not cached as successful results.

### Persistence

- Favourites, itinerary stops, notes, travel preferences, and checklists use browser storage.
- Storage failures must result in a usable session, not an application crash.
- Sensitive credentials must never be stored in browser state.

## 6. Responsive Layout

- Desktop: use the full editorial composition and landscape journey route.
- Tablet: simplify route geometry while preserving destination narrative and controls.
- Mobile: use a narrow vertical route, a single-column story layout, and a compact navigation drawer.
- Verified mobile target: 390 × 844 without horizontal overflow.
- Destination actions and planner controls must wrap or remain readable without clipping.
- Floating controls must maintain clear spacing from viewport edges and page footers.

## 7. Accessibility

- Use semantic landmarks and a skip-to-content link.
- Maintain an visible keyboard focus ring on interactive controls.
- Keep meaningful text and control labels available to assistive technology.
- Use native dialogs and controls where possible.
- Meet WCAG 2.2 AA contrast targets:
  - Body text and interface text: at least 4.5:1
  - Large display text and graphical states: at least 3:1
- Respect `prefers-reduced-motion: reduce`.
- Do not rely on color alone to indicate selection or status.
- Ensure print itineraries hide navigation, overlays, and action controls.

## 8. Content Integrity

- Do not add unverified opening hours, ticket prices, transport schedules, or historical claims.
- Clearly label travel costs, distances, and transport guidance as estimates when they are not sourced live.
- Do not fabricate testimonials, ratings, popularity metrics, or availability.
- Use verified public information and open-provider attribution where applicable.
- Keep provider attribution and source context visible when third-party live data is shown.

## 9. Quality Guardrails

- No placeholder lorem ipsum or nonfunctional controls.
- No empty, broken, or mismatched destination imagery.
- No one-sided accent borders, excessive card rounding, or repetitive layout blocks.
- No console errors or unresolved failed interactions in the production build.
- Test navigation, search, filters, detail pages, favourites, itinerary persistence, external provider fallbacks, reduced motion, and print output before release.
