import assert from "node:assert/strict";
import { path, total, advance } from "./fisica.mjs";
for (let i = 0; i < 3; i++) {
  const p = { s: 0, v: 0, x: 0, y: 0, vy: 0, steer: 0, lean: 0, pitch: 0 };
  const step = (k, n, people = []) => {
    while (n--) advance(p, 1 / 90, k, i, people);
  };
  step({ go: true }, 900);
  assert(p.v > 3);
  const v = p.v;
  step({ front: true }, 15);
  const front = p.v;
  p.v = v;
  step({ rear: true }, 15);
  assert(front < p.v && p.v < v);
  step({ go: true, right: true }, 250);
  assert(p.x < 6 && p.x > 3);
  step({ front: true }, 500);
  assert.equal(p.v, 0);
  const s = p.s;
  step({ go: true }, 400, [{ s: s + 5, x: p.x }]);
  assert(p.s < s + 5 && p.v === 0);
  step({ go: true }, 18000);
  assert(p.s > total && Number.isFinite(p.y) && Math.abs(p.y) < 0.2);
  console.log(i, p.s, p.y);
}
assert.deepEqual(path(0), path(total));
