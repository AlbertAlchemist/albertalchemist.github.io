/* ---------------------------------------------------------------------
 *  Hero scene: a studio-lit robot arm stacking blocks, with the three
 *  SELA-TTT semantic signals (subtask / goal progress / skill optimality)
 *  driven live by the task state.
 * ------------------------------------------------------------------- */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const canvas = document.getElementById("robot");
const hero = document.getElementById("hero");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

let renderer;
try {
  // transparent canvas: the light studio backdrop is plain CSS behind it
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
} catch (e) {
  hero.classList.add("no-webgl");
  throw e;
}
renderer.setClearColor(0x000000, 0);
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.55;

const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 30);

/* ---------- lights ---------- */
const key = new THREE.DirectionalLight(0xffffff, 2.4);
key.position.set(1.6, 3.2, 1.4);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.camera.left = -1.2; key.shadow.camera.right = 1.2;
key.shadow.camera.top = 1.2; key.shadow.camera.bottom = -1.2;
key.shadow.camera.near = 0.5; key.shadow.camera.far = 8;
key.shadow.radius = 6; key.shadow.bias = -0.0004;
scene.add(key);
const rim = new THREE.DirectionalLight(0x9fc4ff, 1.6);
rim.position.set(-2.4, 1.6, -2.2);
scene.add(rim);

/* ---------- materials ---------- */
const M = {
  shell: new THREE.MeshPhysicalMaterial({ color: 0xf4f4f2, roughness: 0.26, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.12 }),
  graphite: new THREE.MeshPhysicalMaterial({ color: 0x1a1a1e, roughness: 0.32, metalness: 0.75, clearcoat: 0.5, clearcoatRoughness: 0.2 }),
  steel: new THREE.MeshPhysicalMaterial({ color: 0xb9bcc4, roughness: 0.18, metalness: 1 }),
  led: new THREE.MeshStandardMaterial({ color: 0xfc3d21, emissive: 0xfc3d21, emissiveIntensity: 2.2 }),
  // invisible floor that only catches the soft shadow
  floor: new THREE.ShadowMaterial({ color: 0x1a1d24, opacity: 0.24 }),
};
const blockMats = [
  new THREE.MeshPhysicalMaterial({ color: 0xfc3d21, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08 }),
  new THREE.MeshPhysicalMaterial({ color: 0xf2f2f0, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08 }),
  new THREE.MeshPhysicalMaterial({ color: 0x2b2d33, roughness: 0.25, metalness: 0.4, clearcoat: 1, clearcoatRoughness: 0.1 }),
];

/* ---------- floor ---------- */
const floor = new THREE.Mesh(new THREE.CircleGeometry(6, 96), M.floor);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

/* ---------- robot ---------- */
const S_Y = 0.30, L1 = 0.42, L2 = 0.38, LW = 0.15;
const shadowAll = o => o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } });
const cyl = (r, h, mat, seg = 64) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat);
const jointZ = (r, d, mat) => { const m = cyl(r, d, mat); m.rotation.x = Math.PI / 2; return m; };
const linkX = (r, len, mat) => {
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 12, 48), mat);
  m.rotation.z = -Math.PI / 2; m.position.x = len / 2; return m;
};

const robot = new THREE.Group();
scene.add(robot);
// pedestal
const base = cyl(0.17, 0.05, M.graphite); base.position.y = 0.025; robot.add(base);
const ring = new THREE.Mesh(new THREE.TorusGeometry(0.172, 0.004, 12, 96), M.led);
ring.rotation.x = Math.PI / 2; ring.position.y = 0.05; robot.add(ring);
const yaw = new THREE.Group(); yaw.position.y = 0.05; robot.add(yaw);
const turret = cyl(0.115, 0.2, M.shell); turret.position.y = 0.1; yaw.add(turret);
const turretCap = cyl(0.118, 0.02, M.graphite); turretCap.position.y = 0.205; yaw.add(turretCap);

const shoulder = new THREE.Group(); shoulder.position.y = S_Y - 0.05; yaw.add(shoulder);
shoulder.add(jointZ(0.082, 0.17, M.graphite));
const sCap1 = jointZ(0.05, 0.176, M.steel); shoulder.add(sCap1);
shoulder.add(linkX(0.058, L1, M.shell));

const elbow = new THREE.Group(); elbow.position.x = L1; shoulder.add(elbow);
elbow.add(jointZ(0.07, 0.15, M.graphite));
const eLed = new THREE.Mesh(new THREE.TorusGeometry(0.071, 0.0035, 10, 64), M.led);
eLed.position.z = 0.076; elbow.add(eLed);
elbow.add(linkX(0.048, L2, M.shell));

