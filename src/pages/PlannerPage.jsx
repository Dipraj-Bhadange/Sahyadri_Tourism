import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowUp, BedDouble, ExternalLink, FolderOpen, Landmark, Plus, Printer, Save, Trash2, Utensils } from "lucide-react";
import { DESTINATIONS } from "../data/heritageData.js";

export default function PlannerPage({
  itinerary,
  savedItineraries,
  customJourney = null,
  customPlanItems = [],
  onToggleCustomPlace,
  onRemoveCustomPlace,
  onSetItinerary,
  onToggleStop,
  onMoveStop,
  onSaveNamedItinerary,
  onLoadItinerary,
  onDeleteSaved
}) {
  const [planName, setPlanName] = useState(itinerary.title || "My Maharashtra Journey");
  const [statusMsg, setStatusMsg] = useState("");

  const selectedStops = itinerary.selectedIds
    .map((id) => DESTINATIONS.find((d) => d.id === id))
    .filter(Boolean);

  const availableStops = DESTINATIONS.filter((d) => !itinerary.selectedIds.includes(d.id));

  const notify = (msg) => {
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg(""), 3000);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!selectedStops.length) {
      notify("Add at least one destination before saving.");
      return;
    }
    const cleanName = planName.trim() || "Untitled Journey";
    onSaveNamedItinerary(cleanName);
    notify(`Saved "${cleanName}" to your browser.`);
  };

  return (
    <div className="page-shell">
      <div className="container">
        <div className="page-intro">
          <h1>Travel Itinerary Planner</h1>
          <p>
            Organize destinations, reorder your sequence, pick travel dates, write notes, and save named trips locally inside your browser — zero account required.
          </p>
        </div>

        <div className="planner-grid">
          {/* Left: Current Plan Editor */}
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
                    max="21"
                    value={itinerary.days}
                    onChange={(e) => onSetItinerary({ days: Math.max(1, Math.min(21, Number(e.target.value) || 1)) })}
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

              <div className="planner-stop-list-head">
                <h2>Planned Stops ({selectedStops.length})</h2>
                <span className="sample-note" style={{ margin: 0 }}>Use arrows to reorder sequence</span>
              </div>

              {selectedStops.length === 0 ? (
                <div className="empty-state">
                  No destinations added yet. Add places from the panel on the right or explore the Destinations page.
                </div>
              ) : (
                <ol className="planner-stops">
                  {selectedStops.map((stop, idx) => (
                    <li className="planner-stop-item" key={stop.id}>
                      <img src={stop.image} alt="" width="76" height="58" />
                      <div className="planner-stop-info">
                        <Link to={`/destinations/${stop.id}`}>
                          <strong>
                            {idx + 1}. {stop.name}
                          </strong>
                        </Link>
                        <span>
                          {stop.location} &middot; Suggested {stop.duration}
                        </span>
                      </div>
                      <div className="planner-stop-controls">
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label={`Move ${stop.name} up`}
                          disabled={idx === 0}
                          onClick={() => onMoveStop(idx, -1)}
                        >
                          <ArrowUp size={15} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label={`Move ${stop.name} down`}
                          disabled={idx === selectedStops.length - 1}
                          onClick={() => onMoveStop(idx, 1)}
                        >
                          <ArrowDown size={15} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label={`Remove ${stop.name}`}
                          onClick={() => onToggleStop(stop.id)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </li>
                  ))}
                </ol>
              )}

              <div className="planner-stop-list-head">
                <h2>Google Maps Picks — Stops, Food &amp; Stay ({customPlanItems.length})</h2>
                <Link className="btn btn-outline btn-sm" to="/map">
                  Open Map
                </Link>
              </div>

              {customPlanItems.length === 0 ? (
                <p className="sample-note" style={{ margin: 0 }}>
                  Select any city worldwide on the <Link to="/map">Explore Map</Link> and tick popular stops, restaurants, or stays to list them here.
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

              <div className="itinerary-actions" style={{ marginTop: 20 }}>
                <button className="btn btn-primary btn-sm" type="submit">
                  <Save size={15} />
                  Save itinerary
                </button>
                <button className="btn btn-outline btn-sm" type="button" onClick={() => window.print()}>
                  <Printer size={15} />
                  Print plan
                </button>
                {statusMsg && (
                  <span className="sample-note" style={{ margin: 0 }} role="status" aria-live="polite">
                    {statusMsg}
                  </span>
                )}
              </div>
            </form>
          </div>

          {/* Right: Add Stops (Worldwide live suggestions OR Maharashtra curated) + Saved Itineraries */}
          <aside className="planner-sidebar">
            {customJourney && customJourney.mainPlace && (
              <div className="panel">
                <h3>Quick-add from {customJourney.mainPlace.name.split(",")[0]}</h3>
                <p className="sample-note" style={{ margin: "6px 0 10px" }}>
                  Live stops, food, and stays from your selected Google Maps destination.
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
                <p className="sample-note" style={{ marginTop: 8 }}>Every curated destination is currently in your itinerary.</p>
              ) : (
                <div className="add-stop-list">
                  {availableStops.map((stop) => (
                    <div className="add-stop-row" key={stop.id}>
                      <div>
                        <strong>{stop.name}</strong>
                        <span>{stop.region}</span>
                      </div>
                      <button
                        className="btn btn-outline btn-sm"
                        type="button"
                        onClick={() => onToggleStop(stop.id)}
                      >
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
                  Saved trips stay privately in your browser's localStorage so you can reopen them anytime.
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
                        <button
                          className="icon-btn"
                          type="button"
                          aria-label={`Delete ${saved.title}`}
                          onClick={() => onDeleteSaved(saved.savedId)}
                        >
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
      </div>
    </div>
  );
}
