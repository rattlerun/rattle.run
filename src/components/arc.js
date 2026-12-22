/** Returns a point on a circle. Angles are in degrees, clockwise from the right. */
export function pointAt(cx, cy, r, angle) {
  const turn = (angle * Math.PI) / 180;
  return [cx + r * Math.cos(turn), cy + r * Math.sin(turn)].map((it) => it.toFixed(2));
}

/** Returns the path of an arc that is `span` degrees long, with its middle at `middle`. */
export function arcPath(cx, cy, r, middle, span) {
  const [from, to] = [middle - span / 2, middle + span / 2].map((it) => pointAt(cx, cy, r, it).join(' '));
  return `M${from}A${r} ${r} 0 ${span > 180 ? 1 : 0} 1 ${to}`;
}

/** Returns how much of a circle each of `count` segments fills, once the gaps are taken out. */
export function segmentSpan(count) {
  const slot = 360 / count;
  return slot - Math.min(6, slot * 0.35);
}
