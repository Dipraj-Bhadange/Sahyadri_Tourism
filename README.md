# SAHYADRI — Discover Beyond Destinations

A regional **Tourism and Local Heritage** discovery platform built with **React, React Router, Vite, and Lucide Icons** for the **AI-Powered Web Design & Prompt Engineering Challenge (Technofest 2026–27)**, Department of Computer Science, B. N. Sarda Science College (Empowered Autonomous), Sangamner, Dist. Ahilyanagar – 422 605 (MS).

- **Participant:** `[Your Full Name]`
- **Class / Roll No.:** `[Your Class & Roll No.]`
- **Live URL:** `[Paste Vercel / Netlify / GitHub Pages URL]`
- **Public GitHub Repo:** `[Paste repository URL]`

## Key Features

- **Editorial Split-Screen Hero:** Preserves the approved architectural design while introducing *"Some places are visited. Others are remembered."* with factual scope metrics and quick jump links.
- **Follow the Journey — Discover Maharashtra (`#follow-the-journey`):** Custom folded SVG paper plane synchronized with scroll progress along a curved cubic-Bezier path connecting **8 Maharashtra heritage stops** (*Sangamner → Bhandardara → Ratanwadi → Harishchandragad → Ahilyanagar → Chhatrapati Sambhajinagar → Ellora Caves → Raigad Fort*). Alternating editorial layouts, subtle topographic contour backdrop, dwell pauses at stops, `Auto-fly stops`, completion CTA panel, and `prefers-reduced-motion` support. *(Clearly labelled as an illustrative storytelling route.)*
- **Destination Discovery (`/destinations`):** Working search, category filters (`Historical places`, `Religious heritage`, `Nature and landscapes`, `Forts and architecture`, `Cultural destinations`, `Hidden gems`), region filters, sort selector, **Grid / Editorial List** view toggle, and `localStorage` favourites.
- **Destination Detail Pages (`/destinations/:id`):** Interactive image gallery, overview, historical background, cultural significance, geographical location, things to explore, honest visitor info, suggested duration, travel tips, nearby links, and save/plan actions.
- **Heritage, Culture & Stories (`/heritage`):** Editorial bands covering Hemadpanti basalt craft, wadas and river ghats, monolithic sculpture, festivals, textiles, and local food traditions.
- **Travel Itinerary Planner (`/planner`):** Add/remove destinations, reorder sequence up/down, pick start date and trip days, add trip notes, save named itineraries, reopen/delete saved trips, and print — all persisted in `localStorage`.
- **Saved Favourites (`/favourites`):** Dedicated shortlist with empty state and one-click planner sync.
- **Global Search Overlay (`Ctrl+K` / Navbar Search):** Instant filtering across destinations and heritage stories.
- **Visitor Information (`/visitor-info`):** Preparation, transportation, accommodation, etiquette, seasonal table, FAQs, and validated enquiry form (no fabricated live schedules or ticket prices).

## Technology Stack

- **React 18** & **React Router (`HashRouter`)**
- **Vite 6** (`base: './'` for clean static hosting)
- **Lucide React** icons + custom minimal folded paper-plane SVG
- **Modern CSS3** design tokens (warm limestone/ivory harmony, sandstone terracotta `#a8432a`, forest green `#2d4a3e`, charcoal ink)
- **Browser `localStorage`** (zero backend, zero database, zero paid APIs)

## Local Setup & Run

```bash
npm install
npm run dev      # Local dev server (http://localhost:5173)
npm run build    # Production build into dist/
npm run preview  # Preview dist/ locally
```

## Deployment (Vercel / Netlify / GitHub Pages)

- **Netlify Drop:** Drag `dist/` onto `https://app.netlify.com/drop` for an instant HTTPS URL.
- **Vercel / Netlify (Git):** Import the public repository; build command `npm run build`, output directory `dist`.
- **GitHub Pages:** Deploy the built `dist/` folder (`base: './'` is preconfigured in `vite.config.js`).

## Documentation

- [PROMPT_LOG.md](PROMPT_LOG.md) — Prompt engineering log and AI-use disclosure.
- [DESIGN.md](DESIGN.md) — Design direction, tokens, and anti-slop checklist.
