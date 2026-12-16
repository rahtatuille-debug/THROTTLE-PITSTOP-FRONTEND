// Long-exposure light trails between dark sections: a few hairlines of orange
// tail-light and cool-blue headlight, drifting slowly. Decorative only; with
// reduced motion they hold still.

const TRAILS = [
  { top: "28%", from: "rgba(255,102,0,0)", via: "rgba(255,102,0,0.85)", width: "46%", delay: "0s", duration: "7s" },
  { top: "44%", from: "rgba(150,185,230,0)", via: "rgba(170,200,240,0.7)", width: "30%", delay: "-2.5s", duration: "9s" },
  { top: "58%", from: "rgba(255,128,33,0)", via: "rgba(255,150,70,0.55)", width: "62%", delay: "-4s", duration: "11s" },
  { top: "72%", from: "rgba(150,185,230,0)", via: "rgba(150,185,230,0.45)", width: "22%", delay: "-1s", duration: "8s" },
];

export default function LightStreaks({ className = "" }) {
  return (
    <div className={`night relative h-20 overflow-hidden md:h-28 ${className}`} aria-hidden="true">
      {TRAILS.map((t) => (
        <span
          key={t.top}
          className="light-trail absolute left-0 h-px"
          style={{
            top: t.top,
            width: t.width,
            background: `linear-gradient(90deg, ${t.from}, ${t.via} 70%, rgba(255,255,255,0.9))`,
            boxShadow: `0 0 10px 1px ${t.via}`,
            animationDelay: t.delay,
            animationDuration: t.duration,
          }}
        />
      ))}
    </div>
  );
}
