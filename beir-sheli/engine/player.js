// נגן הפרק: טוען timeline.json ומצייר כל רגע בזמן t (דטרמיניסטי – אותו t תמיד אותה תמונה).
import * as THREE from 'three';
import { makeCharacter, poseAt, applyPose, setFace, mat } from './characters.js';
import { buildSet, propMesh, coinMesh, pillow, screenTex, clockTex, haloTex, box, doodleTex, doodleMesh, visionTex, cloudShapePoints } from './sets.js';

const params = new URLSearchParams(location.search);
const EP = params.get('ep');
const RENDER = params.has('render');
const W = 540, H = 960;

const stage = document.getElementById('stage');
const overlay = document.getElementById('overlay');
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(window.devicePixelRatio || 1);
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
stage.insertBefore(renderer.domElement, overlay);
// שכבה שנייה: בזמן "הקפאה" מציירים כאן בצבע רק את מי שלא קפא
const renderer2 = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer2.setPixelRatio(window.devicePixelRatio || 1);
renderer2.setSize(W, H);
renderer2.setClearColor(0x000000, 0);
renderer2.shadowMap.enabled = true;
renderer2.shadowMap.type = THREE.PCFSoftShadowMap;
renderer2.outputColorSpace = THREE.SRGBColorSpace;
renderer2.domElement.style.display = 'none';
stage.insertBefore(renderer2.domElement, overlay);
renderer2.autoClear = false;
const DEPTH_ONLY = new THREE.MeshBasicMaterial({ colorWrite: false });
const FREEZE_FILTER = 'grayscale(1) sepia(0.35) hue-rotate(165deg) saturate(1.6) brightness(0.92) contrast(1.05)';

const camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 200);
let TL = null;
let cur = null; // הסצנה של השוט הנוכחי

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (k) => k * k * (3 - 2 * k);
const easeOut = (k) => 1 - Math.pow(1 - k, 3);
const rad = (d) => (d * Math.PI) / 180;
const fmt = (n) => Math.round(n).toLocaleString('en-US');

function seeded(seed) { let s = seed % 2147483647 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

// ---------- בניית שוט ----------
function buildShot(shot) {
  const scene = new THREE.Scene();
  if (!shot.card) buildSet(scene, shot.set, shot.time, shot.setOpts);
  const actors = new Map();
  for (const a of shot.actors) {
    const obj = makeCharacter(a.look);
    obj.scale.multiplyScalar(a.scale || 1);
    if (a.hold) {
      const tip = obj.userData.arms[1].userData.tip;
      const p = a.hold === 'pillow' ? pillow() : propMesh({ type: a.hold, color: a.holdColor });
      if (a.hold === 'pillow') { p.position.set(0.25, -0.2, 0.1); }
      if (a.hold === 'coinbag') { p.position.set(0, -0.3, 0); }
      if (a.hold === 'bottle') { p.position.set(0, -0.15, 0.15); p.rotation.x = -1.2; }
      if (a.hold === 'umbrella') { p.position.set(0, -0.3, 0.05); p.rotation.x = Math.PI; }
      if (a.hold === 'icecream') { p.position.set(0, -0.12, 0.1); p.rotation.x = Math.PI; }
      if (a.hold === 'cake' || a.hold === 'plate') { p.position.set(0.0, -0.2, 0.25); p.rotation.x = Math.PI; }
      if (a.hold === 'toothbrush') { p.position.set(0, -0.1, 0.06); p.rotation.set(Math.PI / 2, 0, 0); }
      if (a.hold === 'yarnball') { p.position.set(0, -0.15, 0.12); }
      if (a.hold === 'remote') { p.position.set(0, -0.12, 0.12); p.rotation.x = Math.PI / 2; }
      tip.add(p);
    }
    scene.add(obj);
    const wears = [];
    for (const w of a.wear || []) { // ציור שמחובר לגב (כנפיים, גלימה)
      const d = doodleMesh(w.shape, w.w || 1.6, w.h || 1.2); const o = w.offset || [0, 0.7, -0.32]; d.position.set(...o);
      obj.userData.torso.add(d); wears.push({ d, w });
    }
    actors.set(a.id, { obj, spec: a, wears });
  }
  const propObjs = [];
  for (const p of shot.props) {
    const m = propMesh(p);
    propObjs.push({ m, p });
    m.position.set(p.at?.[0] ?? 0, p.type === 'sign' ? (p.y ?? 1.5) : (p.y ?? 0), p.at?.[1] ?? 0);
    m.rotation.y = rad(p.rot || 0);
    if (p.scale) m.scale.multiplyScalar(p.scale);
    scene.add(m);
  }
  // מאגרי אפקטים
  const coins = []; for (let i = 0; i < 14; i++) { const c = coinMesh(); c.visible = false; scene.add(c); coins.push(c); }
  const drops = shot.fx.filter((f) => f.type === 'drop');
  let dropMesh = null;
  if (drops.length) {
    dropMesh = drops[0].w
      ? new THREE.InstancedMesh(new THREE.CylinderGeometry(0.018, 0.018, 0.45, 5), new THREE.MeshBasicMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.7 }), drops.length)
      : new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.18, 0.05, 16), new THREE.MeshStandardMaterial({ color: '#ffc61a', metalness: 0.55, roughness: 0.35 }), drops.length);
    dropMesh.castShadow = true; scene.add(dropMesh);
  }
  const splashes = shot.fx.filter((f) => f.type === 'splash').map((f, i) => {
    const g = new THREE.Group(); const rnd = seeded(97 + i * 13);
    const parts = [];
    for (let k = 0; k < 26; k++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.05 + rnd() * 0.06, 8, 6), new THREE.MeshStandardMaterial({ color: f.color || '#f2a23a', roughness: 0.3 }));
      m.userData.v = [(rnd() - 0.5) * 4.5, 2.5 + rnd() * 3.5, (rnd() - 0.2) * 3.5];
      g.add(m); parts.push(m);
    }
    g.visible = false; scene.add(g);
    return { f, g, parts };
  });
  scene.traverse((o) => { if (o.isLight) o.layers.enableAll(); });
  const powers = shot.fx.filter((f) => f.type === 'power').map((f, i) => makePower(f, scene, i));
  for (const f of shot.fx.filter((f) => f.type === 'poof')) { // ענן "פוף" קטן: הופעה/היעלמות
    const g = new THREE.Group(); const rnd = seeded(7 + Math.round((f.at || 0) * 100));
    for (let i = 0; i < 12; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: f.color || '#ffffff', transparent: true, depthWrite: false })); sp.userData.d = [(rnd() - 0.5) * 2, rnd() * 1.6 + 0.2, (rnd() - 0.5) * 0.6]; g.add(sp); }
    g.visible = false; scene.add(g); f._g = g;
  }
  return { shot, scene, actors, coins, drops, dropMesh, splashes, propObjs, powers, freezeKey: null };
}

