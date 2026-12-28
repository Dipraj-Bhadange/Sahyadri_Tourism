/**
 * Dynamic Visitor Info & Readiness page ("/visitor-info").
 * What it does: adapts readiness summary, weather, "How to Reach" snapshot,
 *   4 guide cards, and an interactive localStorage packing checklist to the
 *   active itinerary (with a toggle to view the classic Maharashtra guide).
 * How to change: edit default seasons, guides, and FAQs in src/data/heritageData.js,
 *   or modify the checklist storage key (CHECKLIST_KEY) below.
 */
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  BedDouble,
  Calendar,
  Check,
  Compass,
  Globe,
  RotateCcw,
  Send,
  ShieldCheck,
  ThermometerSun,
  TrainFront,
  Users,
  Wallet
} from "lucide-react";
import { DESTINATIONS, FAQS, SEASONS, VISITOR_GUIDES } from "../data/heritageData.js";
import LiveWeatherChip from "../components/LiveWeatherChip.jsx";
import { fetchLiveWeather } from "../services/weatherApi.js";
import { CURRENCIES, TIERS, evaluateTransportModes } from "../utils/travelIntelligence.js";
import { readStorage, writeStorage } from "../utils/storage.js";

// Bump this version suffix if you rename checklist item IDs below.
const CHECKLIST_KEY = "sahyadri_packing_checklist_v1";

