/** Nearest point in an x-sorted list of tuples. */
export function nearestIndex(points: readonly (readonly number[])[], x: number) {
  let best = 0;
  for (let i = 1; i < points.length; i++) {
    if (Math.abs(points[i][0] - x) < Math.abs(points[best][0] - x)) best = i;
  }
  return best;
}

/** Step path: memory holds its value until the next sample. */
export function stepPath(
  points: readonly (readonly number[])[],
  x: (v: number) => number,
  y: (v: number) => number,
  key: number
) {
  return points
    .map((p, i) => (i === 0 ? `M${x(p[0])} ${y(p[key])}` : `H${x(p[0])}V${y(p[key])}`))
    .join("");
}

/** Zero-length round-capped strokes draw true circles in a stretched viewBox. */
export function dots(points: readonly [number, number][]) {
  return points.map(([x, y]) => `M${x} ${y}h0`).join("");
}
