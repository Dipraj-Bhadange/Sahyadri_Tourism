/* ==========================================================================
   Global Place Search & Destination Builder Service
   What it does:
     - searchGlobalPlaces(query, { count, signal }): combines Open-Meteo
       Geocoding (cities/towns/countries) with Wikipedia geo search so states,
       provinces, coasts, and heritage regions (e.g. Maharashtra, Konkan,
       Rajasthan, Tuscany, Patagonia) always resolve to real places.
     - buildDestinationJourney(hub, fallbackRouteStops): loads hero photo,
       summary, heritage chapters, and landmarks for any clicked/searched place.
   How to use: call from GlobeView, SearchOverlay, or MapExplorerPage to switch
     the whole site to a new city, region, or country without reloading.
   How to change: tune REGION_DESC_RE, EXCLUDE_SEARCH_RE, or stop counts below.
   ========================================================================== */

import { wikiFetchJson } from "./wikiClient.js";
import {
  fetchHeroPhoto,
  fetchNearbyLandmarksWiki,
  fetchPlaceSummary,
  fetchTopCountryPlacesWiki,
  fetchWorldHeritageStories
} from "./worldPlacesApi.js";

const REGION_DESC_RE =
  /\b(state|region|province|union territory|territory|division|coast|coastal|peninsula|island|archipelago|mountain range|range|valley|plateau|desert|prefecture|canton|oblast|emirate|autonomous|country within)\b/i;
const COUNTRY_DESC_RE = /\b(country in|sovereign state|republic in|kingdom in)\b/i;
const PLACE_DESC_RE = /\b(city|capital|town|municipality|village|district|county|metropolis|hill station|port)\b/i;
const EXCLUDE_SEARCH_RE =
  /\b(election|legislative|assembly|government|police|film|movie|album|song|band|singer|actor|actress|football|cricket|stadium|railway|expressway|highway|university|college|school|hospital|company|corporation|party|newspaper|magazine|constituency|diocese|battle of|siege of|list of|disambiguation|portuguese|british|medieval|kingdom of|former)\b/i;

function guessCountryFromDesc(desc = "", fallback = "") {
  const m = desc.match(/\b(?:in|of)\s+(?:[a-z]+\s+){0,2}([A-Z][A-Za-z]+(?:\s+[A-Z][A-Za-z]+)?)$/);
  if (m && !/^(state|region|province|india|asia|europe|africa|america|oceania)$/i.test(m[1])) {
    return m[1].trim();
  }
  const indiaMatch = desc.match(/\bIndia\b/i);
  if (indiaMatch) return "India";
  const tail = desc.split(",").pop()?.trim();
  if (tail && /^[A-Z][A-Za-z\s]+$/.test(tail) && tail.length < 28) return tail;
  return fallback;
}

async function searchWikiPlaces(query, limit = 5) {
  const url = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
    query
  )}&gsrlimit=8&colimit=50&prop=coordinates|description&format=json&origin=*`;
  const json = await wikiFetchJson(url);
  if (!json) return [];

  const pages = Object.values(json?.query?.pages || {}).sort((a, b) => (a.index || 99) - (b.index || 99));
  const out = [];

  for (const p of pages) {
    const title = (p.title || "").trim();
    const desc = (p.description || "").trim();
    const coord = p.coordinates?.[0];
    if (!title || !coord || EXCLUDE_SEARCH_RE.test(title) || EXCLUDE_SEARCH_RE.test(desc)) continue;

    const isCountry = COUNTRY_DESC_RE.test(desc);
    const isRegion = !isCountry && REGION_DESC_RE.test(desc);
    if (!isCountry && !isRegion && !PLACE_DESC_RE.test(desc)) continue;

    const country = isCountry ? title : guessCountryFromDesc(desc, title);
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "_");
    out.push({
      id: isCountry ? `country_${slug}` : isRegion ? `region_${slug}` : `wiki_place_${p.pageid}`,
      isCountry,
      isRegion,
      name: title,
      shortName: title,
      country,
      currency: country === "India" || /\bIndia\b/i.test(desc) ? "INR" : "USD",
      lat: coord.lat,
      lng: coord.lon,
      isCoastal: /\b(coast|coastal|island|peninsula|archipelago|port)\b/i.test(desc),
      costIndex: 1.0,
      tag: desc || (isRegion ? "Region" : isCountry ? "Country" : "Destination")
    });
    if (out.length >= limit) break;
  }
  return out;
}

/**
 * Searches countries, states/regions (Maharashtra, Konkan, Rajasthan, Tuscany...),
 * cities, and towns worldwide using Open-Meteo Geocoding + Wikipedia Geo Search.
 */
export async function searchGlobalPlaces(query, { count = 6, signal } = {}) {
  const trimmed = (query || "").trim();
  if (trimmed.length < 2) return [];
  const needle = trimmed.toLowerCase();

  const omUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    trimmed
  )}&count=${count}&language=en&format=json`;

  const [omRes, wikiPlaces] = await Promise.all([
    fetch(omUrl, { signal }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
    searchWikiPlaces(trimmed, 5).catch(() => [])
  ]);

  const omPlaces = (omRes?.results || []).map((item) => {
    const isCountry = item.feature_code === "PCLI";
    const fullName =
      item.country && item.name.toLowerCase() !== item.country.toLowerCase()
        ? `${item.name}, ${item.country}`
        : item.name;
    const subtitle = [item.admin1, item.country].filter(Boolean).join(", ");

    return {
      id: isCountry
        ? `country_${item.name.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`
        : `geo_${item.id || `${item.latitude.toFixed(2)}_${item.longitude.toFixed(2)}`}`,
      isCountry,
      isRegion: false,
      name: fullName,
      shortName: item.name,
      country: item.country || item.name,
      currency: item.country === "India" ? "INR" : "USD",
      lat: item.latitude,
      lng: item.longitude,
      isCoastal: false,
      costIndex: 1.0,
      tag: subtitle || (isCountry ? "Country" : "Worldwide destination")
    };
  });

  // Put exact Wikipedia state/region/country matches (e.g. Maharashtra, Konkan,
  // Kerala, Goa, Tuscany, Patagonia) ahead of small same-name villages from Open-Meteo.
  const wikiTop = wikiPlaces.filter(
    (w) =>
      w.isRegion ||
      w.isCountry ||
      w.shortName.toLowerCase() === needle
  );
  const wikiRest = wikiPlaces.filter((w) => !wikiTop.includes(w));

  const seen = new Set();
  const merged = [];
  for (const item of [...wikiTop, ...omPlaces, ...wikiRest]) {
    const key = `${item.shortName.toLowerCase()}|${item.lat.toFixed(1)}|${item.lng.toFixed(1)}`;
    const nameKey = item.name.toLowerCase();
    if (seen.has(key) || seen.has(nameKey)) continue;
    seen.add(key);
    seen.add(nameKey);
    merged.push(item);
    if (merged.length >= count) break;
  }
  return merged;
}

