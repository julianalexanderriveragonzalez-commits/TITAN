export const R = 36,
  L = 120,
  total = L * 2 + 2 * Math.PI * R;
export function path(s, lane = 0) {
  s = ((s % total) + total) % total;
  let a = 0,
    x = 0,
    z = 0;
  if (s < L) z = -s;
  else if ((s -= L) < Math.PI * R) {
    a = s / R;
    x = R - R * Math.cos(a);
    z = -L - R * Math.sin(a);
  } else if ((s -= Math.PI * R) < L) {
    a = Math.PI;
    x = 2 * R;
    z = s - L;
  } else {
    a = Math.PI + (s - L) / R;
    x = R - R * Math.cos(a);
    z = -R * Math.sin(a);
  }
  return [x + lane * Math.cos(a), z + lane * Math.sin(a), a];
}
export function advance(p, d, k, i, people) {
  const max = [21, 9, 3.8][i],
    turn = +!!k.right - +!!k.left;
  const brake = (k.front ? [9, 5, 6][i] : 0) + (k.rear ? [5, 3, 3][i] : 0);
  p.v = Math.max(
    0,
    Math.min(
      max,
      p.v + d * ((k.go ? max * 0.34 : 0) - brake - 0.65 - 0.012 * p.v * p.v),
    ),
  );
  p.steer += (turn - p.steer) * (1 - Math.exp(-9 * d));
  p.x += p.steer * Math.min(4, p.v * 0.58 + (i === 2 ? 2 : 0)) * d;
  const limit = [3.35, 4, 5.75][i];
  if (Math.abs(p.x) > limit) {
    p.x = Math.sign(p.x) * limit;
    p.v *= Math.exp(-3 * d);
  }
  let next = p.s + p.v * d;
  for (const npc of people) {
    const dist = (((npc.s - next) % total) + total) % total;
    if (
      Math.abs(p.x - npc.x) < [1.4, 0.85, 0.65][i] &&
      dist < [3, 1.7, 0.82][i]
    ) {
      p.v = 0;
      next = p.s;
      break;
    }
  }
  p.s = next;
  const bend =
    Math.sin(path(p.s)[2]) !== 0 && Math.abs(Math.sin(path(p.s)[2])) > 0.00001
      ? 1 / R
      : 0;
  const target =
    Math.sin(p.s * 1.2) * 0.009 +
    Math.sin(p.s * 0.46) * 0.019 +
    (i === 2 && Math.abs(p.x) > 4.4 ? 0.12 : 0);
  p.vy += (-9.81 + Math.max(0, 9.81 + 140 * (target - p.y) - 19 * p.vy)) * d;
  p.y += p.vy * d;
  p.lean +=
    (((bend * p.v * p.v) / 9.81 + p.steer * p.v * 0.045) *
      [0.055, -0.85, -0.34][i] -
      p.lean) *
    (1 - Math.exp(-6 * d));
  p.pitch +=
    ((brake && p.v > 0 ? -0.065 : 0) - p.pitch) * (1 - Math.exp(-8 * d));
}
