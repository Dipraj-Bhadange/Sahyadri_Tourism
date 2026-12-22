# DESIGN.md — Virasat (Tourism & Local Heritage)

## Mode & Register
- **Mode:** Persuade + Experience (editorial heritage showcase with interactive itinerary builder)
- **Expression register:** R3 Expressive — warm Indian sandstone, candlelit courtyard, and sky-blue monument photography anchored to a signature scrolling paper-plane journey.
- **Interaction depth:** I3 — scroll-linked paper-plane flight route that pauses at six real heritage stops with brief stop narratives, paired with a live day-by-day Itinerary & Sample Budget Builder, filterable photo gallery with native modal lightbox, visitor guide, and validated enquiry form.

## Market & Brief (Competition Submission)
- **Event:** AI-Powered Web Design & Prompt Engineering Challenge — Technofest 2026–27
- **Institution:** Sangamner Nagarpalika Arts, D. J. Malpani Commerce and B. N. Sarda Science College (Empowered Autonomous), Sangamner, Dist. Ahilyanagar – 422 605 (MS)
- **Approved Topic:** #2 — Tourism and Local Heritage (*local attractions, cultural history, travel guides, photo gallery, interactive itinerary, and visitor information*)
- **Audience & Language:** Indian and international heritage travellers, students, and Technofest judges. Written in clear English with authentic regional place names.
- **Memorable takeaway:** A single continuous flight from Sangamner's Sahyadri doorstep across Rajasthan and New Delhi, guided by a folded paper plane that lands and pauses at each heritage stop.

## Anchor & Reference Synthesis
- **Anchor type:** Architectural heritage photography (bespoke local assets in `assets/` — zero broken hotlinks, full offline Round II viva reliability).
- **Reference cues adopted (from user's reference folder):**
  1. `screenshot-2026-12-21-173422.png`: Split-screen atmospheric hero over crisp monument photography, high-contrast dark summary bar with light diagonal-arrow pill CTA, clean horizontal geographic data trio, inset upward-arch preview photo, and crisp floating destination card with thumbnail and arrow button.
  2. `screenshot-2026-12-21-173500.png`: Terracotta-sandstone palette warmth, restrained single-row navigation (`Destinations`, `Flight Log`, `Itinerary`, `Gallery`, `Visitor Info`), strong display headline scale, clean amber-gold primary button.
  3. `screenshot-2026-12-21-173528.png`: Candlelit courtyard storytelling band (Shekhawati haveli) with deep warm umber overlay and intimate editorial copy.
- **Anti-slop refinements applied:**
  - Removed fabricated social-proof numbers (`600,000+ customers`); replaced with factual geographic figures (`6 stops`, `1,424 m peak`, `~1,480 km trail`).
  - Zero eyebrow/kicker labels above headings.
  - Zero gradient text, zero one-sided borders on rounded boxes, zero decorative glows.
  - Real authored inline SVG icons (consistent `1.75` stroke) and a hand-authored folded paper plane SVG.
  - Verified WCAG 2.2 AA contrast (`>= 4.5:1` body, `>= 3:1` display).

## Design Language & Tokens (`styles.css` `:root`)
- **Surface polarity:** Crisp limestone-sky ground (`#F4F6F8`) paired with pale slate bands (`#E9EEF2`), pure white elevated cards (`#FFFFFF`), and deep umber/charcoal editorial feature bands (`#161412`) — derived directly from the Humayun's Tomb sky in Reference #1 so terracotta sandstone and amber photography stand out vividly.
- **Hue family:** Terracotta Sandstone (`#A8432A` primary accent, `#87331E` hover), Warm Ochre Gold (`#E6B44C` secondary heritage highlight on dark imagery), Sky Slate (`#131F2B` header/hero scrim tint), Charcoal Ink (`#171B20`), Slate Muted Ink (`#4B5560`).
- **Typography:**
  - Display: `Newsreader` (editorial optical travel serif with poise and sharp readability; graceful fallback to `Georgia, serif`).
  - Body / UI: `Source Sans 3` (crisp humanist sans with excellent legibility and editorial warmth; fallback to `system-ui, sans-serif`).
  - Tabular numerals enabled on distances, elevations, and budget figures.
- **Shape & Rhythm:** 4px base grid; `10px` buttons/controls, `14px` media/stop cards, `999px` only for the signature floating destination arrow trigger / compact map pin dots. Subtle `1px` warm borders (`#E4DACE`) and soft offset shadows (`0 12px 32px rgba(23,19,16,0.08)`).

## Signature Scroll Mechanic: Paper Plane Flight Path
- An SVG curved dashed route weaves cleanly down the six-stop Heritage Flight section from **Sangamner** through **Bhandardara & Amruteshwar**, **Harishchandragad**, **Ellora Caves**, **Mukundgarh Haveli**, to **Humayun's Tomb, New Delhi**.
- Scroll progress is mapped through a **piecewise dwell curve**: the plane smoothly accelerates between stops and **deliberately pauses (dwells)** at each destination node as its stop narrative enters focus, banking slightly along the tangent angle of the Bezier path (`getPointAtLength`), leaving a drawn terracotta ink trail behind it.
- Each stop node lights up when reached and exposes a brief story card (historical era, elevation/distance from Sangamner, best season, crisp highlights, and **Add to Itinerary** + **View Guide** actions).
- Clicking any dot on the fixed right-side Flight Altitudes rail jumps smoothly straight to that stop.
- Under `prefers-reduced-motion: reduce`, the plane moves cleanly to the active stop without continuous scrub interpolation.

## Honest Content & Proposals
- Geographic coordinates, elevations, approximate distances from Sangamner, architectural periods, and heritage descriptions are factual.
- Daily trip budget estimates inside the Interactive Itinerary Builder are clearly labelled **Sample estimate (INR)** and are adjustable by travel tier (`Backpacker`, `Comfort`, `Heritage Stay`).
- Contact details and submission identifiers use clear `[placeholder]` brackets where the student inserts their own phone/email/GitHub URL before submitting.
