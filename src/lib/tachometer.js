// Geometry for the tachometer dials (home hero and the rev-to-enter intro).
// Values are in thousands of rpm. Angles are degrees clockwise from
// straight up, on a 400 x 400 viewBox.

export const CX = 200;
export const CY = 200;
export const MAX_RPM = 12;
export const REDLINE_START = 10;
const START = -120;
const SWEEP = 240;

export const TICKS = Array.from({ length: MAX_RPM * 4 + 1 }, (_, i) => i / 4);

// A dial with its own start angle and sweep (the hero uses the defaults; the
// intro's wider dial uses 270 degrees).
export function makeGauge({ start = START, sweep = SWEEP, max = MAX_RPM } = {}) {
  const angleFor = (value) => start + (value / max) * sweep;
  const point = (angleDeg, radius) => {
    const rad = (angleDeg * Math.PI) / 180;
    return [CX + radius * Math.sin(rad), CY - radius * Math.cos(rad)];
  };
  const arc = (fromValue, toValue, radius) => {
    const a1 = angleFor(fromValue);
    const a2 = angleFor(toValue);
    const [x1, y1] = point(a1, radius);
    const [x2, y2] = point(a2, radius);
    const largeArc = a2 - a1 > 180 ? 1 : 0;
    return `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}`;
  };
  return { angleFor, point, arc };
}

export const { angleFor, point, arc } = makeGauge();

export function tickStyle(value) {
  const major = Number.isInteger(value);
  const half = !major && value % 0.5 === 0;
  return {
    inner: major ? 146 : half ? 156 : 162,
    width: major ? 3 : 1.5,
    color: value >= REDLINE_START ? "#F58021" : major ? "#FFFFFF" : "rgba(255,255,255,0.35)",
  };
}
