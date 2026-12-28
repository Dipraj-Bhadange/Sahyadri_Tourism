/**
 * Travel Planner & Budget Intelligence page ("/planner").
 * What it does: builds multi-stop itineraries with dates, notes, reordering,
 *   save/reopen via localStorage, live weather, "How to Reach" transport comparison,
 *   trip budget optimizer (tier/currency/travelers), copy summary, and print/PDF.
 * How to change: adjust budget tiers, currencies, daily costs, or transport rules
 *   in src/utils/travelIntelligence.js; change global hub presets in GLOBAL_HUBS.
 */
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Anchor,
  ArrowDown,
  ArrowUp,
  BedDouble,
  Bus,
  Car,
  Check,
  Compass,
  Copy,
  ExternalLink,
  FolderOpen,
  Footprints,
  Globe,
  Landmark,
  LocateFixed,
  Plane,
  Plus,
  Printer,
  Save,
  Sparkles,
  TrainFront,
  Trash2,
  Utensils
} from "lucide-react";
import { DESTINATIONS } from "../data/heritageData.js";
import LiveWeatherChip from "../components/LiveWeatherChip.jsx";
import {
  CURRENCIES,
  GLOBAL_HUBS,
  TIERS,
  computeRouteBudget,
  evaluateTransportModes,
  formatMoney
} from "../utils/travelIntelligence.js";

const MODE_ICONS = {
  flight: Plane,
  train: TrainFront,
  bus: Bus,
  car: Car,
  taxi: Car,
  walking: Footprints,
  ferry: Anchor
};

