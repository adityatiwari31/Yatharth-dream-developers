// Radial distance map for the Location page: rings at 5/10/15/20 km and each place at its angle.
// Drawn with CSS positions, no map tiles needed.
//
// Everything is measured in % of the map's width, and the label text is tied to the map's width as
// well (see LABEL), so one layout holds on every screen. layoutMap() decides where each name goes so
// that names, dots and ring distances never sit on top of each other.

type Box = { x: number; y: number; w: number; h: number };
type Side = "right" | "left" | "below" | "above";
export type MapPlace = { name: string; km: number; angle: number };

const R20 = 40; // radius of the 20 km ring
const RINGS = [5, 10, 15, 20];
const EM = 2.9; // label font size
const CHAR = EM * 0.62; // room for one letter (a little generous, so labels never touch)
const LINE = EM * 1.3; // height of one line of a label
const DOT = 1.5; // radius of a place dot
const LABEL = "absolute whitespace-nowrap font-semibold leading-[1.3] text-ink text-[11px]";
// The text grows and shrinks with the map (2.9% of its width). A browser too old for this keeps the 11px above.
const LABEL_SIZE = "clamp(9px, 2.9cqw, 13.5px)";
const RING_SIZE = "clamp(8px, 2.3cqw, 11px)";

const radius = (km: number) => Math.sqrt(Math.min(km, 20) / 20) * R20; // square-root scale keeps near places readable
const at = (r: number, angle: number) => ({ x: 50 + r * Math.sin((angle * Math.PI) / 180), y: 50 - r * Math.cos((angle * Math.PI) / 180) });
const overlap = (a: Box, b: Box, gap = 0.8) => {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) + gap;
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) + gap;
  return w > 0 && h > 0 ? w * h : 0;
};
const inside = (b: Box) => b.x >= 0.5 && b.y >= 0.5 && b.x + b.w <= 99.5 && b.y + b.h <= 99.5;

export function layoutMap(places: MapPlace[]) {
  const points = places.map((p) => ({ ...p, ...at(radius(p.km), p.angle) }));

  const dots: Box[] = points.map((p) => ({ x: p.x - DOT, y: p.y - DOT, w: DOT * 2, h: DOT * 2 }));

  // The ring distances (5 km, 10 km, …) run straight down from the centre, or straight up when the places
  // leave more room there. A ring distance that would sit on a place's dot is left out.
  const away = (angle: number) => Math.min(...places.map((p) => Math.abs(((p.angle - angle + 540) % 360) - 180)), 180);
  const ringBox = (r: { x: number; y: number }): Box => ({ x: r.x - 4.5, y: r.y - 2, w: 9, h: 4 });
  const rings = RINGS.map((km) => ({ km, ...at(radius(km), away(0) > away(180) ? 0 : 180) })).filter((r) => !dots.some((d) => overlap(ringBox(r), d, 0.5)));
  const fixed: Box[] = [{ x: 47, y: 47, w: 6, h: 6 }, ...rings.map(ringBox)];

  // "Our villas" goes under the centre dot, or above it when a place is in the way.
  const centreW = 10 * CHAR;
  const centreSpots: Box[] = [
    { x: 50 - centreW / 2, y: 53.4, w: centreW, h: LINE },
    { x: 50 - centreW / 2, y: 46.6 - LINE, w: centreW, h: LINE },
  ];
  const centre = centreSpots.find((b) => ![...dots, ...fixed.slice(1)].some((t) => overlap(b, t, 1.2))) ?? centreSpots[0];

  const taken: Box[] = [centre, ...fixed];
  const gap = DOT + 1.1;
  const labels: { side: Side; box: Box }[] = [];
  // nearest places first: the middle of the map is the crowded part
  for (const i of points.map((_, k) => k).sort((a, b) => points[a].km - points[b].km)) {
    const p = points[i];
    const w = Math.max(p.name.length, `${p.km} km`.length) * CHAR + 1;
    const h = LINE * 2;
    const spot: Record<string, [Side, Box]> = {
      right: ["right", { x: p.x + gap, y: p.y - h / 2, w, h }],
      left: ["left", { x: p.x - gap - w, y: p.y - h / 2, w, h }],
      below: ["below", { x: p.x - w / 2, y: p.y + gap, w, h }],
      above: ["above", { x: p.x - w / 2, y: p.y - gap - h, w, h }],
      "right-below": ["right", { x: p.x + DOT, y: p.y + DOT * 0.7, w, h }],
      "right-above": ["right", { x: p.x + DOT, y: p.y - DOT * 0.7 - h, w, h }],
      "left-below": ["left", { x: p.x - DOT - w, y: p.y + DOT * 0.7, w, h }],
      "left-above": ["left", { x: p.x - DOT - w, y: p.y - DOT * 0.7 - h, w, h }],
      // a little further out, for crowded corners
      "far-below": ["below", { x: p.x - w / 2, y: p.y + gap + LINE, w, h }],
      "far-above": ["above", { x: p.x - w / 2, y: p.y - gap - h - LINE, w, h }],
      "far-right": ["right", { x: p.x + gap + CHAR * 2, y: p.y - h / 2, w, h }],
      "far-left": ["left", { x: p.x - gap - w - CHAR * 2, y: p.y - h / 2, w, h }],
    };
    const [h1, h2] = p.x >= 50 ? ["right", "left"] : ["left", "right"];
    const [v1, v2] = p.y >= 50 ? ["below", "above"] : ["above", "below"];
    const upright = Math.abs(p.x - 50) < 6; // straight above or below the centre: try above/below first
    const near = upright ? [v1, h1, `${h1}-${v1}`, h2, `${h2}-${v1}`, `${h1}-${v2}`, `${h2}-${v2}`, v2] : [h1, `${h1}-${v1}`, `${h1}-${v2}`, v1, v2, h2, `${h2}-${v1}`, `${h2}-${v2}`];
    const tries = [...near, `far-${v1}`, `far-${h1}`, `far-${v2}`, `far-${h2}`];
    // How much a spot collides with what is already there (other places' dots count too; its own dot does not).
    const clash = (b: Box) => (inside(b) ? 0 : 1000) + [...taken, ...dots.filter((_, k) => k !== i)].reduce((sum, t) => sum + overlap(b, t), 0);
    const best = tries.reduce((a, t) => (clash(spot[t][1]) < clash(spot[a][1]) ? t : a)); // first free spot, else the least crowded one
    labels[i] = { side: spot[best][0], box: spot[best][1] };
    taken.push(spot[best][1]);
  }
  return { points, rings, centre, labels };
}