const wrist = new THREE.Group(); wrist.position.x = L2; elbow.add(wrist);
wrist.add(jointZ(0.055, 0.12, M.graphite));
const wl = linkX(0.036, LW * 0.55, M.shell); wrist.add(wl);
const flange = cyl(0.045, 0.02, M.steel); flange.rotation.z = Math.PI / 2; flange.position.x = LW * 0.62; wrist.add(flange);
const palm = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.05, 0.11), M.graphite); palm.position.x = LW * 0.7; wrist.add(palm);
const fingerGeo = new THREE.BoxGeometry(0.075, 0.028, 0.012);
const fA = new THREE.Mesh(fingerGeo, M.steel), fB = new THREE.Mesh(fingerGeo, M.steel);
fA.position.x = fB.position.x = LW * 0.7 + 0.045;
wrist.add(fA, fB);
const tip = new THREE.Object3D(); tip.position.x = LW + 0.02; wrist.add(tip);
shadowAll(robot);

/* ---------- blocks + target pad ---------- */
const BS = 0.072;
const blockGeo = new THREE.BoxGeometry(BS, BS, BS);
const home = [
  new THREE.Vector3(0.50, BS / 2, -0.12),
  new THREE.Vector3(0.36, BS / 2, -0.42),
  new THREE.Vector3(0.58, BS / 2, 0.16),
];
const blocks = home.map((p, i) => {
  const b = new THREE.Mesh(blockGeo, blockMats[i]);
  b.position.copy(p); b.castShadow = b.receiveShadow = true; scene.add(b); return b;
});
const T = new THREE.Vector3(0.12, 0, 0.56);
const pad = new THREE.Mesh(new THREE.RingGeometry(0.07, 0.074, 64), new THREE.MeshBasicMaterial({ color: 0xfc3d21, transparent: true, opacity: 0.9 }));
pad.rotation.x = -Math.PI / 2; pad.position.set(T.x, 0.001, T.z); scene.add(pad);
const pad2 = new THREE.Mesh(new THREE.RingGeometry(0.1, 0.101, 64), new THREE.MeshBasicMaterial({ color: 0xfc3d21, transparent: true, opacity: 0.35 }));
pad2.rotation.x = -Math.PI / 2; pad2.position.set(T.x, 0.001, T.z); scene.add(pad2);

/* ---------- IK: tip position (gripper pointing down) ---------- */
function solve(p, open) {
  const wx = p.x, wy = p.y + LW + 0.02, wz = p.z;
  yaw.rotation.y = -Math.atan2(wz, wx);
  const r = Math.hypot(wx, wz), h = wy - S_Y;
  let d = Math.hypot(r, h);
  d = Math.min(d, L1 + L2 - 1e-4);
  const c2 = THREE.MathUtils.clamp((d * d - L1 * L1 - L2 * L2) / (2 * L1 * L2), -1, 1);
  const q2 = Math.acos(c2);
  const a1 = Math.atan2(h, r) + Math.atan2(L2 * Math.sin(q2), L1 + L2 * Math.cos(q2));
  const a2 = a1 - q2;
  shoulder.rotation.z = a1;
  elbow.rotation.z = a2 - a1;
  wrist.rotation.z = -Math.PI / 2 - a2;
  const g = THREE.MathUtils.lerp(BS / 2 + 0.002, BS / 2 + 0.03, open);
  fA.position.z = g + 0.006; fB.position.z = -g - 0.006;
}

/* ---------- task script ---------- */
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const HOME = V(0.36, 0.42, 0.06);
const LIFT = 0.2;
const steps = [];   // {to, open, dur, carry, label, task, goal}
const placeY = i => BS / 2 + i * BS;
function pickPlace(i, from, to, goalBefore, goalAfter, verbIdx) {
  const n = ["red", "white", "graphite"][i];
  const pickL = `Pick ${n} block`, placeL = verbIdx ? `Return ${n} block` : `Stack ${n} block`;
  steps.push({ to: V(from.x, from.y + LIFT, from.z), open: 1, dur: 1.1, label: pickL, goal: goalBefore });
  steps.push({ to: V(from.x, from.y, from.z), open: 1, dur: 0.7, label: pickL, goal: goalBefore });
  steps.push({ to: V(from.x, from.y, from.z), open: 0, dur: 0.35, label: pickL, goal: goalBefore, grab: i });
  steps.push({ to: V(from.x, from.y + LIFT, from.z), open: 0, dur: 0.7, carry: i, label: placeL, goal: goalBefore });
  steps.push({ to: V(to.x, to.y + LIFT, to.z), open: 0, dur: 1.2, carry: i, label: placeL, goal: goalBefore });
  steps.push({ to: V(to.x, to.y, to.z), open: 0, dur: 0.75, carry: i, label: placeL, goal: goalBefore });
  steps.push({ to: V(to.x, to.y, to.z), open: 1, dur: 0.35, label: placeL, goal: goalAfter, release: i });
  steps.push({ to: V(to.x, to.y + LIFT, to.z), open: 1, dur: 0.6, label: placeL, goal: goalAfter });
}
const stackPos = i => V(T.x, placeY(i), T.z);
[0, 1, 2].forEach(i => pickPlace(i, home[i], stackPos(i), i / 3, (i + 1) / 3, 0));
steps.push({ to: HOME, open: 1, dur: 1.2, label: "Goal reached", goal: 1, hold: true });
steps.push({ to: HOME, open: 1, dur: 1.4, label: "Goal reached", goal: 1, hold: true });
[2, 1, 0].forEach((i, k) => pickPlace(i, stackPos(i), home[i], 1 - k / 3, 1 - (k + 1) / 3, 1));
steps.push({ to: HOME, open: 1, dur: 1.2, label: "Reset", goal: 0 });
const SUBTASKS = steps.reduce((a, s) => (a.includes(s.label) ? a : a.concat(s.label)), []);

