/**
 * Interactive 3D World Globe (powered by globe.gl + world-atlas TopoJSON).
 * What it does: renders 177 selectable countries, animated travel arcs, hub
 *   markers, hover labels, and a sidebar search (hubs + countries + live Open-Meteo).
 * How to change: edit preset hubs (GLOBAL_HUBS) in src/utils/travelIntelligence.js,
 *   or tune globe colors, altitude, and polygon styling inside the useEffect below.
 */
import { memo, useEffect, useMemo, useRef, useState } from "react";
import Globe from "globe.gl";
import { feature } from "topojson-client";
import { Check, Globe as GlobeIcon, MapPin, Navigation, Plus, Search } from "lucide-react";
import { GLOBAL_HUBS } from "../utils/travelIntelligence.js";
import { searchGlobalPlaces } from "../services/geocodingApi.js";

// Dynamically load and cache GeoJSON so the Globe sphere mounts instantly without blocking on ~108KB TopoJSON
let cachedCountriesGeo = null;
let geoLoadPromise = null;
function loadCountriesGeo() {
  if (cachedCountriesGeo) return Promise.resolve(cachedCountriesGeo);
  if (!geoLoadPromise) {
    geoLoadPromise = import("world-atlas/countries-110m.json").then((mod) => {
      const atlas = mod.default || mod;
      cachedCountriesGeo = feature(atlas, atlas.objects.countries).features;
      return cachedCountriesGeo;
    });
  }
  return geoLoadPromise;
}

// Compute a clean representative centroid (lat, lng) for any country polygon or multipolygon
function getPolygonCentroid(featureObj) {
  const geom = featureObj?.geometry;
  if (!geom?.coordinates) return { lat: 20, lng: 0 };
  const rings =
    geom.type === "Polygon"
      ? [geom.coordinates[0]]
      : geom.type === "MultiPolygon"
        ? geom.coordinates.map((p) => p[0])
        : [];
  // Pick the largest ring by vertex count (e.g. mainland France instead of French Guiana!)
  let best = rings[0] || [];
  for (const r of rings) {
    if (r.length > best.length) best = r;
  }
  if (!best.length) return { lat: 20, lng: 0 };
  let sumLng = 0;
  let sumLat = 0;
  let minLat = Infinity;
  let maxLat = -Infinity;
  for (const [lng, lat] of best) {
    sumLng += lng;
    sumLat += lat;
    if (lat < minLat) minLat = lat;
    if (lat > maxLat) maxLat = lat;
  }
  return {
    lat: Math.max(-75, Math.min(75, sumLat / best.length)),
    lng: sumLng / best.length,
    spanLat: maxLat - minLat
  };
}

