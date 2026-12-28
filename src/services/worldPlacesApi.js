/* ==========================================================================
   Worldwide Places, High-Res Photos, Heritage Stories & Landmark Search
   What it does: wraps wikiClient.js to fetch hero photos (1600px), place
     summaries, fallback card photos, heritage chapters, and country/city landmarks.
   How to use: import fetchHeroPhoto, resolvePlacePhoto, fetchPlaceSummary,
     fetchTopCountryPlacesWiki, fetchNearbyLandmarksWiki, or fetchWorldHeritageStories.
   How to change: add country name aliases in COUNTRY_ALIASES or adjust thumb
     sizes / minimum widths inside fetchHeroPhoto and fetchPlaceSummary.
   ========================================================================== */

import {
  dedupe,
  fetchPageImage,
  isCleanPhoto,
  isSharpHeroPhoto,
  readSessionCache,
  searchBestCleanPhoto,
  wikiFetchJson,
  writeSessionCache
} from "./wikiClient.js";

const COUNTRY_ALIASES = {
  "united states of america": "united states",
  "russian federation": "russia",
  "dem. rep. congo": "congo",
  "republic of the congo": "congo",
  "central african rep.": "central african",
  "s. sudan": "south sudan",
  "w. sahara": "western sahara",
  "dominican rep.": "dominican republic",
  "bosnia and herz.": "bosnia",
  "eq. guinea": "equatorial guinea",
  czechia: "czech"
};

function normalizeCountryNeedle(rawName) {
  const clean = (rawName || "").split(",")[0].trim().toLowerCase();
  return COUNTRY_ALIASES[clean] || clean;
}

/**
 * High-resolution (1600px, >=960px landscape preferred) hero photograph
 * for any country, region, or city worldwide.
 */
export async function fetchHeroPhoto(placeName) {
  const clean = (placeName || "").split(",")[0].trim();
  if (!clean) return { photoUrl: null, attribution: "", attributionUrl: "" };
  const cacheKey = clean.toLowerCase();
  const cached = readSessionCache("hero", cacheKey);
  if (cached.hit) return cached.value;

  return dedupe(`hero:${cacheKey}`, async () => {
    const direct = await fetchPageImage(clean, 1600);
    if (direct && isSharpHeroPhoto(direct.thumb)) {
      const found = { photoUrl: direct.thumb.source, attribution: "Wikimedia", attributionUrl: direct.sourceUrl };
      writeSessionCache("hero", cacheKey, found);
      return found;
    }

    const queries = [
      `Architecture of ${clean}`,
      `Tourism in ${clean}`,
      `Culture of ${clean}`,
      `Geography of ${clean}`,
      clean
    ];
    for (const q of queries) {
      const found = await searchBestCleanPhoto(q, clean, true, 1600, 960);
      if (found) {
        writeSessionCache("hero", cacheKey, found);
        return found;
      }
    }

    if (direct && isCleanPhoto(direct.thumb, 640)) {
      const ok = { photoUrl: direct.thumb.source, attribution: "Wikimedia", attributionUrl: direct.sourceUrl };
      writeSessionCache("hero", cacheKey, ok);
      return ok;
    }

    return { photoUrl: null, attribution: "", attributionUrl: "" };
  });
}

/**
 * Resolves a clean Wikimedia photo for any stop/card/story title.
 * Never caches empty or failed results.
 */
export async function resolvePlacePhoto(placeName, cityHint = "") {
  const clean = (placeName || "").split("—")[0].split(",")[0].trim();
  if (!clean) return { photoUrl: null, attribution: "", attributionUrl: "" };
  const summary = await fetchPlaceSummary(clean, cityHint);
  if (summary?.photoUrl) {
    return {
      photoUrl: summary.photoUrl,
      attribution: summary.attribution || "Wikimedia",
      attributionUrl: summary.attributionUrl || summary.sourceUrl || ""
    };
  }
  return fetchHeroPhoto(clean);
}

