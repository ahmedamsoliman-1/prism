/**
 * Shared artwork for Open Graph cards. Drawn as an SVG and inlined as a data
 * URI so @vercel/og does not need network access or font files.
 */

export function prismMarkDataUri(): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="380" height="380" viewBox="0 0 380 380" fill="none">
  <defs>
    <linearGradient id="edge" x1="60" y1="310" x2="190" y2="40" gradientUnits="userSpaceOnUse">
      <stop stop-color="#ffffff" stop-opacity="0.16"/>
      <stop offset="1" stop-color="#ffffff" stop-opacity="0.55"/>
    </linearGradient>
  </defs>
  <path d="M40 190H190" stroke="#ffffff" stroke-opacity="0.85" stroke-width="3" stroke-linecap="round"/>
  <path d="M190 190 338 112" stroke="#22d3ee" stroke-width="3" stroke-linecap="round" opacity="0.9"/>
  <path d="M190 190H340" stroke="#a78bfa" stroke-width="3" stroke-linecap="round" opacity="0.9"/>
  <path d="M190 190 338 268" stroke="#f472b6" stroke-width="3" stroke-linecap="round" opacity="0.9"/>
  <path d="M190 48 322 312H58L190 48Z" fill="#ffffff" fill-opacity="0.03" stroke="url(#edge)" stroke-width="3" stroke-linejoin="round"/>
</svg>`;
  return `data:image/svg+xml;base64,${btoa(svg)}`;
}
