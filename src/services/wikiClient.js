/* ==========================================================================
   Shared Wikipedia API Client, Caching, Queue & Photo Filters
   What it does: throttles Wikipedia calls (max 3 at once), retries HTTP 429
     once after 750ms, skips caching failed/empty responses, and filters flags/maps.
   How to use: import wikiFetchJson, readSessionCache/writeSessionCache, dedupe,
     isCleanPhoto, fetchPageImage, or searchBestCleanPhoto.
   How to change: tune MAX_CONCURRENT_WIKI, bump SESSION_PREFIX to clear cached
     photos for all users, or extend BAD_PHOTO_RE to reject unwanted image types.
   ========================================================================== */

const MEM_BUCKETS = {
  summary: {},
  hero: {},
  heritage: {},
  geo: {},
  weather: {}
};

const INFLIGHT = new Map();
const SESSION_PREFIX = "sahyadri_wiki_v8_";
const MAX_SESSION_ENTRIES = 64;

const MAX_CONCURRENT_WIKI = 3;
let activeWikiRequests = 0;
const wikiWaiters = [];

export function readSessionCache(bucket, key) {
  const mem = MEM_BUCKETS[bucket] || (MEM_BUCKETS[bucket] = {});
  if (Object.prototype.hasOwnProperty.call(mem, key)) return { hit: true, value: mem[key] };
  try {
    const raw = window.sessionStorage.getItem(`${SESSION_PREFIX}${bucket}:${key}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      mem[key] = parsed;
      return { hit: true, value: parsed };
    }
  } catch {
    /* ignore */
  }
  return { hit: false, value: null };
}

export function writeSessionCache(bucket, key, value) {
  const mem = MEM_BUCKETS[bucket] || (MEM_BUCKETS[bucket] = {});
  mem[key] = value;
  try {
    const storageKey = `${SESSION_PREFIX}${bucket}:${key}`;
    const keys = [];
    for (let i = 0; i < window.sessionStorage.length; i++) {
      const k = window.sessionStorage.key(i);
      if (k && k.startsWith(SESSION_PREFIX)) keys.push(k);
    }
    if (keys.length >= MAX_SESSION_ENTRIES) {
      keys
        .slice(0, Math.max(1, keys.length - MAX_SESSION_ENTRIES + 4))
        .forEach((k) => window.sessionStorage.removeItem(k));
    }
    window.sessionStorage.setItem(storageKey, JSON.stringify(value));
  } catch {
    /* ignore quota / privacy mode */
  }
}

export function dedupe(key, fn) {
  if (INFLIGHT.has(key)) return INFLIGHT.get(key);
  const promise = fn().finally(() => INFLIGHT.delete(key));
  INFLIGHT.set(key, promise);
  return promise;
}

function runWikiSlot(fn) {
  return new Promise((resolve, reject) => {
    const start = () => {
      activeWikiRequests += 1;
      Promise.resolve()
        .then(fn)
        .then(resolve, reject)
        .finally(() => {
          activeWikiRequests -= 1;
          const next = wikiWaiters.shift();
          if (next) next();
        });
    };
    if (activeWikiRequests < MAX_CONCURRENT_WIKI) start();
    else wikiWaiters.push(start);
  });
}

export async function wikiFetchJson(url, retried = false) {
  return runWikiSlot(async () => {
    try {
      const res = await fetch(url);
      if (res.status === 429 && !retried) {
        await new Promise((r) => window.setTimeout(r, 750));
        return wikiFetchJson(url, true);
      }
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  });
}

// Blocks flags (multilingual), emblems, SVGs, locator/outline/historical maps, and logos
// without dropping real photo filenames containing "in_india", "in_france", "in_japan", etc.
const BAD_PHOTO_RE =
  /flag[_ -]?of|bandera|drapeau|bandeira|bandiera|escudo|wappen|blason|flaga|vlajka|coat[_ -]?of[_ -]?arms|emblem|logo|seal|stamp|coin|locator|location[_ -]?map|special[_ -]?marker|orthographic|blank[_ -]?map|relief[_ -]?map|political[_ -]?map|map[_ -]?of|outline[_ -]?map|ministry[_ -]?of|hospital|cancer|medical|clinic|(?:map|locator|relief|blank|political|outline).*in[_ -]?(europe|asia|africa|america|oceania|world|indonesia|india|france|japan)|\.svg|\.pdf|\.tif|diagram|chart|symbol|\bicon\b|crest/i;

export function isCleanPhoto(thumb, minWidth = 380) {
  const src = thumb?.source || "";
  if (!src) return false;
  if (BAD_PHOTO_RE.test(decodeURIComponent(src))) return false;
  const w = thumb?.width || 0;
  if (w > 0 && w < minWidth) return false;
  return true;
}

export function isLandscapePhoto(thumb, minWidth = 600) {
  if (!isCleanPhoto(thumb, minWidth)) return false;
  const w = thumb?.width || 0;
  const h = thumb?.height || 0;
  if (w && h) return w / h >= 1.15;
  return true;
}

export function isSharpHeroPhoto(thumb) {
  if (!isLandscapePhoto(thumb, 960)) return false;
  const w = thumb?.width || 0;
  const h = thumb?.height || 0;
  return !w || !h || w / h >= 1.2;
}

export async function fetchPageImage(title, thumbSize = 1600) {
  const url = `https://en.wikipedia.org/w/api.php?action=query&redirects=1&titles=${encodeURIComponent(
    title
  )}&prop=pageimages|extracts&exintro=1&explaintext=1&exsentences=4&piprop=thumbnail&pithumbsize=${thumbSize}&format=json&origin=*`;
  const json = await wikiFetchJson(url);
  if (!json) return null;
  const page = Object.values(json?.query?.pages || {})[0];
  if (!page || page.missing !== undefined) return null;
  return {
    title: page.title || title,
    extract: page.extract || "",
    thumb: page.thumbnail || null,
    sourceUrl: `https://en.wikipedia.org/wiki/${encodeURIComponent((page.title || title).replace(/ /g, "_"))}`
  };
}

