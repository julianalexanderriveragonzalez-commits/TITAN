import { Vector3 as V, Quaternion } from "three/webgpu";
// Two-link inverse kinematics in bike space. Preserve the imported bind transforms.
export function mount(root) {
  const node = (n) => root.getObjectByName(n),
    point = (b) => b.getWorldPosition(new V());
  function turn(b, child, target) {
    const origin = point(b),
      from = point(child).sub(origin).normalize(),
      to = target.sub(origin).normalize();
    const q = b.parent.getWorldQuaternion(new Quaternion());
    b.quaternion.premultiply(
      q
        .clone()
        .invert()
        .multiply(new Quaternion().setFromUnitVectors(from, to))
        .multiply(q),
    );
    b.updateWorldMatrix(true, false);
  }
  const hip = node("hips");
  root.position.add(new V(0, 1.065, -0.185).sub(point(hip)));
  turn(node("spine"), node("chest"), new V(0, 1.55, 0.095));
  const limbs = [];
  for (const side of ["L", "R"])
    for (const leg of [true, false]) {
      const [a, b, c] = (
        leg ? ["thigh", "calf", "foot"] : ["upperarm", "forearm", "hand"]
      ).map((k) => node(k + "_" + side));
      const first = point(a).distanceTo(point(b)),
        second = point(b).distanceTo(point(c)),
        sgn = Math.sign(point(a).x) || 1;
      limbs.push({ a, b, c, leg, first, second, sgn });
    }
  let phase = 0;
  return (delta) => {
    const parent = root.parent;
    phase += delta;
    for (const { a, b, c, leg, first, second, sgn } of limbs) {
      if (!leg && delta) continue;
      const goal = leg
        ? new V(
            sgn * 0.145,
            0.421 + sgn * 0.155 * Math.sin(phase),
            sgn * 0.155 * Math.cos(phase) - 0.065,
          )
        : new V(sgn * 0.26, 1.01, 0.36);
      const pole = leg ? new V(0.14 * sgn, 0, 1) : new V(0.32 * sgn, -1, -0.3);
      if (parent) {
        parent.localToWorld(goal);
        pole.transformDirection(parent.matrixWorld);
      }
      const start = point(a),
        axis = goal.clone().sub(start),
        len = Math.min(axis.length(), first + second - 0.00001);
      axis.normalize();
      pole.addScaledVector(axis, -pole.dot(axis)).normalize();
      const along = (first * first - second * second + len * len) / (2 * len);
      turn(
        a,
        b,
        start
          .addScaledVector(axis, along)
          .addScaledVector(
            pole,
            Math.sqrt(Math.max(0, first * first - along * along)),
          ),
      );
      turn(b, c, goal);
    }
  };
}
