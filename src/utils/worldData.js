/* ==========================================================================
   Worldwide Live Place & Heritage Fetcher (Open Wikipedia REST API)
   Zero API key needed, CORS-enabled, real factual summaries & thumbnails,
   strictly cached in memory for fast repeat switches.
   ========================================================================== */

const SUMMARY_CACHE = {};
const HERITAGE_CACHE = {};

export async function fetchPlaceSummary(title, cityHint = "") {
  const cleanTitle = (title || "").split(",")[0].trim();
  const city = (cityHint || "").split(",")[0].trim();
  const cacheKey = `${cleanTitle}|${city}`.toLowerCase();
  if (Object.prototype.hasOwnProperty.call(SUMMARY_CACHE, cacheKey)) {
    return SUMMARY_CACHE[cacheKey];
  }

  const isGeneric = /^(central park|city park|old town|main square|riverfront|botanical garden|town square)$/i.test(cleanTitle);
  const candidates =
    isGeneric && city
      ? [`${cleanTitle}, ${city}`, `${cleanTitle} ${city}`]
      : [city && cleanTitle.toLowerCase() !== city.toLowerCase() ? `${cleanTitle}, ${city}` : "", title, cleanTitle].filter(Boolean);

  for (const candidate of [...new Set(candidates)]) {
    try {
      const res = await fetch(
        `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(candidate)}`
      );
      if (!res.ok) continue;
      const data = await res.json();
      if (data?.type?.includes("disambiguation")) continue;
      // Prefer fast-decoding raster thumbnail; skip flat .svg logos
      const thumb = data?.thumbnail?.source || "";
      const orig = data?.originalimage?.source || "";
      const pick = !/\.svg(\?|$)/i.test(thumb) ? thumb : (!/\.svg(\?|$)/i.test(orig) ? orig : null);
      const summary = {
        title: data?.title || cleanTitle,
        description: data?.description || "",
        extract: data?.extract || "",
        photoUrl: pick,
        sourceUrl: data?.content_urls?.desktop?.page || "",
        attribution: "Wikimedia"
      };
      SUMMARY_CACHE[cacheKey] = summary;
      return summary;
    } catch {
      /* ignore transient fetch error and try next candidate */
    }
  }

  const empty = {
    title: cleanTitle,
    description: "",
    extract: "",
    photoUrl: null,
    sourceUrl: "",
    attribution: ""
  };
  SUMMARY_CACHE[cacheKey] = empty;
  return empty;
}

/**
 * Fetches 4 real cultural, architectural, historical, and food stories
 * for ANY country or city worldwide using Wikipedia's open search API.
 */
export async function fetchWorldHeritageStories(placeName) {
  const cleanPlace = (placeName || "").split(",")[0].trim();
  if (!cleanPlace) return [];
  const cacheKey = cleanPlace.toLowerCase();
  if (Object.prototype.hasOwnProperty.call(HERITAGE_CACHE, cacheKey)) {
    return HERITAGE_CACHE[cacheKey];
  }

  const topics = [
    { label: "History & Identity", query: cleanPlace },
    { label: "Architecture & Landmarks", query: `${cleanPlace} architecture` },
    { label: "Culture & Traditions", query: `${cleanPlace} culture` },
    { label: "Food & Cuisine", query: `${cleanPlace} cuisine` }
  ];

  const stories = await Promise.all(
    topics.map(async (topic, idx) => {
      try {
        if (idx === 0) {
          const direct = await fetchPlaceSummary(cleanPlace);
          if (direct.extract) {
            return {
              id: `world_story_${idx}`,
              label: topic.label,
              title: direct.title,
              body: direct.extract,
              image: direct.photoUrl,
              alt: `${direct.title} view`,
              sourceUrl: direct.sourceUrl,
              attribution: direct.attribution
            };
          }
        }
        const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
          topic.query
        )}&srlimit=3&format=json&origin=*`;
        const res = await fetch(searchUrl);
        if (!res.ok) return null;
        const json = await res.json();
        const hits = json?.query?.search || [];
        // Skip repeating the exact base place title so every chapter is distinct
        const chosen = hits.find((h) => h.title.toLowerCase() !== cleanPlace.toLowerCase()) || hits[0];
        const hitTitle = chosen?.title;
        if (!hitTitle) return null;
        const summary = await fetchPlaceSummary(hitTitle);
        if (!summary.extract) return null;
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
  HERITAGE_CACHE[cacheKey] = valid;
  return valid;
}

/**
 * Generates a realistic 3-stop starter fallback list for Wikipedia quick switches
 * when no Google Maps key is active, or augments Google Maps results cleanly.
 */
export async function searchWorldwidePlaceWithStops(queryText) {
  const clean = (queryText || "").trim();
  if (!clean) return null;

  const mainSummary = await fetchPlaceSummary(clean);
  const stories = await fetchWorldHeritageStories(mainSummary.title || clean);
  return { mainSummary, stories };
}