// ---------- אפקטי כוחות־על ----------
const POWER_COLORS = { fire: '#ff5a1f', water: '#3a8dff', ice: '#9fe6ff', earth: '#8a5a35', lightning: '#b06bff', plants: '#3fae3a', white: '#ffffff' };
function makePower(f, scene, idx) {
  const col = f.color || POWER_COLORS[f.kind] || '#ffffff';
  const g = new THREE.Group(); scene.add(g);
  const rnd = seeded(31 + idx * 17);
  const parts = [];
  const add = (mesh, data) => { g.add(mesh); parts.push(Object.assign(mesh.userData, data, { mesh })); };
  const glow = (c, sz) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); sp.scale.setScalar(sz); return sp; };
  if (f.kind === 'fire') for (let i = 0; i < 36; i++) add(glow(i % 3 ? '#ff7a1a' : '#ffd23f', 0.25 + rnd() * 0.25), { r: rnd(), side: i % 2, sp: 0.8 + rnd() * 0.8 });
  if (f.kind === 'white') for (let i = 0; i < 30; i++) add(glow('#ffffff', 0.18 + rnd() * 0.2), { r: rnd(), side: i % 2, sp: 0.5 + rnd() * 0.6 });
  if (f.kind === 'smile') for (let i = 0; i < 10; i++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 1), new THREE.MeshBasicMaterial({ color: '#fff6c2', transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); r.geometry.translate(0, 0.6, 0); add(r, { a: (i / 10) * 6.28 }); }
  if (f.kind === 'lightning') for (let i = 0; i < 10; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.5, 0.04), new THREE.MeshBasicMaterial({ color: '#e6ccff' })); add(b, { r: rnd(), a: rnd() * 6.28 }); }
  if (f.kind === 'water') { const ball = new THREE.Mesh(new THREE.SphereGeometry(0.4, 24, 18), new THREE.MeshStandardMaterial({ color: col, transparent: true, opacity: 0.7, roughness: 0.05, metalness: 0.1 })); add(ball, { ball: true });
    for (let i = 0; i < 12; i++) add(new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshStandardMaterial({ color: '#9fd0ff', transparent: true, opacity: 0.85 })), { r: rnd(), a: rnd() * 6.28 }); }
  if (f.kind === 'ice') for (let i = 0; i < 9; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.16 + rnd() * 0.12, 1, 6), new THREE.MeshStandardMaterial({ color: '#cff4ff', transparent: true, opacity: 0.85, roughness: 0.05, emissive: '#7fd3ff', emissiveIntensity: 0.3 })); c.castShadow = true; add(c, { a: (i / 9) * 6.28 + rnd() * 0.3, d: 0.9 + rnd() * 0.5, h: 0.6 + rnd() * 0.9, delay: rnd() * 0.4 }); }
  if (f.kind === 'earth') for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22 + rnd() * 0.18, 0), mat(i % 2 ? '#8a5a35' : '#6b4a2a')); b.castShadow = true; add(b, { a: (i / 7) * 6.28 + rnd() * 0.4, d: 1.0 + rnd() * 0.4, h: 0.8 + rnd() * 1.0, delay: rnd() * 0.4 }); }
  if (f.kind === 'plants') for (let i = 0; i < 10; i++) { const fl = new THREE.Group(); fl.add(box(0.05, 0.5, 0.05, '#3fae3a', 0, 0.25, 0)); const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), mat(['#ff6fae', '#ffd23f', '#ffffff'][i % 3])); head.position.y = 0.5; fl.add(head); add(fl, { a: (i / 10) * 6.28, d: 0.7 + rnd() * 0.6, delay: rnd() * 0.5 }); }
  const halo = glow(col, 1.0); g.add(halo);
  const light = new THREE.PointLight(col, 0, 5); g.add(light);
  return { f, g, parts, halo, light };
}