export async function fetchPlaceSummary(title, cityHint = "") {
  const cleanTitle = (title || "").split(",")[0].trim();
  const city = (cityHint || "").split(",")[0].trim();
  const cacheKey = `${cleanTitle}|${city}`.toLowerCase();
  const cached = readSessionCache("summary", cacheKey);
  if (cached.hit) return cached.value;

  return dedupe(`summary:${cacheKey}`, async () => {
    const isGeneric = /^(central park|city park|old town|main square|riverfront|botanical garden|town square)$/i.test(cleanTitle);
    const candidates = isGeneric && city
      ? [`${cleanTitle}, ${city}`, `${cleanTitle} ${city}`]
      : [city && cleanTitle.toLowerCase() !== city.toLowerCase() ? `${cleanTitle} ${city}` : "", title, cleanTitle].filter(Boolean);

    for (const candidate of [...new Set(candidates)]) {
      const page = await fetchPageImage(candidate, 1280);
      if (!page || !page.extract) continue;

      let photoUrl = isCleanPhoto(page.thumb) ? page.thumb.source : null;
      let attributionUrl = page.sourceUrl;
      let attribution = photoUrl ? "Wikimedia" : "";

      if (!photoUrl) {
        const hero = await fetchHeroPhoto(page.title);
        photoUrl = hero.photoUrl;
        attribution = hero.attribution;
        attributionUrl = hero.attributionUrl || page.sourceUrl;
      }

      const summary = {
        title: page.title,
        description: "",
        extract: page.extract,
        photoUrl,
        sourceUrl: page.sourceUrl,
        attribution,
        attributionUrl
      };
      if (summary.extract && summary.photoUrl) {
        writeSessionCache("summary", cacheKey, summary);
      }
      return summary;
    }

    return {
      title: cleanTitle,
      description: "",
      extract: "",
      photoUrl: null,
      sourceUrl: "",
      attribution: "",
      attributionUrl: ""
    };
  });
}

/**
 * Fetches 4 real cultural, architectural, historical, and food stories
 * for any country or city worldwide (filtering out disambiguations & chains).
 */