const GlobeView = memo(function GlobeView({
  origin,
  selectedHub,
  routeStops,
  onSelectHub,
  onSetOrigin,
  onToggleRouteStop,
  onExploreFullSite,
  onSwitchToGoogleMap,
  switchingPlace = false
}) {
  const mountRef = useRef(null);
  const globeRef = useRef(null);
  const hoveredCountryRef = useRef(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [countriesFeatures, setCountriesFeatures] = useState(() => cachedCountriesGeo || []);
  const [geoMatches, setGeoMatches] = useState([]);
  const [isGeoSearching, setIsGeoSearching] = useState(false);

  const hubMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return GLOBAL_HUBS;
    return GLOBAL_HUBS.filter(
      (h) =>
        h.name.toLowerCase().includes(q) ||
        h.country.toLowerCase().includes(q) ||
        h.tag.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  // Match any of the 177 countries already loaded in world-atlas (zero network cost)
  const countryMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q || !countriesFeatures.length) return [];
    const seen = new Set(hubMatches.map((h) => h.name.toLowerCase()));
    const matches = [];
    for (const feat of countriesFeatures) {
      const name = feat?.properties?.name;
      if (!name || !name.toLowerCase().includes(q) || seen.has(name.toLowerCase())) continue;
      const centroid = getPolygonCentroid(feat);
      matches.push({
        id: `country_${name.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`,
        name,
        shortName: name,
        country: name,
        currency: name.toLowerCase() === "india" ? "INR" : "USD",
        lat: centroid.lat,
        lng: centroid.lng,
        spanLat: centroid.spanLat,
        isCoastal: false,
        costIndex: 1.0,
        tag: `Country · ${Math.abs(centroid.lat).toFixed(1)}°${centroid.lat >= 0 ? "N" : "S"}, ${Math.abs(centroid.lng).toFixed(1)}°${centroid.lng >= 0 ? "E" : "W"}`
      });
      if (matches.length >= 6) break;
    }
    return matches;
  }, [searchQuery, countriesFeatures, hubMatches]);

  // Debounced live worldwide city/place lookup via Open-Meteo Geocoding (free, zero API key)
  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) {
      setGeoMatches([]);
      setIsGeoSearching(false);
      return;
    }
    let cancelled = false;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setIsGeoSearching(true);
      try {
        const list = await searchGlobalPlaces(q, { count: 6, signal: controller.signal });
        if (!cancelled) setGeoMatches(list);
      } catch {
        if (!cancelled) setGeoMatches([]);
      } finally {
        if (!cancelled) setIsGeoSearching(false);
      }
    }, 280);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery]);

  // Combined deduplicated list: Global Hubs → Atlas Countries → Live Geocoding results
  const allMatches = useMemo(() => {
    const q = searchQuery.trim();
    if (!q) return hubMatches;
    const seen = new Set();
    const out = [];
    for (const item of [...hubMatches, ...countryMatches, ...geoMatches]) {
      const key = item.name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(item);
    }
    return out;
  }, [searchQuery, hubMatches, countryMatches, geoMatches]);

  const selectAndFly = (item) => {
    if (!item) return;
    onSelectHub(item);
    const reducedMotion =
      typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    const altitude = item.spanLat > 25 ? 2.1 : item.id?.startsWith("country_") ? 1.8 : 1.7;
    globeRef.current?.pointOfView({ lat: item.lat, lng: item.lng, altitude }, reducedMotion ? 0 : 650);
  };

  const arcsData = useMemo(() => {
    const chain = [origin, ...routeStops].filter(Boolean);
    const arcs = [];
    for (let i = 0; i < chain.length - 1; i++) {
      arcs.push({
        startLat: chain[i].lat,
        startLng: chain[i].lng,
        endLat: chain[i + 1].lat,
        endLng: chain[i + 1].lng
      });
    }
    return arcs;
  }, [origin, routeStops]);

  const pointsData = useMemo(() => {
    const dict = {};
    GLOBAL_HUBS.forEach((h) => {
      dict[h.id] = { ...h };
    });
    routeStops.forEach((s) => {
      if (!dict[s.id]) dict[s.id] = { ...s };
    });
    if (origin && !dict[origin.id]) dict[origin.id] = { ...origin };
    if (selectedHub && !dict[selectedHub.id]) dict[selectedHub.id] = { ...selectedHub };

    return Object.values(dict).map((pt) => {
      const isOrigin = origin?.id === pt.id;
      const inRoute = routeStops.some((s) => s.id === pt.id);
      const isSelected = selectedHub?.id === pt.id;
      return {
        ...pt,
        color: isOrigin ? "#2d4a3e" : inRoute ? "#a8432a" : isSelected ? "#e6b44c" : "#1e3a5f",
        size: isOrigin || isSelected ? 0.55 : inRoute ? 0.45 : 0.28,
        altitude: isOrigin || isSelected ? 0.075 : inRoute ? 0.055 : 0.025
      };
    });
  }, [origin, selectedHub, routeStops]);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const width = Math.max(300, el.clientWidth);
    const height = Math.max(380, el.clientHeight || 520);

    const reducedMotion =
      typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    // Performance-tuned WebGL globe with crisp spherical continents, atlas graticules,
    // real 177-country click/hover selection, and reduced-motion respect.
    const globe = Globe({ rendererConfig: { antialias: true, powerPreference: "high-performance" } })(el)
      .width(width)
      .height(height)
      .backgroundColor("rgba(0,0,0,0)")
      .showAtmosphere(true)
      .atmosphereColor("#7ea1be")
      .atmosphereAltitude(0.14)
      .showGraticules(true)
      .polygonsData(cachedCountriesGeo || [])
      .polygonCapColor((d) => (d === hoveredCountryRef.current ? "#d4c3aa" : "#e7e1d7"))
      .polygonSideColor(() => "rgba(109,123,133,0.18)")
      .polygonStrokeColor(() => "#6d7b85")
      .polygonAltitude((d) => (d === hoveredCountryRef.current ? 0.018 : 0.008))
      .polygonCapCurvatureResolution(4)
      .polygonLabel((d) => {
        const name = d?.properties?.name;
        if (!name) return "";
        return `<div style="padding:5px 9px;background:#171b20;color:#fff;border-radius:7px;font-family:Source Sans 3,sans-serif;font-size:12px"><strong>${name}</strong><br/><span style="color:#ded3c5">Click to explore country</span></div>`;
      })
      .onPolygonHover((hoverD) => {
        hoveredCountryRef.current = hoverD || null;
        if (el) el.style.cursor = hoverD ? "pointer" : "grab";
        globe.polygonCapColor(globe.polygonCapColor()).polygonAltitude(globe.polygonAltitude());
      })
      .onPolygonClick((polygon, _evt, coords) => {
        const countryName = polygon?.properties?.name;
        if (!countryName) return;
        const centroid = getPolygonCentroid(polygon);
        const lat = typeof coords?.lat === "number" ? coords.lat : centroid.lat;
        const lng = typeof coords?.lng === "number" ? coords.lng : centroid.lng;
        const id = `country_${countryName.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`;
        onSelectHub({
          id,
          name: countryName,
          shortName: countryName,
          country: countryName,
          currency: "USD",
          lat: centroid.lat,
          lng: centroid.lng,
          isCoastal: false,
          costIndex: 1.0,
          tag: `Country · ${Math.abs(lat).toFixed(1)}°${lat >= 0 ? "N" : "S"}, ${Math.abs(lng).toFixed(1)}°${lng >= 0 ? "E" : "W"}`
        });
        globe.pointOfView({ lat: centroid.lat, lng: centroid.lng, altitude: centroid.spanLat > 25 ? 2.1 : 1.7 }, reducedMotion ? 0 : 650);
      })
      .pointColor("color")
      .pointAltitude("altitude")
      .pointRadius("size")
      .pointResolution(8)
      .pointLabel(
        (d) =>
          `<div style="padding:6px 10px;background:#171b20;color:#fff;border-radius:8px;font-family:Source Sans 3,sans-serif;font-size:12px"><strong>${d.name}</strong><br/><span style="color:#ded3c5">${d.tag || "Click to inspect"}</span></div>`
      )
      .arcColor(() => ["#2d4a3e", "#a8432a"])
      .arcDashLength(0.45)
      .arcDashGap(0.22)
      .arcDashAnimateTime(reducedMotion ? 0 : 3400)
      .arcStroke(0.8)
      .onPointClick((pt) => {
        onSelectHub(pt);
        globe.pointOfView({ lat: pt.lat, lng: pt.lng, altitude: 1.75 }, reducedMotion ? 0 : 650);
      })
      .onGlobeClick(({ lat, lng }) => {
        onSelectHub({
          id: `pin_${lat.toFixed(2)}_${lng.toFixed(2)}`,
          name: `Selected Pin (${lat.toFixed(2)}°, ${lng.toFixed(2)}°)`,
          shortName: `${lat.toFixed(1)}°, ${lng.toFixed(1)}°`,
          country: "Custom Coordinate",
          currency: "INR",
          lat,
          lng,
          isCoastal: false,
          costIndex: 1.0,
          tag: "Picked on 3D Globe"
        });
      });

    // Cap pixel ratio to 1.5x so HiDPI laptops don't render 4x pixels every frame
    const renderer = globe.renderer?.();
    if (renderer) {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    }

    const mat = globe.globeMaterial();
    if (mat && mat.color) {
      mat.color.set("#1c3448");
      mat.emissive?.set("#0b1824");
      mat.shininess = 10;
    }

    const controls = globe.controls();
    if (controls) {
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      controls.autoRotate = !reducedMotion;
      controls.autoRotateSpeed = 0.25;
      controls.minDistance = 145;
      controls.maxDistance = 460;
      controls.addEventListener("start", () => {
        controls.autoRotate = false;
      });
    }

    const focus = selectedHub || { lat: 28, lng: 38 };
    globe.pointOfView({ lat: focus.lat, lng: focus.lng, altitude: 2.05 }, 0);
    globeRef.current = globe;

    let cancelled = false;
    if (!cachedCountriesGeo) {
      loadCountriesGeo()
        .then((features) => {
          if (!cancelled) {
            setCountriesFeatures(features);
            if (globeRef.current) globeRef.current.polygonsData(features);
          }
        })
        .catch(() => {});
    }

    // Pause animation loop when tab is hidden
    const onVisibility = () => {
      if (!globeRef.current) return;
      if (document.hidden) globeRef.current.pauseAnimation?.();
      else globeRef.current.resumeAnimation?.();
    };
    document.addEventListener("visibilitychange", onVisibility);

    let resizeTimer = null;
    const onResize = () => {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (!el || !globeRef.current) return;
        globeRef.current.width(Math.max(300, el.clientWidth)).height(Math.max(380, el.clientHeight || 520));
      }, 150);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelled = true;
      if (resizeTimer) window.clearTimeout(resizeTimer);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", onResize);
      // Properly dispose WebGL context so switching tabs never leaks GPU memory
      try {
        globe.pauseAnimation?.();
        globe._destructor?.();
        renderer?.dispose?.();
      } catch { /* ignore */ }
      if (el) el.innerHTML = "";
      globeRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const globe = globeRef.current;
    if (!globe) return;
    globe.pointsData(pointsData).arcsData(arcsData);
  }, [pointsData, arcsData]);

  const isSelectedInRoute = selectedHub ? routeStops.some((s) => s.id === selectedHub.id) : false;

  return (
    <div className="globe-layout">
      <div className="globe-stage-card">
        <div className="globe-canvas" ref={mountRef} aria-label="Interactive 3D Earth Globe" />
        <div className="globe-legend">
          <span><i style={{ background: "#2d4a3e" }} /> Departure</span>
          <span><i style={{ background: "#a8432a" }} /> In Route</span>
          <span><i style={{ background: "#e6b44c" }} /> Selected</span>
          <span><i style={{ background: "#1e3a5f" }} /> Global Hub</span>
          <span className="globe-legend-tip">Click any country</span>
        </div>
      </div>

      <aside className="panel globe-sidebar">
        <div className="search-field" style={{ marginBottom: 12, flexShrink: 0 }}>
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            placeholder="Search city or country..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && allMatches.length > 0) {
                e.preventDefault();
                selectAndFly(allMatches[0]);
              }
            }}
            aria-label="Search global hub"
          />
        </div>

        {selectedHub && (
          <div className="globe-selected-card">
            <div className="globe-selected-meta">
              <MapPin size={14} aria-hidden="true" />
              <span>{selectedHub.country || "Worldwide"}</span>
            </div>
            <h2>{selectedHub.name}</h2>
            <p>{selectedHub.tag || "Selected globe coordinate"}</p>
            <div className="stop-actions" style={{ marginTop: 12 }}>
              <button
                type="button"
                className={`btn btn-sm ${isSelectedInRoute ? "btn-outline is-added" : "btn-primary"}`}
                onClick={() => onToggleRouteStop(selectedHub)}
              >
                {isSelectedInRoute ? <Check size={14} /> : <Plus size={14} />}
                {isSelectedInRoute ? "In Planner" : "Add to Planner"}
              </button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => onSetOrigin(selectedHub)}>
                Set as Start
              </button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => onSwitchToGoogleMap(selectedHub)}>
                <Navigation size={14} />
                Open in Map
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={switchingPlace}
                onClick={() => onExploreFullSite(selectedHub)}
              >
                <GlobeIcon size={14} />
                {switchingPlace ? "Loading..." : "Explore Site"}
              </button>
            </div>
          </div>
        )}

        <div className="globe-hub-list">
          {isGeoSearching && allMatches.length === 0 ? (
            <p className="sample-note" style={{ padding: "8px 4px", margin: 0 }}>
              Searching worldwide...
            </p>
          ) : allMatches.length === 0 ? (
            <p className="sample-note" style={{ padding: "8px 4px", margin: 0 }}>
              No matching city or country found for &ldquo;{searchQuery.trim()}&rdquo;.
            </p>
          ) : (
            allMatches.map((h) => {
              const inRoute = routeStops.some((s) => s.id === h.id);
              return (
                <button
                  key={h.id}
                  type="button"
                  className={`globe-hub-row${selectedHub?.id === h.id ? " is-active" : ""}`}
                  onClick={() => selectAndFly(h)}
                >
                  <div>
                    <strong>{h.name}</strong>
                    <span>{h.tag}</span>
                  </div>
                  {inRoute && <span className="map-added-tag"><Check size={12} /> In Plan</span>}
                </button>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
});

export default GlobeView;
