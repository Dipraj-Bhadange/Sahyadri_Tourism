import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BedDouble,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  ExternalLink,
  Heart,
  Landmark,
  MapPin,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Utensils
} from "lucide-react";
import { JOURNEY_STOPS, STOP_BRANCHES } from "../data/heritageData.js";
import SmartPlaceImage from "./SmartPlaceImage.jsx";
import { FoldedPaperPlane, PlaneIcon } from "./Icons.jsx";

const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const KIND_META = {
  stop: { label: "Sub-place", Icon: Landmark },
  food: { label: "Food", Icon: Utensils },
  stay: { label: "Stay", Icon: BedDouble }
};

const TreeBranchesDefault = memo(function TreeBranchesDefault({ stopId }) {
  const branches = STOP_BRANCHES[stopId] || [];
  if (!branches.length) return null;
  return (
    <div className="tree-branch-wrap" aria-label="Connected sub-places">
      <div className="tree-stem-label">Connected branches</div>
      <ul className="tree-branch-list">
        {branches.map((b) => {
          const { label, Icon } = KIND_META[b.kind] || KIND_META.stop;
          return (
            <li key={b.title} className={`tree-branch-node is-${b.kind}`}>
              <span className="tree-branch-dot" aria-hidden="true">
                <Icon size={12} />
              </span>
              <div className="tree-branch-copy">
                <strong>{b.title}</strong>
                <span>
                  {label} &middot; {b.note}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
});

const TreeBranchesLive = memo(function TreeBranchesLive({ title, items, tickedIds, onToggleCustomPlace }) {
  if (!items || !items.length) return null;
  return (
    <div className="tree-branch-wrap" aria-label={title}>
      <div className="tree-stem-label">{title}</div>
      <ul className="tree-branch-list">
        {items.map((place) => {
          const { Icon } = KIND_META[place.type] || KIND_META.stop;
          const checked = tickedIds.has(place.id);
          return (
            <li key={place.id} className={`tree-branch-node is-${place.type}${checked ? " is-ticked" : ""}`}>
              <span className="tree-branch-dot" aria-hidden="true">
                <Icon size={12} />
              </span>
              <label className="tree-branch-live-label">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleCustomPlace(place)}
                />
                <div className="tree-branch-copy">
                  <strong>{place.name}</strong>
                  <span>
                    {place.rating !== null ? `★ ${place.rating.toFixed(1)}` : "Google Maps"}
                    {place.ratingCount ? ` (${place.ratingCount.toLocaleString()})` : ""}
                  </span>
                </div>
              </label>
              <a
                className="tree-branch-link"
                href={place.googleMapsURI}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${place.name} on Google Maps`}
              >
                <ExternalLink size={13} />
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
});

const FlightRoute = memo(function FlightRoute({
  selectedIds,
  favourites,
  customJourney = null,
  customPlanItems = [],
  onToggleStop,
  onToggleFav,
  onToggleCustomPlace,
  onClearCustomJourney
}) {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const svgRef = useRef(null);
  const basePathRef = useRef(null);
  const progressPathRef = useRef(null);
  const planeRef = useRef(null);
  const progressPillRef = useRef(null);
  const hudPctRef = useRef(null);
  const anchorRefs = useRef([]);
  const rowRefs = useRef([]);
  const geometryRef = useRef({ length: 1, points: [], stopLengths: [], samples: [] });
  const autoFlyTimerRef = useRef(null);
  const lastPctRef = useRef(0);

  const [nodes, setNodes] = useState([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(true);
  const [hudVisible, setHudVisible] = useState(false);
  const [autoFlying, setAutoFlying] = useState(false);

  const prefersReducedMotion =
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isCompact = () => window.matchMedia("(max-width: 860px)").matches;

  const isCustomMode = Boolean(customJourney && customJourney.mainPlace);
  const tickedIds = useMemo(() => new Set(customPlanItems.map((i) => i.id)), [customPlanItems]);

  // Unified normalized stop list for EITHER default Maharashtra OR user's live Google Maps selection
  const activeStops = useMemo(() => {
    if (!isCustomMode) {
      return JOURNEY_STOPS.map((s) => ({
        mode: "default",
        id: s.id,
        order: s.journeyOrder,
        name: s.name,
        shortName: s.shortName,
        location: s.location,
        era: s.era,
        badge: s.elevation,
        brief: s.brief,
        significance: s.significance,
        image: s.image,
        imageAlt: s.imageAlt,
        attribution: "",
        raw: s
      }));
    }

    const main = customJourney.mainPlace;
    const stops = customJourney.stops || [];
    const food = customJourney.food || [];
    const stays = customJourney.stays || [];

    const mainStop = {
      mode: "custom-main",
      id: "custom-main",
      order: 1,
      name: main.name,
      shortName: main.name.split(",")[0].slice(0, 18),
      location: `${main.lat.toFixed(3)}, ${main.lng.toFixed(3)}`,
      era: "Selected destination",
      badge: "Main Hub",
      brief:
        food.length > 0 || stays.length > 0
          ? `Explore live stops (${stops.length}), food spots (${food.length}), and stays (${stays.length}) connected to ${main.name}.`
          : `Explore ${stops.length} photographed landmark${stops.length === 1 ? "" : "s"} and heritage chapters for ${main.name}.`,
      significance: "Tick any sub-place branch to add it straight into your Travel Planner.",
      image: main.photoUrl || stops[0]?.photoUrl || "",
      imageAlt: main.name,
      attribution: main.attribution || stops[0]?.attribution || "",
      attributionUrl: main.attributionUrl || stops[0]?.attributionUrl || "",
      googleMapsURI: main.googleMapsURI,
      branches: { stops: stops.slice(0, 3), food: food.slice(0, 3), stays: stays.slice(0, 3) }
    };

    const subStops = stops.slice(0, 5).map((p, idx) => ({
      mode: "custom-sub",
      id: p.id,
      order: idx + 2,
      name: p.name,
      shortName: p.name.split(",")[0].slice(0, 18),
      location: p.address || main.name,
      era:
        p.rating !== null
          ? `★ ${p.rating.toFixed(1)} (${(p.ratingCount || 0).toLocaleString()})`
          : p.source === "wikipedia"
            ? "Wikipedia landmark"
            : p.source === "globe" || String(p.id || "").startsWith("globe_")
              ? "Selected globe stop"
              : "Google Maps place",
      badge: `Stop ${idx + 2}`,
      brief: p.address || `Highlighted destination connected to ${main.name}.`,
      significance: "Part of your custom destination route — tick to include in your Travel Planner.",
      image: p.photoUrl || "",
      imageAlt: p.name,
      attribution: p.attribution || "",
      attributionUrl: p.attributionUrl || "",
      googleMapsURI: p.googleMapsURI,
      rawPlace: p
    }));

    return [mainStop, ...subStops];
  }, [isCustomMode, customJourney]);

  const updatePlaneFromScroll = useCallback(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const basePath = basePathRef.current;
    const progressPath = progressPathRef.current;
    const plane = planeRef.current;
    const { length, points, stopLengths, samples } = geometryRef.current;

    if (!section || !stage || !basePath || !progressPath || !plane || !points.length || !samples.length) return;

    const sectionRect = section.getBoundingClientRect();
    const shouldShowHud = sectionRect.top < window.innerHeight * 0.55 && sectionRect.bottom > 180;
    setHudVisible((prev) => (prev === shouldShowHud ? prev : shouldShowHud));

    const stageRect = stage.getBoundingClientRect();
    const focusY = window.innerHeight * 0.45 - stageRect.top;

    let targetLen = 0;
    let nearestIdx = 0;
    let paused = true;

    if (focusY <= points[0].y) {
      targetLen = 0;
      nearestIdx = 0;
      paused = true;
    } else if (focusY >= points[points.length - 1].y) {
      targetLen = length;
      nearestIdx = points.length - 1;
      paused = true;
    } else {
      for (let i = 0; i < points.length - 1; i++) {
        const y0 = points[i].y;
        const y1 = points[i + 1].y;
        if (focusY >= y0 && focusY <= y1) {
          const span = Math.max(1, y1 - y0);
          const rawT = (focusY - y0) / span;
          const dwell = 0.16;
          if (rawT <= dwell) {
            targetLen = stopLengths[i];
            nearestIdx = i;
            paused = true;
          } else if (rawT >= 1 - dwell) {
            targetLen = stopLengths[i + 1];
            nearestIdx = i + 1;
            paused = true;
          } else {
            const legT = (rawT - dwell) / (1 - dwell * 2);
            const eased = prefersReducedMotion ? (legT < 0.5 ? 0 : 1) : easeInOutCubic(legT);
            targetLen = stopLengths[i] + (stopLengths[i + 1] - stopLengths[i]) * eased;
            nearestIdx = legT < 0.5 ? i : i + 1;
            paused = false;
          }
          break;
        }
      }
    }

    // Pure JS lookup interpolation (zero getPointAtLength SVG DOM calls per scroll frame!)
    const sampleAt = (len) => {
      const f = Math.max(0, Math.min(1, len / Math.max(1, length))) * (samples.length - 1);
      const i0 = Math.floor(f);
      const i1 = Math.min(samples.length - 1, i0 + 1);
      const frac = f - i0;
      return {
        x: samples[i0].x + (samples[i1].x - samples[i0].x) * frac,
        y: samples[i0].y + (samples[i1].y - samples[i0].y) * frac
      };
    };
    const pt = sampleAt(targetLen);
    const delta = 8;
    const pBefore = sampleAt(targetLen - delta);
    const pAfter = sampleAt(targetLen + delta);
    let angleDeg = (Math.atan2(pAfter.y - pBefore.y, pAfter.x - pBefore.x) * 180) / Math.PI;
    if (paused && !isCompact()) angleDeg *= 0.25;

    const scale = paused ? 1.06 : 0.98;
    plane.style.transform = `translate3d(${pt.x.toFixed(1)}px, ${pt.y.toFixed(1)}px, 0) rotate(${angleDeg.toFixed(1)}deg) scale(${scale})`;
    progressPath.style.strokeDashoffset = `${Math.max(0, length - targetLen).toFixed(1)}`;

    const pct = Math.round((targetLen / Math.max(1, length)) * 100);
    // Direct DOM text updates eliminate ~100 full React re-renders per scroll pass!
    if (lastPctRef.current !== pct) {
      lastPctRef.current = pct;
      if (progressPillRef.current) progressPillRef.current.textContent = `${pct}% complete`;
      if (hudPctRef.current) hudPctRef.current.textContent = `${pct}%`;
    }
    setActiveIdx((prev) => (prev === nearestIdx ? prev : nearestIdx));
    setIsPaused((prev) => (prev === paused ? prev : paused));
  }, [prefersReducedMotion]);

  const computeGeometry = useCallback(() => {
    const stage = stageRef.current;
    const svg = svgRef.current;
    const basePath = basePathRef.current;
    const progressPath = progressPathRef.current;
    if (!stage || !svg || !basePath || !progressPath) return;

    const stageRect = stage.getBoundingClientRect();
    const w = Math.max(stageRect.width, 280);
    const h = Math.max(stageRect.height, 420);
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.setAttribute("width", String(w));
    svg.setAttribute("height", String(h));

    const compact = isCompact();
    const points = anchorRefs.current
      .slice(0, activeStops.length)
      .filter(Boolean)
      .map((el, i) => {
        const r = el.getBoundingClientRect();
        const baseX = r.left - stageRect.left + r.width / 2;
        const baseY = r.top - stageRect.top + r.height / 2 - 12;
        const weave = compact ? 0 : i % 2 === 0 ? -26 : 26;
        return { x: baseX + weave, y: baseY };
      });

    if (points.length < 2) {
      basePath.setAttribute("d", "");
      progressPath.setAttribute("d", "");
      setNodes(points);
      return;
    }

    let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const dy = p1.y - p0.y;
      const swing = compact ? 0 : i % 2 === 0 ? 82 : -82;
      d += ` C ${(p0.x + swing).toFixed(1)} ${(p0.y + dy * 0.36).toFixed(1)}, ${(p1.x - swing).toFixed(1)} ${(p1.y - dy * 0.36).toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }

    basePath.setAttribute("d", d);
    progressPath.setAttribute("d", d);

    const length = basePath.getTotalLength();
    progressPath.style.strokeDasharray = `${length}`;
    progressPath.style.strokeDashoffset = `${length}`;

    // 180 samples gives sub-pixel accuracy with >2x fewer SVG DOM queries
    const SAMPLES = 180;
    const sampled = [];
    for (let s = 0; s <= SAMPLES; s++) {
      const len = (s / SAMPLES) * length;
      const pt = basePath.getPointAtLength(len);
      sampled.push({ len, x: pt.x, y: pt.y });
    }

    const stopLengths = points.map((pt, i) => {
      if (i === 0) return 0;
      if (i === points.length - 1) return length;
      let bestLen = 0;
      let bestDist = Infinity;
      for (const sample of sampled) {
        const dx = sample.x - pt.x;
        const dy = sample.y - pt.y;
        const dist = dx * dx + dy * dy;
        if (dist < bestDist) {
          bestDist = dist;
          bestLen = sample.len;
        }
      }
      return bestLen;
    });

    geometryRef.current = { length, points, stopLengths, samples: sampled };
    setNodes(points);
    updatePlaneFromScroll();
  }, [activeStops.length, updatePlaneFromScroll]);

  useEffect(() => {
    setActiveIdx(0);
    const id = window.requestAnimationFrame(computeGeometry);
    return () => window.cancelAnimationFrame(id);
  }, [activeStops.length, isCustomMode, computeGeometry]);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(() => {
          ticking = false;
          updatePlaneFromScroll();
        });
      }
    };
    let resizeTimer = null;
    const onResize = () => {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => window.requestAnimationFrame(computeGeometry), 120);
    };

    computeGeometry();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("load", computeGeometry);

    let ro;
    if ("ResizeObserver" in window && stageRef.current) {
      ro = new ResizeObserver(onResize);
      ro.observe(stageRef.current);
    }

    return () => {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("load", computeGeometry);
      if (ro) ro.disconnect();
      if (autoFlyTimerRef.current) window.clearInterval(autoFlyTimerRef.current);
    };
  }, [computeGeometry, updatePlaneFromScroll]);

  const jumpToStop = (idx) => {
    const clamped = Math.min(activeStops.length - 1, Math.max(0, idx));
    const el = rowRefs.current[clamped];
    if (el) el.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "center" });
  };

  const stopAutoFly = () => {
    if (autoFlyTimerRef.current) {
      window.clearInterval(autoFlyTimerRef.current);
      autoFlyTimerRef.current = null;
    }
    setAutoFlying(false);
  };

  const toggleAutoFly = () => {
    if (autoFlying) {
      stopAutoFly();
      return;
    }
    let idx = activeIdx >= activeStops.length - 1 ? 0 : activeIdx;
    setAutoFlying(true);
    jumpToStop(idx);
    autoFlyTimerRef.current = window.setInterval(() => {
      idx += 1;
      if (idx >= activeStops.length) {
        stopAutoFly();
        return;
      }
      jumpToStop(idx);
    }, 2400);
  };

  const currentStop = activeStops[activeIdx] || activeStops[0];

  return (
    <>
      <section className="section flight-section topo-surface" id="follow-the-journey" aria-labelledby="flight-heading" ref={sectionRef}>
        <div className="container">
          <div className="section-head">
            <div>
              <h2 id="flight-heading">
                {isCustomMode
                  ? `Follow the Journey — ${customJourney.mainPlace.name}`
                  : "Follow the Journey — Discover Maharashtra"}
              </h2>
              <p>
                {isCustomMode
                  ? "The paper plane now flies through the live popular places and Google Maps photos around your selected destination, with connected tree branches for sub-places, food, and stays."
                  : "Scroll downward to guide the folded paper plane through eight heritage stops from Sangamner to Raigad Fort. Each destination branches out into connected sub-places, food, and stays."}
              </p>
            </div>
            <div className="flight-header-actions">
              <span className="journey-progress-pill tabular">
                <Compass size={15} aria-hidden="true" />
                <span ref={progressPillRef}>0% complete</span>
              </span>
              <button className="btn btn-outline btn-sm" type="button" onClick={toggleAutoFly}>
                {autoFlying ? <Pause size={15} /> : <Play size={15} />}
                {autoFlying ? "Stop auto-fly" : "Auto-fly stops"}
              </button>
            </div>
          </div>

          {/* Active Custom Map Mode Banner */}
          {isCustomMode && (
            <div className="custom-journey-banner">
              <div>
                <strong>Synced with your Google Maps selection:</strong> {customJourney.mainPlace.name} ({activeStops.length} live stops)
              </div>
              <div className="stop-actions">
                <Link className="btn btn-outline btn-sm" to="/map">
                  Change place on map
                </Link>
                <button className="btn btn-outline btn-sm" type="button" onClick={onClearCustomJourney}>
                  <RotateCcw size={14} />
                  Maharashtra 8-stop trail
                </button>
              </div>
            </div>
          )}

          <div className="stop-jump-strip" role="navigation" aria-label="Jump to journey stop">
            {activeStops.map((stop, idx) => (
              <button
                key={stop.id}
                className={`stop-jump-btn${idx === activeIdx ? " is-active" : idx < activeIdx ? " is-completed" : ""}`}
                type="button"
                onClick={() => {
                  stopAutoFly();
                  jumpToStop(idx);
                }}
              >
                <span className="stop-jump-num">{idx < activeIdx ? <Check size={12} /> : stop.order}</span>
                <span>{stop.shortName}</span>
              </button>
            ))}
          </div>

          <div className={`flight-stage${prefersReducedMotion ? " is-reduced-motion" : ""}`} ref={stageRef}>
            <svg className="flight-svg-layer" ref={svgRef} aria-hidden="true">
              <path className="flight-path-base" ref={basePathRef} d="" />
              <path className="flight-path-progress" ref={progressPathRef} d="" />
              <g>
                {nodes.map((pt, i) => (
                  <g key={activeStops[i]?.id || i}>
                    <circle
                      className={`flight-node-pulse${i === activeIdx && isPaused ? " is-active" : ""}`}
                      cx={pt.x.toFixed(1)}
                      cy={pt.y.toFixed(1)}
                      r="19"
                    />
                    <circle
                      className={`flight-node-ring${i === activeIdx ? " is-active is-visited" : i < activeIdx ? " is-visited" : ""}`}
                      cx={pt.x.toFixed(1)}
                      cy={pt.y.toFixed(1)}
                      r="9"
                    />
                  </g>
                ))}
              </g>
            </svg>

            {!prefersReducedMotion && activeStops.length > 1 && (
              <div className="paper-plane-layer" ref={planeRef} aria-hidden="true">
                <FoldedPaperPlane />
              </div>
            )}

            <ol className="stops-list stops-list-editorial">
              {activeStops.map((stop, idx) => {
                const imageSide = idx % 2 === 0 ? "right" : "left";
                const stateClass = idx === activeIdx ? " is-active is-visited" : idx < activeIdx ? " is-visited" : "";

                const isDefault = stop.mode === "default";
                const isAdded = isDefault ? selectedIds.includes(stop.id) : stop.rawPlace ? tickedIds.has(stop.id) : false;
                const isFav = isDefault ? favourites.includes(stop.id) : false;

                return (
                  <li
                    key={stop.id}
                    ref={(el) => {
                      rowRefs.current[idx] = el;
                    }}
                    className={`journey-editorial-row${stateClass}`}
                    id={`journey-${stop.id}`}
                    data-image-side={imageSide}
                  >
                    <div className="journey-copy-col">
                      <div className="journey-stop-meta">
                        <span className="journey-loc">
                          <MapPin size={14} aria-hidden="true" />
                          {stop.location}
                        </span>
                        <span className="journey-era">{stop.era}</span>
                      </div>
                      <h3>{stop.name}</h3>
                      <p className="journey-brief">{stop.brief}</p>
                      <p className="journey-significance">{stop.significance}</p>

                      <div className="stop-actions">
                        {isDefault ? (
                          <>
                            <Link className="btn btn-primary btn-sm" to={`/destinations/${stop.id}`}>
                              Explore Destination
                              <ArrowRight size={14} />
                            </Link>
                            <button
                              className={`btn btn-outline btn-sm${isAdded ? " is-added" : ""}`}
                              type="button"
                              aria-pressed={isAdded}
                              onClick={() => onToggleStop(stop.id)}
                            >
                              {isAdded ? <Check size={14} /> : <Plus size={14} />}
                              {isAdded ? "In journey" : "Add to My Journey"}
                            </button>
                            <button
                              className={`icon-btn${isFav ? " is-faved" : ""}`}
                              type="button"
                              aria-pressed={isFav}
                              aria-label={isFav ? `Remove ${stop.name} from saved` : `Save ${stop.name}`}
                              onClick={() => onToggleFav(stop.id)}
                            >
                              <Heart size={16} fill={isFav ? "currentColor" : "none"} />
                            </button>
                          </>
                        ) : (
                          <>
                            {stop.googleMapsURI && (
                              <a
                                className="btn btn-primary btn-sm"
                                href={stop.googleMapsURI}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                Open in Maps
                                <ExternalLink size={14} />
                              </a>
                            )}
                            {stop.rawPlace && onToggleCustomPlace && (
                              <button
                                className={`btn btn-outline btn-sm${isAdded ? " is-added" : ""}`}
                                type="button"
                                aria-pressed={isAdded}
                                onClick={() => onToggleCustomPlace(stop.rawPlace)}
                              >
                                {isAdded ? <Check size={14} /> : <Plus size={14} />}
                                {isAdded ? "Added to Planner" : "Tick to Add"}
                              </button>
                            )}
                          </>
                        )}
                      </div>

                      {/* Tree-Branch Sub-Places connected directly to this main destination */}
                      {isDefault && <TreeBranchesDefault stopId={stop.id} />}
                      {stop.mode === "custom-main" && stop.branches && onToggleCustomPlace && (
                        <div className="tree-branch-cluster">
                          <TreeBranchesLive
                            title="Food & Dining Branch"
                            items={stop.branches.food}
                            tickedIds={tickedIds}
                            onToggleCustomPlace={onToggleCustomPlace}
                          />
                          <TreeBranchesLive
                            title="Stays & Lodging Branch"
                            items={stop.branches.stays}
                            tickedIds={tickedIds}
                            onToggleCustomPlace={onToggleCustomPlace}
                          />
                        </div>
                      )}
                    </div>

                    <div
                      className="stop-anchor-spacer"
                      ref={(el) => {
                        anchorRefs.current[idx] = el;
                      }}
                      aria-hidden="true"
                    >
                      <span className="stop-distance-label">
                        {idx < activeIdx ? "Visited" : `Stop ${stop.order}`}
                      </span>
                    </div>

                    <div className="journey-media-col">
                      <SmartPlaceImage
                        src={stop.image}
                        alt={stop.imageAlt}
                        fallbackQuery={stop.name}
                        cityHint={isCustomMode ? customJourney.mainPlace.name : ""}
                        width="1280"
                        height="960"
                        badge={stop.badge}
                        attribution={stop.attribution}
                        attributionUrl={stop.attributionUrl}
                        showCredit
                      />
                    </div>
                  </li>
                );
              })}
            </ol>

            {/* Completion panel */}
            <div className={`journey-complete-card${activeIdx === activeStops.length - 1 ? " is-reached" : ""}`}>
              <div>
                <h3>
                  {isCustomMode
                    ? `Route Complete — ${customJourney.mainPlace.name}`
                    : "Journey Complete — Eight Stories Across Maharashtra"}
                </h3>
                <p>
                  {isCustomMode
                    ? "Open your Travel Planner to view every ticked stop, restaurant, and stay — or pick another city worldwide on Google Maps."
                    : "From Sangamner's river ghats to Raigad Fort, choose any new place on the World Map to watch the paper plane fly there next."}
                </p>
              </div>
              <div className="stop-actions">
                <Link className="btn btn-primary" to="/map">
                  Pick Another Place on Map
                  <ArrowRight size={16} />
                </Link>
                <Link className="btn btn-outline" to="/planner">
                  Open Travel Planner
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <aside className={`flight-hud${hudVisible ? " is-visible" : ""}`} aria-label="Paper plane journey status">
        <span className="flight-hud-plane" aria-hidden="true">
          <PlaneIcon size={18} />
        </span>
        <div className="flight-hud-text">
          <span className="flight-hud-state">
            {isPaused ? `Stop ${currentStop.order}/${activeStops.length}` : "Flying"}
          </span>
          <span>{currentStop.shortName}</span>
          <span className="flight-hud-sep" aria-hidden="true" />
          <span className="flight-hud-alt tabular" ref={hudPctRef}>0%</span>
        </div>
        <div className="flight-hud-controls">
          <button
            className="flight-hud-btn"
            type="button"
            aria-label="Previous stop"
            disabled={activeIdx === 0}
            onClick={() => {
              stopAutoFly();
              jumpToStop(activeIdx - 1);
            }}
          >
            <ChevronLeft size={14} />
          </button>
          <button
            className="flight-hud-btn"
            type="button"
            aria-label="Next stop"
            disabled={activeIdx === activeStops.length - 1}
            onClick={() => {
              stopAutoFly();
              jumpToStop(activeIdx + 1);
            }}
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </aside>
    </>
  );
});

export default FlightRoute;
