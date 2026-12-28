import { memo, useEffect, useState } from "react";
import { MapPin } from "lucide-react";
import { resolvePlacePhoto } from "../services/worldPlacesApi.js";

/**
 * Shared self-healing place image component.
 * What it does: renders `src`, auto-resolves missing or broken images via the
 *   throttled Wikipedia queue (max 3 concurrent, 429 retry, zero empty caching),
 *   and shows a clean fallback box instead of a broken image icon or duplicate hero.
 * How to use: <SmartPlaceImage src={url} alt={name} fallbackQuery={name} cityHint={city} />
 * How to change: adjust fallback styling (.journey-media-fallback) in src/styles.css.
 */
const SmartPlaceImage = memo(function SmartPlaceImage({
  src = "",
  alt = "",
  fallbackQuery = "",
  cityHint = "",
  width,
  height,
  className = "",
  loading = "lazy",
  decoding = "async",
  attribution = "",
  attributionUrl = "",
  badge = "",
  showCredit = false,
  fallbackStyle,
  fallbackIcon: FallbackIcon = MapPin,
  onResolved
}) {
  const [resolvedSrc, setResolvedSrc] = useState(src || "");
  const [resolvedAttr, setResolvedAttr] = useState(attribution || "");
  const [resolvedAttrUrl, setResolvedAttrUrl] = useState(attributionUrl || "");
  const [attempted, setAttempted] = useState(false);
  const [broken, setBroken] = useState(false);

  const query = (fallbackQuery || alt || "").trim();

  useEffect(() => {
    setResolvedSrc(src || "");
    setResolvedAttr(attribution || "");
    setResolvedAttrUrl(attributionUrl || "");
    setAttempted(false);
    setBroken(false);
  }, [src, attribution, attributionUrl, query]);

  useEffect(() => {
    if ((resolvedSrc && !broken) || attempted || !query) return;
    // Skip local static assets that already exist on disk
    if (/^(\.\/)?assets\//.test(src || "") && !broken) return;
    let cancelled = false;
    setAttempted(true);
    resolvePlacePhoto(query, cityHint).then((ph) => {
      if (cancelled) return;
      if (ph?.photoUrl) {
        setResolvedSrc(ph.photoUrl);
        setResolvedAttr(ph.attribution || "Wikimedia");
        setResolvedAttrUrl(ph.attributionUrl || "");
        setBroken(false);
        if (typeof onResolved === "function") onResolved(ph);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [resolvedSrc, broken, attempted, query, cityHint, src, onResolved]);

  if (!resolvedSrc || broken) {
    return (
      <div className="journey-media-fallback" style={fallbackStyle}>
        <FallbackIcon size={28} aria-hidden="true" />
        <span>{alt || query || "Destination view"}</span>
        {badge && <span className="stop-order-badge">{badge}</span>}
      </div>
    );
  }

  return (
    <>
      <img
        src={resolvedSrc}
        alt={alt}
        width={width}
        height={height}
        className={className || undefined}
        loading={loading}
        decoding={decoding}
        onError={() => setBroken(true)}
      />
      {badge && <span className="stop-order-badge">{badge}</span>}
      {showCredit &&
        resolvedAttr &&
        (resolvedAttrUrl ? (
          <a
            className="photo-credit"
            href={resolvedAttrUrl.startsWith("//") ? `https:${resolvedAttrUrl}` : resolvedAttrUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Photo: {resolvedAttr}
          </a>
        ) : (
          <span className="photo-credit">Photo: {resolvedAttr}</span>
        ))}
    </>
  );
});

export default SmartPlaceImage;