export default function PlannerPage({
  itinerary,
  savedItineraries,
  customJourney = null,
  customPlanItems = [],
  origin,
  routeStops = [],
  selectedHub,
  tripPrefs,
  onUpdateTripPrefs,
  onSetOrigin,
  onToggleRouteStop,
  onToggleCustomPlace,
  onRemoveCustomPlace,
  onSetItinerary,
  onToggleStop,
  onMoveStop,
  onSaveNamedItinerary,
  onLoadItinerary,
  onDeleteSaved
}) {
  const [planName, setPlanName] = useState(itinerary.title || "My Journey Plan");
  const [statusMsg, setStatusMsg] = useState("");
  const [geoStatus, setGeoStatus] = useState("");
  const [copied, setCopied] = useState(false);

  const { currency, travellers, tierId, preferredMode, targetBudgetDisplay } = tripPrefs;

  const selectedStops = itinerary.selectedIds
    .map((id) => DESTINATIONS.find((d) => d.id === id))
    .filter(Boolean);

  const availableStops = DESTINATIONS.filter((d) => !itinerary.selectedIds.includes(d.id));

  // Combined live route target for How to Reach (prioritizes active globe stop -> custom map destination -> last planned hub)
  const reachTarget = useMemo(() => {
    if (routeStops.length > 0) return routeStops[routeStops.length - 1];
    if (selectedHub) return selectedHub;
    if (customJourney?.mainPlace) {
      return {
        id: "custom_dest",
        name: customJourney.mainPlace.name,
        shortName: customJourney.mainPlace.name.split(",")[0].trim(),
        lat: customJourney.mainPlace.lat,
        lng: customJourney.mainPlace.lng,
        isCoastal: false
      };
    }
    return GLOBAL_HUBS[5]; // Paris fallback if everything cleared
  }, [routeStops, selectedHub, customJourney]);

  // Combined stop chain feeding the real-time Budget Optimizer!
  const budgetStopChain = useMemo(() => {
    if (routeStops.length > 0) return routeStops;
    return customPlanItems
      .filter((i) => typeof i.lat === "number" && typeof i.lng === "number")
      .map((i) => ({
        id: i.id,
        name: i.name,
        shortName: i.name.split(",")[0].trim(),
        lat: i.lat,
        lng: i.lng,
        costIndex: 1.0
      }));
  }, [routeStops, customPlanItems]);

  const transportModes = useMemo(
    () => evaluateTransportModes(origin, reachTarget),
    [origin, reachTarget]
  );

  const curMeta = CURRENCIES[currency] || CURRENCIES.INR;
  const targetBudgetINR = targetBudgetDisplay ? Number(targetBudgetDisplay) / curMeta.rateFromINR : 0;

  const budget = useMemo(
    () =>
      computeRouteBudget({
        origin,
        stops: budgetStopChain,
        days: itinerary.days,
        travellers,
        tierId,
        preferredMode,
        targetBudgetINR
      }),
    [origin, budgetStopChain, itinerary.days, travellers, tierId, preferredMode, targetBudgetINR]
  );

  const notify = (msg) => {
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg(""), 3000);
  };

  const handleCopySummary = async () => {
    const lines = [
      `SAHYADRI Itinerary: ${planName || itinerary.title}`,
      `${itinerary.days} days · ${travellers} traveller${travellers > 1 ? "s" : ""}${itinerary.startDate ? ` · Start: ${itinerary.startDate}` : ""}`,
      `From: ${origin.name} -> ${reachTarget.name}`,
      routeStops.length ? `3D Route Stops: ${routeStops.map((s) => s.name).join(" -> ")}` : "",
      selectedStops.length ? `Maharashtra Stops: ${selectedStops.map((s, i) => `${i + 1}. ${s.name}`).join(", ")}` : "",
      customPlanItems.length ? `Picked Spots: ${customPlanItems.map((c) => `${c.name} (${c.type})`).join(", ")}` : "",
      `Estimated Trip Total: ${formatMoney(budget.totalINR, currency)}`,
      itinerary.notes ? `Notes: ${itinerary.notes}` : ""
    ].filter(Boolean);
    const text = lines.join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      notify("Itinerary summary copied to clipboard.");
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      notify("Could not access clipboard — use Print / Save PDF instead.");
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!selectedStops.length && !customPlanItems.length && !routeStops.length) {
      notify("Add at least one destination before saving.");
      return;
    }
    const cleanName = planName.trim() || "Untitled Journey";
    onSaveNamedItinerary(cleanName);
    notify(`Saved "${cleanName}" to your browser.`);
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus("Geolocation is not supported in this browser.");
      return;
    }
    setGeoStatus("Requesting browser location permission...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        onSetOrigin({
          id: "origin_browser",
          name: `My Location (${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°)`,
          shortName: "My Location",
          country: "Detected",
          currency,
          lat: latitude,
          lng: longitude,
          isCoastal: false,
          costIndex: 1.0,
          tag: "Current Browser Position"
        });
        setGeoStatus("Departure updated live from your browser location.");
      },
      () => {
        setGeoStatus("Location permission declined. Pick a departure city below.");
      }
    );
  };

  return (
    <div className="page-shell">
      <div className="container">
        <div className="page-intro">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 16, flexWrap: "wrap" }}>
            <div>
              <h1>Travel Planner &amp; Live Intelligence</h1>
              <p>
                Everything stays connected in real time: stops ticked on the <strong>3D Globe</strong> or <strong>Google Map</strong> flow directly into your itinerary, <strong>How to Reach</strong>, and <strong>Budget Optimizer</strong>.
              </p>
            </div>
            <Link className="btn btn-primary btn-sm" to="/map">
              <Globe size={15} />
              Open 3D Globe &amp; Map
            </Link>
          </div>
        </div>

        {/* 1. Core Itinerary + Live Picks Editor */}
        <div className="planner-grid">
          <div className="panel planner-main-panel">
            <form onSubmit={handleSave} className="planner-meta-form">
              <div className="field">
                <label htmlFor="planTitle">Itinerary title</label>
                <input
                  id="planTitle"
                  type="text"
                  value={planName}
                  onChange={(e) => {
                    setPlanName(e.target.value);
                    onSetItinerary({ title: e.target.value });
                  }}
                />
              </div>

              <div className="form-row">
                <div className="field">
                  <label htmlFor="startDate">Start date</label>
                  <input
                    id="startDate"
                    type="date"
                    value={itinerary.startDate}
                    onChange={(e) => onSetItinerary({ startDate: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="tripDays">Travel days</label>
                  <input
                    id="tripDays"
                    type="number"
                    min="1"
                    max="30"
                    value={itinerary.days}
                    onChange={(e) => onSetItinerary({ days: Math.max(1, Math.min(30, Number(e.target.value) || 1)) })}
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="tripNotes">Trip notes &amp; packing reminders</label>
                <textarea
                  id="tripNotes"
                  placeholder="Write stop reminders, homestay contacts, or photo timings..."
                  value={itinerary.notes}
                  onChange={(e) => onSetItinerary({ notes: e.target.value })}
                />
              </div>

              {/* 3D Globe Multi-Stop Chain */}
              <div className="planner-stop-list-head">
                <h2>Global 3D Route Chain ({routeStops.length})</h2>
                <Link className="btn btn-outline btn-sm" to="/map">
                  Edit on Globe
                </Link>
              </div>
              {routeStops.length === 0 ? (
                <p className="sample-note" style={{ margin: 0 }}>
                  Pick worldwide hubs on the <Link to="/map">3D Globe</Link> to plot animated arcs and update How to Reach &amp; Budget live.
                </p>
              ) : (
                <ul className="globe-route-pills">
                  <li className="route-pill-origin">{origin.shortName}</li>
                  {routeStops.map((s) => (
                    <li key={s.id}>
                      <span>{s.shortName}</span>
                      <button type="button" aria-label={`Remove ${s.name}`} onClick={() => onToggleRouteStop(s)}>
                        <Trash2 size={12} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              {/* Ticked Google Maps Picks */}
              <div className="planner-stop-list-head">
                <h2>Google Maps Picks — Stops, Food &amp; Stay ({customPlanItems.length})</h2>
                <Link className="btn btn-outline btn-sm" to="/map">
                  Open Map
                </Link>
              </div>
              {customPlanItems.length === 0 ? (
                <p className="sample-note" style={{ margin: 0 }}>
                  Tick popular stops, restaurants, or stays on <Link to="/map">Explore Map</Link> to list them here.
                </p>
              ) : (
                <ul className="planner-custom-list">
                  {customPlanItems.map((item) => {
                    const Icon = item.type === "food" ? Utensils : item.type === "stay" ? BedDouble : Landmark;
                    const label = item.type === "food" ? "Food" : item.type === "stay" ? "Stay" : "Stop";
                    return (
                      <li key={item.id} className="planner-custom-item">
                        <span className={`custom-type-pill is-${item.type}`}>
                          <Icon size={13} aria-hidden="true" />
                          {label}
                        </span>
                        <div className="planner-stop-info">
                          <strong>{item.name}</strong>
                          <span>{item.address || item.regionLabel}</span>
                        </div>
                        <div className="planner-stop-controls">
                          <a
                            className="icon-btn"
                            href={item.googleMapsURI}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open ${item.name} in Google Maps`}
                          >
                            <ExternalLink size={14} />
                          </a>
                          <button
                            type="button"
                            className="icon-btn"
                            aria-label={`Remove ${item.name}`}
                            onClick={() => onRemoveCustomPlace(item.id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}

              {/* Ordered Curated Maharashtra Stops */}
              <div className="planner-stop-list-head">
                <h2>Maharashtra Heritage Stops ({selectedStops.length})</h2>
                <span className="sample-note" style={{ margin: 0 }}>Reorder sequence</span>
              </div>
              {selectedStops.length === 0 ? (
                <div className="empty-state">
                  No Maharashtra stops added yet. Add places from the right sidebar.
                </div>
              ) : (
                <ol className="planner-stops">
                  {selectedStops.map((stop, idx) => (
                    <li className="planner-stop-item" key={stop.id}>
                      <img src={stop.image} alt="" width="76" height="58" />
                      <div className="planner-stop-info">
                        <Link to={`/destinations/${stop.id}`}>
                          <strong>{idx + 1}. {stop.name}</strong>
                        </Link>
                        <span>{stop.location} &middot; Suggested {stop.duration}</span>
                      </div>
                      <div className="planner-stop-controls">
                        <button type="button" className="icon-btn" aria-label={`Move ${stop.name} up`} disabled={idx === 0} onClick={() => onMoveStop(idx, -1)}>
                          <ArrowUp size={15} />
                        </button>
                        <button type="button" className="icon-btn" aria-label={`Move ${stop.name} down`} disabled={idx === selectedStops.length - 1} onClick={() => onMoveStop(idx, 1)}>
                          <ArrowDown size={15} />
                        </button>
                        <button type="button" className="icon-btn" aria-label={`Remove ${stop.name}`} onClick={() => onToggleStop(stop.id)}>
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </li>
                  ))}
                </ol>
              )}

              <div className="itinerary-actions" style={{ marginTop: 20 }}>
                <button className="btn btn-primary btn-sm" type="submit">
                  <Save size={15} />
                  Save itinerary
                </button>
                <button className="btn btn-outline btn-sm" type="button" onClick={handleCopySummary}>
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                  {copied ? "Copied summary" : "Copy summary"}
                </button>
                <button className="btn btn-outline btn-sm" type="button" onClick={() => window.print()}>
                  <Printer size={15} />
                  Print / Save PDF
                </button>
                {statusMsg && (
                  <span className="sample-note" style={{ margin: 0 }} role="status" aria-live="polite">
                    {statusMsg}
                  </span>
                )}
              </div>
            </form>
          </div>

          <aside className="planner-sidebar">
            {customJourney && customJourney.mainPlace && (
              <div className="panel">
                <h3>Quick-add from {customJourney.mainPlace.name.split(",")[0]}</h3>
                <p className="sample-note" style={{ margin: "6px 0 10px" }}>
                  Live stops, food, and stays synced from Explore Map.
                </p>
                <div className="add-stop-list">
                  {[
                    ...(customJourney.stops || []).slice(0, 3),
                    ...(customJourney.food || []).slice(0, 2),
                    ...(customJourney.stays || []).slice(0, 2)
                  ].map((item) => {
                    const added = customPlanItems.some((c) => c.id === item.id);
                    return (
                      <div className="add-stop-row" key={item.id}>
                        <div>
                          <strong>{item.name}</strong>
                          <span>
                            {item.type === "food" ? "Food" : item.type === "stay" ? "Stay" : "Stop"}
                            {item.rating ? ` · ★ ${item.rating.toFixed(1)}` : ""}
                          </span>
                        </div>
                        <button
                          className={`btn btn-sm ${added ? "btn-outline is-added" : "btn-primary"}`}
                          type="button"
                          onClick={() => onToggleCustomPlace && onToggleCustomPlace(item)}
                        >
                          {added ? "Added ✓" : "Tick +"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="panel">
              <h3>Add Maharashtra heritage stops</h3>
              {availableStops.length === 0 ? (
                <p className="sample-note" style={{ marginTop: 8 }}>Every curated stop is already in your plan.</p>
              ) : (
                <div className="add-stop-list">
                  {availableStops.map((stop) => (
                    <div className="add-stop-row" key={stop.id}>
                      <div>
                        <strong>{stop.name}</strong>
                        <span>{stop.region}</span>
                      </div>
                      <button className="btn btn-outline btn-sm" type="button" onClick={() => onToggleStop(stop.id)}>
                        <Plus size={14} />
                        Add
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="panel">
              <h3>Saved Itineraries ({savedItineraries.length})</h3>
              {savedItineraries.length === 0 ? (
                <p className="sample-note" style={{ marginTop: 8 }}>
                  Saved trips stay privately in your browser's localStorage.
                </p>
              ) : (
                <div className="saved-plan-list">
                  {savedItineraries.map((saved) => (
                    <div className="saved-plan-item" key={saved.savedId}>
                      <div>
                        <strong>{saved.title}</strong>
                        <span>
                          {saved.selectedIds.length} stops &middot; {saved.days} days
                          {saved.startDate ? ` · ${saved.startDate}` : ""}
                        </span>
                      </div>
                      <div className="planner-stop-controls">
                        <button
                          className="btn btn-outline btn-sm"
                          type="button"
                          onClick={() => {
                            onLoadItinerary(saved);
                            setPlanName(saved.title);
                            notify(`Loaded "${saved.title}".`);
                          }}
                        >
                          <FolderOpen size={14} />
                          Open
                        </button>
                        <button className="icon-btn" type="button" aria-label={`Delete ${saved.title}`} onClick={() => onDeleteSaved(saved.savedId)}>
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>

        {/* 2. Live How to Reach — Updates dynamically with Origin & Globe/Map Stops */}
        <section className="globe-sub-section" aria-labelledby="reach-heading">
          <div className="section-head" style={{ marginBottom: 24 }}>
            <div>
              <h2 id="reach-heading">How to Reach: {origin.shortName} &rarr; {reachTarget.shortName}</h2>
              <p>
                Updates dynamically whenever you change your departure location or pick a stop on the 3D Globe / Google Map. Illustrative estimates — confirm live fares officially.
              </p>
              <div style={{ marginTop: 10 }}>
                <LiveWeatherChip lat={reachTarget.lat} lng={reachTarget.lng} label={reachTarget.shortName} />
              </div>
            </div>
            <div className="stop-actions">
              <select
                className="filter-select"
                value={origin.id}
                onChange={(e) => {
                  const found = GLOBAL_HUBS.find((h) => h.id === e.target.value);
                  if (found) onSetOrigin(found);
                }}
                aria-label="Select departure city"
              >
                {!GLOBAL_HUBS.some((h) => h.id === origin.id) && (
                  <option value={origin.id}>From: {origin.shortName}</option>
                )}
                {GLOBAL_HUBS.map((h) => (
                  <option key={h.id} value={h.id}>
                    From: {h.name}
                  </option>
                ))}
              </select>
              <button type="button" className="btn btn-outline btn-sm" onClick={handleUseMyLocation}>
                <LocateFixed size={15} />
                Use My Location
              </button>
            </div>
          </div>
          {geoStatus && <p className="sample-note" style={{ marginBottom: 14 }}>{geoStatus}</p>}

          <div className="transport-modes-grid">
            {transportModes.map((mode) => {
              const Icon = MODE_ICONS[mode.id] || Compass;
              return (
                <article key={mode.id} className={`transport-card is-${mode.status}`}>
                  <div className="transport-card-head">
                    <span className="transport-icon" aria-hidden="true">
                      <Icon size={18} />
                    </span>
                    <span className={`transport-status is-${mode.status}`}>
                      {mode.status === "recommended" ? "Recommended" : mode.status === "possible" ? "Option" : "Unlikely"}
                    </span>
                  </div>
                  <h3>{mode.name}</h3>
                  <div className="transport-metrics tabular">
                    <span>{mode.distanceLabel}</span>
                    <strong>{mode.duration}</strong>
                  </div>
                  <p>{mode.note}</p>
                  <div className="transport-cost tabular">
                    {mode.id === "walking"
                      ? "Free"
                      : mode.sampleCostINR > 0
                        ? `Sample: ${formatMoney(mode.sampleCostINR, currency)}`
                        : "Check locally"}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* 3. Live Multi-Destination Budget Optimizer */}
        <section className="globe-sub-section" aria-labelledby="optimizer-heading">
          <div className="section-head" style={{ marginBottom: 24 }}>
            <div>
              <h2 id="optimizer-heading">Live Route &amp; Budget Optimizer</h2>
              <p>
                Recomputes instantaneously as you add/remove destinations, switch currency or travel tier, or apply smart cost optimizations.
              </p>
            </div>
          </div>

          <div className="optimizer-grid">
            <div className="panel">
              <div className="form-row">
                <div className="field">
                  <label htmlFor="optCurrency">Currency</label>
                  <select id="optCurrency" value={currency} onChange={(e) => onUpdateTripPrefs({ currency: e.target.value })}>
                    {Object.entries(CURRENCIES).map(([code, meta]) => (
                      <option key={code} value={code}>
                        {meta.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="optMode">Preferred Transit</label>
                  <select id="optMode" value={preferredMode} onChange={(e) => onUpdateTripPrefs({ preferredMode: e.target.value })}>
                    <option value="auto">Auto (Smart Mix)</option>
                    <option value="train">Prefer Trains</option>
                    <option value="bus">Prefer Buses</option>
                    <option value="car">Shared Car</option>
                  </select>
                </div>
              </div>

              <div className="form-row" style={{ marginTop: 12 }}>
                <div className="field">
                  <label htmlFor="optDays">Days ({itinerary.days})</label>
                  <input
                    id="optDays"
                    type="number"
                    min="1"
                    max="30"
                    value={itinerary.days}
                    onChange={(e) => onSetItinerary({ days: Math.max(1, Number(e.target.value) || 1) })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="optTravellers">Travellers ({travellers})</label>
                  <input
                    id="optTravellers"
                    type="number"
                    min="1"
                    max="12"
                    value={travellers}
                    onChange={(e) => onUpdateTripPrefs({ travellers: Math.max(1, Number(e.target.value) || 1) })}
                  />
                </div>
              </div>

              <div className="control-group" style={{ marginTop: 16 }}>
                <span className="control-label">Travel tier</span>
                <div className="segmented">
                  {Object.values(TIERS).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      className={tierId === t.id ? "is-active" : ""}
                      onClick={() => onUpdateTripPrefs({ tierId: t.id })}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="field" style={{ marginTop: 16 }}>
                <label htmlFor="optTarget">Optional target budget ({curMeta.symbol.trim()})</label>
                <input
                  id="optTarget"
                  type="number"
                  min="0"
                  placeholder={`e.g., ${Math.round(budget.totalINR * 0.85 * curMeta.rateFromINR)}`}
                  value={targetBudgetDisplay}
                  onChange={(e) => onUpdateTripPrefs({ targetBudgetDisplay: e.target.value })}
                />
              </div>

              <p className="sample-note" style={{ marginTop: 14 }}>
                Total chain distance: <strong className="tabular">{budget.totalKm.toLocaleString()} km</strong> across {budgetStopChain.length} mapped stops from <strong>{origin.shortName}</strong>.
              </p>
            </div>

            <div className="panel">
              <div className="optimizer-total-head">
                <div>
                  <span className="sample-note" style={{ margin: 0 }}>Total Sample Estimate ({budget.chosenModeLabel})</span>
                  <h3 className="tabular">{formatMoney(budget.totalINR, currency)}</h3>
                  <span className="sample-note tabular">
                    {formatMoney(budget.perPersonINR, currency)} per traveller
                  </span>
                </div>
                {targetBudgetINR > 0 && (
                  <span className={`budget-health ${budget.overByINR > 0 ? "is-over" : "is-ok"}`}>
                    {budget.overByINR > 0
                      ? `Over by ${formatMoney(budget.overByINR, currency)}`
                      : `Under by ${formatMoney(-budget.overByINR, currency)}`}
                  </span>
                )}
              </div>

              <div className="budget-table-wrap">
                <table className="budget-table">
                  <tbody>
                    <tr><td>Intercity Transit</td><td>{formatMoney(budget.transitTotalINR, currency)}</td></tr>
                    <tr><td>Accommodation ({Math.max(0, itinerary.days - 1)} nights)</td><td>{formatMoney(budget.stayTotalINR, currency)}</td></tr>
                    <tr><td>Food &amp; Dining ({itinerary.days} days)</td><td>{formatMoney(budget.foodTotalINR, currency)}</td></tr>
                    <tr><td>Local Heritage &amp; Activities</td><td>{formatMoney(budget.activityTotalINR, currency)}</td></tr>
                    <tr><td>Sample Total</td><td>{formatMoney(budget.totalINR, currency)}</td></tr>
                  </tbody>
                </table>
              </div>

              {budget.suggestions.length > 0 && (
                <div className="optimizer-tips">
                  <span className="control-label">
                    <Sparkles size={14} style={{ verticalAlign: "-2px", marginRight: 5 }} aria-hidden="true" />
                    Smart Budget Optimizations
                  </span>
                  {budget.suggestions.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      className="opt-tip-btn"
                      onClick={() => {
                        if (s.action.tierId) onUpdateTripPrefs({ tierId: s.action.tierId });
                        if (s.action.preferredMode) onUpdateTripPrefs({ preferredMode: s.action.preferredMode });
                        if (s.action.days) onSetItinerary({ days: s.action.days });
                      }}
                    >
                      <span>{s.label}</span>
                      <strong>Save ~{formatMoney(s.savingsINR, currency)}</strong>
                    </button>
                  ))}
                </div>
              )}

              <p className="sample-note" style={{ marginTop: 14 }}>
                Sample estimates use indicative cost indexes for planning only — verify live airfares, trains, visa rules, and local tariffs officially before booking.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