function updatePoofs(s, t) {
  for (const f of s.shot.fx) {
    if (f.type !== 'poof' || !f._g) continue;
    const k = (t - f.at) / (f.dur || 0.6); f._g.visible = k >= 0 && k < 1; if (!f._g.visible) continue;
    const o = f.on ? s.actors.get(f.on)?.obj.position.clone() : new THREE.Vector3(...(f.pos || [0, 0, 0]));
    if (!o) continue;
    const sc = f.size || 1;
    for (const sp of f._g.children) { const [dx, dy, dz] = sp.userData.d; sp.position.set(o.x + dx * k * 0.6 * sc, o.y + (0.3 + dy * (0.3 + k * 0.5)) * sc, o.z + dz * k * sc + 0.2); sp.scale.setScalar((0.5 + k * 0.9) * sc); sp.material.opacity = 0.95 * (1 - k * k); }
  }
}
function updatePowers(s, t) {
  updatePoofs(s, t);
  for (const P of s.powers || []) {
    const f = P.f, k = t - f.at, dur = f.dur ?? 99;
    const on = k >= 0 && k < dur;
    P.g.visible = on; if (!on) { P.light.intensity = 0; continue; }
    const a = s.actors.get(f.on); if (!a) continue;
    const fade = Math.min(1, k / 0.25) * Math.min(1, (dur - k) / 0.3);
    const hands = a.obj.userData.arms.map((arm) => { const v = new THREE.Vector3(); arm.userData.tip.getWorldPosition(v); return v; });
    let mid = hands[0].clone().add(hands[1]).multiplyScalar(0.5);
    if (f.kind === 'smile') { // חיוך זוהר: אור מהפה, לכיוון המצלמה
      const hp = headPoint(s, f.on); hp.y -= 0.2 * a.obj.scale.y;
      mid = hp.add(camera.position.clone().sub(hp).normalize().multiplyScalar(0.35));
      P.halo.position.copy(mid); P.halo.scale.setScalar((f.size || 1.6) * 0.7 * (0.92 + 0.08 * Math.sin(t * 7)) * fade); P.halo.material.opacity = 0.5 * fade;
      P.light.position.copy(mid); P.light.intensity = (f.power || 3) * fade;
      for (const q of P.parts) { const ang = q.a + t * 0.4; q.mesh.position.copy(mid); q.mesh.quaternion.copy(camera.quaternion); q.mesh.rotateZ(ang); q.mesh.scale.set(1, (f.size || 1.6) * 1.6 * fade * (0.8 + 0.2 * Math.sin(t * 5 + q.a * 3)), 1); }
      continue;
    }
    const feet = a.obj.position.clone();
    P.halo.position.copy(mid).add(new THREE.Vector3(0, 0.1, 0.25)); P.halo.scale.setScalar((0.9 + 0.15 * Math.sin(t * 9)) * fade * (f.kind === 'white' ? 1.2 : 1.0)); P.halo.material.opacity = (f.kind === 'white' ? 0.45 : 0.5) * fade;
    P.light.position.copy(mid).add(new THREE.Vector3(0, 0, 0.4)); P.light.intensity = (f.kind === 'white' ? 0.8 : 1.2) * fade;
    for (const q of P.parts) {
      const m = q.mesh;
      if (f.kind === 'fire' || f.kind === 'white') {
        const life = ((k * q.sp + q.r) % 1); const h = hands[q.side];
        m.position.set(h.x + Math.sin(q.r * 40 + k * 6) * 0.12 * (1 - life), h.y + life * 0.9, h.z + Math.cos(q.r * 30) * 0.1);
        m.material.opacity = (1 - life) * fade;
      } else if (f.kind === 'lightning') {
        const vis = ((t * 13 + q.r * 7) % 1) < 0.35; m.visible = vis;
        const ang = q.a + Math.floor(t * 13) * 1.7; m.position.set(mid.x + Math.cos(ang) * 0.6, mid.y + Math.sin(q.r * 9 + Math.floor(t * 13)) * 0.6, mid.z + Math.sin(ang) * 0.6); m.rotation.set(ang, 0, ang * 1.3);
        m.scale.setScalar(fade);
      } else if (f.kind === 'water') {
        if (q.ball) { m.position.set(mid.x, mid.y + 1.05, mid.z + 0.35); m.scale.set(1 + 0.08 * Math.sin(t * 7), 1 - 0.08 * Math.sin(t * 7), 1 + 0.06 * Math.cos(t * 5)); m.scale.multiplyScalar(fade); }
        else { const ang = q.a + t * 3; m.position.set(mid.x + Math.cos(ang) * 0.6, mid.y + 1.05 + Math.sin(t * 4 + q.r * 6) * 0.25, mid.z + 0.35 + Math.sin(ang) * 0.6); m.scale.setScalar(fade); }
      } else { // קרח / אדמה / צמחים – צומחים מהקרקע מסביב
        const grow = Math.min(1, Math.max(0, (k - (q.delay || 0)) / 0.35)) * Math.min(1, (dur - k) / 0.3);
        const x = feet.x + Math.cos(q.a) * q.d, z = feet.z + Math.sin(q.a) * q.d;
        if (f.kind === 'ice') { m.scale.set(1, q.h * grow + 0.001, 1); m.position.set(x, q.h * grow / 2, z); }
        else if (f.kind === 'earth') { m.position.set(x, -0.4 + (q.h + 0.4) * grow, z); m.rotation.set(k * 0.6 + q.a, k * 0.4, 0); }
        else { m.scale.setScalar(grow + 0.001); m.position.set(x, 0, z); }
      }
    }
  }
}

function dispose(s) {
  s.scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
}

// ---------- מיקום שחקן ----------
function interpKeys(keys, t, v0, linear) {
  // keys: [[value, time], ...]; לפני המפתח הראשון – v0 (אם הזמן שלו > 0)
  const pts = keys[0][1] > 0 ? [[v0, 0], ...keys] : keys;
  if (t >= pts[pts.length - 1][1]) return pts[pts.length - 1][0];
  for (let i = 0; i < pts.length - 1; i++) if (t >= pts[i][1] && t < pts[i + 1][1]) {
    let k = (t - pts[i][1]) / Math.max(1e-3, pts[i + 1][1] - pts[i][1]); if (!linear) k = ease(k);
    return pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k;
  }
  return pts[0][0];
}

function actorPos(a, t) {
  // נקודות מסלול: [at, 0] ואחריה move = [[x, z, t], ...] – תנועה בין נקודות לפי הזמן
  const pts = [[a.spec.at[0], a.spec.at[1], 0], ...(a.spec.move || [])];
  if (t >= pts[pts.length - 1][2]) return [pts[pts.length - 1][0], pts[pts.length - 1][1]];
  for (let i = 0; i < pts.length - 1; i++) if (t >= pts[i][2] && t < pts[i + 1][2]) {
    let k = (t - pts[i][2]) / Math.max(1e-3, pts[i + 1][2] - pts[i][2]); if (!a.spec.linear) k = ease(k);
    return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k];
  }
  return [pts[0][0], pts[0][1]];
}

function headPoint(s, id) {
  const a = s.actors.get(id);
  if (!a) return new THREE.Vector3(0, 1.5, 0);
  const u = a.obj.userData;
  const v = new THREE.Vector3();
  u.head.getWorldPosition(v);
  return v;
}

function activeFreeze(s, t) {
  return s.shot.fx.find((f) => (f.type === 'freeze' || f.type === 'mono') && t >= f.from && t < f.to) || null;
}

function yawFor(s, a, v, x, z) {
  if (typeof v === 'string') {
    let tx, tz;
    if (v === 'cam') { tx = camera.position.x; tz = camera.position.z; }
    else { const o = s.actors.get(v); if (o) { tx = o.obj.position.x; tz = o.obj.position.z; } }
    return tx === undefined ? 0 : Math.atan2(tx - x, tz - z);
  }
  return rad(v || 0);
}

