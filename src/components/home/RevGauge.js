// Tachometer dial for the home hero. The needle "blips" into the
// redline on load, then settles to a lazy idle (keyframes in
// tailwind.config.js). Pure SVG, rendered on the server. The dial face is
// shared with the rev-to-enter intro (components/TachDial.js).

import TachDial from "@/components/TachDial";
import { CX, CY } from "@/lib/tachometer";

export default function RevGauge({ className = "" }) {
  return (
    <div className={`relative aspect-square ${className}`}>
      {/* Glow behind the dial */}
      <div className="absolute inset-[12%] rounded-full bg-throttle-orange/25 blur-[80px]" aria-hidden="true" />

      <TachDial idPrefix="hero" className="relative h-full w-full" role="img" aria-label="Rev counter hitting the redline">
        <defs>
          <linearGradient id="hero-needle" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#F58021" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#F58021" />
          </linearGradient>
        </defs>

        <text x={CX} y={CY + 62} textAnchor="middle" className="font-body" fontSize="10" letterSpacing="4" fill="rgba(255,255,255,0.45)">
          RPM × 1000
        </text>
        <text x={CX} y={CY + 100} textAnchor="middle" className="font-display" fontSize="40" letterSpacing="2" fill="#FFFFFF">
          PIT<tspan fill="#F58021">STOP</tspan>
        </text>

        {/* Needle */}
        <g className="animate-rev" style={{ transformOrigin: `${CX}px ${CY}px` }}>
          <polygon points={`${CX - 5},${CY + 18} ${CX + 5},${CY + 18} ${CX + 1.5},${CY - 150} ${CX - 1.5},${CY - 150}`} fill="url(#hero-needle)" filter="url(#hero-glow)" />
        </g>
        <circle cx={CX} cy={CY} r="16" fill="#0A0A0A" stroke="#F58021" strokeWidth="3" />
        <circle cx={CX} cy={CY} r="5" fill="#F58021" />
      </TachDial>
    </div>
  );
}
