/* ==========================================================================
   Live Weather & Local Time Service (Open-Meteo — free, no API key needed)
   What it does: fetches current °C, humidity, wind, sky condition, and local
     clock time for any lat/lng, cached in sessionStorage for 15 minutes.
   How to use: const w = await fetchLiveWeather(lat, lng); (returns null offline).
   How to change: adjust the 15 * 60 * 1000 cache window or WMO_LABELS text below.
   ========================================================================== */

import { dedupe, readSessionCache, writeSessionCache } from "./wikiClient.js";

const WMO_LABELS = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Foggy",
  48: "Rime fog",
  51: "Light drizzle",
  53: "Drizzle",
  55: "Dense drizzle",
  61: "Light rain",
  63: "Rain",
  65: "Heavy rain",
  71: "Light snow",
  73: "Snowfall",
  75: "Heavy snow",
  80: "Rain showers",
  81: "Showers",
  82: "Heavy showers",
  95: "Thunderstorm",
  96: "Thunderstorm & hail",
  99: "Severe storm"
};

export async function fetchLiveWeather(lat, lng) {
  if (typeof lat !== "number" || typeof lng !== "number") return null;
  const cacheKey = `${lat.toFixed(1)}_${lng.toFixed(1)}`;
  const cached = readSessionCache("weather", cacheKey);
  if (cached.hit && cached.value && Date.now() - (cached.value.fetchedAt || 0) < 15 * 60 * 1000) {
    return cached.value;
  }

  return dedupe(`weather:${cacheKey}`, async () => {
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(3)}&longitude=${lng.toFixed(
        3
      )}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`;
      const res = await fetch(url);
      if (!res.ok) return null;
      const json = await res.json();
      const cur = json?.current;
      if (!cur || typeof cur.temperature_2m !== "number") return null;

      let localTime = "";
      try {
        if (json.timezone) {
          localTime = new Intl.DateTimeFormat("en-US", {
            hour: "numeric",
            minute: "2-digit",
            timeZone: json.timezone
          }).format(new Date());
        }
      } catch {
        /* ignore invalid timezone */
      }

      const result = {
        tempC: Math.round(cur.temperature_2m),
        humidity: typeof cur.relative_humidity_2m === "number" ? Math.round(cur.relative_humidity_2m) : null,
        windKmh: typeof cur.wind_speed_10m === "number" ? Math.round(cur.wind_speed_10m) : null,
        condition: WMO_LABELS[cur.weather_code] || "Current conditions",
        timezone: json.timezone || "",
        localTime,
        fetchedAt: Date.now()
      };
      writeSessionCache("weather", cacheKey, result);
      return result;
    } catch {
      return null;
    }
  });
}