export async function searchBestCleanPhoto(query, mustMatchPlace = "", requireLandscape = false, thumbSize = 1600, minWidth = 960) {
  const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
    query
  )}&gsrlimit=10&prop=pageimages&piprop=thumbnail&pithumbsize=${thumbSize}&format=json&origin=*`;
  const json = await wikiFetchJson(searchUrl);
  if (!json) return null;
  const pages = Object.values(json?.query?.pages || {}).sort((a, b) => (a.index || 99) - (b.index || 99));
  const needle = mustMatchPlace.toLowerCase();
  let best = null;
  let fallback = null;

  for (const page of pages) {
    if (needle && !(page.title || "").toLowerCase().includes(needle)) continue;
    const thumb = page.thumbnail;
    const ok = requireLandscape ? isLandscapePhoto(thumb, minWidth) : isCleanPhoto(thumb, minWidth);
    if (ok) {
      const candidate = {
        photoUrl: thumb.source,
        width: thumb.width || 0,
        height: thumb.height || 0,
        attribution: "Wikimedia",
        attributionUrl: `https://en.wikipedia.org/wiki/${encodeURIComponent((page.title || "").replace(/ /g, "_"))}`
      };
      if (!best || candidate.width > best.width) best = candidate;
      if (best.width >= 1280) return best;
    } else if (!fallback && (requireLandscape ? isLandscapePhoto(thumb, 480) : isCleanPhoto(thumb, 380))) {
      fallback = {
        photoUrl: thumb.source,
        width: thumb.width || 0,
        height: thumb.height || 0,
        attribution: "Wikimedia",
        attributionUrl: `https://en.wikipedia.org/wiki/${encodeURIComponent((page.title || "").replace(/ /g, "_"))}`
      };
    }
  }
  return best || fallback;
}