function updateActors(s, t) {
  const fz = activeFreeze(s, t);
  for (const [id, a] of s.actors) {
    const sp = a.spec;
    // דמות קפואה – הזמן שלה עוצר ברגע ההקפאה
    const frozen = fz && fz.type === 'freeze' && !(fz.except || []).includes(id);
    if (sp.show) a.obj.visible = Array.isArray(sp.show[0]) ? sp.show.some(([a0, a1]) => t >= a0 && t < a1) : (t >= sp.show[0] && t < sp.show[1]);
    const tt = frozen ? fz.from : t;
    const [x, z] = actorPos(a, tt);
    a.obj.position.set(x, sp.lift && sp.lift.length ? interpKeys(sp.lift, tt, sp.y || 0, sp.linear) : (sp.y || 0), z);
    if (Array.isArray(sp.face)) {
      let i = 0; for (let k = 0; k < sp.face.length; k++) if (tt >= sp.face[k][1]) i = k;
      let y1 = yawFor(s, a, sp.face[i][0], x, z);
      if (i > 0 && tt - sp.face[i][1] < 0.3) {
        const y0 = yawFor(s, a, sp.face[i - 1][0], x, z);
        let d = y1 - y0; d = Math.atan2(Math.sin(d), Math.cos(d));
        y1 = y0 + d * ease((tt - sp.face[i][1]) / 0.3);
      }
      a.obj.rotation.y = y1;
    } else a.obj.rotation.y = yawFor(s, a, sp.face, x, z);
    a.obj.rotation.x = rad(sp.tilt || 0);
    if (sp.grow && sp.grow.length) { a.base = a.base || a.obj.scale.x; a.obj.scale.setScalar(a.base * interpKeys(sp.grow, tt, 1, false)); }
    applyPose(a.obj, poseAt(sp.anim, tt, sp.phase));
    let expr = 'neutral';
    for (const [e, st] of sp.expr) if (tt >= st) expr = e;
    let mouth = 0;
    for (const [ws, we] of sp.speak) if (tt >= ws && tt < we) { mouth = ((tt - ws) * 8) % 1 < 0.62 ? (['shock', 'surprised', 'scared'].includes(expr) ? 2 : 1) : 0; break; }
    const blink = !frozen && ((tt + sp.phase * 1.7) % 3.4) < 0.11 && !['happy', 'laugh', 'dizzy', 'sleep'].includes(expr);
    setFace(a.obj, expr, mouth, blink ? 1 : 0);
    for (const { d, w } of a.wears || []) {
      const k = Array.isArray(w.draw) ? clamp((tt - w.draw[0]) / Math.max(0.05, w.draw[1] - w.draw[0])) : 1;
      d.userData.doodleMesh.material.map = doodleTex(w.shape, k); d.visible = !(Array.isArray(w.draw) && tt < w.draw[0]);
      d.scale.x = 1 + (w.flap ? 0.18 * Math.sin(tt * (w.flap || 10)) : 0);
    }
  }
  // אביזרים בתנועה (רחפן וכו')
  for (const { m, p } of s.propObjs) {
    if (Array.isArray(p.move) && p.move.length) {
      const k0 = [[p.at?.[0] ?? 0, p.y ?? 0, p.at?.[1] ?? 0, 0], ...p.move];
      let pos = k0[k0.length - 1];
      if (t < pos[3]) for (let i = 0; i < k0.length - 1; i++) if (t >= k0[i][3] && t < k0[i + 1][3]) {
        const k = ease((t - k0[i][3]) / Math.max(1e-3, k0[i + 1][3] - k0[i][3]));
        pos = [0, 1, 2].map((j) => k0[i][j] + (k0[i + 1][j] - k0[i][j]) * k);
      }
      m.position.set(pos[0], pos[1], pos[2]);
    }
    if (p.hover) m.position.y += 0.04 * Math.sin(t * 6);
    if (m.userData.rotors) for (const r of m.userData.rotors) r.rotation.y = t * (p.spin ?? 60);
    if (m.userData.led) m.userData.led.visible = (t * 2) % 1 < 0.5;
    if (m.userData.doodle) { // ציור: מצטייר לאט, פונה למצלמה, מתנדנד
      const k = Array.isArray(p.draw) ? clamp((t - p.draw[0]) / Math.max(0.05, p.draw[1] - p.draw[0])) : 1;
      m.userData.doodleMesh.material.map = doodleTex(m.userData.doodle, k);
      m.visible = !(Array.isArray(p.draw) && t < p.draw[0]) && !(p.gone != null && t >= p.gone + 0.3);
      if (p.billboard !== false) m.rotation.y = Math.atan2(camera.position.x - m.position.x, camera.position.z - m.position.z);
      if (p.wobble) m.userData.doodleMesh.rotation.z = p.wobble * Math.sin(t * 6 + (p.phase || 0));
      const sc = (p.scale || 1) * (p.gone != null && t >= p.gone ? Math.max(0.001, 1 - (t - p.gone) / 0.3) : 1); m.scale.setScalar(sc);
      if (p.flipAt != null) m.userData.doodleMesh.scale.x = t >= p.flipAt ? -1 : 1;
    }
    if (m.userData.vase && p.breakAt !== undefined) {
      const V = m.userData.vase, k = t - p.breakAt;
      if (k < 0) { V.whole.visible = true; V.shards.visible = false; V.whole.rotation.z = 0; V.whole.position.y = 0; }
      else if (k < 0.35) { V.whole.visible = true; V.shards.visible = false; V.whole.rotation.z = k * 4.5; V.whole.position.y = -k * k * 3 + (p.fall || 0) * (1 - k / 0.35) - (p.fall || 0); }
      else { V.whole.visible = false; V.shards.visible = true; V.shards.position.y = -(p.fall || 0); }
    }
    if (m.userData.cloudShape) { // ענן משנה צורה
      const cs = m.userData.cloudShape, W = p.w || 5, md = p.morph ?? 1.2;
      const sh = p.shapes || [['blob', 0]];
      let i = 0; for (let j = 0; j < sh.length; j++) if (t >= sh[j][1]) i = j;
      const cur = cloudShapePoints(sh[i][0], cs.N), prev = cloudShapePoints(sh[Math.max(0, i - 1)][0], cs.N);
      const kk = i === 0 ? 1 : clamp((t - sh[i][1]) / (sh[i][2] ?? md)); const k = kk * kk * (3 - 2 * kk);
      const d = new THREE.Object3D(), R = W * (p.puff || 0.05);
      for (let n = 0; n < cs.N; n++) {
        const a = prev[n], b = cur[n], ph = cs.ph[n];
        let x = (a[0] + (b[0] - a[0]) * k) * W, y = (a[1] + (b[1] - a[1]) * k) * W, z = (a[2] + (b[2] - a[2]) * k) * W;
        // תנועה בזמן המעבר: הפופים "מתערבלים" קצת
        const sw = Math.sin(kk * Math.PI) * W * 0.06; x += Math.sin(ph) * sw; y += Math.cos(ph * 1.3) * sw;
        x += Math.sin(t * 1.1 + ph) * W * 0.004; y += Math.cos(t * 0.9 + ph) * W * 0.004;
        let sc = R * cs.sizes[n] * (1 + 0.06 * Math.sin(t * 1.7 + ph));
        if (p.fadeAt !== undefined) { // התפוררות: הפופים עפים ונעלמים אחד אחד
          const fd = p.fadeDur || 3, delay = ((1 - (b[1] + 0.5)) * 0.5 + (n % 7) / 14) * fd * 0.6;
          const kf = clamp((t - p.fadeAt - delay) / (fd * 0.4));
          x += kf * W * (0.5 + 0.3 * Math.sin(ph)); y += kf * W * 0.25 * Math.cos(ph); sc *= 1 - kf;
        }
        d.position.set(x, y, z); d.scale.setScalar(Math.max(0.0001, sc)); d.updateMatrix(); cs.mesh.setMatrixAt(n, d.matrix);
      }
      cs.mesh.instanceMatrix.needsUpdate = true;
    }
    if (m.userData.vision && p.vision) { // חזיון בענן: שתי תמונות מתחלפות
      let kind = typeof p.vision === 'string' ? p.vision : p.vision[0][0];
      if (Array.isArray(p.vision)) for (const [k, at] of p.vision) if (t >= at) kind = k;
      m.userData.vision.material.map = visionTex(kind, Math.floor(t * (p.fps || 2.2)));
    }
    if (m.userData.gem) {
      const G = m.userData.gem; let c = p.colors ? p.colors[0][0] : '#88aaff', since = 0;
      for (const [cc, at] of p.colors || []) if (t >= at) { c = cc; since = t - at; }
      const flash = Math.max(0, 1 - since / 0.6);
      G.mat.emissive.set(c); G.mat.emissiveIntensity = 0.5 + 1.5 * flash + 0.2 * Math.sin(t * 4); G.mat.color.set(c === '#88aaff' ? '#cfe8ff' : c);
      G.halo.material.color.set(c); G.halo.scale.setScalar(3.2 + 3 * flash + 0.2 * Math.sin(t * 3)); G.halo.material.opacity = 0.45 + 0.45 * flash;
      G.light.color.set(c); G.light.intensity = 2 + 10 * flash; G.gem.rotation.y = t * 0.5;
    }
    if (!(Array.isArray(p.move) && p.move.length)) { if (m.userData.baseY === undefined) m.userData.baseY = m.position.y; m.position.y = m.userData.baseY; }
    if (p.hop) { const ph = Math.abs(Math.sin(t * (p.hopSpeed ?? 4) + (p.phase || 0))); m.position.y += ph * p.hop; if (m.userData.squash) m.userData.squash.scale.set(1 + 0.15 * (1 - ph), 1 - 0.2 * (1 - ph), 1 + 0.15 * (1 - ph)); }
    if (p.spin) m.rotation.y = t * p.spin;
    if (m.userData.valve && p.closeAt != null) {
      const k = clamp((t - (p.closeAt - 0.9)) / 0.9);
      m.userData.valve.rotation.x = k * Math.PI * 4;
      m.userData.stream.visible = t < p.closeAt;
      m.userData.stream.scale.x = m.userData.stream.scale.z = 1 + 0.15 * Math.sin(t * 40);
    }
  }
  for (const { m, p } of s.propObjs) {
    if (m.userData.clockFace && Array.isArray(p.texts)) { let tx = p.texts[0][0]; for (const [v, at] of p.texts) if (t >= at) tx = v; m.userData.clockFace.material.map = clockTex(tx); }
    if (m.userData.glow && Array.isArray(p.screen)) { let st = p.screen[0][0]; for (const [n, at] of p.screen) if (t >= at) st = n; m.userData.glow.visible = st !== 'off'; }
  }
  const spinClocks = (list, speed) => list.forEach((c, i) => { const [h, m] = c.userData.hands; m.rotation.z = -t * speed * (1 + (i % 3) * 0.3); h.rotation.z = -t * speed / 12; });
  if (s.scene.userData.clocks) spinClocks(s.scene.userData.clocks, s.shot.setOpts.clockSpeed ?? 6);
  for (const { m, p } of s.propObjs) {
    if (m.userData.clocks) spinClocks(m.userData.clocks, p.clockSpeed ?? 0.5);
    if (m.userData.hands && !m.userData.clocks) spinClocks([m], p.clockSpeed ?? 2);
    if (m.userData.door) { let open = 0; for (const [a, b] of p.open || []) if (t >= a) open = t < b ? clamp((t - a) / 0.5) : 1 - clamp((t - b) / 0.5); m.userData.door.rotation.y = -1.6 * open; }
  }
  if (s.scene.userData.spinBlocks) s.scene.userData.spinBlocks.forEach((b, i) => { if (b.userData.y0 === undefined) b.userData.y0 = b.position.y; b.rotation.y = t * 1.2 + i; b.position.y = b.userData.y0 + 0.12 * Math.sin(t * 3 + i); });
  if (s.scene.userData.crts) { const fr = Math.floor(t * 24); s.scene.userData.crts.forEach((c, i) => c.userData.staticScreen.material.map.offset.set(((fr * 37 + i * 13) % 97) / 97, ((fr * 53 + i * 7) % 89) / 89)); }
  // מסכי מחשב לפי הזמן
  for (const { m, p } of s.propObjs) {
    if (m.userData.screen && Array.isArray(p.screen)) {
      let st = p.screen[0][0]; for (const [name, at] of p.screen) if (t >= at) st = name;
      const tex = screenTex(st); if (m.userData.screen.material.map !== tex) m.userData.screen.material.map = tex;
    }
  }
  s.scene.updateMatrixWorld(true);
}