/**
 * Builds the full `customJourney` object for any selected hub, city, region, or country.
 * - Country & Region selections (e.g. Maharashtra, Konkan, Tuscany, Chile) fetch
 *   photographed regional landmarks instead of rural centroid geosearch.
 * - Sparse city results (< 3 stops) enrich automatically with regional/country sights.
 * - Fallback routeStops (when provided) resolve clean hero photos in parallel.
 */
export async function buildDestinationJourney(hub, fallbackRouteStops = []) {
  const idStr = String(hub.id || "");
  const isCountry = Boolean(hub.isCountry) || idStr.startsWith("country_");
  const isRegion = Boolean(hub.isRegion) || idStr.startsWith("region_");
  const targetName = hub.shortName || hub.name;

  const [mainSummary, heroPhoto, heritageStories, primaryStops] = await Promise.all([
    fetchPlaceSummary(hub.name),
    fetchHeroPhoto(hub.name),
    fetchWorldHeritageStories(hub.name),
    isCountry
      ? fetchTopCountryPlacesWiki(targetName, 6, { isRegion: false })
      : isRegion
        ? fetchTopCountryPlacesWiki(targetName, 6, { isRegion: true })
        : fetchNearbyLandmarksWiki(hub.lat, hub.lng, hub.name, 8)
  ]);

  let enrichedStops = primaryStops;
  if (enrichedStops.length < 3) {
    const fallbackStops = isRegion
      ? await fetchNearbyLandmarksWiki(hub.lat, hub.lng, hub.name, 6)
      : await fetchTopCountryPlacesWiki(
          hub.country && hub.country !== "Custom Coordinate" ? hub.country : targetName,
          6,
          { isRegion: false }
        );
    enrichedStops = [...enrichedStops, ...fallbackStops]
      .filter((item, i, arr) => arr.findIndex((x) => x.id === item.id) === i)
      .slice(0, 6);
  }

  const stops =
    enrichedStops.length > 0
      ? enrichedStops
      : await Promise.all(
          fallbackRouteStops.map(async (s, idx) => {
            const ph = await fetchHeroPhoto(s.name);
            return {
              id: `globe_${s.id}`,
              type: "stop",
              name: s.name,
              address: s.tag || s.country,
              rating: null,
              ratingCount: null,
              lat: s.lat,
              lng: s.lng,
              photoUrl: ph?.photoUrl || null,
              attribution: ph?.attribution || "",
              attributionUrl: ph?.attributionUrl || "",
              googleMapsURI: `https://www.google.com/maps/search/?api=1&query=${s.lat.toFixed(5)},${s.lng.toFixed(5)}`,
              regionLabel: s.name,
              source: "globe",
              order: idx + 1
            };
          })
        );

  const bestPhoto = heroPhoto?.photoUrl ? heroPhoto : mainSummary;

  return {
    mainPlace: {
      name: hub.name,
      description: mainSummary.description || hub.tag || "Selected destination",
      overview: mainSummary.extract || `Explore heritage, culture, and routes for ${hub.name}.`,
      sourceUrl: mainSummary.sourceUrl || "",
      lat: hub.lat,
      lng: hub.lng,
      photoUrl: bestPhoto.photoUrl || null,
      attribution: bestPhoto.attribution || "",
      attributionUrl: bestPhoto.attributionUrl || mainSummary.sourceUrl || "",
      googleMapsURI: `https://www.google.com/maps/search/?api=1&query=${hub.lat.toFixed(5)},${hub.lng.toFixed(5)}`
    },
    stops,
    food: [],
    stays: [],
    heritageStories: heritageStories || [],
    updatedAt: Date.now()
  };
}
