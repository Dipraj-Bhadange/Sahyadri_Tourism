# PROMPT_LOG.md — SAHYADRI Prompt Engineering Log

**Competition:** AI-Powered Web Design & Prompt Engineering Challenge — Technofest 2026–27  
**Institution:** B. N. Sarda Science College (Empowered Autonomous), Sangamner, Dist. Ahilyanagar (MS)  
**Participant:** `[Your Full Name]` | **Class:** `[Your Class]` | **Roll No.:** `[Your Roll No.]`

## AI Tools Disclosed
- **Google Gemini / Antigravity Assistant:** Layout architecture, React component refactoring, scroll-linked Bezier paper-plane animation, copy drafting, and browser verification.
- **Image Generation & Open Wikimedia Assets:** Cohesive editorial photographs stored locally inside `public/assets/` (`sangamner-valley.jpg`, `ellora-kailasa.jpg`, `mukundgarh-haveli.jpg`, `qutub-minar.jpg`, `humayuns-tomb-hero.jpg` generated for this project; `amruteshwar.jpg`, `harishchandragad.jpg`, `ahilyanagar-fort.jpg`, `bibi-ka-maqbara.jpg`, `raigad-fort.jpg`, `ratanwadi-temple.jpg` sourced from Wikimedia Commons).

## Prompt Sequence

| # | Prompt Summary | Purpose | Changes & Verification |
|---|---|---|---|
| 1 | *"use rules and skills"* | Enable structured design quality checks (`no-slop-design`, `impeccable`, `modern-web-guidance`) before generating UI code. | Established design-first brief, honest content standards, and WCAG contrast verification. |
| 2 | *"Read the competition PDF and build a Tourism Website using my reference screenshots plus a scrolling paper plane animation that stops at places."* | Build initial heritage tourism prototype anchored to Sangamner and inspired by the three reference screenshots. | Verified split hero, twilight courtyard showcase, and scroll-linked SVG paper plane dwell behavior. |
| 3 | *"use react for front end"* | Migrate prototype to modular Vite + React 18 components with clean relative production bundling. | Built clean `src/` architecture verified via `npm run build` (`dist/`). |
| 4 | *"run app"* | Launch dev server and inspect live rendered UI in browser. | Verified 17 images loaded cleanly (`0` failed requests), fixed React 18 `fetchpriority` prop casing and asymmetric gallery card vertical stretch. |
| 5 | *"I like this design just add these things without overly changing everything: SAHYADRI — Discover Beyond Destinations, Follow the Journey (8 Maharashtra stops), Destinations discovery + detail pages, Heritage stories, Itinerary planner with reorder/dates/notes/saved trips, Favourites, Visitor Info, Search, Lucide icons, Back-to-top."* | Upgrade the approved design into a full multi-page regional tourism platform without discarding the visual aesthetic. | Added `react-router-dom` (`HashRouter`), `lucide-react` icons, 8 alternating Maharashtra stops (Sangamner → Raigad Fort) plus 2 broader heritage extensions, full planner with reordering and named `localStorage` saves, `Ctrl+K` search overlay, and back-to-top control. Verified honest content with no fabricated live schedules, fees, or reviews. |

## Student Verification Statement
All code structure (`src/data/heritageData.js`, `src/pages/*`, `src/components/FlightRoute.jsx`, and `src/styles.css`) was reviewed, tested locally, and built into `dist/` for deployment. Illustrative route lines and planning notes are explicitly labelled.
