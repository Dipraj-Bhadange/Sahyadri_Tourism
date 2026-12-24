import { useEffect, useState } from "react";
import { Clock, CloudSun } from "lucide-react";
import { fetchLiveWeather } from "../utils/worldData.js";

/**
 * Compact real-time weather & local time chip powered by Open-Meteo (free, zero API key).
 * Renders nothing if offline or coordinates are unavailable — zero fake placeholder data.
 */
export default function LiveWeatherChip({ lat, lng, label = "", variant = "light" }) {
  const [weather, setWeather] = useState(null);

  useEffect(() => {
    if (typeof lat !== "number" || typeof lng !== "number") {
      setWeather(null);
      return;
    }
    let cancelled = false;
    fetchLiveWeather(lat, lng).then((data) => {
      if (!cancelled) setWeather(data);
    });
    return () => {
      cancelled = true;
    };
  }, [lat, lng]);

  if (!weather) return null;

  return (
    <div
      className={`weather-chip${variant === "dark" ? " is-dark" : ""}`}
      aria-label={`Live weather${label ? ` in ${label}` : ""}: ${weather.tempC} degrees Celsius, ${weather.condition}${weather.localTime ? `, local time ${weather.localTime}` : ""}`}
    >
      <CloudSun size={14} aria-hidden="true" />
      <span className="tabular">{weather.tempC}&deg;C</span>
      <span className="weather-chip-sep" aria-hidden="true" />
      <span>{weather.condition}</span>
      {weather.localTime && (
        <>
          <span className="weather-chip-sep" aria-hidden="true" />
          <Clock size={12} aria-hidden="true" />
          <span className="tabular">{weather.localTime}</span>
        </>
      )}
    </div>
  );
}
