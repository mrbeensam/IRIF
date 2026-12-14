// IRIF intro: real-time 3D robot arm (Three.js).
// Build: `npm run build` in tools/arm3d -> assets/js/arm3d.min.js
//
// The model is built from primitives to match the old photo (white body, yellow
// trim, chrome joints) and sits in the same box on the page. The round pedestal never
// moves; the turret, shoulder, elbow, wrist and gripper run a pick-and-place loop.
// The photo <img> stays visible until the first 3D frame is drawn, and stays for good
// if WebGL is unavailable.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const intro = document.querySelector(".intro");
const photo = intro && intro.querySelector(".intro-arm");
if (photo) start();

function start() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.createElement("canvas");
  canvas.className = "intro-arm intro-arm-rig";
  canvas.setAttribute("aria-hidden", "true");

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  } catch (e) {
    return; // no WebGL: keep the photo
  }
  photo.after(canvas);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.75;

  // ---- lights ---------------------------------------------------------------
  const key = new THREE.DirectionalLight(0xffffff, 2.0);
  key.position.set(0.5, 12, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -5; key.shadow.camera.right = 6;
  key.shadow.camera.top = 7; key.shadow.camera.bottom = -4;
  key.shadow.camera.near = 1; key.shadow.camera.far = 30;
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
  key.shadow.radius = 4;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xfff3d6, 0.9);
  rim.position.set(6, 4, -5);
  scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xd8d2c4, 0.55));

  // ---- materials ------------------------------------------------------------
  const M = {
    white: new THREE.MeshPhysicalMaterial({ color: 0xebe6dc, roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.28 }),
    yellow: new THREE.MeshPhysicalMaterial({ color: 0xf0b400, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.15 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xe2e4e8, metalness: 1, roughness: 0.14 }),
    steel: new THREE.MeshStandardMaterial({ color: 0xb8bcc2, metalness: 1, roughness: 0.3 }),
    black: new THREE.MeshStandardMaterial({ color: 0x18191b, metalness: 0.25, roughness: 0.42 }),
    rubber: new THREE.MeshStandardMaterial({ color: 0x121212, roughness: 0.75 }),
    slot: new THREE.MeshStandardMaterial({ color: 0x8d9198, metalness: 0.9, roughness: 0.35 }),
  };

  // ---- geometry helpers -----------------------------------------------------
  // Cylinder with rounded rims (lathe), axis along y.
  const roundCyl = (r, h, b = Math.min(0.04, r * 0.3, h * 0.3), seg = 64) => {
    const pts = [new THREE.Vector2(0, -h / 2), new THREE.Vector2(r - b, -h / 2)];
    for (let i = 1; i <= 6; i++) {
      const a = -Math.PI / 2 + (i / 6) * (Math.PI / 2);
      pts.push(new THREE.Vector2(r - b + Math.cos(a) * b, -h / 2 + b + Math.sin(a) * b));
    }
    for (let i = 0; i <= 6; i++) {
      const a = (i / 6) * (Math.PI / 2);
      pts.push(new THREE.Vector2(r - b + Math.cos(a) * b, h / 2 - b + Math.sin(a) * b));
    }
    pts.push(new THREE.Vector2(0, h / 2));
    return new THREE.LatheGeometry(pts, seg);
  };
  const mesh = (geo, mat, parent, pos, rot) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true; m.receiveShadow = true;
    if (pos) m.position.set(...pos);
    if (rot) m.rotation.set(...rot);
    if (parent) parent.add(m);
    return m;
  };
  const AXIS_Z = [Math.PI / 2, 0, 0];   // lathe y-axis -> z
  const AXIS_X = [0, 0, Math.PI / 2];   // lathe y-axis -> x
  const box = (w, h, d, r = 0.04) => new RoundedBoxGeometry(w, h, d, 3, r);
  const boltGeo = roundCyl(0.035, 0.03, 0.01, 12);
  const bolts = (parent, n, r, z, phase = 0) => {
    for (let i = 0; i < n; i++) {
      const a = phase + (i / n) * Math.PI * 2;
      mesh(boltGeo, M.steel, parent, [Math.cos(a) * r, Math.sin(a) * r, z], AXIS_Z);
    }
  };

  const D = (deg) => deg * Math.PI / 180;

  // ---- pedestal (static) ----------------------------------------------------
  const arm = new THREE.Group();
  scene.add(arm);
  mesh(roundCyl(1.38, 0.4, 0.06, 96), M.chrome, arm, [0, 0.2, 0]);
  mesh(roundCyl(1.24, 0.28, 0.05, 96), M.yellow, arm, [0, 0.54, 0]);
  mesh(roundCyl(1.02, 0.18, 0.04, 96), M.steel, arm, [0, 0.77, 0]);
  mesh(roundCyl(0.9, 0.08, 0.02, 96), M.black, arm, [0, 0.89, 0]);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    mesh(boltGeo, M.steel, arm, [Math.cos(a) * 1.28, 0.415, Math.sin(a) * 1.28]);
    if (i % 2 === 0) mesh(boltGeo, M.steel, arm, [Math.cos(a) * 0.95, 0.875, Math.sin(a) * 0.95]);
  }

  // ---- turret (yaws on the pedestal) -----------------------------------------
  const turret = new THREE.Group();
  turret.position.set(0, 0.93, 0);
  arm.add(turret);
  const pillarShape = new THREE.Shape();
  pillarShape.moveTo(-0.62, 0); pillarShape.lineTo(0.66, 0); pillarShape.lineTo(0.14, 1.28);
  pillarShape.lineTo(-0.44, 1.5); pillarShape.lineTo(-0.9, 1.2); pillarShape.lineTo(-0.62, 0);
  const pillarGeo = new THREE.ExtrudeGeometry(pillarShape, {
    depth: 0.6, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.07, bevelSegments: 4, curveSegments: 8,
  });
  pillarGeo.translate(0, 0, -0.3);
  mesh(pillarGeo, M.white, turret);
  const insetShape = new THREE.Shape();
  insetShape.moveTo(-0.34, 0.2); insetShape.lineTo(-0.14, 0.2); insetShape.lineTo(-0.2, 0.72);
  insetShape.lineTo(-0.44, 0.8); insetShape.lineTo(-0.34, 0.2);
  const insetGeo = new THREE.ExtrudeGeometry(insetShape, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.012, bevelSegments: 2 });
  mesh(insetGeo, M.yellow, turret, [0, 0, 0.37]);
  mesh(box(0.42, 0.5, 0.02, 0.01), M.white, turret, [0.12, 0.62, 0.375], [0, 0, D(-22)]);
  [[-0.55, 0.38], [0.42, 0.38], [-0.55, -0.38], [0.42, -0.38]].forEach(([x, z]) => {
    mesh(box(0.2, 0.18, 0.18, 0.03), M.white, turret, [x, 0.06, z]);
    mesh(boltGeo, M.steel, turret, [x, 0.1, z + 0.095], AXIS_Z);
  });
  mesh(roundCyl(0.13, 0.28, 0.03, 24), M.black, turret, [-0.72, 0.1, -0.12]);   // cable gland

  // ---- shoulder + upper arm -------------------------------------------------
  const shoulder = new THREE.Group();
  shoulder.position.set(-0.34, 1.35, 0);
  turret.add(shoulder);
  mesh(roundCyl(0.66, 0.8, 0.07, 96), M.white, shoulder, null, AXIS_Z);
  mesh(roundCyl(0.52, 0.1, 0.03, 96), M.black, shoulder, [0, 0, 0.41], AXIS_Z);
  mesh(roundCyl(0.52, 0.1, 0.03, 96), M.black, shoulder, [0, 0, -0.41], AXIS_Z);
  mesh(roundCyl(0.33, 0.06, 0.02, 96), M.yellow, shoulder, [0, 0, 0.47], AXIS_Z);
  mesh(roundCyl(0.25, 0.08, 0.04, 96), M.chrome, shoulder, [0, 0, 0.5], AXIS_Z);
  bolts(shoulder, 6, 0.43, 0.47, 0.3);

  const link = new THREE.Group();
  link.rotation.z = D(56.7);
  shoulder.add(link);
  const LINK = 2.77;
  mesh(box(LINK - 0.2, 0.54, 0.5, 0.1), M.white, link, [LINK / 2 - 0.05, 0, 0]);
  mesh(box(1.75, 0.13, 0.04, 0.02), M.yellow, link, [1.4, -0.06, 0.26]);
  mesh(box(1.75, 0.13, 0.04, 0.02), M.yellow, link, [1.4, -0.06, -0.26]);
  [0.75, 1.3, 1.9].forEach((x) => mesh(boltGeo, M.steel, link, [x, 0.17, 0.255], AXIS_Z));
  mesh(roundCyl(0.11, 0.24, 0.03, 24), M.black, link, [2.5, 0.42, -0.08], AXIS_X);   // cable connector

  // ---- elbow + forearm ------------------------------------------------------
  const elbow = new THREE.Group();
  elbow.position.set(LINK, 0, 0);
  link.add(elbow);
  const ELBOW_REST = D(-92.1);
  mesh(roundCyl(0.47, 0.56, 0.06, 96), M.yellow, elbow, null, AXIS_Z);
  mesh(roundCyl(0.49, 0.36, 0.03, 96), M.black, elbow, null, AXIS_Z);
  mesh(roundCyl(0.25, 0.05, 0.02, 64), M.black, elbow, [0, 0, 0.29], AXIS_Z);
  mesh(roundCyl(0.2, 0.07, 0.035, 64), M.chrome, elbow, [0, 0, 0.31], AXIS_Z);
  bolts(elbow, 8, 0.38, 0.285, 0.2);

  const fore = new THREE.Group();
  elbow.add(fore);
  mesh(roundCyl(0.27, 0.14, 0.03, 48), M.black, fore, [0.52, 0, 0], AXIS_X);
  const foreGeo = new THREE.CylinderGeometry(0.21, 0.25, 1.0, 64, 1, false);
  mesh(foreGeo, M.chrome, fore, [1.08, 0, 0], AXIS_X);
  mesh(box(0.62, 0.09, 0.05, 0.02), M.slot, fore, [1.02, 0.04, 0.21]);

  // ---- wrist + gripper ------------------------------------------------------
  const wrist = new THREE.Group();
  wrist.position.set(1.6, 0, 0);
  fore.add(wrist);
  const WRIST_REST = D(-22);
  mesh(roundCyl(0.2, 0.12, 0.02, 48), M.black, wrist, [0.04, 0, 0], AXIS_X);
  mesh(roundCyl(0.235, 0.07, 0.025, 48), M.yellow, wrist, [0.14, 0, 0], AXIS_X);
  mesh(roundCyl(0.2, 0.18, 0.02, 48), M.steel, wrist, [0.28, 0, 0], AXIS_X);
  mesh(roundCyl(0.18, 0.08, 0.02, 48), M.black, wrist, [0.41, 0, 0], AXIS_X);

  const roll = new THREE.Group();
  roll.position.set(0.46, 0, 0);
  wrist.add(roll);
  mesh(box(0.32, 0.56, 0.38, 0.05), M.yellow, roll, [0.15, 0, 0]);
  bolts(roll, 4, 0.14, 0.195, Math.PI / 4);
  roll.children.slice(-4).forEach((b) => { b.position.x += 0.15; });

  const fingers = [1, -1].map((side) => {
    const hinge = new THREE.Group();
    hinge.position.set(0.27, 0.2 * side, 0);
    hinge.scale.y = side;                     // mirror the right finger
    roll.add(hinge);
    const seg1 = new THREE.Group(); seg1.rotation.z = D(38); hinge.add(seg1);
    mesh(box(0.44, 0.19, 0.22, 0.05), M.steel, seg1, [0.19, 0, 0]);
    mesh(boltGeo, M.chrome, seg1, [0.03, 0, 0.115], AXIS_Z);
    const seg2 = new THREE.Group(); seg2.position.set(0.38, 0, 0); seg2.rotation.z = D(-68); seg1.add(seg2);
    mesh(box(0.44, 0.17, 0.2, 0.05), M.steel, seg2, [0.2, 0, 0]);
    mesh(box(0.26, 0.07, 0.19, 0.02), M.rubber, seg2, [0.28, -0.1, 0]);
    return hinge;
  });

  // ---- cable (rebuilt each frame between the turret and the upper arm) --------
  const ribs = document.createElement("canvas");
  ribs.width = 8; ribs.height = 64;
  const rc = ribs.getContext("2d");
  for (let y = 0; y < 64; y++) { const v = 128 + 127 * Math.cos((y / 64) * Math.PI * 2); rc.fillStyle = `rgb(${v},${v},${v})`; rc.fillRect(0, y, 8, 1); }
  const ribTex = new THREE.CanvasTexture(ribs);
  ribTex.wrapS = ribTex.wrapT = THREE.RepeatWrapping;
  ribTex.repeat.set(1, 1);
  ribTex.rotation = Math.PI / 2;
  const hoseMat = new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.55, metalness: 0.2, bumpMap: ribTex, bumpScale: 2.5 });
  const hose = mesh(new THREE.BufferGeometry(), hoseMat, arm);
  const V = (o, x, y, z) => o.localToWorld(new THREE.Vector3(x, y, z));
  function updateHose() {
    arm.updateMatrixWorld(true);
    const pts = [
      V(turret, -0.72, 0.22, -0.12), V(turret, -0.98, 0.55, -0.18), V(turret, -1.3, 1.3, -0.22),
      V(link, 0.55, 0.9, -0.2), V(link, 1.55, 0.66, -0.18), V(link, 2.25, 0.52, -0.12), V(link, 2.4, 0.43, -0.08),
    ].map((p) => arm.worldToLocal(p));
    const curve = new THREE.CatmullRomCurve3(pts, false, "centripetal");
    const len = curve.getLength();
    hose.geometry.dispose();
    hose.geometry = new THREE.TubeGeometry(curve, 120, 0.075, 12, false);
    ribTex.repeat.set(len * 22, 1);
  }

  // ---- floor: soft contact shadow + the two guide rings ------------------------
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: 0.12 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
  scene.add(floor);
  const blob = document.createElement("canvas");
  blob.width = blob.height = 128;
  const bc = blob.getContext("2d");
  const grad = bc.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(40,36,30,0.55)"); grad.addColorStop(0.6, "rgba(40,36,30,0.18)"); grad.addColorStop(1, "rgba(40,36,30,0)");
  bc.fillStyle = grad; bc.fillRect(0, 0, 128, 128);
  const ao = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(blob), transparent: true, depthWrite: false }));
  ao.rotation.x = -Math.PI / 2; ao.position.y = 0.002;
  scene.add(ao);
  const ring = (r1, r2, color, opacity) => {
    const m = new THREE.Mesh(new THREE.RingGeometry(r1, r2, 128),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.y = 0.004;
    scene.add(m);
  };
  ring(1.72, 1.79, 0xefc820, 1);
  ring(2.18, 2.205, 0x8a8680, 0.7);

  // ---- camera ---------------------------------------------------------------
  // Frames the same area as the old photo box (see .intro-arm-rig in styles.css).
  const DIST = 18;
  const camera = new THREE.PerspectiveCamera(2 * Math.atan(3.19 / DIST) * 180 / Math.PI, 1, 0.1, 100);
  const center = new THREE.Vector3(1.12, 2.53, 0);

  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(() => { size(); frame(performance.now()); }).observe(canvas);
  size();

  // ---- input ----------------------------------------------------------------
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  intro.addEventListener("pointermove", (e) => {
    const r = intro.getBoundingClientRect();
    mouse.tx = (e.clientX - r.left) / r.width - 0.5;
    mouse.ty = (e.clientY - r.top) / r.height - 0.5;
  });
  intro.addEventListener("pointerleave", () => { mouse.tx = mouse.ty = 0; });

  // ---- motion ---------------------------------------------------------------
  // Pick on the left, carry, place on the right, return. [phase, yaw, reach, grip]
  const KEYS = [
    [0.00, -14, 0, 0], [0.12, -14, 1, 0], [0.20, -14, 1, 1], [0.32, -14, 0, 1],
    [0.50, 16, 0, 1], [0.60, 16, 1, 1], [0.67, 16, 1, 0], [0.78, 16, 0, 0], [1.00, -14, 0, 0],
  ];
  const smooth = (t) => t * t * (3 - 2 * t);
  const sample = (p) => {
    for (let i = 0; i < KEYS.length - 1; i++) {
      const a = KEYS[i], b = KEYS[i + 1];
      if (p >= a[0] && p <= b[0]) {
        const t = smooth((p - a[0]) / (b[0] - a[0]));
        return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t];
      }
    }
    return [KEYS[0][1], 0, 0];
  };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const PERIOD = 9;
  const t0 = performance.now();
  let first = true, visible = true;

  function frame(now) {
    const s = (now - t0) / 1000;
    const live = reduced ? 0 : 1;
    const enter = reduced ? 1 : smooth(clamp(s / 1.6));
    mouse.x += (mouse.tx - mouse.x) * 0.05; mouse.y += (mouse.ty - mouse.y) * 0.05;
    const sp = clamp(window.scrollY / (intro.offsetHeight * 0.8));

    const [yaw, reach, grip] = reduced ? [-8, 0, 0] : sample((s / PERIOD) % 1);
    const idle = Math.sin(s * 1.1) * live;
    turret.rotation.y = D(yaw * enter);
    shoulder.rotation.z = D((-4.5 * reach + idle * 0.6) * enter + sp * 8);
    elbow.rotation.z = ELBOW_REST + D((-8 * reach + Math.sin(s * 0.8) * 1.2 * live) * enter + sp * 16);
    wrist.rotation.z = WRIST_REST + D((6 * reach + idle * 2) * enter);
    roll.rotation.x = D((Math.sin(s * 0.7) * 18 + (yaw > 0 ? 10 : -10)) * live * enter);
    const open = D(14 - 16 * grip);
    fingers.forEach((f) => { f.rotation.z = open; });
    updateHose();

    camera.position.set(center.x + 1.2 + mouse.x * 3 * live, center.y + 0.9 - mouse.y * 1.6 * live, DIST);
    camera.lookAt(center.x, center.y - 0.1, 0);
    renderer.render(scene, camera);

    if (first) {
      first = false;
      photo.classList.add("is-rigged");
      intro.classList.add("arm-3d");
    }
  }

  const loop = (now) => { if (visible) frame(now); requestAnimationFrame(loop); };
  if (reduced) {
    frame(performance.now());
  } else {
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(intro);
    requestAnimationFrame(loop);
  }
}
