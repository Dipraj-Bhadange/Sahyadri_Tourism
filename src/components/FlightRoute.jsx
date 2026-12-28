/**
 * Scroll-driven paper-plane journey ("Follow the Journey").
 * What it does: flies a custom folded SVG paper plane along a curved path
 *   synced to scroll progress across:
 *     1. Default Maharashtra stops (JOURNEY_STOPS + STOP_BRANCHES)
 *     2. Any active worldwide destination (customJourney)
 *     3. All user-selected locations combined (Selected Locations Tree)
 * How to use: rendered on HomePage.jsx with trip state props from App.jsx.
 * How to change:
 *   - Default stops/branches: edit src/data/heritageData.js
 *   - Dynamic branch rules (Sub-place / Food / Stay): edit buildDynamicBranches below
 *   - Scroll curve / animation speed: edit easeInOutCubic & autoFly below
 */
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
import { haversineKm } from "../utils/travelIntelligence.js";
import SmartPlaceImage from "./SmartPlaceImage.jsx";
import { FoldedPaperPlane, PlaneIcon } from "./Icons.jsx";

const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const KIND_META = {
  stop: { label: "Sub-place", Icon: Landmark },
  food: { label: "Food", Icon: Utensils },
  stay: { label: "Stay", Icon: BedDouble }
};

const hasCoords = (p) => typeof p?.lat === "number" && typeof p?.lng === "number";

// Picks the closest real place (by Haversine distance) excluding self.
function nearestPlace(target, pool = [], excludeId = "") {
  const candidates = pool.filter((item) => item && item.id !== excludeId);
  if (!candidates.length) return null;
  if (!hasCoords(target)) return candidates[0];
  return (
    candidates
      .map((item) => ({ item, km: hasCoords(item) ? haversineKm(target, item) : Infinity }))
      .sort((a, b) => a.km - b.km)[0]?.item || candidates[0]
  );
}

// Builds the 3-node Connected Branches list (Sub-place · Food · Stay) for ANY stop.
// Uses real Google Places / Wikipedia data first; falls back to honest Google Maps
// search links when live Food/Stay listings are unavailable (zero invented names).
function buildDynamicBranches({ target, stops = [], food = [], stays = [], excludeId = "" }) {
  const label = (target?.name || "this area").split(",")[0].trim();
  const nearUrl = (q) =>
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${q} near ${target?.name || label}`)}`;

  const formatNote = (item, fallback) => {
    if (hasCoords(target) && hasCoords(item)) {
      const km = haversineKm(target, item);
      if (km > 0.05 && km < 2500) return km < 1 ? `${Math.round(km * 1000)} m away` : `${km.toFixed(1)} km away`;
    }
    return fallback;
  };

  const row = (kind, item, fallbackTitle, fallbackNote, mapsQuery) =>
    item
      ? { kind, title: item.name, note: formatNote(item, item.address || fallbackNote), place: item, href: item.googleMapsURI }
      : { kind, title: fallbackTitle, note: fallbackNote, place: null, href: nearUrl(mapsQuery) };

  return [
    row("stop", nearestPlace(target, stops, excludeId), `Attractions near ${label}`, "Explore landmarks on Google Maps", "tourist attractions"),
    row("food", nearestPlace(target, food), `Local food near ${label}`, "Discover dining on Google Maps", "restaurants"),
    row("stay", nearestPlace(target, stays), `Stays near ${label}`, "Compare lodging on Google Maps", "hotels")
  ];
}