export async function fetchWorldHeritageStories(placeName) {
  const cleanPlace = (placeName || "").split(",")[0].trim();
  if (!cleanPlace) return [];
  const cacheKey = cleanPlace.toLowerCase();
  const cached = readSessionCache("heritage", cacheKey);
  if (cached.hit) return cached.value;

  const isBadTitle = (t) =>
    !t ||
    /\(disambiguation\)|list of|baguette|franchise|restaurant chain|bakery chain|fast food chain|company|corporation|hilton|sial\b|trade show|exhibition/i.test(t);
  const isBadExtract = (ext) =>
    /\b(american media personality|singer|actress|actor|footballer|businessman|businesswoman|trade fair|television series|video game|album)\b/i.test(
      (ext || "").slice(0, 180)
    );

  return dedupe(`heritage:${cacheKey}`, async () => {
    const topics = [
      { label: "History & Identity", query: `History of ${cleanPlace}`, fallback: `History of ${cleanPlace}` },
      { label: "Architecture & Landmarks", query: `Architecture of ${cleanPlace}`, fallback: `${cleanPlace} architecture` },
      { label: "Culture & Traditions", query: `Culture of ${cleanPlace}`, fallback: `${cleanPlace} culture` },
      { label: "Food & Cuisine", query: `${cleanPlace} cuisine`, fallback: `${cleanPlace} food cuisine` }
    ];

    const stories = await Promise.all(
      topics.map(async (topic, idx) => {
        try {
          const direct = await fetchPageImage(topic.query, 1024);
          if (direct && direct.extract && !isBadTitle(direct.title) && !isBadExtract(direct.extract)) {
            const photoUrl = isCleanPhoto(direct.thumb, 640)
              ? direct.thumb.source
              : (await searchBestCleanPhoto(topic.query, cleanPlace, true, 1024, 640))?.photoUrl || null;
            return {
              id: `world_story_${idx}`,
              label: topic.label,
              title: direct.title,
              body: direct.extract,
              image: photoUrl,
              alt: `${direct.title} — ${topic.label}`,
              sourceUrl: direct.sourceUrl,
              attribution: photoUrl ? "Wikimedia" : ""
            };
          }

          const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
            topic.fallback
          )}&srlimit=6&format=json&origin=*`;
          const json = await wikiFetchJson(searchUrl);
          if (!json) return null;
          const hits = (json?.query?.search || []).filter((h) => !isBadTitle(h.title));
          const chosen = hits.find((h) => h.title.toLowerCase() !== cleanPlace.toLowerCase()) || hits[0];
          if (!chosen?.title) return null;
          const summary = await fetchPlaceSummary(chosen.title);
          if (!summary.extract || isBadTitle(summary.title) || isBadExtract(summary.extract)) return null;
          return {
            id: `world_story_${idx}`,
            label: topic.label,
            title: summary.title,
            body: summary.extract,
            image: summary.photoUrl,
            alt: `${summary.title} — ${topic.label}`,
            sourceUrl: summary.sourceUrl,
            attribution: summary.attribution
          };
        } catch {
          return null;
        }
      })
    );

    const valid = stories.filter(Boolean);
    if (valid.length > 0 && valid.every((s) => Boolean(s.image))) {
      writeSessionCache("heritage", cacheKey, valid);
    }
    return valid;
  });
}

/**
 * Nearby landmarks around a city coordinate (filters all 40 results first,
 * puts photographed sights first, then slices to limit).
 */
export async function fetchNearbyLandmarksWiki(lat, lng, placeName = "", limit = 8) {
  if (typeof lat !== "number" || typeof lng !== "number") return [];
  const cacheKey = `${lat.toFixed(2)}_${lng.toFixed(2)}_${limit}`;
  const cached = readSessionCache("geo", cacheKey);
  if (cached.hit) return cached.value;

  const nonPlaceRe =
    /\b(election|murder|shooting|incident|crash|disease|pandemic|school|university|college|academy|station|stop|depot|embassy|consulate|company|corporation|bank|album|film|song|list of|constituency|diocese|battle of|siege of|hospital|clinic|medical|apartment|condominium|expressway|highway|tunnel|junction|interchange|office|headquarters|police|fire department|ward of|railway)\b/i;

  return dedupe(`geo:${cacheKey}`, async () => {
    const url = `https://en.wikipedia.org/w/api.php?action=query&generator=geosearch&ggscoord=${lat.toFixed(
      4
    )}|${lng.toFixed(4)}&ggsradius=10000&ggslimit=40&colimit=50&prop=pageimages|coordinates|description&piprop=thumbnail&pithumbsize=800&format=json&origin=*`;
    const json = await wikiFetchJson(url);
    if (!json) return [];
    const pages = Object.values(json?.query?.pages || {})
      .filter((p) => p?.title && p?.coordinates?.[0])
      .sort((a, b) => (a.index || 99) - (b.index || 99));

    const skipTitle = (placeName || "").split(",")[0].trim().toLowerCase();
    const allValid = [];
    for (const p of pages) {
      if (p.title.toLowerCase() === skipTitle) continue;
      if (nonPlaceRe.test(p.title) || nonPlaceRe.test(p.description || "")) continue;
      const coord = p.coordinates[0];
      const photoUrl = isCleanPhoto(p.thumbnail, 380) ? p.thumbnail.source : null;
      allValid.push({
        id: `wiki_${p.pageid}`,
        type: "stop",
        name: p.title,
        address: p.description || `Near ${placeName || "selected location"}`,
        rating: null,
        ratingCount: null,
        lat: coord.lat,
        lng: coord.lon,
        photoUrl,
        attribution: photoUrl ? "Wikimedia" : "",
        attributionUrl: `https://en.wikipedia.org/wiki/${encodeURIComponent(p.title.replace(/ /g, "_"))}`,
        googleMapsURI: `https://www.google.com/maps/search/?api=1&query=${coord.lat.toFixed(5)},${coord.lon.toFixed(5)}`,
        regionLabel: placeName || "Nearby landmark",
        source: "wikipedia"
      });
    }

    allValid.sort((a, b) => Number(Boolean(b.photoUrl)) - Number(Boolean(a.photoUrl)));
    const items = allValid.slice(0, limit);
    if (items.length > 0) writeSessionCache("geo", cacheKey, items);
    return items;
  });
}

/**
 * Signature photographed, geolocated landmarks/parks/forts/beaches/heritage sites
 * for ANY country, state, province, or region worldwide.
 * Pass `{ isRegion: true }` for sub-national regions (e.g. Konkan, Tuscany,
 * Maharashtra) so landmarks whose descriptions cite the parent state/country
 * are kept instead of filtered out.
 */
