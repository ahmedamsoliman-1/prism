/**
 * The landing hero visual: a single beam of white light entering a thin
 * glass prism and leaving as three divergent beams. Pure SVG — no canvas,
 * no motion library. The only movement is a slow opacity breathe on the
 * beams, which collapses to a static image under prefers-reduced-motion.
 *
 * Geometry (viewBox 600 × 460):
 *   prism  apex (300,92), base (168,352)–(432,352)
 *   entry  (222,246) on the left face
 *   exits  (362,214) (371,232) (380,250) on the right face
 */
export function HeroVisual() {
  return (
    <figure className="relative m-0 overflow-hidden rounded-[26px] border border-line bg-inset shadow-[var(--shadow-card)]">
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(90% 90% at 50% 40%, rgba(34,211,238,0.05), transparent 70%)",
        }}
      />
      <svg
        viewBox="0 0 600 460"
        className="relative block h-auto w-full"
        role="img"
        aria-labelledby="hero-fig-title"
      >
        <title id="hero-fig-title">
          A single beam of white light enters a glass prism and leaves as
          three coloured beams.
        </title>

        <defs>
          <radialGradient
            id="prism-halo"
            cx="300"
            cy="225"
            r="220"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0" stopColor="#22d3ee" stopOpacity="0.1" />
            <stop offset="0.55" stopColor="#a78bfa" stopOpacity="0.045" />
            <stop offset="1" stopColor="#a78bfa" stopOpacity="0" />
          </radialGradient>

          <linearGradient
            id="prism-glass"
            x1="168"
            y1="352"
            x2="300"
            y2="92"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#ffffff" stopOpacity="0.055" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0.015" />
          </linearGradient>

          <linearGradient
            id="prism-edge"
            x1="300"
            y1="92"
            x2="300"
            y2="352"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#ffffff" stopOpacity="0.38" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0.1" />
          </linearGradient>

          <linearGradient
            id="beam-in"
            x1="-20"
            y1="246"
            x2="222"
            y2="246"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#ffffff" stopOpacity="0" />
            <stop offset="0.75" stopColor="#ffffff" stopOpacity="0.55" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0.95" />
          </linearGradient>

          <linearGradient
            id="beam-cyan"
            x1="362"
            y1="214"
            x2="612"
            y2="86"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#22d3ee" stopOpacity="0.9" />
            <stop offset="1" stopColor="#22d3ee" stopOpacity="0.04" />
          </linearGradient>

          <linearGradient
            id="beam-violet"
            x1="371"
            y1="232"
            x2="612"
            y2="232"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#a78bfa" stopOpacity="0.9" />
            <stop offset="1" stopColor="#a78bfa" stopOpacity="0.04" />
          </linearGradient>

          <linearGradient
            id="beam-pink"
            x1="380"
            y1="250"
            x2="612"
            y2="378"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#f472b6" stopOpacity="0.9" />
            <stop offset="1" stopColor="#f472b6" stopOpacity="0.04" />
          </linearGradient>

          <filter id="beam-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>

        {/* halo */}
        <circle cx="300" cy="225" r="220" fill="url(#prism-halo)" className="halo" />

        {/* ground line */}
        <line
          x1="70"
          y1="352.5"
          x2="530"
          y2="352.5"
          stroke="rgba(255,255,255,0.10)"
          strokeWidth="1"
          strokeDasharray="1 7"
          strokeLinecap="round"
        />

        {/* soft glow underlay */}
        <g filter="url(#beam-glow)" opacity="0.5" fill="none" strokeLinecap="round">
          <path d="M-20 246H222" stroke="#ffffff" strokeWidth="3" />
          <path d="M222 246L362 214" stroke="#22d3ee" strokeWidth="2" />
          <path d="M222 246L371 232" stroke="#a78bfa" strokeWidth="2" />
          <path d="M222 246L380 250" stroke="#f472b6" strokeWidth="2" />
          <path d="M362 214L612 86" stroke="#22d3ee" strokeWidth="3" />
          <path d="M371 232H612" stroke="#a78bfa" strokeWidth="3" />
          <path d="M380 250L612 378" stroke="#f472b6" strokeWidth="3" />
        </g>

        {/* incoming beam */}
        <path
          d="M-20 246H222"
          stroke="url(#beam-in)"
          strokeWidth="1.6"
          fill="none"
          strokeLinecap="round"
        />

        {/* dispersion inside the glass */}
        <g fill="none" strokeLinecap="round">
          <path d="M222 246L362 214" stroke="#22d3ee" strokeWidth="1" opacity="0.32" />
          <path d="M222 246L371 232" stroke="#a78bfa" strokeWidth="1" opacity="0.32" />
          <path d="M222 246L380 250" stroke="#f472b6" strokeWidth="1" opacity="0.32" />
        </g>

        {/* outgoing beams */}
        <g fill="none" strokeLinecap="round">
          <path
            d="M362 214L612 86"
            stroke="url(#beam-cyan)"
            strokeWidth="1.6"
            className="beam"
          />
          <path
            d="M371 232H612"
            stroke="url(#beam-violet)"
            strokeWidth="1.6"
            className="beam"
            style={{ animationDelay: "-3s" }}
          />
          <path
            d="M380 250L612 378"
            stroke="url(#beam-pink)"
            strokeWidth="1.6"
            className="beam"
            style={{ animationDelay: "-6s" }}
          />
        </g>

        {/* prism glass */}
        <path
          d="M300 92L168 352h264L300 92Z"
          fill="url(#prism-glass)"
          stroke="url(#prism-edge)"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />

        {/* weld points */}
        <circle cx="222" cy="246" r="2.4" fill="#ffffff" opacity="0.9" />
        <circle cx="362" cy="214" r="1.8" fill="#22d3ee" opacity="0.85" />
        <circle cx="371" cy="232" r="1.8" fill="#a78bfa" opacity="0.85" />
        <circle cx="380" cy="250" r="1.8" fill="#f472b6" opacity="0.85" />
      </svg>

      <figcaption className="absolute inset-x-0 bottom-0 flex items-center justify-between px-5 pb-4">
        <span className="mono-label">Fig. 0 — dispersion</span>
        <span className="mono-label">One beam → three paths</span>
      </figcaption>
    </figure>
  );
}
