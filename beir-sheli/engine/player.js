// נגן הפרק: טוען timeline.json ומצייר כל רגע בזמן t (דטרמיניסטי – אותו t תמיד אותה תמונה).
import * as THREE from 'three';
import { makeCharacter, poseAt, applyPose, setFace } from './characters.js';
import { buildSet, propMesh, coinMesh, pillow } from './sets.js';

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
      const p = a.hold === 'pillow' ? pillow() : propMesh({ type: a.hold });
      if (a.hold === 'pillow') { p.position.set(0.25, -0.2, 0.1); }
      if (a.hold === 'coinbag') { p.position.set(0, -0.3, 0); }
      tip.add(p);
    }
    scene.add(obj);
    actors.set(a.id, { obj, spec: a });
  }
  for (const p of shot.props) {
    const m = propMesh(p);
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
    dropMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.18, 0.05, 16), new THREE.MeshStandardMaterial({ color: '#ffc61a', metalness: 0.55, roughness: 0.35 }), drops.length);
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
  return { shot, scene, actors, coins, drops, dropMesh, splashes };
}

function dispose(s) {
  s.scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
}

// ---------- מיקום שחקן ----------
function actorPos(a, t) {
  // נקודות מסלול: [at, 0] ואחריה move = [[x, z, t], ...] – תנועה בין נקודות לפי הזמן
  const pts = [[a.spec.at[0], a.spec.at[1], 0], ...(a.spec.move || [])];
  if (t >= pts[pts.length - 1][2]) return [pts[pts.length - 1][0], pts[pts.length - 1][1]];
  for (let i = 0; i < pts.length - 1; i++) if (t >= pts[i][2] && t < pts[i + 1][2]) {
    const k = ease((t - pts[i][2]) / Math.max(1e-3, pts[i + 1][2] - pts[i][2]));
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

function updateActors(s, t) {
  for (const [, a] of s.actors) {
    const sp = a.spec;
    const [x, z] = actorPos(a, t);
    a.obj.position.set(x, sp.y || 0, z);
    let face = sp.face;
    if (typeof face === 'string') {
      let tx, tz;
      if (face === 'cam') { tx = camera.position.x; tz = camera.position.z; }
      else { const o = s.actors.get(face); if (o) { tx = o.obj.position.x; tz = o.obj.position.z; } }
      a.obj.rotation.y = tx === undefined ? 0 : Math.atan2(tx - x, tz - z);
    } else a.obj.rotation.y = rad(face || 0);
    a.obj.rotation.x = rad(sp.tilt || 0);
    applyPose(a.obj, poseAt(sp.anim, t, sp.phase));
    let expr = 'neutral';
    for (const [e, st] of sp.expr) if (t >= st) expr = e;
    let mouth = 0;
    for (const [ws, we] of sp.speak) if (t >= ws && t < we) { mouth = ((t - ws) * 8) % 1 < 0.62 ? (['shock', 'surprised', 'scared'].includes(expr) ? 2 : 1) : 0; break; }
    const blink = ((t + sp.phase * 1.7) % 3.4) < 0.11 && !['happy', 'laugh', 'dizzy'].includes(expr);
    setFace(a.obj, expr, mouth, blink ? 1 : 0);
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
      html.push(`<div class="counter" style="transform:translateX(-50%) scale(${bump})"><span class="c">₪</span>${fmt(v)}</div>`);
    }
    if (f.type === 'text' && t >= f.at && t < f.at + (f.dur || 1.1)) {
      const k = (t - f.at);
      const sc = k < 0.1 ? (k / 0.1) * 1.3 : k < 0.18 ? 1.3 - (k - 0.1) * 3.75 : 1;
      const x = (f.x ?? 0.5) * W, y = (f.y ?? 0.35) * H;
      const rot = f.rot ?? -6;
      if ((f.style || 'comic') === 'comic') html.push(`<div class="burst" style="left:${x}px;top:${y}px;transform:translate(-50%,-50%) scale(${sc}) rotate(${t * 40}deg)"></div>`);
      html.push(`<div class="comic ${f.style === 'label' ? 'label' : ''}" style="left:${x}px;top:${y}px;transform:translate(-50%,-50%) scale(${sc}) rotate(${rot}deg);${f.size ? `font-size:${f.size}px;` : ''}${f.color ? `color:${f.color};` : ''}">${f.text}</div>`);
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
    html.push(cardHtml(shot.card, lt));
  } else {
    updateCamera(cur, lt);
    updateActors(cur, lt);
    updateCamera(cur, lt); // שוב, אחרי שהדמויות זזו (מעקב אחרי ראש)
    updateFx(cur, lt, html);
    renderer.render(cur.scene, camera);
    html.unshift('<div class="vignette"></div>');
  }
  captionsHtml(cur, lt, html);
  overlay.innerHTML = html.join('');
}
window.renderAt = renderAt;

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
