/* ==========================================================================
   Compatibility re-export barrel for src/services/*
   New code can import directly from src/services/worldPlacesApi.js or
   src/services/weatherApi.js.
   ========================================================================== */

export {
  fetchHeroPhoto,
  fetchNearbyLandmarksWiki,
  fetchPlaceSummary,
  fetchTopCountryPlacesWiki,
  fetchWorldHeritageStories,
  resolvePlacePhoto
} from "../services/worldPlacesApi.js";

export { fetchLiveWeather } from "../services/weatherApi.js";