// ---------- מצלמה ----------
function resolveLook(s, look) {
  if (Array.isArray(look)) return new THREE.Vector3(...look);
  if (typeof look === 'string') {
    const [id, part] = look.split(':');
    const hp = headPoint(s, id);
    if (part === 'body') hp.y -= 0.7;
    if (part === 'feet') hp.y = 0.3;
    return hp;
  }
  return new THREE.Vector3(0, 1.4, 0);
}
function resolvePos(s, k) {
  const p = new THREE.Vector3(...(k.pos || [0, 2.2, 7]));
  if (k.rel) { const a = s.actors.get(k.rel); if (a) { p.x += a.obj.position.x; p.z += a.obj.position.z; } }
  return p;
}

function updateCamera(s, t) {
  const keys = s.shot.camera.keys.length ? s.shot.camera.keys : [{ t: 0, pos: [0, 2.2, 7], look: [0, 1.4, 0], fov: 40 }];
  let i = 0; while (i < keys.length - 1 && t >= keys[i + 1].t) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)];
  const k = b === a ? 0 : (s.shot.camera.ease === 'linear' ? clamp((t - a.t) / (b.t - a.t)) : ease(clamp((t - a.t) / (b.t - a.t))));
  const pos = resolvePos(s, a).lerp(resolvePos(s, b), k);
  const look = resolveLook(s, a.look).lerp(resolveLook(s, b.look), k);
  camera.fov = (a.fov || 40) + ((b.fov || 40) - (a.fov || 40)) * k;
  // רעידות
  for (const f of s.shot.fx) if (f.type === 'shake' && t >= f.at && t < f.at + (f.dur || 0.4)) {
    const d = 1 - (t - f.at) / (f.dur || 0.4); const amp = (f.amp || 0.12) * d;
    pos.x += Math.sin(t * 91) * amp; pos.y += Math.sin(t * 73 + 1) * amp; look.x += Math.sin(t * 67 + 2) * amp * 0.5;
  }
  camera.position.copy(pos);
  camera.lookAt(look);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}

