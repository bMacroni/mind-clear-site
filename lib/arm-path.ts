// Geometry for the homepage's long arm. Pure functions only, so they can be
// tested without a browser. See components/long-arm/useLongArm.ts for the DOM half.

export type Point = [x: number, y: number];

/** Distance in px between neighbouring samples on the traced arm. */
export const STEP = 8;

export type Trace = {
  /** Points along the arm, roughly STEP px apart. */
  points: Point[];
  /** Distance along the arm for each named waypoint. */
  marks: Record<string, number>;
  length: number;
};

/** Collects waypoints, some of them named so the page can react to them. */
export class Route {
  points: Point[] = [];
  names: Record<string, number> = {};

  add(...points: Point[]) {
    this.points.push(...points);
  }

  mark(name: string, x: number, y: number) {
    this.names[name] = this.points.length;
    this.points.push([x, y]);
  }
}

/** Rounds off elbows with a repeated moving average. The two ends stay put. */
function smooth(points: Point[], radius: number, passes = 3): Point[] {
  let current = points;
  for (let pass = 0; pass < passes; pass++) {
    const sumX = [0];
    const sumY = [0];
    current.forEach(([x, y], i) => {
      sumX.push(sumX[i] + x);
      sumY.push(sumY[i] + y);
    });
    current = current.map((_, i): Point => {
      const r = Math.min(radius, i, current.length - 1 - i);
      const n = 2 * r + 1;
      return [(sumX[i + r + 1] - sumX[i - r]) / n, (sumY[i + r + 1] - sumY[i - r]) / n];
    });
  }
  return current;
}

/** Runs a Catmull-Rom curve through the route and samples it evenly. */
export function traceArm(route: Route, smoothing: number): Trace {
  const way = route.points;
  const sampled: Point[] = [way[0]];
  const wayDistance = [0];
  let [px, py] = way[0];
  let travelled = 0;
  let next = STEP;

  for (let i = 0; i < way.length - 1; i++) {
    const a = way[i - 1] ?? way[i];
    const b = way[i];
    const c = way[i + 1];
    const d = way[i + 2] ?? c;
    for (let j = 1; j <= 60; j++) {
      const t = j / 60;
      const at = (n: 0 | 1) =>
        0.5 *
        (2 * b[n] +
          (c[n] - a[n]) * t +
          (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t +
          (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t);
      const x = at(0);
      const y = at(1);
      const gap = Math.hypot(x - px, y - py);
      while (gap > 0 && travelled + gap >= next) {
        const u = (next - travelled) / gap;
        sampled.push([px + (x - px) * u, py + (y - py) * u]);
        next += STEP;
      }
      travelled += gap;
      px = x;
      py = y;
    }
    wayDistance.push(travelled);
  }

  const marks: Record<string, number> = {};
  for (const name in route.names) marks[name] = wayDistance[route.names[name]];
  return { points: smooth(sampled, smoothing), marks, length: (sampled.length - 1) * STEP };
}

/** The lowest point the arm has reached by each sample. Never decreases, so it can be searched. */
export function deepestSoFar(points: Point[]): number[] {
  let deepest = -Infinity;
  return points.map(([, y]) => (deepest = Math.max(deepest, y)));
}

/** How far along the arm to travel before the hand first reaches height y. */
export function distanceAtDepth(deepest: number[], y: number): number {
  let low = 0;
  let high = deepest.length - 1;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (deepest[middle] < y) low = middle + 1;
    else high = middle;
  }
  return low * STEP;
}

/** SVG path data for samples from..to, clamped to the arm. */
export function pathData(points: Point[], from: number, to: number, offset = 0): string {
  let data = "";
  for (let i = Math.max(0, from); i <= Math.min(points.length - 1, to); i++) {
    data += `${data ? "L" : "M"}${(points[i][0] + offset).toFixed(1)} ${(points[i][1] + offset).toFixed(1)}`;
  }
  return data;
}