/* ---------- signals panel ---------- */
const $ = id => document.getElementById(id);
const ui = { task: $("sigTask"), taskBar: $("sigTaskBar"), goal: $("sigGoal"), goalBar: $("sigGoalBar"), skill: $("sigSkill"), skillBar: $("sigSkillBar") };
let lastLabel = "";
function updatePanel(step, u, skill) {
  if (step.label !== lastLabel) { ui.task.textContent = step.label; lastLabel = step.label; }
  const idx = SUBTASKS.indexOf(step.label);
  ui.taskBar.style.width = (((idx + (step.hold ? 1 : u)) / SUBTASKS.length) * 100).toFixed(1) + "%";
  const goal = step.goal;
  ui.goal.textContent = Math.round(goal * 100) + "%";
  ui.goalBar.style.width = goal * 100 + "%";
  ui.skill.textContent = skill.toFixed(2);
  ui.skillBar.style.width = skill * 100 + "%";
}

/* ---------- animation state ---------- */
const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
let si = 0, st = 0, from = HOME.clone(), fromOpen = 1, carry = -1;
const tipW = new THREE.Vector3();
const cur = HOME.clone();
solve(HOME, 1);

function advance(dt) {
  const s = steps[si];
  st += dt / s.dur;
  if (st >= 1) {
    if (s.grab !== undefined) carry = s.grab;
    if (s.release !== undefined) { blocks[s.release].position.copy(s.to); carry = -1; }
    from = s.to.clone(); fromOpen = s.open;
    si = (si + 1) % steps.length; st = 0;
    return;
  }
  if (s.carry !== undefined) carry = s.carry;
  const e = ease(st);
  cur.lerpVectors(from, s.to, e);
  solve(cur, THREE.MathUtils.lerp(fromOpen, s.open, e));
  // skill optimality: high when moving smoothly, dips slightly mid-transfer
  const skill = 0.9 + 0.08 * Math.cos(st * Math.PI * 2) * (s.carry !== undefined ? 0.6 : 0.25) + 0.02;
  updatePanel(s, st, Math.min(0.99, skill));
}

/* ---------- camera ---------- */
const look = new THREE.Vector3();
let mx = 0, my = 0, pmx = 0, pmy = 0;
addEventListener("pointermove", e => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });
function frameCamera(t) {
  const w = canvas.clientWidth, h = canvas.clientHeight, narrow = w / h < 0.9;
  pmx += (mx - pmx) * 0.035; pmy += (my - pmy) * 0.035;
  const ang = 0.78 + Math.sin(t * 0.07) * 0.2 + pmx * 0.22;
  const dist = narrow ? 4.6 : 3.35;
  camera.position.set(0.3 + Math.cos(ang) * dist, (narrow ? 1.5 : 1.3) - pmy * 0.25, 0.1 + Math.sin(ang) * dist);
  // push the robot to the right half on wide screens, lower half on narrow ones
  if (narrow) look.set(0.3 - 0.18 * Math.sin(ang), 1.0, 0.1 + 0.18 * Math.cos(ang));
  else look.set(0.3 - 0.78 * Math.sin(ang), 0.36, 0.1 + 0.78 * Math.cos(ang));
  camera.lookAt(look);
}

function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
addEventListener("resize", resize);
resize();

/* ---------- loop (paused when hero is off-screen) ---------- */
let visible = true, last = performance.now(), clock = 0;
new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) last = performance.now(); }, { threshold: 0 }).observe(hero);

function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (visible) {
    clock += dt;
    advance(dt);
    if (carry >= 0) {
      tip.getWorldPosition(tipW);
      blocks[carry].position.set(tipW.x, tipW.y - 0.004, tipW.z);
      blocks[carry].rotation.y = yaw.rotation.y;
    }
    const pulse = 0.5 + 0.5 * Math.sin(clock * 2.4);
    M.led.emissiveIntensity = 1.6 + pulse * 1.2;
    pad.material.opacity = 0.55 + pulse * 0.4;
    frameCamera(clock);
    renderer.render(scene, camera);
  }
  requestAnimationFrame(tick);
}

if (reduce) {
  // one representative still frame
  for (let i = 0; i < 400; i++) advance(1 / 60);
  frameCamera(0); renderer.render(scene, camera);
} else {
  requestAnimationFrame(tick);
}
requestAnimationFrame(() => hero.classList.add("gl-ready"));