function project(v) {
  const p = v.clone().project(camera);
  return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H, p.z < 1];
}

// ---------- אפקטים ----------
function updateFx(s, t, html) {
  // מטבעות שקופצים מעל דמות
  let ci = 0;
  for (const c of s.coins) c.visible = false;
  for (const f of s.shot.fx) {
    if (f.type !== 'coin') continue;
    const k = (t - f.t) / 0.95;
    if (k < 0 || k >= 1 || ci >= s.coins.length) continue;
    const c = s.coins[ci++];
    const hp = headPoint(s, f.on);
    c.visible = true;
    c.position.set(hp.x + f.dx * 0.6, hp.y + 0.55 + 1.2 * easeOut(k), hp.z + 0.2);
    c.rotation.set(Math.PI / 2, (t - f.t) * 7, 0, 'YXZ');
    const sc = k < 0.12 ? (k / 0.12) * 1.25 : k < 0.2 ? 1.25 - (k - 0.12) * 3 : k > 0.82 ? 1 - (k - 0.82) / 0.18 : 1;
    c.scale.setScalar(Math.max(0.001, sc));
    if (f.floater) {
      const [x, y, vis] = project(new THREE.Vector3(c.position.x + 0.45, c.position.y + 0.1, c.position.z));
      if (vis) html.push(`<div class="floater" style="left:${x}px;top:${y}px;opacity:${clamp(1.4 - k * 1.4)};transform:translate(-50%,-50%) scale(${0.8 + 0.4 * Math.min(1, k * 6)})">${f.floater}</div>`);
    }
  }
  // גשם מטבעות שנערם על הרצפה
  if (s.dropMesh) {
    const d = new THREE.Object3D();
    s.drops.forEach((f, i) => {
      if (f.w) { // טיפת מים: נופלת ישר ונעלמת
        const k = (t - f.t) / 0.55;
        if (k < 0 || k >= 1) { d.scale.setScalar(0.0001); d.position.set(0, -5, 0); } else { d.scale.setScalar(1); d.rotation.set(0, 0, 0.12); d.position.set(f.x - k * 0.6, 9 * (1 - k) + 0.2, f.z); }
        d.updateMatrix(); s.dropMesh.setMatrixAt(i, d.matrix); return;
      }
      const k = (t - f.t) / 1.1;
      if (k < 0) { d.scale.setScalar(0.0001); d.position.set(0, -5, 0); }
      else {
        d.scale.setScalar(1);
        const land = k >= 1;
        const y = land ? 0.03 : 9 * (1 - k * k) + 0.03;
        d.position.set(f.x, y, f.z);
        d.rotation.set(land ? 0 : (t - f.t) * 7, (i * 1.7) % 6, land ? (i % 5) * 0.05 : (t - f.t) * 5);
      }
      d.updateMatrix(); s.dropMesh.setMatrixAt(i, d.matrix);
    });
    s.dropMesh.instanceMatrix.needsUpdate = true;
  }
  updatePowers(s, t);
  // חוט צמר: מנקודת עיגון, לאורך המסלול שהדמות עברה, עד החגורה שלה
  for (const f of s.shot.fx) {
    if (f.type !== 'yarn') continue;
    const a = s.actors.get(f.on); if (!a) continue;
    s.yarns = s.yarns || new Map();
    let ym = s.yarns.get(f);
    if (!ym) { ym = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: f.color || '#3a86ff', roughness: 0.8 })); s.scene.add(ym); s.yarns.set(f, ym); }
    const t0 = f.from || 0;
    if (t < t0) { ym.visible = false; continue; }
    ym.visible = true;
    const pts = [new THREE.Vector3(...f.anchor)];
    const sp = a.spec;
    const yAt = (tt) => (sp.lift && sp.lift.length ? interpKeys(sp.lift, tt, sp.y || 0, sp.linear) : (sp.y || 0));
    for (let tt = t0; tt < t - 0.15; tt += 0.12) { const [x, z] = actorPos(a, tt); pts.push(new THREE.Vector3(x, yAt(tt) + 0.04, z)); }
    let belt = a.obj.position.clone(); belt.y += 0.72 * a.obj.scale.y;
    if (f.attach === 'hand') { belt = new THREE.Vector3(); a.obj.userData.arms[0].userData.tip.getWorldPosition(belt); }
    pts.push(belt);
    const clean = [pts[0]]; for (const q of pts.slice(1)) if (q.distanceTo(clean[clean.length - 1]) > 0.06) clean.push(q);
    if (clean.length < 2) { ym.visible = false; continue; }
    const curve = new THREE.CatmullRomCurve3(clean);
    ym.geometry.dispose();
    let rad = f.radius || 0.025;
    if (f.vanishAt != null && t >= f.vanishAt) { const k = 1 - clamp((t - f.vanishAt) / 0.8); if (k <= 0) { ym.visible = false; continue; } rad *= k; ym.material.emissive = new THREE.Color('#bfe3ff'); ym.material.emissiveIntensity = 1 - k; }
    ym.geometry = new THREE.TubeGeometry(curve, Math.min(400, clean.length * 4), rad, 5, false);
  }
  // התזות
  for (const sp of s.splashes) {
    const k = t - sp.f.at;
    sp.g.visible = k >= 0 && k < 1.4;
    if (!sp.g.visible) continue;
    const o = sp.f.on ? headPoint(s, sp.f.on).add(new THREE.Vector3(0, -0.6, 0.4)) : new THREE.Vector3(...(sp.f.pos || [0, 1, 0]));
    for (const p of sp.parts) {
      const [vx, vy, vz] = p.userData.v;
      p.position.set(o.x + vx * k, Math.max(0.05, o.y + vy * k - 4.9 * k * k), o.z + vz * k);
    }
  }
  // שכבות HTML: מונה, טקסטים, הבזק
  for (const f of s.shot.fx) {
    if (f.type === 'counter' && t >= (f.at || 0) && t < (f.until ?? 1e9)) {
      const k = clamp((t - (f.at || 0)) / (f.dur || 1.5));
      const v = f.from + (f.to - f.from) * easeOut(k);
      const bump = k < 1 ? 1 + 0.06 * Math.abs(Math.sin(t * 30)) : 1;
      const icon = f.label ? `<span class="lbl">${f.label}</span>` : '<span class="c">₪</span>';
      html.push(`<div class="counter${f.label ? ' labeled' : ''}" style="transform:translateX(-50%) scale(${bump})${f.top ? `;top:${f.top}px` : ''}${f.x != null ? `;left:${f.x * 100}%` : ''}">${icon}${fmt(v)}</div>`);
    }
    if (f.type === 'text' && t >= f.at && t < f.at + (f.dur || 1.1)) {
      const k = (t - f.at);
      const sc = k < 0.1 ? (k / 0.1) * 1.3 : k < 0.18 ? 1.3 - (k - 0.1) * 3.75 : 1;
      const x = (f.x ?? 0.5) * W, y = (f.y ?? 0.35) * H;
      const rot = f.rot ?? -6;
      if ((f.style || 'comic') === 'comic') html.push(`<div class="burst" style="left:${x}px;top:${y}px;transform:translate(-50%,-50%) scale(${sc}) rotate(${t * 40}deg)"></div>`);
      html.push(`<div class="comic ${f.style === 'label' ? 'label' : ''}" style="left:${x}px;top:${y}px;transform:translate(-50%,-50%) scale(${sc}) rotate(${rot}deg);${f.size ? `font-size:${f.size}px;` : ''}${f.color ? `color:${f.color};` : ''}">${f.text}</div>`);
    }
    if (f.type === 'timer' && t >= (f.at || 0) && t < (f.until ?? 1e9)) {
      const k = clamp((t - (f.at || 0)) / (f.dur || 1));
      const v = Math.max(0, Math.round(f.from + (f.to - f.from) * k));
      // ב-format "hm" הערך בדקות ומוצג כשעות:דקות
      let mm = Math.floor(v / 60), ss = String(v % 60).padStart(2, '0');
      if (f.format === 'clock') { const c = ((v % 1440) + 1440) % 1440; mm = String(Math.floor(c / 60)).padStart(2, '0'); ss = String(c % 60).padStart(2, '0'); }
      html.push(`<div class="timer"><svg viewBox="0 0 40 40" width="44" height="44"><circle cx="20" cy="22" r="15" fill="#fff" stroke="#1d3b6e" stroke-width="4"/><rect x="16" y="2" width="8" height="5" rx="2" fill="#1d3b6e"/><line x1="20" y1="22" x2="20" y2="12" stroke="#e63946" stroke-width="3" stroke-linecap="round" transform="rotate(${-k * 360 * 3} 20 22)"/><circle cx="20" cy="22" r="2.5" fill="#1d3b6e"/></svg>${mm}:${ss}</div>`);
    }
    if (f.type === 'blackout' && t >= f.from && t < f.to) {
      html.push('<div class="blackout"></div>');
      for (const id of f.eyes || []) {
        if (f.eyesOff && f.eyesOff[id] != null && t >= f.eyesOff[id]) continue;
        const a = s.actors.get(id); if (!a) continue;
        const hp = headPoint(s, id);
        const right = new THREE.Vector3(Math.cos(a.obj.rotation.y), 0, -Math.sin(a.obj.rotation.y)).multiplyScalar(0.13 * a.obj.scale.x);
        const [x1, y1] = project(hp.clone().add(right)), [x0, y0] = project(hp.clone().sub(right));
        const sz = Math.max(8, Math.hypot(x1 - x0, y1 - y0) * 0.75);
        const blink = ((t + (a.spec.phase || 0) * 1.3) % 2.6) < 0.12;
        for (const [x, y] of [[x0, y0], [x1, y1]]) html.push(`<div class="eye" style="left:${x}px;top:${y - sz * 0.15}px;width:${sz}px;height:${blink ? 2 : sz * 1.25}px"><i style="width:${sz * 0.42}px;height:${sz * 0.42}px"></i></div>`);
      }
    }
    if (f.type === 'hud' && t >= f.from && t < f.to) { // תצוגת משחק: לבבות, ניקוד, שלב
      let lives = f.lives ?? 3; for (const [v, at] of f.livesAt || []) if (t >= at) lives = v;
      const k = clamp((t - f.from) / Math.max(0.1, (f.to - f.from)));
      const score = Math.round((f.scoreFrom ?? 0) + ((f.scoreTo ?? 0) - (f.scoreFrom ?? 0)) * k);
      html.push(`<div class="hud"><span class="hearts">${'<i class="h"></i>'.repeat(lives)}${'<i class="h off"></i>'.repeat(Math.max(0, (f.maxLives ?? 3) - lives))}</span><span class="score">${fmt(score)}</span>${f.level ? `<span class="lvl">${f.level}</span>` : ''}</div>`);
    }
    if (f.type === 'tvframe' && t >= f.from && t < f.to) {
      html.push('<div class="tvframe"><div class="scan"></div></div>');
    }
    if (f.type === 'rec' && t >= f.from && t < f.to) {
      const sec = Math.floor(t - f.from);
      html.push(`<div class="rec"><i class="c1"></i><i class="c2"></i><i class="c3"></i><i class="c4"></i><span class="dot" style="opacity:${(t * 1.5) % 1 < 0.6 ? 1 : 0.15}"></span><span class="rtxt">REC</span><span class="rtime">00:00:${String(sec).padStart(2, '0')}</span>${f.text ? `<span class="rlabel">${f.text}</span>` : ''}</div>`);
    }
    if (f.type === 'static' && t >= f.from && t < f.to) {
      const fr = Math.floor(t * 30);
      const op = f.fade ? clamp((t - f.from) / f.fade) * (f.opacity ?? 1) : (f.opacity ?? 1);
      html.push(`<div class="static" style="opacity:${op};background-position:${(fr * 73) % 256}px ${(fr * 151) % 256}px"></div>`);
    }
    if (f.type === 'freeze' && t >= f.from && t < f.to) {
      html.push('<div class="frost"></div>');
    }
    if (f.type === 'flash' && t >= f.at && t < f.at + (f.dur || 0.25)) {
      html.push(`<div class="flash" style="opacity:${1 - (t - f.at) / (f.dur || 0.25)}"></div>`);
    }
  }
}

