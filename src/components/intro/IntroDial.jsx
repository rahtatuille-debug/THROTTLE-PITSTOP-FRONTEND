import { CX, CY, MAX_RPM, REDLINE_START, makeGauge } from "@/lib/tachometer";

// The rev-to-enter dial: a machined chrome bezel, a dark teal face and a fine,
// crisp cyan scale with a red redline. Everything is drawn with hard edges (no
// blur filters) so it stays sharp at any pixel density. The face is static;
// IntroDialLit holds what lights up, and RevIntro layers the needle, hub and
// glass on top, so revving only changes transforms and opacities.

export const INTRO_GAUGE = makeGauge({ start: -135, sweep: 270 });
// A tick every 125 rpm.
export const INTRO_TICKS = Array.from({ length: MAX_RPM * 8 + 1 }, (_, i) => i / 8);

const CYAN = "#6FE8FF";
const CYAN_MINOR = "rgba(111, 232, 255, 0.55)";
const RED = "#FF3B2F";
const LIT_COLOR = "#FFFFFF";
const LIT_RED_COLOR = "#FFC2B5";

const SCALE_OUTER = 177;

function tickStyle(value) {
  const major = Number.isInteger(value);
  const half = !major && value % 0.5 === 0;
  const red = value >= REDLINE_START;
  return {
    inner: SCALE_OUTER - (major ? 21 : half ? 12 : 7),
    width: major ? 2.6 : half ? 1.4 : 0.9,
    color: red ? RED : major || half ? CYAN : CYAN_MINOR,
  };
}

const { angleFor, point, arc } = INTRO_GAUGE;

// The darker wedge under the hub, between the end and the start of the scale.
function wedge(radius) {
  const [x1, y1] = point(angleFor(MAX_RPM), radius);
  const [x2, y2] = point(angleFor(0), radius);
  return `M ${CX} ${CY} L ${x1} ${y1} A ${radius} ${radius} 0 0 1 ${x2} ${y2} Z`;
}

const SUNBURST = Array.from({ length: 120 }, (_, i) => i * 3);

function tickLine(value) {
  const { inner, width } = tickStyle(value);
  const a = angleFor(value);
  const [x1, y1] = point(a, SCALE_OUTER);
  const [x2, y2] = point(a, inner);
  return { x1, y1, x2, y2, strokeWidth: width };
}

