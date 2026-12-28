/* ==========================================================================
   Custom SAHYADRI Brand Icons
   What it does: holds the two custom paper-plane SVGs (UI icons use lucide-react).
   How to use: <PlaneIcon size={18} /> or <FoldedPaperPlane /> inside FlightRoute.
   How to change: edit SVG paths or terracotta fold fills (#C75C3F / #8C351E) below.
   ========================================================================== */

export function PlaneIcon({ size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M22 2L11 13" />
      <path d="M22 2L15 22L11 13L2 9L22 2Z" />
    </svg>
  );
}

/** Multi-tone folded paper plane pointing right (+X = 0 deg) for SVG tangent rotation. */
export function FoldedPaperPlane() {
  return (
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M58 32L8 10L19 32L58 32Z" fill="#FFFFFF" stroke="#171B20" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M58 32L19 32L8 54L58 32Z" fill="#ECE6DD" stroke="#171B20" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M58 32L19 32L24 41L58 32Z" fill="#C75C3F" stroke="#171B20" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M19 32L15 39L24 41L19 32Z" fill="#8C351E" stroke="#171B20" strokeWidth="1.3" strokeLinejoin="round" />
    </svg>
  );
}