export async function fetchTopCountryPlacesWiki(areaName, limit = 6, { isRegion = false } = {}) {
  const cleanArea = (areaName || "").split(",")[0].trim();
  if (!cleanArea) return [];
  const cacheKey = `${isRegion ? "region" : "country"}_${cleanArea.toLowerCase()}_${limit}`;
  const cached = readSessionCache("geo", cacheKey);
  if (cached.hit) return cached.value;

  const excludeRe =
    /\b(list of|tourism in|economy of|history of|culture of|politics of|geography of|flag of|demographics|election|president|prime minister|disambiguation|company|corporation|university|college|school|station|airport|battle of|siege of|massacre|war|treaty|football|soccer|stadium|film|album|television|novel|newspaper|legislative|government of|police|railway)\b/i;

  return dedupe(`country_places:${cacheKey}`, async () => {
    const needle = normalizeCountryNeedle(cleanArea);
    const searchTerm = needle === "united states" ? "United States" : cleanArea;
    const queries = isRegion
      ? [
          `tourist attractions in ${searchTerm}`,
          `${searchTerm} fort temple beach cave`,
          `${searchTerm} cathedral palace landmark monument`
        ]
      : [
          `${searchTerm} national park world heritage`,
          `${searchTerm} landmark monument palace temple cathedral`,
          `tourist attractions in ${searchTerm}`
        ];

    const broadAreaRe = /\b(state in|country in|sovereign state|union territory)\b/i;
    const byId = new Map();
    for (const q of queries) {
      const url = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
        q
      )}&gsrlimit=20&colimit=50&prop=pageimages|coordinates|description&piprop=thumbnail&pithumbsize=1024&format=json&origin=*`;
      const json = await wikiFetchJson(url);
      if (!json) continue;
      const pages = Object.values(json?.query?.pages || {}).sort((a, b) => (a.index || 99) - (b.index || 99));

      for (const p of pages) {
        if (!p?.pageid || byId.has(p.pageid)) continue;
        const title = p.title || "";
        const desc = p.description || "";
        const coord = p.coordinates?.[0];
        if (!coord || !title) continue;
        if (title.toLowerCase() === cleanArea.toLowerCase()) continue;
        if (excludeRe.test(title) || excludeRe.test(desc)) continue;
        if (isRegion && broadAreaRe.test(desc)) continue;

        const hay = `${title} ${desc}`.toLowerCase();
        const matchesName =
          hay.includes(needle) || (needle.length > 4 && hay.includes(needle.slice(0, needle.length - 1)));
        if (!isRegion && !matchesName) continue;
        if (!isCleanPhoto(p.thumbnail, 480)) continue;

        const w = p.thumbnail?.width || 0;
        const h = p.thumbnail?.height || 0;
        byId.set(p.pageid, {
          id: `wiki_${p.pageid}`,
          type: "stop",
          name: title,
          address: desc || cleanArea,
          rating: null,
          ratingCount: null,
          lat: coord.lat,
          lng: coord.lon,
          photoUrl: p.thumbnail.source,
          width: w,
          matchesName,
          isLandscape: w && h ? w / h >= 1.1 : false,
          attribution: "Wikimedia",
          attributionUrl: `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`,
          googleMapsURI: `https://www.google.com/maps/search/?api=1&query=${coord.lat.toFixed(5)},${coord.lon.toFixed(5)}`,
          regionLabel: cleanArea,
          source: "wikipedia"
        });
      }
      if (byId.size >= limit * 2) break;
    }

    const allItems = Array.from(byId.values()).sort((a, b) => {
      if (Number(b.matchesName) !== Number(a.matchesName)) return Number(b.matchesName) - Number(a.matchesName);
      if (Number(b.isLandscape) !== Number(a.isLandscape)) return Number(b.isLandscape) - Number(a.isLandscape);
      return (b.width || 0) - (a.width || 0);
    });
    const exactRegionHits = isRegion ? allItems.filter((x) => x.matchesName) : allItems;
    const pool = exactRegionHits.length >= 3 ? exactRegionHits : allItems;
    const items = pool
      .slice(0, limit)
      .map(({ width, matchesName, isLandscape, ...rest }) => rest);

    if (items.length > 0) writeSessionCache("geo", cacheKey, items);
    return items;
  });
}
