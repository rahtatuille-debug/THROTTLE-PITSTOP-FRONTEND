import { CX, CY, MAX_RPM, REDLINE_START, makeGauge } from "@/lib/tachometer";

// The rev-to-enter dial: a glossy instrument with a chrome bezel, a dense
// glowing cyan scale over a dark teal face, a red redline and a dark inner
// hub. Static and drawn once: its glow filters are costly to repaint, so the
// lit ticks and redline glow live in IntroDialLit (no filters) and the needle,
// flare and glare are layered on top by RevIntro.

export const INTRO_GAUGE = makeGauge({ start: -135, sweep: 270 });
// A tick every 125 rpm.
export const INTRO_TICKS = Array.from({ length: MAX_RPM * 8 + 1 }, (_, i) => i / 8);

const CYAN = "#5FE3FF";
const CYAN_DIM = "rgba(64, 200, 240, 0.55)";
const RED = "#FF4A2A";
export const LIT_COLOR = "#FFFFFF";
export const LIT_RED_COLOR = "#FFB8A0";

export function introTickStyle(value) {
  const major = Number.isInteger(value);
  const half = !major && value % 0.5 === 0;
  const red = value >= REDLINE_START;
  return {
    outer: major ? 181 : 178,
    inner: major ? 157 : half ? 166 : 171,
    width: major ? 3 : half ? 1.8 : 1,
    color: red ? RED : major ? CYAN : CYAN_DIM,
  };
}

const { angleFor, point, arc } = INTRO_GAUGE;

// The dark wedge under the hub, between the end and the start of the scale.
function wedge(radius) {
  const [x1, y1] = point(angleFor(MAX_RPM), radius);
  const [x2, y2] = point(angleFor(0), radius);
  return `M ${CX} ${CY} L ${x1} ${y1} A ${radius} ${radius} 0 0 1 ${x2} ${y2} Z`;
}

const SUNBURST = Array.from({ length: 90 }, (_, i) => i * 4);

export default function IntroDial(svgProps) {
  return (
    <svg viewBox="0 0 400 400" {...svgProps}>
      <defs>
        <linearGradient id="intro-bezel" x1="0.15" y1="0" x2="0.85" y2="1">
          <stop offset="0%" stopColor="#E6F3F7" />
          <stop offset="22%" stopColor="#6D8790" />
          <stop offset="50%" stopColor="#1B2A30" />
          <stop offset="78%" stopColor="#5F7A83" />
          <stop offset="100%" stopColor="#C9DCE2" />
        </linearGradient>
        <radialGradient id="intro-face" cx="50%" cy="46%" r="58%">
          <stop offset="0%" stopColor="#16404C" />
          <stop offset="45%" stopColor="#0A222B" />
          <stop offset="100%" stopColor="#030A0D" />
        </radialGradient>
        <radialGradient id="intro-hub" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#123540" />
          <stop offset="100%" stopColor="#040D11" />
        </radialGradient>
        <linearGradient id="intro-band" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#1A6E9C" stopOpacity="0.15" />
          <stop offset="60%" stopColor="#2FB6E8" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#7A5CFF" stopOpacity="0.3" />
        </linearGradient>
        <filter id="intro-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.6" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Chrome bezel and face */}
      <circle cx={CX} cy={CY} r="195" fill="#020608" stroke="url(#intro-bezel)" strokeWidth="9" />
      <circle cx={CX} cy={CY} r="189" fill="url(#intro-face)" stroke="#0B1C22" strokeWidth="2" />
      <path d={wedge(189)} fill="rgba(0, 0, 0, 0.35)" />

      {/* Scale band, inner glow ring and redline */}
      <path d={arc(0, MAX_RPM, 168)} fill="none" stroke="url(#intro-band)" strokeWidth="26" />
      <path d={arc(0, MAX_RPM, 152)} fill="none" stroke={CYAN} strokeOpacity="0.55" strokeWidth="1.5" filter="url(#intro-glow)" />
      <path d={arc(REDLINE_START, MAX_RPM, 168)} fill="none" stroke={RED} strokeOpacity="0.35" strokeWidth="26" />

      {/* Ticks */}
      <g filter="url(#intro-glow)">
        {INTRO_TICKS.map((value) => {
          const { outer, inner, width, color } = introTickStyle(value);
          const a = angleFor(value);
          const [x1, y1] = point(a, outer);
          const [x2, y2] = point(a, inner);
          return <line key={value} x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={width} strokeLinecap="round" />;
        })}
      </g>

      {/* Numbers */}
      <g filter="url(#intro-glow)">
        {Array.from({ length: MAX_RPM + 1 }, (_, v) => {
          const [x, y] = point(angleFor(v), 132);
          return (
            <text key={v} x={x} y={y} textAnchor="middle" dominantBaseline="central" className="font-display" fontSize="25" fill={v >= REDLINE_START ? RED : CYAN}>
              {v}
            </text>
          );
        })}
      </g>

      {/* Inner hub with a fine sunburst texture */}
      <circle cx={CX} cy={CY} r="96" fill="url(#intro-hub)" stroke="rgba(120, 210, 240, 0.28)" strokeWidth="2" />
      <g stroke="rgba(140, 220, 255, 0.07)" strokeWidth="1">
        {SUNBURST.map((deg) => {
          const [x1, y1] = point(deg, 34);
          const [x2, y2] = point(deg, 94);
          return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} />;
        })}
      </g>
      <text x={CX} y={CY + 78} textAnchor="middle" className="font-body" fontSize="10" letterSpacing="3" fill={CYAN} opacity="0.85">
        RPM
      </text>
    </svg>
  );
}

// What lights up as the revs climb: a white tick over each one passed, and the
// redline band. Plain strokes with a wide faint stroke underneath for glow;
// RevIntro flips their opacity.
export function IntroDialLit({ tickRef, redlineRef, ...svgProps }) {
  return (
    <svg viewBox="0 0 400 400" {...svgProps}>
      <g ref={redlineRef} opacity="0">
        <path d={arc(REDLINE_START, MAX_RPM, 168)} fill="none" stroke="#FF5A30" strokeOpacity="0.35" strokeWidth="40" />
        <path d={arc(REDLINE_START, MAX_RPM, 168)} fill="none" stroke="#FF6A3D" strokeWidth="26" />
      </g>
      {INTRO_TICKS.map((value, i) => {
        const { outer, inner, width } = introTickStyle(value);
        const a = angleFor(value);
        const [x1, y1] = point(a, outer);
        const [x2, y2] = point(a, inner);
        const color = value >= REDLINE_START ? LIT_RED_COLOR : LIT_COLOR;
        return (
          <g key={value} ref={tickRef(i)} opacity="0" stroke={color} strokeLinecap="round">
            <line x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={width + 5} strokeOpacity="0.25" />
            <line x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={width} />
          </g>
        );
      })}
    </svg>
  );
}
