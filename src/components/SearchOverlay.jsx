import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, MapPin, Search, X } from "lucide-react";
import { DESTINATIONS, HERITAGE_STORIES } from "../data/heritageData.js";

export default function SearchOverlay({ open, onClose }) {
  const [query, setQuery] = useState("");
  const dialogRef = useRef(null);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      setTimeout(() => inputRef.current?.focus(), 40);
    } else if (!open && dialog.open) {
      dialog.close();
      setQuery("");
    }
  }, [open]);

  const q = query.trim().toLowerCase();
  const matchedDestinations = DESTINATIONS.filter(
    (d) =>
      !q ||
      d.name.toLowerCase().includes(q) ||
      d.location.toLowerCase().includes(q) ||
      d.category.toLowerCase().includes(q) ||
      d.region.toLowerCase().includes(q) ||
      d.brief.toLowerCase().includes(q)
  );
  const matchedStories = q
    ? HERITAGE_STORIES.filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.label.toLowerCase().includes(q) ||
          s.body.toLowerCase().includes(q)
      )
    : [];

  const go = (path) => {
    onClose();
    navigate(path);
  };

  return (
    <dialog
      className="modal search-modal"
      ref={dialogRef}
      aria-label="Search destinations and heritage stories"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="search-modal-head">
        <Search size={19} className="search-modal-icon" aria-hidden="true" />
        <input
          ref={inputRef}
          type="search"
          placeholder="Search Sangamner, forts, temples, Ellora, Raigad..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search query"
        />
        <button className="icon-btn" type="button" onClick={onClose} aria-label="Close search">
          <X size={18} />
        </button>
      </div>

      <div className="search-modal-body">
        <div className="search-group-label">
          {q ? `Destinations (${matchedDestinations.length})` : "Popular Maharashtra stops"}
        </div>

        {matchedDestinations.length > 0 ? (
          <ul className="search-results">
            {matchedDestinations.slice(0, 7).map((d) => (
              <li key={d.id}>
                <button type="button" className="search-result-item" onClick={() => go(`/destinations/${d.id}`)}>
                  <img src={d.image} alt="" width="72" height="54" />
                  <div className="search-result-text">
                    <strong>{d.name}</strong>
                    <span>
                      <MapPin size={13} aria-hidden="true" />
                      {d.location} &middot; {d.category}
                    </span>
                  </div>
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="search-empty">No destinations matched "{query}". Try "fort", "temple", "Sangamner", or "Sahyadri".</p>
        )}

        {matchedStories.length > 0 && (
          <>
            <div className="search-group-label" style={{ marginTop: 18 }}>
              Heritage Stories ({matchedStories.length})
            </div>
            <ul className="search-results">
              {matchedStories.map((s) => (
                <li key={s.id}>
                  <button type="button" className="search-result-item" onClick={() => go("/heritage")}>
                    <img src={s.image} alt="" width="72" height="54" />
                    <div className="search-result-text">
                      <strong>{s.title}</strong>
                      <span>Heritage &middot; {s.label}</span>
                    </div>
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </dialog>
  );
}