function captionsHtml(s, t, html) {
  for (const c of s.shot.captions) {
    if (t >= c.s && t < c.e) {
      const k = clamp((t - c.s) / 0.09);
      const who = c.style === 'say' && c.who ? `<span class="who">${c.who}:</span>` : '';
      html.push(`<div class="cap ${c.style}" style="transform:scale(${0.86 + 0.14 * k})">${who}${c.text}</div>`);
    }
  }
}

function cardHtml(card, t) {
  const b = 1 + 0.03 * Math.sin(t * 5);
  return `<div class="card"><h1 style="transform:scale(${b})">${card.title || 'בעיר שלי'}</h1>${card.sub ? `<h2>${card.sub}</h2>` : ''}${card.text ? `<p>${card.text}</p>` : ''}</div>`;
}

// ---------- ציור רגע ----------
function renderAt(t) {
  if (!TL) return;
  t = clamp(t, 0, TL.duration - 1e-4);
  let idx = TL.shots.findIndex((sh) => t >= sh.start && t < sh.start + sh.dur);
  if (idx < 0) idx = TL.shots.length - 1;
  const shot = TL.shots[idx];
  if (!cur || cur.shot !== shot) { if (cur) dispose(cur); cur = buildShot(shot); }
  const lt = t - shot.start;
  const html = [];
  if (shot.card) {
    renderer.setClearColor('#000'); renderer.clear();
    renderer.domElement.style.filter = 'none'; renderer2.domElement.style.display = 'none';
    html.push(cardHtml(shot.card, lt));
  } else {
    updateCamera(cur, lt);
    updateActors(cur, lt);
    updateCamera(cur, lt); // שוב, אחרי שהדמויות זזו (מעקב אחרי ראש)
    updateFx(cur, lt, html);
    renderer.render(cur.scene, camera);
    const fz = activeFreeze(cur, lt);
    const key = fz ? (fz.except || []).join(',') + '@' + fz.from : null;
    if (key !== cur.freezeKey) {
      cur.freezeKey = key;
      for (const [id, a] of cur.actors) {
        const on = fz && (fz.except || []).includes(id);
        a.obj.traverse((o) => (on ? o.layers.enable(1) : o.layers.disable(1)));
      }
    }
    if (fz) {
      renderer.domElement.style.filter = fz.type === 'mono' ? 'grayscale(1) contrast(1.12) brightness(0.95)' : FREEZE_FILTER;
      renderer2.domElement.style.display = 'block';
      const bg = cur.scene.background; cur.scene.background = null;
      // מעבר עומק של כל הסצנה (בלי צבע), כדי שחפצים שלפני הדמות יסתירו אותה
      renderer2.clear();
      const hidden = [];
      cur.scene.traverse((o) => { if (o.isMesh && o.visible && o.material && o.material.transparent) { o.visible = false; hidden.push(o); } });
      cur.scene.overrideMaterial = DEPTH_ONLY;
      renderer2.render(cur.scene, camera);
      cur.scene.overrideMaterial = null;
      for (const o of hidden) o.visible = true;
      camera.layers.set(1);
      renderer2.render(cur.scene, camera);
      camera.layers.set(0);
      cur.scene.background = bg;
    } else {
      renderer.domElement.style.filter = 'none';
      renderer2.domElement.style.display = 'none';
    }
    html.unshift('<div class="vignette"></div>');
  }
  captionsHtml(cur, lt, html);
  overlay.innerHTML = html.join('');
}
window.renderAt = renderAt;