// Single reusable branch-tree renderer for Maharashtra stops, dynamic worldwide
// stops, and ticked picks (keeps exact CSS classes, icons, checkboxes, and links).
const BranchTree = memo(function BranchTree({ title = "Connected branches", ariaLabel, items, tickedIds, onToggleCustomPlace }) {
  if (!items || !items.length) return null;
  return (
    <div className="tree-branch-wrap" aria-label={ariaLabel || title}>
      <div className="tree-stem-label">{title}</div>
      <ul className="tree-branch-list">
        {items.map((entry, idx) => {
          const kind = entry.kind || entry.type || "stop";
          const { label, Icon } = KIND_META[kind] || KIND_META.stop;
          const place = entry.place;
          const checked = place && tickedIds ? tickedIds.has(place.id) : false;
          const rating =
            place && typeof place.rating === "number"
              ? ` · ★ ${place.rating.toFixed(1)}${place.ratingCount ? ` (${place.ratingCount.toLocaleString()})` : ""}`
              : "";
          const subtitle = entry.note ? `${label} · ${entry.note}${rating}` : `${label}${rating}`;

          return (
            <li
              key={place?.id || `${kind}-${idx}-${entry.title}`}
              className={`tree-branch-node is-${kind}${checked ? " is-ticked" : ""}`}
            >
              <span className="tree-branch-dot" aria-hidden="true">
                <Icon size={12} />
              </span>
              {place && onToggleCustomPlace ? (
                <label className="tree-branch-live-label">
                  <input type="checkbox" checked={checked} onChange={() => onToggleCustomPlace(place)} />
                  <div className="tree-branch-copy">
                    <strong>{entry.title}</strong>
                    <span>{subtitle}</span>
                  </div>
                </label>
              ) : (
                <div className="tree-branch-copy" style={{ flex: 1 }}>
                  <strong>{entry.title}</strong>
                  <span>{subtitle}</span>
                </div>
              )}
              {entry.href && (
                <a
                  className="tree-branch-link"
                  href={entry.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${entry.title} on Google Maps`}
                >
                  <ExternalLink size={13} />
                </a>
              )}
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
  origin = null,
  routeStops = [],
  showSelectedTree = false,
  onToggleSelectedTree,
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

  // Unified list of ALL selected locations (3D Globe route + active destination + Maharashtra stops + ticked picks)
  // each paired with its own connected sub-place, food, and stay tree!
  const selectedLocationGroups = useMemo(() => {
    const groups = [];
    const seenKeys = new Set();
    const usedItemIds = new Set();

    const norm = (str = "") => str.split(",")[0].trim().toLowerCase();

    const collectMatchingPicks = (label) => {
      const target = norm(label);
      if (!target) return [];
      return customPlanItems.filter((item) => {
        if (usedItemIds.has(item.id)) return false;
        const reg = norm(item.regionLabel || "");
        const matched = reg && (reg === target || reg.includes(target) || target.includes(reg));
        if (matched) usedItemIds.add(item.id);
        return matched;
      });
    };

    // 1. 3D Globe Route Stops
    routeStops.forEach((hub) => {
      const key = norm(hub.name);
      if (!key || seenKeys.has(key)) return;
      seenKeys.add(key);
      const isMain = isCustomMode && norm(customJourney.mainPlace.name) === key;
      const picks = collectMatchingPicks(hub.name);
      groups.push({
        id: `sel_globe_${hub.id}`,
        title: hub.name,
        badge: "Globe stop",
        meta: hub.tag || hub.country || "Selected on 3D Globe",
        location: `${hub.country || "Worldwide"} · ${hub.lat?.toFixed(2) ?? ""}°, ${hub.lng?.toFixed(2) ?? ""}°`,
        lat: hub.lat,
        lng: hub.lng,
        image: isMain ? customJourney.mainPlace.photoUrl || "" : "",
        attribution: isMain ? customJourney.mainPlace.attribution || "" : "",
        attributionUrl: isMain ? customJourney.mainPlace.attributionUrl || "" : "",
        googleMapsURI: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(hub.name)}`,
        branches: isMain
          ? {
              stops: (customJourney.stops || []).slice(0, 4),
              food: (customJourney.food || []).slice(0, 3),
              stays: (customJourney.stays || []).slice(0, 3),
              picks
            }
          : { stops: [], food: [], stays: [], picks }
      });
    });

    // 2. Active Worldwide Destination (if not already in routeStops)
    if (isCustomMode) {
      const main = customJourney.mainPlace;
      const key = norm(main.name);
      if (key && !seenKeys.has(key)) {
        seenKeys.add(key);
        groups.push({
          id: "sel_active_main",
          title: main.name,
          badge: "Active destination",
          meta: main.description || "Selected destination hub",
          location: `${main.lat.toFixed(3)}, ${main.lng.toFixed(3)}`,
          lat: main.lat,
          lng: main.lng,
          image: main.photoUrl || customJourney.stops?.[0]?.photoUrl || "",
          attribution: main.attribution || customJourney.stops?.[0]?.attribution || "",
          attributionUrl: main.attributionUrl || customJourney.stops?.[0]?.attributionUrl || "",
          googleMapsURI: main.googleMapsURI,
          branches: {
            stops: (customJourney.stops || []).slice(0, 4),
            food: (customJourney.food || []).slice(0, 3),
            stays: (customJourney.stays || []).slice(0, 3),
            picks: collectMatchingPicks(main.name)
          }
        });
      }
    }

    // 3. Selected Maharashtra Heritage Stops
    selectedIds.forEach((id) => {
      const stop = JOURNEY_STOPS.find((s) => s.id === id);
      if (!stop) return;
      groups.push({
        id: `sel_mh_${stop.id}`,
        title: stop.name,
        badge: "Maharashtra stop",
        meta: `${stop.location} · ${stop.elevation}`,
        location: stop.location,
        image: stop.image,
        imageAlt: stop.imageAlt,
        brief: stop.brief,
        significance: stop.significance,
        defaultStopId: stop.id,
        defaultBranches: STOP_BRANCHES[stop.id] || []
      });
    });

    // 4. Any remaining ticked Google Maps / Wikipedia items grouped by regionLabel
    // (skip items whose place name already appeared as a top-level globe/active stop)
    const leftover = customPlanItems.filter((i) => !usedItemIds.has(i.id) && !seenKeys.has(norm(i.name || "")));
    if (leftover.length > 0) {
      const byRegion = new Map();
      leftover.forEach((item) => {
        const reg = item.regionLabel || "Saved picks";
        if (!byRegion.has(reg)) byRegion.set(reg, []);
        byRegion.get(reg).push(item);
      });
      byRegion.forEach((items, reg) => {
        groups.push({
          id: `sel_picks_${reg.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`,
          title: reg,
          badge: "Ticked picks",
          meta: `${items.length} saved place${items.length === 1 ? "" : "s"}`,
          location: reg,
          image: items.find((i) => i.photoUrl)?.photoUrl || "",
          googleMapsURI: items[0]?.googleMapsURI || "",
          branches: { stops: [], food: [], stays: [], picks: items }
        });
      });
    }

    return groups;
  }, [routeStops, isCustomMode, customJourney, customPlanItems, selectedIds]);

  const isSelectedPlaneMode = Boolean(showSelectedTree && selectedLocationGroups.length > 0);

  // Unified normalized stop list for Selected Tree, Active Worldwide Destination, OR default Maharashtra
  const activeStops = useMemo(() => {
    if (isSelectedPlaneMode) {
      return selectedLocationGroups.map((g, idx) => ({
        mode: g.defaultStopId ? "selected-mh" : "selected-world",
        id: g.id,
        order: idx + 1,
        name: g.title,
        shortName: g.title.split(",")[0].slice(0, 18),
        location: g.location || g.meta,
        era: g.badge,
        badge: `Stop ${idx + 1}`,
        brief: g.brief || g.meta,
        significance: g.defaultStopId
          ? g.significance
          : "Connected branch tree synced directly from your selected route & planner picks.",
        image: g.image || "",
        imageAlt: g.imageAlt || g.title,
        attribution: g.attribution || "",
        attributionUrl: g.attributionUrl || "",
        googleMapsURI: g.googleMapsURI || "",
        defaultStopId: g.defaultStopId || null,
        branches: g.branches || null,
        destId: g.defaultStopId || null,
        dynamicBranches: g.defaultStopId
          ? null
          : buildDynamicBranches({
              target: { name: g.title, lat: g.lat, lng: g.lng },
              stops: g.branches?.stops || [],
              food: g.branches?.food || [],
              stays: g.branches?.stays || []
            })
      }));
    }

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
      branches: { stops: stops.slice(0, 3), food: food.slice(0, 3), stays: stays.slice(0, 3) },
      dynamicBranches: buildDynamicBranches({
        target: main,
        stops,
        food,
        stays
      })
    };

    const subStops = stops.slice(0, 5).map((p, idx) => ({
      mode: "custom-sub",
      id: p.id,
      order: idx + 2,
      name: p.name,
      shortName: p.name.split(",")[0].slice(0, 18),
      location: p.address || main.name,
      era:
        typeof p.rating === "number"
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
      rawPlace: p,
      dynamicBranches: buildDynamicBranches({
        target: p,
        stops,
        food,
        stays,
        excludeId: p.id
      })
    }));

    return [mainStop, ...subStops];
  }, [isSelectedPlaneMode, selectedLocationGroups, isCustomMode, customJourney]);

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
  }, [activeStops.length, isCustomMode, isSelectedPlaneMode, computeGeometry]);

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
                {isSelectedPlaneMode
                  ? `Follow the Journey — Your Selected Tree (${activeStops.length} Stops)`
                  : isCustomMode
                    ? `Follow the Journey — ${customJourney.mainPlace.name}`
                    : "Follow the Journey — Discover Maharashtra"}
              </h2>
              <p>
                {isSelectedPlaneMode
                  ? `${origin ? `Starting from ${origin.name}. ` : ""}The folded paper plane flies through every location you selected — 3D Globe stops, active destination, heritage stops, and ticked picks — each with its own connected branch tree.`
                  : isCustomMode
                    ? "The paper plane now flies through the live popular places and photos around your selected destination, with connected tree branches for sub-places, food, and stays."
                    : "Scroll downward to guide the folded paper plane through eight heritage stops from Sangamner to Raigad Fort. Each destination branches out into connected sub-places, food, and stays."}
              </p>
            </div>
            <div className="flight-header-actions">
              <button
                className={`btn btn-sm ${isSelectedPlaneMode ? "btn-primary" : "btn-outline"}`}
                type="button"
                aria-pressed={isSelectedPlaneMode}
                onClick={() => onToggleSelectedTree && onToggleSelectedTree((prev) => !prev)}
              >
                <Landmark size={15} aria-hidden="true" />
                {isSelectedPlaneMode ? "Back to trail view" : `Fly selected tree (${selectedLocationGroups.length})`}
              </button>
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
          {isCustomMode && !isSelectedPlaneMode && (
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
                const isSelectedMh = stop.mode === "selected-mh";
                const isSelectedWorld = stop.mode === "selected-world";
                const destKey = isSelectedMh ? stop.destId : stop.id;
                const isAdded = isDefault || isSelectedMh ? selectedIds.includes(destKey) : stop.rawPlace ? tickedIds.has(stop.id) : false;
                const isFav = isDefault || isSelectedMh ? favourites.includes(destKey) : false;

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
                        {isDefault || isSelectedMh ? (
                          <>
                            <Link className="btn btn-primary btn-sm" to={`/destinations/${destKey}`}>
                              Explore Destination
                              <ArrowRight size={14} />
                            </Link>
                            <button
                              className={`btn btn-outline btn-sm${isAdded ? " is-added" : ""}`}
                              type="button"
                              aria-pressed={isAdded}
                              onClick={() => onToggleStop(destKey)}
                            >
                              {isAdded ? <Check size={14} /> : <Plus size={14} />}
                              {isAdded ? "In journey" : "Add to My Journey"}
                            </button>
                            <button
                              className={`icon-btn${isFav ? " is-faved" : ""}`}
                              type="button"
                              aria-pressed={isFav}
                              aria-label={isFav ? `Remove ${stop.name} from saved` : `Save ${stop.name}`}
                              onClick={() => onToggleFav(destKey)}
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

                      {/* Dynamic Connected Branches tree (Sub-place · Food · Stay) for every stop */}
                      {(isDefault || isSelectedMh) && (
                        <BranchTree
                          ariaLabel="Connected sub-places"
                          items={STOP_BRANCHES[stop.defaultStopId || stop.id] || []}
                        />
                      )}
                      {!isDefault && !isSelectedMh && stop.dynamicBranches && (
                        <BranchTree
                          ariaLabel="Connected sub-places"
                          items={stop.dynamicBranches}
                          tickedIds={tickedIds}
                          onToggleCustomPlace={onToggleCustomPlace}
                        />
                      )}
                      {isSelectedWorld && stop.branches?.picks?.length > 0 && onToggleCustomPlace && (
                        <BranchTree
                          title="Your Ticked Picks"
                          items={stop.branches.picks.map((p) => ({
                            kind: p.type,
                            title: p.name,
                            note: p.source === "wikipedia" ? "Wikipedia landmark" : "Google Maps",
                            place: p,
                            href: p.googleMapsURI
                          }))}
                          tickedIds={tickedIds}
                          onToggleCustomPlace={onToggleCustomPlace}
                        />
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