export default function VisitorInfoPage({
  itinerary = { title: "", selectedIds: [], startDate: "", days: 5, notes: "" },
  customJourney = null,
  customPlanItems = [],
  origin = null,
  routeStops = [],
  selectedHub = null,
  tripPrefs = { currency: "INR", travellers: 2, tierId: "comfort" }
}) {
  const [form, setForm] = useState({ name: "", email: "", topic: "General Planning", message: "" });
  const [feedback, setFeedback] = useState(null);
  const [checkedItems, setCheckedItems] = useState(() => readStorage(CHECKLIST_KEY, {}));
  const [liveWeather, setLiveWeather] = useState(null);
  const [showMaharashtraOnly, setShowMaharashtraOnly] = useState(false);

  // Determine the active trip target seamlessly (Custom worldwide -> Globe route -> Selected Hub -> Maharashtra default)
  const hasWorldwide = Boolean(customJourney?.mainPlace || routeStops.length > 0);
  const isWorldMode = hasWorldwide && !showMaharashtraOnly;

  const activeTarget = useMemo(() => {
    if (isWorldMode && customJourney?.mainPlace) {
      return {
        name: customJourney.mainPlace.name,
        shortName: customJourney.mainPlace.name.split(",")[0].trim(),
        country: customJourney.mainPlace.name.includes(",")
          ? customJourney.mainPlace.name.split(",").slice(-1)[0].trim()
          : customJourney.mainPlace.name,
        lat: customJourney.mainPlace.lat,
        lng: customJourney.mainPlace.lng,
        isCoastal: false
      };
    }
    if (isWorldMode && routeStops.length > 0) {
      return routeStops[routeStops.length - 1];
    }
    if (isWorldMode && selectedHub) {
      return selectedHub;
    }
    return {
      name: "Sangamner & Maharashtra",
      shortName: "Sangamner",
      country: "India",
      lat: 19.5678,
      lng: 74.2115,
      isCoastal: false
    };
  }, [isWorldMode, customJourney, routeStops, selectedHub]);

  // Fetch cached Open-Meteo conditions once per active destination coordinate (fast, 15-min cache)
  useEffect(() => {
    let cancelled = false;
    fetchLiveWeather(activeTarget.lat, activeTarget.lng).then((w) => {
      if (!cancelled) setLiveWeather(w);
    });
    return () => {
      cancelled = true;
    };
  }, [activeTarget.lat, activeTarget.lng]);

  // Persist checklist toggles via shared safe localStorage helper
  useEffect(() => {
    writeStorage(CHECKLIST_KEY, checkedItems);
  }, [checkedItems]);

  const mhStops = useMemo(
    () => (itinerary.selectedIds || []).map((id) => DESTINATIONS.find((d) => d.id === id)).filter(Boolean),
    [itinerary.selectedIds]
  );

  const hasTrekStop = mhStops.some(
    (s) => s.id === "harishchandragad" || s.id === "raigad-fort" || /fort|trek/i.test(s.category || "")
  );
  const tickedStays = customPlanItems.filter((i) => i.type === "stay");
  const tickedFood = customPlanItems.filter((i) => i.type === "food");

  const originCountry = (origin?.country || "India").toLowerCase();
  const destCountry = (activeTarget.country || "India").toLowerCase();
  const isInternational = Boolean(
    isWorldMode && originCountry && destCountry && originCountry !== destCountry && destCountry !== "custom coordinate"
  );

  const transportPreview = useMemo(() => {
    if (!origin || !activeTarget) return [];
    return evaluateTransportModes(origin, activeTarget)
      .filter((m) => m.status === "recommended" || m.status === "possible")
      .slice(0, 3);
  }, [origin, activeTarget]);

  const tierMeta = TIERS[tripPrefs.tierId] || TIERS.comfort;
  const currencyMeta = CURRENCIES[tripPrefs.currency] || CURRENCIES.INR;

  // Dynamically tailored Visitor Guides synced to the user's itinerary, weather, and destination!
  const dynamicGuides = useMemo(() => {
    if (!isWorldMode) {
      const mhPrepPoints = [
        hasTrekStop
          ? "Your itinerary includes hill forts — carry high-grip trekking shoes, 2 L water per person, and a light windcheater."
          : "Pack breathable cotton clothing, sun protection, and comfortable slip-off footwear for temple interiors.",
        liveWeather
          ? `Current conditions near ${activeTarget.shortName}: ${liveWeather.tempC}°C (${liveWeather.condition}). Plan outdoor sightseeing for early morning or late afternoon.`
          : "Start outdoor sightseeing early in the morning to enjoy clear light and milder temperatures.",
        `Planned duration: ${itinerary.days || 1} day${(itinerary.days || 1) > 1 ? "s" : ""} for ${tripPrefs.travellers || 1} traveller${(tripPrefs.travellers || 1) > 1 ? "s" : ""}. Keep offline maps saved for ghat roads.`
      ];
      return [
        { title: "Tailored Preparation", points: mhPrepPoints },
        ...VISITOR_GUIDES.slice(1)
      ];
    }

    const prepPoints = [
      isInternational
        ? `Cross-border trip (${origin?.country || "Origin"} → ${activeTarget.country}): confirm passport validity (6+ months), visa/e-visa requirements, and travel insurance officially.`
        : `Domestic circuit toward ${activeTarget.name}: keep valid government photo ID and digital copies of bookings handy.`,
      liveWeather
        ? liveWeather.tempC <= 12
          ? `Current weather in ${activeTarget.shortName} is cool (${liveWeather.tempC}°C, ${liveWeather.condition}) — pack layered warm clothing and a jacket.`
          : liveWeather.tempC >= 30
            ? `Current weather in ${activeTarget.shortName} is warm (${liveWeather.tempC}°C, ${liveWeather.condition}) — carry water, sunscreen, and breathable fabrics.`
            : `Current weather in ${activeTarget.shortName} is mild (${liveWeather.tempC}°C, ${liveWeather.condition}) — bring comfortable walking shoes and a light layer.`
        : `Check the 7-day forecast for ${activeTarget.shortName} before packing.`,
      isInternational
        ? `Power & connectivity: verify local plug adapter type for ${activeTarget.country} and confirm eSIM or roaming options.`
        : `Offline readiness: save your route stops and key addresses offline before departing.`
    ];

    const transportPoints = transportPreview.length
      ? [
          ...transportPreview.map(
            (m) => `${m.name}: illustrative ${m.duration} (${m.distanceLabel}) from ${origin?.shortName || "your start"} — ${m.note}`
          ),
          "Always confirm live timetables, baggage rules, and bookings directly with official carriers."
        ]
      : [
          `Set your departure city in Travel Planner to compare flights, trains, buses, cars, taxis, walking, and ferries to ${activeTarget.shortName}.`,
          "Confirm live schedules directly with official operators."
        ];

    const stayPoints = [
      `Selected travel style: ${tierMeta.label} (${tierMeta.note || "balanced comfort"}).`,
      tickedStays.length > 0
        ? `You have ${tickedStays.length} saved lodging option${tickedStays.length > 1 ? "s" : ""} in your planner (${tickedStays.map((s) => s.name).slice(0, 2).join(", ")}).`
        : `No stays ticked yet — switch to Google Map on Explore Map to compare lodging around ${activeTarget.shortName}.`,
      tickedFood.length > 0
        ? `Food spots saved: ${tickedFood.length} (${tickedFood.map((f) => f.name).slice(0, 2).join(", ")}).`
        : `Check local dining customs and meal hours in ${activeTarget.country} before reserving.`
    ];

    const etiquettePoints = [
      `Display currency set to ${tripPrefs.currency} (${currencyMeta.symbol}); carry a small amount of local currency or contactless card for transit and markets.`,
      `Respect dress codes, photography rules, and quiet zones at religious or historic sites across ${activeTarget.country}.`,
      `Save local emergency numbers and your embassy/consulate contact info if travelling internationally.`
    ];

    return [
      { title: "Preparation for Your Trip", points: prepPoints },
      { title: `Getting to ${activeTarget.shortName}`, points: transportPoints },
      { title: "Stays & Food Guidance", points: stayPoints },
      { title: "Money, Etiquette & Safety", points: etiquettePoints }
    ];
  }, [
    isWorldMode,
    hasTrekStop,
    liveWeather,
    activeTarget,
    itinerary.days,
    tripPrefs.travellers,
    tripPrefs.currency,
    isInternational,
    origin,
    transportPreview,
    tierMeta,
    tickedStays,
    tickedFood,
    currencyMeta
  ]);

  // Interactive packing checklist tailored automatically to the user's itinerary
  const checklistItems = useMemo(() => {
    const items = [
      { id: "id_docs", label: isInternational ? "Passport, visa/e-visa & travel insurance" : "Government photo ID & booking copies" },
      { id: "offline_map", label: `Offline map & itinerary saved for ${activeTarget.shortName}` },
      { id: "medkit", label: "Personal medication, hydration bottle & basic first aid" },
      { id: "payments", label: isInternational ? `International card + local cash (${activeTarget.country})` : `UPI / cards + small cash (${tripPrefs.currency})` }
    ];
    if (isInternational) items.push({ id: "adapter", label: `Universal power adapter & eSIM/roaming for ${activeTarget.country}` });
    if (liveWeather?.tempC <= 12) items.push({ id: "layers", label: `Warm jacket & thermal layers (${liveWeather.tempC}°C now)` });
    else if (liveWeather && /rain|drizzle|shower|storm/i.test(liveWeather.condition)) {
      items.push({ id: "rain", label: `Compact umbrella / rain shell (${liveWeather.condition})` });
    } else if (hasTrekStop && !isWorldMode) {
      items.push({ id: "trek", label: "High-grip trekking shoes & headlamp for fort climbs" });
    }
    if (itinerary.days >= 4) items.push({ id: "powerbank", label: `Power bank & laundry essentials (${itinerary.days}-day trip)` });
    return items;
  }, [isInternational, activeTarget, tripPrefs.currency, liveWeather, hasTrekStop, isWorldMode, itinerary.days]);

  const doneCount = checklistItems.filter((c) => checkedItems[c.id]).length;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) {
      setFeedback({ type: "error", text: "Please enter your name (at least 2 characters)." });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setFeedback({ type: "error", text: "Please enter a valid email address." });
      return;
    }
    if (form.message.trim().length < 10) {
      setFeedback({ type: "error", text: "Please enter at least 10 characters describing your question." });
      return;
    }
    setFeedback({
      type: "success",
      text: `Thank you, ${form.name.trim()}. Your demo enquiry about "${form.topic}" was validated locally (no external backend attached).`
    });
    setForm({ name: "", email: "", topic: "General Planning", message: "" });
  };

  return (
    <div className="page-shell">
      <div className="container">
        <div className="page-intro">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 16, flexWrap: "wrap" }}>
            <div>
              <h1>
                {isWorldMode
                  ? `Visitor Info — ${activeTarget.name}`
                  : "Visitor Information & Preparation"}
              </h1>
              <p>
                {isWorldMode
                  ? `Dynamically tailored to your active itinerary (${origin?.shortName || "Origin"} → ${activeTarget.shortName}). Live schedules, entry fees, and advisories should always be confirmed officially.`
                  : "Dynamically synced to your Maharashtra itinerary. Live transport timetables, entry tariffs, and advisories should always be confirmed directly with official operators."}
              </p>
            </div>
            <div className="stop-actions">
              {hasWorldwide && (
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setShowMaharashtraOnly((prev) => !prev)}
                >
                  {showMaharashtraOnly ? `Switch to ${activeTarget.shortName}` : "View Maharashtra Guide"}
                </button>
              )}
              <Link className="btn btn-primary btn-sm" to="/planner">
                <Compass size={15} />
                Edit Itinerary
              </Link>
              <Link className="btn btn-outline btn-sm" to="/map">
                <Globe size={15} />
                Change Destination
              </Link>
            </div>
          </div>
        </div>

        {/* Live Itinerary Readiness Strip */}
        <section className="visitor-snapshot-strip" aria-label="Active itinerary readiness summary">
          <div className="snapshot-cell">
            <Calendar size={16} aria-hidden="true" />
            <div>
              <strong>{itinerary.days || 1} day{(itinerary.days || 1) > 1 ? "s" : ""}</strong>
              <span>{itinerary.startDate || "Flexible dates"}</span>
            </div>
          </div>
          <div className="snapshot-cell">
            <Users size={16} aria-hidden="true" />
            <div>
              <strong>{tripPrefs.travellers || 1} traveller{(tripPrefs.travellers || 1) > 1 ? "s" : ""}</strong>
              <span>{tierMeta.label} style</span>
            </div>
          </div>
          <div className="snapshot-cell">
            <TrainFront size={16} aria-hidden="true" />
            <div>
              <strong>{isWorldMode ? `${routeStops.length || 1} global stop${(routeStops.length || 1) > 1 ? "s" : ""}` : `${mhStops.length} curated stops`}</strong>
              <span>{isInternational ? "International trip" : "Regional circuit"}</span>
            </div>
          </div>
          <div className="snapshot-cell">
            <Wallet size={16} aria-hidden="true" />
            <div>
              <strong>{tripPrefs.currency}</strong>
              <span>{isInternational ? `Verify ${activeTarget.country} rules` : "Domestic currency"}</span>
            </div>
          </div>
          <div className="snapshot-cell snapshot-weather">
            <ThermometerSun size={16} aria-hidden="true" />
            <div>
              <LiveWeatherChip lat={activeTarget.lat} lng={activeTarget.lng} label={activeTarget.shortName} />
            </div>
          </div>
        </section>

        {/* Tailored Preparation / Transport / Stay / Etiquette Cards */}
        <div className="guide-four-grid">
          {dynamicGuides.map((g) => (
            <div className="panel" key={g.title}>
              <h3>
                <ShieldCheck size={17} style={{ color: "var(--forest)", marginRight: 6, verticalAlign: "-3px" }} aria-hidden="true" />
                {g.title}
              </h3>
              <ul className="detail-list" style={{ marginTop: 12 }}>
                {g.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Interactive Packing & Readiness Checklist */}
        <section className="panel visitor-checklist-panel" aria-labelledby="checklist-heading" style={{ marginTop: 28 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 14 }}>
            <div>
              <h2 id="checklist-heading" style={{ fontSize: "1.4rem" }}>
                Smart Readiness Checklist — {activeTarget.shortName}
              </h2>
              <p className="sample-note" style={{ margin: "2px 0 0" }}>
                Auto-adapted from your itinerary duration, international status, and live weather. Saved in your browser.
              </p>
            </div>
            <div className="stop-actions">
              <span className="journey-progress-pill tabular">{doneCount}/{checklistItems.length} ready</span>
              {doneCount > 0 && (
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setCheckedItems({})}>
                  <RotateCcw size={13} />
                  Reset
                </button>
              )}
            </div>
          </div>

          <ul className="visitor-checklist-grid">
            {checklistItems.map((item) => {
              const checked = Boolean(checkedItems[item.id]);
              return (
                <li key={item.id}>
                  <label className={`visitor-check-row${checked ? " is-done" : ""}`}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setCheckedItems((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                      }
                    />
                    <span className="visitor-check-mark" aria-hidden="true">
                      {checked && <Check size={12} />}
                    </span>
                    <span>{item.label}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        </section>

        <div className="visitor-grid" id="seasons" style={{ marginTop: 36 }}>
          <div>
            <h2 style={{ marginBottom: 16 }}>
              {isWorldMode ? `Planning Notes — ${activeTarget.shortName}` : "Seasonal Considerations"}
            </h2>
            {isWorldMode ? (
              <div className="panel">
                <p style={{ marginBottom: 12 }}>
                  Seasonal weather patterns vary widely across <strong>{activeTarget.country}</strong>. Live conditions above come directly from <strong>Open-Meteo</strong> for <code>{activeTarget.lat.toFixed(2)}°, {activeTarget.lng.toFixed(2)}°</code>.
                </p>
                <ul className="detail-list">
                  <li>Check national public holidays and festival dates before confirming hotels or rail passes.</li>
                  <li>For museum or monument tickets, verify advance booking windows on official tourism portals.</li>
                  <li>Pair this page with your <Link to="/planner">Travel Planner</Link> to print or copy your full itinerary sheet.</li>
                </ul>
              </div>
            ) : (
              <div className="info-table-wrap">
                <table className="info-table">
                  <thead>
                    <tr>
                      <th>Season</th>
                      <th>Best stops</th>
                      <th>Planning notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SEASONS.map((s) => (
                      <tr key={s.season}>
                        <td>
                          <strong>{s.season}</strong>
                          <br />
                          {s.months}
                        </td>
                        <td>{s.stops}</td>
                        <td>{s.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="faq-list">
              {FAQS.map((faq, idx) => (
                <details className="faq-item" key={faq.q} open={idx === 0}>
                  <summary>{faq.q}</summary>
                  <p>{faq.a}</p>
                </details>
              ))}
            </div>
          </div>

          <div className="panel" id="enquiry">
            <h2 style={{ fontSize: "1.65rem", marginBottom: 6 }}>Ask a Trail Question</h2>
            <p className="sample-note" style={{ marginBottom: 18 }}>
              Frontend validation demo — no information leaves your browser.
            </p>
            <form className="enquiry-form" onSubmit={handleSubmit} noValidate>
              <div className="form-row">
                <div className="field">
                  <label htmlFor="vName">Full name</label>
                  <input
                    id="vName"
                    type="text"
                    placeholder="e.g., Aarav Deshmukh"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="vEmail">Email address</label>
                  <input
                    id="vEmail"
                    type="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="field">
                <label htmlFor="vTopic">Topic</label>
                <select id="vTopic" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })}>
                  <option>General Planning</option>
                  {isWorldMode && <option>{activeTarget.shortName} Trip Preparation</option>}
                  <option>Sangamner &amp; Akole Trail</option>
                  <option>Harishchandragad &amp; Raigad Forts</option>
                  <option>Ellora &amp; Sambhajinagar</option>
                  <option>Homestays &amp; Food Culture</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="vMessage">Your question</label>
                <textarea
                  id="vMessage"
                  placeholder={isWorldMode ? `Ask about preparing for ${activeTarget.shortName}...` : "Share what you would like to plan or verify..."}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  required
                />
              </div>
              <button className="btn btn-primary" type="submit">
                <Send size={15} />
                Validate &amp; Submit
              </button>
              {feedback && (
                <div className={`form-feedback is-${feedback.type}`} role="status" aria-live="polite">
                  {feedback.text}
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