export default function IntroDial(svgProps) {
  return (
    <svg viewBox="0 0 400 400" {...svgProps}>
      <defs>
        {/* Banded like turned metal: hard light and dark stops. */}
        <linearGradient id="intro-bezel" x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stopColor="#F4FBFD" />
          <stop offset="14%" stopColor="#9FB4BB" />
          <stop offset="30%" stopColor="#E3EEF1" />
          <stop offset="48%" stopColor="#2A383D" />
          <stop offset="62%" stopColor="#101A1E" />
          <stop offset="80%" stopColor="#7C949C" />
          <stop offset="92%" stopColor="#DCE8EC" />
          <stop offset="100%" stopColor="#5C727A" />
        </linearGradient>
        <linearGradient id="intro-bezel-inner" x1="0.9" y1="1" x2="0.1" y2="0">
          <stop offset="0%" stopColor="#C9D8DD" />
          <stop offset="50%" stopColor="#1A2528" />
          <stop offset="100%" stopColor="#8AA0A7" />
        </linearGradient>
        <radialGradient id="intro-face" cx="50%" cy="44%" r="56%">
          <stop offset="0%" stopColor="#123A46" />
          <stop offset="55%" stopColor="#0A1F27" />
          <stop offset="100%" stopColor="#040B0E" />
        </radialGradient>
        <radialGradient id="intro-hub" cx="50%" cy="38%" r="62%">
          <stop offset="0%" stopColor="#0F2C35" />
          <stop offset="100%" stopColor="#03090B" />
        </radialGradient>
      </defs>

      {/* Bezel: outer chrome, a dark groove, then a thin inner chrome lip */}
      <circle cx={CX} cy={CY} r="198" fill="#010405" />
      <circle cx={CX} cy={CY} r="192.5" fill="none" stroke="url(#intro-bezel)" strokeWidth="10" />
      <circle cx={CX} cy={CY} r="197.5" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
      <circle cx={CX} cy={CY} r="187" fill="none" stroke="#020607" strokeWidth="2" />
      <circle cx={CX} cy={CY} r="185" fill="url(#intro-face)" stroke="url(#intro-bezel-inner)" strokeWidth="2.5" />
      <path d={wedge(184)} fill="rgba(0, 0, 0, 0.4)" />

      {/* Scale rails and the redline band */}
      <path d={arc(0, MAX_RPM, SCALE_OUTER + 1)} fill="none" stroke={CYAN} strokeOpacity="0.85" strokeWidth="1.2" />
      <path d={arc(0, MAX_RPM, 150)} fill="none" stroke={CYAN} strokeOpacity="0.35" strokeWidth="0.8" />
      <path d={arc(REDLINE_START, MAX_RPM, 172)} fill="none" stroke={RED} strokeOpacity="0.55" strokeWidth="9" />

      {/* Ticks */}
      <g strokeLinecap="butt">
        {INTRO_TICKS.map((value) => (
          <line key={value} {...tickLine(value)} stroke={tickStyle(value).color} />
        ))}
      </g>

      {/* Numbers */}
      {Array.from({ length: MAX_RPM + 1 }, (_, v) => {
        const [x, y] = point(angleFor(v), 132);
        return (
          <text
            key={v}
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="central"
            className="font-display"
            fontSize="27"
            letterSpacing="0.5"
            fill={v >= REDLINE_START ? RED : "#CFF7FF"}
          >
            {v}
          </text>
        );
      })}

      {/* Inner hub with a fine machined sunburst */}
      <circle cx={CX} cy={CY} r="92" fill="url(#intro-hub)" />
      <g stroke="rgba(160, 230, 255, 0.05)" strokeWidth="0.75">
        {SUNBURST.map((deg) => {
          const [x1, y1] = point(deg, 28);
          const [x2, y2] = point(deg, 90);
          return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} />;
        })}
      </g>
      <circle cx={CX} cy={CY} r="92" fill="none" stroke={CYAN} strokeOpacity="0.45" strokeWidth="1.2" />
      <circle cx={CX} cy={CY} r="88" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
      <text x={CX} y={CY - 46} textAnchor="middle" className="font-body" fontSize="8" fontWeight="600" letterSpacing="2" fill={CYAN} opacity="0.7">
        ×1000 r/min
      </text>
      <text x={CX} y={CY + 74} textAnchor="middle" className="font-body" fontSize="8.5" fontWeight="600" letterSpacing="3.5" fill={CYAN} opacity="0.8">
        RPM
      </text>
    </svg>
  );
}

// What lights up as the revs climb: a white tick over each one passed, and the
// redline band. RevIntro flips their opacity.
export function IntroDialLit({ tickRef, redlineRef, ...svgProps }) {
  return (
    <svg viewBox="0 0 400 400" {...svgProps}>
      <g ref={redlineRef} opacity="0">
        <path d={arc(REDLINE_START, MAX_RPM, 172)} fill="none" stroke="#FF5236" strokeOpacity="0.3" strokeWidth="15" />
        <path d={arc(REDLINE_START, MAX_RPM, 172)} fill="none" stroke="#FF4A2E" strokeWidth="9" />
      </g>
      <g strokeLinecap="butt">
        {INTRO_TICKS.map((value, i) => (
          <line
            key={value}
            ref={tickRef(i)}
            {...tickLine(value)}
            stroke={value >= REDLINE_START ? LIT_RED_COLOR : LIT_COLOR}
            opacity="0"
          />
        ))}
      </g>
    </svg>
  );
}
