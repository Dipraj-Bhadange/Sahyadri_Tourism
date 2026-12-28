import { useEffect, useState } from "react";
import { Clock, CloudSun } from "lucide-react";
import { fetchLiveWeather } from "../services/weatherApi.js";

/**
 * Compact real-time weather & local time chip (Open-Meteo, free, no API key).
 * What it does: shows current °C, sky condition, and local time for any lat/lng,
 *   or renders nothing when offline / coordinates are missing (no fake values).
 * How to use: <LiveWeatherChip lat={19.56} lng={74.21} label="Sangamner" variant="dark" />
 * How to change: adjust layout or classes (.weather-chip) in src/styles.css.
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
