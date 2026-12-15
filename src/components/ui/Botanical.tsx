type Point = [number, number];
type Curve = [Point, Point, Point, Point];

const round = (n: number) => Math.round(n * 10) / 10;

function at([p0, p1, p2, p3]: Curve, t: number): Point {
  const u = 1 - t;
  const f = (i: 0 | 1) => u * u * u * p0[i] + 3 * u * u * t * p1[i] + 3 * u * t * t * p2[i] + t * t * t * p3[i];
  return [f(0), f(1)];
}

function angleAt([p0, p1, p2, p3]: Curve, t: number) {
  const u = 1 - t;
  const d = (i: 0 | 1) => 3 * u * u * (p1[i] - p0[i]) + 6 * u * t * (p2[i] - p1[i]) + 3 * t * t * (p3[i] - p2[i]);
  return (Math.atan2(d(1), d(0)) * 180) / Math.PI;
}

/** List mířící doprava od počátku. */
const leafPath = (s: number) =>
  `M0 0 C${round(s * 0.3)} ${round(-s * 0.4)} ${round(s * 0.72)} ${round(-s * 0.38)} ${s} 0 C${round(s * 0.72)} ${round(s * 0.38)} ${round(s * 0.3)} ${round(s * 0.4)} 0 0Z`;

function Flower({ x, y, r, pink }: { x: number; y: number; r: number; pink?: boolean }) {
  return (
    <g transform={`translate(${round(x)} ${round(y)})`}>
      {[0, 72, 144, 216, 288].map((deg) => (
        <ellipse
          key={deg}
          cx={round(r * 0.55)}
          rx={round(r * 0.55)}
          ry={round(r * 0.36)}
          transform={`rotate(${deg + 18})`}
          className={pink ? "fill-[#e9cfc2] stroke-[#c99c8a]" : "fill-cream stroke-ochre"}
          strokeWidth={0.8}
        />
      ))}
      <circle r={round(r * 0.26)} className="fill-[#c9a24a]" />
    </g>
  );
}

interface BranchProps {
  viewBox: string;
  stem: Curve;
  leaves?: number;
  /** Kde na stonku (0–1) kvete a jestli růžově. */
  flowers?: { t: number; pink?: boolean; r?: number }[];
  className?: string;
}

/** Větvička s listy a kvítky, kreslená stejnou linkou jako statek na úvodu. */
export function Branch({ viewBox, stem, leaves = 12, flowers = [], className = "" }: BranchProps) {
  const [p0, p1, p2, p3] = stem;
  // Na každém uzlu list, na každém třetím ještě menší z druhé strany: větev je hustá, ne řídká.
  const items = Array.from({ length: leaves }, (_, i) => {
    const t = 0.06 + (i * 0.9) / leaves;
    const [x, y] = at(stem, t);
    const side = i % 2 ? 1 : -1;
    const size = 48 - t * 26;
    const base = angleAt(stem, t);
    const leaf = { x, y, size, angle: base + side * (40 + (i % 4) * 6), light: i % 3 === 1 };
    return i % 3 === 0 ? [leaf, { x, y, size: size * 0.7, angle: base - side * 56, light: !leaf.light }] : [leaf];
  }).flat();
  const tip = at(stem, 1);

  return (
    <svg viewBox={viewBox} className={`pointer-events-none ${className}`} aria-hidden>
      <path
        d={`M${p0.join(" ")} C${p1.join(" ")} ${p2.join(" ")} ${p3.join(" ")}`}
        fill="none"
        className="stroke-wood"
        strokeWidth={2.4}
        strokeLinecap="round"
      />
      {items.map(({ x, y, size, angle, light }, i) => (
        <g key={i} transform={`translate(${round(x)} ${round(y)}) rotate(${round(angle)})`}>
          <path d={leafPath(size)} className={light ? "fill-[#8a9158]" : "fill-olive"} />
          <path d={`M1 0 H${round(size * 0.8)}`} className="stroke-paper/50" strokeWidth={0.8} />
        </g>
      ))}
      {flowers.map(({ t, pink, r = 15 }, i) => {
        const [x, y] = at(stem, t);
        const offset = i % 2 ? 12 : -12;
        return <Flower key={t} x={x + offset} y={y} r={r} pink={pink} />;
      })}
      <circle cx={round(tip[0])} cy={round(tip[1])} r={5} className="fill-[#8a9158]" />
    </svg>
  );
}

/** Věnec kolem oblouku: větev zleva zdola, převislá snítka vpravo nahoře, kvítí dole. */
export function ArchGarland() {
  return (
    <>
      <Branch
        viewBox="-20 -20 190 400"
        stem={[
          [110, 370],
          [30, 290],
          [6, 150],
          [70, 6],
        ]}
        leaves={20}
        flowers={[{ t: 0.12, r: 18 }, { t: 0.3, pink: true }, { t: 0.52, r: 13 }, { t: 0.74, pink: true, r: 12 }]}
        className="absolute -bottom-3 -left-12 z-10 h-[118%] w-auto md:-left-16"
      />
      <Branch
        viewBox="-20 -20 250 220"
        stem={[
          [220, 10],
          [150, 16],
          [80, 70],
          [24, 180],
        ]}
        leaves={13}
        flowers={[{ t: 0.22, pink: true, r: 14 }, { t: 0.5 }, { t: 0.78, r: 11 }]}
        className="absolute -right-10 -top-8 z-10 h-[58%] w-auto md:-right-14"
      />
      <Branch
        viewBox="-20 -30 280 140"
        stem={[
          [0, 100],
          [70, 84],
          [160, 72],
          [250, 30],
        ]}
        leaves={11}
        flowers={[{ t: 0.2, r: 17 }, { t: 0.42, pink: true, r: 14 }, { t: 0.62, r: 12 }, { t: 0.85, pink: true, r: 10 }]}
        className="absolute -bottom-4 -right-6 z-10 h-[32%] w-auto"
      />
    </>
  );
}
