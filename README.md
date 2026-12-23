# SAHYADRI — Discover Beyond Destinations

A regional **Tourism and Local Heritage** discovery platform built with **React, React Router, Vite, and Lucide Icons** for the **AI-Powered Web Design & Prompt Engineering Challenge (Technofest 2026–27)**, Department of Computer Science, B. N. Sarda Science College (Empowered Autonomous), Sangamner, Dist. Ahilyanagar – 422 605 (MS).

- **Participant:** `Diraj Bhadange`
- **Class / Roll No.:** `T.Y.B.Sc (CS), Roll No. 06`
- **Live URL (GitHub Pages):** `https://dipraj-bhadange.github.io/Sahyadri_Tourism/`
- **Public GitHub Repo:** `https://github.com/Dipraj-Bhadange/Sahyadri_Tourism`

## Key Features

- **Editorial Split-Screen Hero:** Architectural hero with *"Some places are visited. Others are remembered."* and factual scope metrics.
- **Follow the Journey — Discover Maharashtra (`#follow-the-journey`):** Custom folded SVG paper plane synchronized with scroll progress along a curved cubic-Bezier path connecting **8 Maharashtra heritage stops** (*Sangamner → Bhandardara → Ratanwadi → Harishchandragad → Ahilyanagar → Chhatrapati Sambhajinagar → Ellora Caves → Raigad Fort*), each branching out to connected **Sub-place**, **Food**, and **Stay** nodes.
- **Google Maps World Explorer (`/map`):** Search or click any city worldwide via `@vis.gl/react-google-maps` and Places API (New) to load live nearby **Stops**, **Food**, and **Stays**, automatically syncing the selected destination and Wikimedia photo thumbnails into the homepage paper-plane journey.
- **Destination Discovery (`/destinations`):** Live search, category & region filters, sorting, **Grid / Editorial List** view toggle, and `localStorage` favourites.
- **Destination Detail Pages (`/destinations/:id`):** Interactive image gallery, overview, historical background, cultural significance, geography, things to explore, honest visitor info, suggested duration, travel tips, nearby links, and save/plan actions.
- **Heritage, Culture & Stories (`/heritage`):** Editorial bands covering Hemadpanti basalt craft, wadas and river ghats, monolithic sculpture, festivals, textiles, and local food traditions.
- **Travel Itinerary Planner (`/planner`):** Add/remove destinations, reorder sequence up/down, pick start date and trip days, add trip notes, save named itineraries, review ticked Google Maps picks, and print — all persisted in `localStorage`.
- **Saved Favourites (`/favourites`):** Dedicated shortlist with empty state and one-click planner sync.
- **Global Search Overlay (`Ctrl+K` / Navbar Search):** Instant filtering across destinations and heritage stories.
- **Visitor Information (`/visitor-info`):** Preparation, transportation, accommodation, etiquette, seasonal table, FAQs, and validated enquiry form (no fabricated live schedules or ticket prices).

## Technology Stack

- **React 18** & **React Router (`HashRouter`)**
- **Vite 6** (`base: "./"`, `build.outDir: "dist"` for clean GitHub Actions deployment)
- **@vis.gl/react-google-maps** & **Places API (New)** + open Wikimedia/Wikipedia summary thumbnail fallback
- **Lucide React** icons + custom minimal folded paper-plane SVG
- **Modern CSS3** design tokens and **browser `localStorage`**

## Local Setup & Run

```bash
npm install
npm run dev      # Local dev server (http://localhost:5173)
npm run build    # Production build into dist/
npm run preview  # Preview dist/ locally
```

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
