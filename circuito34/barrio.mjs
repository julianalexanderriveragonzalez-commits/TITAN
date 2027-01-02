import * as T from "three/webgpu";
import { mix, color, positionWorld, smoothstep } from "three/tsl";
import { path, total } from "./fisica.mjs";
export const mat = (color, props = {}) =>
  new T.MeshStandardMaterial({ color, ...props });
const box = new T.BoxGeometry(),
  face = new T.PlaneGeometry();
export function barrio(scene, photos, road, tree) {
  scene.fog = new T.FogExp2(0xf6dfbd, 0.0084);
  const sky = new T.MeshBasicNodeMaterial({ side: T.BackSide, fog: false });
  sky.colorNode = mix(
    color(0xffe8c8),
    color(0x4297d0),
    smoothstep(0, 95, positionWorld.y),
  );
  const dome = new T.Mesh(new T.SphereGeometry(235, 32, 16), sky);
  dome.position.set(36, 0, -60);
  scene.add(dome);
  const sun = new T.DirectionalLight(0xffdfaf, 2.25);
  sun.shadow.autoUpdate = false;
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, {
    left: -22,
    right: 22,
    top: 22,
    bottom: -22,
    near: 1,
    far: 95,
  });
  sun.shadow.normalBias = 0.045;
  sun.shadow.bias = -0.00035;
  sun.shadow.radius = 3;
  scene.add(sun, sun.target, new T.HemisphereLight(0xfff6e6, 0xb79577, 0.64));
  const ground = new T.Mesh(new T.PlaneGeometry(420, 440), mat(0x73835a));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(36, -0.13, -60);
  scene.add(ground);
  const curb = mat(0xb5ac99),
    tar = mat(0xaaa8a5, {
      map: road,
      roughness: 0.94,
      bumpMap: road,
      bumpScale: 0.025,
    });
  const metal = mat(0x32393b, { metalness: 0.4 }),
    glass = mat(0x344d55, { metalness: 0.46, roughness: 0.19 }),
    stripe = mat(0xeab340);
  const fronts = photos.map((map) => mat(0xffffff, { map, roughness: 0.83 }));
  const walls = mat(0xffffff),
    trees = [];
  tree.updateMatrixWorld();
  tree.traverse((m) => {
    if (m.isMesh) {
      if (m.material.name === "Hojas") {
        m.material.transparent = false;
        m.material.alphaTest = 0.48;
      }
      trees.push(m);
    }
  });
  const sectors = [],
    count = 16,
    len = total / count;
  function band(from, to, left, right, y, material, parent) {
    const a = [],
      u = [],
      ix = [];
    for (let j = 0; j <= 16; j++) {
      const s = from + ((to - from) * j) / 16;
      for (const l of [left, right]) {
        const [x, z] = path(s, l);
        a.push(x, y, z);
        u.push(l / 5, s / 5);
      }
      const k = j * 2;
      if (j) ix.push(k - 2, k - 1, k, k, k - 1, k + 1);
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(a, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(u, 2));
    g.setIndex(ix);
    g.computeVertexNormals();
    const m = new T.Mesh(g, material);
    m.receiveShadow = true;
    parent.add(m);
  }
  function build(i) {
    const group = new T.Group(),
      detail = new T.Group(),
      bins = new Map(),
      start = i * len;
    group.add(detail);
    function put(parent, geometry, material, x, y, z, w, h, d, a, tint, pre) {
      const key = [parent.id, geometry.id, material.id].join("/");
      if (!bins.has(key))
        bins.set(key, { parent, geometry, material, items: [] });
      const o = new T.Object3D();
      o.position.set(x, y, z);
      o.rotation.y = -a;
      o.scale.set(w, h, d);
      o.updateMatrix();
      if (pre) o.matrix.multiply(pre);
      bins.get(key).items.push([o.matrix, tint]);
    }
    band(start, start + len, -4.5, 4.5, 0, tar, group);
    for (const side of [-1, 1]) {
      band(
        start,
        start + len,
        side === 1 ? 4.4 : -7.4,
        side === 1 ? 7.4 : -4.4,
        0.125,
        curb,
        group,
      );
      for (let j = 0; j < 4; j++) {
        const n = i * 4 + j,
          s = start + ((j + 0.5) * len) / 4,
          [x, z, a] = path(s),
          ang = a + (side * Math.PI) / 2;
        const at = (
          off,
          y,
          f,
          w,
          h,
          d,
          material,
          tint,
          parent = detail,
          geo = box,
        ) =>
          put(
            parent,
            geo,
            material,
            x + side * f * Math.cos(a) + off * Math.sin(a),
            y,
            z + side * f * Math.sin(a) - off * Math.cos(a),
            w,
            h,
            d,
            ang,
            tint,
          );
        const curve = Math.abs(Math.sin(a)) > 0.001;
        const width = (len / 4) * (curve ? 1 - (side * 7.3) / 36 : 1),
          floors = 1 + Math.abs((n * 7 + side) % 4),
          ht = 3.15 + floors * 2.83;
        const c = [0xc98462, 0xe2d6bd, 0xb56243, 0xedce93, 0xb8bbaa][
          (n + (side + 1)) % 5
        ];
        at(0, ht / 2, 11.1, width + 0.08, ht, 7.5, walls, c, group);
        at(
          0,
          1.63,
          7.32,
          width,
          3,
          1,
          fronts[n === 2 && side === -1 ? 0 : 1 + ((n + (side + 1)) % 4)],
          null,
          group,
          face,
        );
        at(0, 3.19, 7, width, 0.19, 0.97, walls, 0xf0e4d0);
        at(0, ht, 7.08, width + 0.12, 0.17, 0.89, metal);
        for (let b = 0; b < floors; b++) {
          const y = 4.56 + b * 2.83;
          for (let k of [-1, 1]) {
            at(
              k * width * 0.23,
              y,
              7.29,
              width * 0.33,
              1.66,
              0.15,
              glass,
              null,
              group,
            );
            at(k * width * 0.23, y, 7.18, 0.065, 1.71, 0.09, walls, 0xe8e4d9);
          }
          if ((n + b) % 2 === 0) {
            at(0, y - 1.18, 6.88, width * 0.89, 0.15, 1.12, walls, c);
            for (let v = 0; v < 3; v++)
              at(0, y - 0.22 - v * 0.32, 6.34, width * 0.89, 0.05, 0.05, metal);
            for (let k = -3; k <= 3; k++)
              at(k * 0.145 * width, y - 0.69, 6.34, 0.042, 0.96, 0.042, metal);
          }
        }
        at(
          0,
          0.05,
          4.43,
          (len / 4) * (curve ? 1 - (side * 4.4) / 36 : 1) + 0.1,
          0.17,
          0.17,
          curb,
          null,
          group,
        );
        if (side === 1) at(0, 0.012, 0, 2.8, 0.012, 0.105, stripe, null, group);
        if (j === 0) {
          at(0, 3.6, 5.94, 0.18, 7.2, 0.18, curb);
          for (const height of [5.95, 6.4, 6.85]) {
            const pts = [];
            for (let q = 0; q <= 8; q++) {
              const [px, pz] = path(s + (len * q) / 8, side * 5.94);
              pts.push(
                new T.Vector3(
                  px,
                  height - 0.54 * Math.sin((q * Math.PI) / 8),
                  pz,
                ),
              );
            }
            detail.add(
              new T.Line(new T.BufferGeometry().setFromPoints(pts), wire),
            );
          }
        }
        if (j === 2 && !(i === 0 && side === -1))
          for (const m of trees)
            put(
              group,
              m.geometry,
              m.material,
              x + side * 5.65 * Math.cos(a),
              0.12,
              z + side * 5.65 * Math.sin(a),
              1,
              1,
              1,
              a + n,
              null,
              m.matrixWorld,
            );
      }
    }
    for (const { parent, geometry, material, items } of bins.values()) {
      const m = new T.InstancedMesh(geometry, material, items.length);
      items.forEach(([tx, col], j) => {
        m.setMatrixAt(j, tx);
        if (col) m.setColorAt(j, new T.Color(col));
      });
      m.castShadow = geometry !== face;
      m.receiveShadow = true;
      m.computeBoundingSphere();
      parent.add(m);
    }
    return { group, detail };
  }
  const wire = new T.LineBasicMaterial({ color: 0x343538 });
  let prev = -1,
    shadow = -100;
  return (s, renderer) => {
    const index = Math.floor((s % total) / len);
    if (prev !== index) {
      prev = index;
      for (let i = 0; i < count; i++) {
        let d = (i - index + count) % count;
        if (d > count / 2) d -= count;
        if (d >= -2 && d <= 4) {
          if (!sectors[i]) sectors[i] = build(i);
          const { group, detail } = sectors[i];
          if (!group.parent) scene.add(group);
          detail.visible = d >= -1 && d <= 1;
        } else sectors[i]?.group.removeFromParent();
      }
    }
    if (Math.abs(s - shadow) > 11) {
      shadow = s;
      const [x, z] = path(s + 9);
      sun.position.set(x + 25, 32, z + 14);
      sun.target.position.set(x, 0, z);
      renderer.shadowMap.needsUpdate = true;
      sun.shadow.needsUpdate = true;
    }
  };
}