export default function DistanceMap({ places }: { places: MapPlace[] }) {
  const { points, rings, centre, labels } = layoutMap(places);
  return (
    <figure className="m-0">
      <div
        className="card @container relative mx-auto aspect-square w-full max-w-[560px] overflow-hidden rounded-3xl bg-[radial-gradient(circle_at_50%_50%,rgba(29,78,216,.10),transparent_70%)]"
        role="img"
        aria-label="Distance map from Vatika to popular places"
      >
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full text-brass" aria-hidden="true">
          <g fill="none" stroke="currentColor" strokeOpacity=".4" strokeWidth=".35" strokeDasharray="1.4 1.4">
            {RINGS.map((km) => (
              <circle key={km} cx="50" cy="50" r={radius(km)} />
            ))}
          </g>
          <g stroke="currentColor" strokeOpacity=".35" strokeWidth=".3">
            {points.map((p) => (
              <line key={p.name} x1="50" y1="50" x2={p.x} y2={p.y} />
            ))}
          </g>
        </svg>
        {rings.map((r) => (
          <span key={r.km} className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded bg-card px-1 text-[10px] text-muted" style={{ left: `${r.x}%`, top: `${r.y}%`, fontSize: RING_SIZE }}>
            {r.km} km
          </span>
        ))}
        {points.map((p, i) => {
          const { side, box } = labels[i];
          return (
            <span key={p.name}>
              <span className="absolute h-[3%] w-[3%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brass" style={{ left: `${p.x}%`, top: `${p.y}%` }} />
              <b className={`${LABEL} ${side === "right" ? "text-left" : side === "left" ? "text-right" : "text-center"}`} style={{ left: `${box.x}%`, top: `${box.y}%`, width: `${box.w}%`, fontSize: LABEL_SIZE }}>
                {p.name}
                <i className="block font-medium not-italic text-brass">{p.km} km</i>
              </b>
            </span>
          );
        })}
        <span className="absolute left-1/2 top-1/2 h-[4%] w-[4%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brass ring-[6px] ring-brass/20" />
        <b className={`${LABEL} rounded bg-card/85 text-center font-bold`} style={{ left: `${centre.x}%`, top: `${centre.y}%`, width: `${centre.w}%`, fontSize: LABEL_SIZE }}>
          Our villas
        </b>
      </div>
      <figcaption className="mt-2 text-center text-[0.85rem] text-muted">Distance map. Not to scale, and directions are not exact.</figcaption>
    </figure>
  );
}
