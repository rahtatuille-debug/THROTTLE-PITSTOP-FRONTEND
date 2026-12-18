import { CX, CY, MAX_RPM, REDLINE_START, TICKS, angleFor, arc, point, tickStyle } from "@/lib/tachometer";

/**
 * The static face of a tachometer: bezel, scale, redline, ticks and numbers.
 * Needles and labels go in as children. idPrefix keeps gradient and filter
 * ids unique when two dials are on the page at once.
 * tickRef(i) and redlineRef let the rev-to-enter intro light ticks and the
 * redline as the needle climbs.
 */
export default function TachDial({ idPrefix, tickRef, redlineRef, children, ...svgProps }) {
  const face = `${idPrefix}-face`;
  const glow = `${idPrefix}-glow`;

  return (
    <svg viewBox="0 0 400 400" {...svgProps}>
      <defs>
        <radialGradient id={face} cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#1F1F1F" />
          <stop offset="100%" stopColor="#0A0A0A" />
        </radialGradient>
        <filter id={glow} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Bezel and face */}
      <circle cx={CX} cy={CY} r="196" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="2" />
      <circle cx={CX} cy={CY} r="186" fill={`url(#${face})`} stroke="rgba(255,255,255,0.12)" strokeWidth="1" />

      {/* Scale track + redline */}
      <path d={arc(0, MAX_RPM, 160)} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="6" />
      <path d={arc(REDLINE_START, MAX_RPM, 160)} fill="none" stroke="#F58021" strokeWidth="10" filter={`url(#${glow})`} />
      {redlineRef && (
        <path ref={redlineRef} d={arc(REDLINE_START, MAX_RPM, 160)} fill="none" stroke="#FF6600" strokeWidth="16" opacity="0" />
      )}

      {/* Ticks */}
      {TICKS.map((value, i) => {
        const { inner, width, color } = tickStyle(value);
        const a = angleFor(value);
        const [x1, y1] = point(a, 172);
        const [x2, y2] = point(a, inner);
        return (
          <line key={value} ref={tickRef ? tickRef(i) : undefined} x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={width} />
        );
      })}

      {/* Numbers */}
      {Array.from({ length: MAX_RPM + 1 }, (_, v) => {
        const [x, y] = point(angleFor(v), 124);
        return (
          <text
            key={v}
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="central"
            className="font-display"
            fontSize="26"
            fill={v >= REDLINE_START ? "#F58021" : "rgba(255,255,255,0.85)"}
          >
            {v}
          </text>
        );
      })}

      {children}
    </svg>
  );
}