// טקסטורת רעש לבן (פעם אחת)
{
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const img = g.createImageData(128, 128); let sd = 12345;
  for (let i = 0; i < img.data.length; i += 4) { sd = (sd * 16807) % 2147483647; const v = sd % 256; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
  g.putImageData(img, 0, 0);
  for (let y = 0; y < 128; y += 4) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, y, 128, 1); }
  document.documentElement.style.setProperty('--noise', `url(${c.toDataURL()})`);
}

// ---------- טעינה ----------
async function init() {
  if (!EP) { overlay.innerHTML = '<div class="cap">חסר ?ep=</div>'; return; }
  await Promise.all([document.fonts.load('900 40px Rubik', 'אבג'), document.fonts.load('700 40px Rubik', 'אבג'), document.fonts.load('900 40px Rubik', '0₪')]);
  TL = await (await fetch(`/build/${encodeURIComponent(EP)}/timeline.json`)).json();
  renderAt(0);
  window.__ready = true;
  if (!RENDER) setupPreview();
}

function setupPreview() {
  document.body.classList.add('preview');
  const audio = new Audio(`/build/${encodeURIComponent(EP)}/mix.wav`);
  const seek = document.getElementById('seek');
  const label = document.getElementById('tlabel');
  const btn = document.getElementById('play');
  seek.max = TL.duration;
  btn.onclick = () => { if (audio.paused) { audio.play(); btn.textContent = '⏸ עצור'; } else { audio.pause(); btn.textContent = '▶ נגן'; } };
  seek.oninput = () => { audio.currentTime = Number(seek.value); renderAt(audio.currentTime); };
  const loop = () => {
    if (!audio.paused) { renderAt(audio.currentTime); seek.value = audio.currentTime; }
    label.textContent = `${audio.currentTime.toFixed(1)} / ${TL.duration.toFixed(1)}  ·  ${TL.shots.find((s) => audio.currentTime >= s.start && audio.currentTime < s.start + s.dur)?.name || ''}`;
    requestAnimationFrame(loop);
  };
  loop();
}

init();
