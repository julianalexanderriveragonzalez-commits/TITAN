import { mount } from "./rider.mjs";
import * as T from "three/webgpu";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { KTX2Loader } from "three/addons/loaders/KTX2Loader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import { advance, path, total } from "./fisica.mjs";
import { mat, barrio } from "./barrio.mjs";
const $ = (id) => document.getElementById(id),
  V = T.Vector3;
function cycle() {
  const bike = new T.Group(),
    rubber = mat(0x171922),
    red = mat(0xff5221),
    silver = mat(0x9ea9ab),
    wheels = [];
  function bar(a, b, m, width = 0.027, parent = bike) {
    const p = new V(...a),
      q = new V(...b),
      o = new T.Mesh(
        new T.CylinderGeometry(width, width, p.distanceTo(q), 7),
        m,
      );
    o.position.lerpVectors(p, q, 0.5);
    o.quaternion.setFromUnitVectors(new V(0, 1, 0), q.sub(p).normalize());
    parent.add(o);
  }
  const A = [0, 0.35, -0.56],
    B = [0, 0.32, 0],
    C = [0, 0.97, -0.18],
    D = [0, 0.95, 0.37],
    E = [0, 0.35, 0.56];
  for (const [a, b] of [
    [A, B],
    [A, C],
    [B, C],
    [B, D],
    [C, D],
    [D, E],
  ])
    bar(a, b, red);
  bar([-0.29, 1, 0.36], [0.29, 1, 0.36], rubber);
  bar([0, 0.98, -0.31], [0, 0.98, -0.09], rubber, 0.065);
  for (const z of [-0.56, 0.56]) {
    let w = new T.Group();
    w.position.set(0, 0.35, z);
    bike.add(w);
    wheels.push(w);
    const tire = new T.Mesh(new T.TorusGeometry(0.315, 0.034, 6, 28), rubber);
    tire.rotation.y = Math.PI / 2;
    w.add(tire);
    for (let i = 0; i < 6; i++) {
      const y = 0.31 * Math.cos((i * Math.PI) / 6),
        u = 0.31 * Math.sin((i * Math.PI) / 6);
      bar([0, y, u], [0, -y, -u], silver, 0.006, w);
    }
  }
  return { bike, wheels, red };
}
export async function start() {
  let renderer = new T.WebGPURenderer({
    antialias: true,
    forceWebGL: location.search.includes("gl=1"),
  });
  await renderer.init();
  const api = renderer.backend.isWebGPUBackend ? "WebGPU" : "WebGL 2";
  document.body.prepend(renderer.domElement);
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(61, 1, 0.085, 340);
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.01;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  let ratio = Math.min(1.25, Math.max(1, devicePixelRatio));
  function size() {
    renderer.setPixelRatio(ratio);
    renderer.setSize(innerWidth, innerHeight);
    cam.aspect = innerWidth / innerHeight;
    cam.updateProjectionMatrix();
  }
  size();
  addEventListener("resize", size);
  const draco = new DRACOLoader()
    .setDecoderPath("./motor15/")
    .setWorkerLimit(1);
  const ktx = new KTX2Loader()
    .setTranscoderPath("./motor15/")
    .setWorkerLimit(1)
    .detectSupport(renderer);
  const gltf = new GLTFLoader()
    .setDRACOLoader(draco)
    .setMeshoptDecoder(MeshoptDecoder)
    .setKTX2Loader(ktx);
  const photo = new T.TextureLoader(),
    base = "/static/modelos/";
  const [hdr, car, human, tree, road, ...photos] = await Promise.all([
    new HDRLoader().loadAsync(base + "venice_256.hdr"),
    gltf.loadAsync(base + "autos/auto.glb?v=17"),
    gltf.loadAsync(base + "personas/protagonista.glb?v=17"),
    gltf.loadAsync(base + "arboles/arbol_jl.glb"),
    ktx.loadAsync("asfalto34.ktx2"),
    ...["frente", "kikes", "altacava", "turquesa", "obra"].map((n) =>
      photo.loadAsync("/static/texturas/" + n + ".webp"),
    ),
  ]);
  draco.dispose();
  ktx.dispose();
  for (const tex of [road, ...photos]) {
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = renderer.getMaxAnisotropy();
  }
  road.wrapS = road.wrapT = T.RepeatWrapping;
  hdr.mapping = T.EquirectangularReflectionMapping;
  scene.environment = hdr;
  scene.environmentIntensity = 0.42;
  const update = barrio(scene, photos, road, tree.scene);
  const player = new T.Group(),
    auto = car.scene,
    { bike, wheels, red } = cycle(),
    paints = [red],
    tires = [];
  auto.traverse((m) => {
    if (/^wheel_[FR][LR]$/.test(m.name)) tires.push(m);
    if (!m.isMesh) return;
    const a = m.material;
    if (a.name === "paint") paints.push(a);
    if (a.transmission) {
      a.transmission = 0;
      a.transparent = true;
      a.opacity = 0.56;
      a.color.set(0x274357);
    }
  });
  function walker() {
    const root = clone(human.scene),
      bounds = new T.Box3().setFromObject(root),
      scale = 1.72 / (bounds.max.y - bounds.min.y);
    root.scale.multiplyScalar(scale);
    root.position.y = -bounds.min.y * scale;
    const mix = new T.AnimationMixer(root),
      walk = mix.clipAction(human.animations.find((c) => c.name === "walk"));
    walk.play();
    return { root, mix };
  }
  const rider = walker().root,
    pedal = mount(rider);
  bike.add(rider);
  pedal(0);
  const avatar = walker(),
    people = [
      { s: 46, x: 2.3 },
      { s: 112, x: -2 },
      { s: 278, x: 2.5 },
      { s: 385, x: -2.7 },
    ].map((item) => ({ ...item, ...walker() }));
  for (const person of people) scene.add(person.root);
  const modes = [auto, bike, avatar.root];
  player.add(...modes);
  scene.add(player);
  const p = { s: 4, x: 1.64, v: 0, y: 0, vy: 0, steer: 0, lean: 0, pitch: 0 },
    keys = {};
  let mode = 0,
    paint = 0,
    snap = true;
  const shadow = new T.Mesh(
    new T.CircleGeometry(1, 24),
    new T.MeshBasicMaterial({
      color: 0x171924,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  scene.add(shadow);
  function select(i) {
    mode = i;
    p.v = 0;
    p.x = T.MathUtils.clamp(p.x, -3, 3);
    snap = true;
    modes.forEach((m, j) => {
      m.visible = i === j;
      document
        .querySelectorAll("nav button")
        [j].classList.toggle("active", i === j);
    });
    $("go").textContent = ["Gas", "Pedal", "Caminar"][i];
    $("rear").hidden = i === 2;
    $("paint").hidden = i === 2;
    shadow.scale.set(i === 0 ? 1.14 : 0.33, [2.34, 0.9, 0.36][i], 1);
  }
  modes.forEach(
    (_, i) =>
      (document.querySelectorAll("nav button")[i].onclick = () => select(i)),
  );
  select(0);
  $("paint").onclick = () => {
    paint = (paint + 1) % 5;
    paints.forEach((m) =>
      m.color.set([0xe89e19, 0x198a9d, 0xbd2822, 0xeee8dc, 0x263049][paint]),
    );
  };
  $("paint").click();
  $("stats").onclick = () => {
    $("metrics").hidden = !$("metrics").hidden;
  };
  for (const id of ["left", "right", "front", "rear", "go"]) {
    const el = $(id);
    el.onpointerdown = (e) => {
      el.setPointerCapture(e.pointerId);
      keys[id] = true;
      el.classList.add("on");
    };
    el.onlostpointercapture =
      el.onpointercancel =
      el.onpointerup =
        () => {
          keys[id] = false;
          el.classList.remove("on");
        };
  }
  const bindings = {
    ArrowUp: "go",
    ArrowLeft: "left",
    ArrowRight: "right",
    ArrowDown: "front",
    Space: "rear",
    KeyW: "go",
    KeyA: "left",
    KeyD: "right",
    KeyS: "front",
  };
  onkeydown = onkeyup = (e) => {
    if (bindings[e.code]) {
      e.preventDefault();
      keys[bindings[e.code]] = e.type === "keydown";
    }
  };
  onblur = () => {
    for (const id in keys) $(id).onpointerup();
  };
  const eye = new V(),
    target = new V(),
    aim = new V();
  let last = 0,
    since = 0,
    frames = 0,
    mark = 0;
  function frame(now) {
    if (document.hidden) {
      last = 0;
      return;
    }
    if (!last) {
      since = last = now;
      frames = 0;
    }
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    for (let left = dt; left > 0; left -= 1 / 90)
      advance(p, Math.min(1 / 90, left), keys, mode, people);
    update(p.s, renderer);
    const [x, z, a] = path(p.s, p.x);
    player.position.set(x, p.y + 0.015, z);
    player.rotation.set(p.pitch, Math.PI - a - 0.13 * p.steer, p.lean, "YXZ");
    shadow.position.set(x, Math.abs(p.x) > 4.4 ? 0.14 : 0.024, z);
    shadow.rotation.z = -a;
    if (mode === 0)
      for (const w of tires)
        w.rotateX(((p.v * dt) / 0.334) * (w.name.endsWith("R") ? -1 : 1));
    if (mode === 1) pedal(p.v * dt * 1.42);
    if (mode === 1) for (const w of wheels) w.rotation.x += (p.v * dt) / 0.35;
    if (mode === 2) avatar.mix.update((dt * p.v) / 1.6);
    for (const h of people) {
      h.s = (h.s + dt * 1.12) % total;
      const [px, pz, b] = path(h.s, h.x);
      h.root.visible = Math.hypot(px - x, pz - z) < 43;
      if (h.root.visible) {
        h.root.position.set(px, 0, pz);
        h.root.rotation.y = Math.PI - b;
        h.mix.update(dt * 0.78);
      }
    }
    const [ex, ez] = path(
        p.s - [7.7, 5.1, 4.25][mode],
        p.x * 0.93 + (mode === 1 ? 1.18 : 0),
      ),
      [tx, tz] = path(p.s + 4 + p.v * 0.13, p.x);
    eye.set(ex, [3.02, 2.16, 2.03][mode] + p.y * 0.25, ez);
    aim.set(tx, 1.12, tz);
    cam.position.lerp(eye, snap ? 1 : 1 - Math.exp(-8 * dt));
    target.lerp(aim, snap ? 1 : 1 - Math.exp(-10 * dt));
    cam.lookAt(target);
    snap = false;
    renderer.render(scene, cam);
    if (!$("status").hidden) {
      $("status").hidden = true;
      last = 0;
      return;
    }
    frames++;
    if (now - mark > 180) {
      mark = now;
      $("speed").textContent = Math.round(p.v * 3.6) + " km/h";
      $("lap").textContent =
        "Vuelta " +
        (1 + Math.floor(p.s / total)) +
        " · " +
        Math.floor(p.s % total) +
        " m";
    }
    if (now - since >= 2000) {
      const fps = Math.round((1000 * (frames - 1)) / (now - since));
      $("fps").textContent =
        api + " · " + fps + " FPS · " + ratio.toFixed(2) + "×";
      window.jlSample?.(fps, api, ratio);
      $("metrics").textContent =
        "Three.js r188 · " +
        renderer.domElement.width +
        " × " +
        renderer.domElement.height +
        "\n" +
        renderer.info.render.drawCalls +
        " llamadas · " +
        renderer.info.memory.textures +
        " texturas\n" +
        (window.jlSummary?.() || "");
      const next = Math.min(
        1.25,
        Math.max(1, ratio + (fps < 50 ? -0.1 : fps > 57 ? 0.05 : 0)),
      );
      if (next !== ratio) {
        ratio = next;
        size();
      }
      frames = 1;
      since = now;
    }
  }
  document.addEventListener("visibilitychange", () => {
    last = 0;
    onblur();
  });
  addEventListener(
    "pagehide",
    (e) => {
      if (e.persisted) return;
      renderer.setAnimationLoop(null);
      const all = new Set([hdr]);
      scene.traverse((o) => {
        if (o.geometry) all.add(o.geometry);
        if (o.material) {
          all.add(o.material);
          for (const v of Object.values(o.material))
            if (v?.isTexture) all.add(v);
        }
        if (o.isInstancedMesh) o.dispose();
      });
      all.forEach((o) => o.dispose());
      renderer.dispose();
    },
    { once: true },
  );
  await renderer.setAnimationLoop(frame);
}
