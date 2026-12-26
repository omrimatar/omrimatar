// תפאורות: רחוב, מטבח, כיתה, מרפאת שיניים, קיוסק – והאביזרים.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat } from './characters.js';

export function box(w, h, d, color, x = 0, y = 0, z = 0, r = 0) {
  const g = r > 0 ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Mesh(g, typeof color === 'string' ? mat(color) : color);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  return m;
}

function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}

// טקסט עברי על שלט
export function textTexture(text, { w = 1024, h = 256, bg = '#fff', fg = '#111', size = 150, weight = 900, border = null, sub = null } = {}) {
  return canvasTex(w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    if (border) { g.strokeStyle = border; g.lineWidth = 18; g.strokeRect(9, 9, w - 18, h - 18); }
    g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fg;
    g.font = `${weight} ${size}px Rubik, sans-serif`;
    const lines = String(text).split('\n');
    const lh = size * 1.1;
    lines.forEach((ln, i) => {
      g.direction = /[\u0590-\u05FF]/.test(ln) ? 'rtl' : 'ltr';
      // התאמה אוטומטית: אם השורה רחבה מהשלט – מקטינים את הגופן
      g.font = `${weight} ${size}px Rubik, sans-serif`;
      const wd = g.measureText(ln).width;
      if (wd > w * 0.9) g.font = `${weight} ${Math.floor(size * (w * 0.9) / wd)}px Rubik, sans-serif`;
      g.fillText(ln, w / 2, h / 2 + (i - (lines.length - 1) / 2) * lh + (sub ? -size * 0.25 : 0));
    });
    if (sub) { g.font = `700 ${size * 0.42}px Rubik, sans-serif`; g.fillText(sub, w / 2, h - size * 0.45); }
  });
}

export function sign(text, w, h, opts = {}) {
  const t = textTexture(text, { w: 1024, h: Math.round(1024 * h / w), ...opts });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }));
  return m;
}

function gradientBg(stops) {
  return canvasTex(8, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    stops.forEach(([o, c]) => gr.addColorStop(o, c));
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
}

const SKIES = {
  day: { sky: [[0, '#3e8ef0'], [0.6, '#8cc8ff'], [1, '#d8efff']], hemi: ['#ffffff', '#8a7a6a', 1.6], sun: ['#fff4e0', 2.6], sunPos: [6, 12, 8], fog: '#cfe6ff' },
  morning: { sky: [[0, '#6fa8ff'], [0.7, '#ffd9a8'], [1, '#ffe9c7']], hemi: ['#fff1dd', '#7a6a5a', 1.5], sun: ['#ffe2b0', 2.4], sunPos: [-8, 7, 6], fog: '#ffe2c0' },
  sunset: { sky: [[0, '#4b3c8f'], [0.45, '#ff7e79'], [0.8, '#ffc27a'], [1, '#ffe3a1']], hemi: ['#ffd8c0', '#5a4a6a', 1.35], sun: ['#ffb070', 2.2], sunPos: [-10, 5, 3], fog: '#ffb89a' },
  night: { sky: [[0, '#0a1030'], [1, '#2a3a7a']], hemi: ['#7080c0', '#202030', 0.9], sun: ['#a0b4ff', 0.9], sunPos: [5, 10, 5], fog: '#1a2450' },
  stairs: { sky: [[0, '#06070c'], [1, '#14161f']], hemi: ['#d8d2c4', '#2a2420', 1.25], sun: ['#fff0d0', 1.1], sunPos: [3, 40, 8], fog: '#0b0c12', fogNear: 7, fogFar: 26, noShadow: true },
  tvworld: { sky: [[0, '#1a1a1a'], [0.6, '#4a4a4a'], [1, '#8a8a8a']], hemi: ['#dddddd', '#333333', 1.3], sun: ['#ffffff', 1.4], sunPos: [2, 12, 6], fog: '#6a6a6a', fogNear: 8, fogFar: 30 },
  cloudy: { sky: [[0, '#5e6878'], [0.6, '#8c96a6'], [1, '#b8c0cc']], hemi: ['#d6dce6', '#5a5a60', 1.25], sun: ['#e6ecf5', 0.9], sunPos: [4, 14, 6], fog: '#9aa3b0', fogNear: 18, fogFar: 55 },
  gameworld: { sky: [[0, '#3fa9ff'], [0.7, '#8fd8ff'], [1, '#e6f7ff']], hemi: ['#ffffff', '#7a9a5a', 1.7], sun: ['#fff6e0', 2.6], sunPos: [6, 14, 8], fog: '#bfe8ff', fogNear: 18, fogFar: 50 },
  clockhouse: { sky: [[0, '#140d1f'], [1, '#2a1d3d']], hemi: ['#c9b7ff', '#2a1d3d', 1.1], sun: ['#e8dcff', 0.8], sunPos: [2, 10, 6], fog: '#1a1228', fogNear: 9, fogFar: 32, noShadow: true },
  indoorNight: { sky: [[0, '#0b1230'], [1, '#1d2a5a']], hemi: ['#8f9ee0', '#2a2a40', 1.15], sun: ['#9fb4ff', 0.9], sunPos: [-5, 8, 6], fog: null },
  indoor: { sky: [[0, '#cfd8ff'], [1, '#f2f2ff']], hemi: ['#ffffff', '#9a8a7a', 1.7], sun: ['#fff2e0', 2.0], sunPos: [4, 9, 7], fog: null },
};

function lights(scene, time) {
  const s = SKIES[time] || SKIES.day;
  scene.background = gradientBg(s.sky);
  const hemi = new THREE.HemisphereLight(s.hemi[0], s.hemi[1], s.hemi[2]); scene.add(hemi);
  const sun = new THREE.DirectionalLight(s.sun[0], s.sun[1]);
  sun.position.set(...s.sunPos); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const c = sun.shadow.camera; c.left = -14; c.right = 14; c.top = 14; c.bottom = -14; c.near = 0.5; c.far = 60;
  sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02;
  scene.add(sun); scene.add(sun.target);
  if (s.fog) scene.fog = new THREE.Fog(s.fog, s.fogNear ?? 28, s.fogFar ?? 70);
  if (s.noShadow) sun.castShadow = false;
  return s;
}

// ---------- טקסטורות ----------
const bricks = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#d9d4d0'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#a7a09a'; g.lineWidth = 4;
  for (let r = 0; r < 8; r++) for (let c = 0; c < 5; c++) {
    const off = r % 2 ? 26 : 0;
    g.fillStyle = ['#e2ddd8', '#d6d0cb', '#dcd6d0'][(r + c) % 3];
    g.fillRect(c * 52 + off - 52, r * 32, 52, 32); g.strokeRect(c * 52 + off - 52, r * 32, 52, 32);
    g.fillRect(c * 52 + off, r * 32, 52, 32); g.strokeRect(c * 52 + off, r * 32, 52, 32);
  }
}, [10, 10]);
const wood = (base = '#9a5d33') => canvasTex(256, 256, (g, w, h) => {
  for (let i = 0; i < 8; i++) {
    g.fillStyle = ['#a8693c', '#9a5d33', '#8f5530', '#a36438'][i % 4]; g.fillRect(0, i * 32, w, 32);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, i * 32, w, 2); g.fillRect(((i * 97) % 200), i * 32, 2, 32);
  }
}, [6, 6]);

// ---------- רחוב ----------
const HOUSE_COLORS = ['#f6a07a', '#9fd38c', '#f08fb8', '#8fc3f0', '#ffd66b', '#c7a4f0', '#f5b971', '#7fd6c8'];

function house(x, z, w, h, color, opts = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  g.add(box(w, h, 4, color, 0, h / 2, 0));
  const win = mat('#1d2b4f'); const sill = mat('#f4e9e4');
  const cols = Math.max(2, Math.floor(w / 1.3));
  for (let fl = 0; fl < Math.floor((h - 1.5) / 2.1); fl++) for (let c = 0; c < cols; c++) {
    const wx = -w / 2 + (c + 0.5) * (w / cols); const wy = 2.4 + fl * 2.1;
    if (fl === 0 && c === Math.floor(cols / 2) && opts.door !== false) continue;
    g.add(box(0.62, 1.05, 0.08, win, wx, wy, 2.02)); g.add(box(0.85, 0.12, 0.25, sill, wx, wy - 0.6, 2.1));
  }
  if (opts.door !== false) {
    const dx = -w / 2 + (Math.floor(cols / 2) + 0.5) * (w / cols);
    g.add(box(1.0, 1.9, 0.1, opts.doorColor || '#7a4a2a', dx, 0.95, 2.03));
    g.add(box(0.12, 0.12, 0.1, '#ffd34d', dx + 0.35, 0.95, 2.1));
  }
  g.add(box(w + 0.3, 0.3, 4.3, opts.roof || '#c9584a', 0, h + 0.15, 0));
  if (opts.awning) { const a = box(w * 0.7, 0.1, 1.4, opts.awning, 0, 2.6, 2.6); a.rotation.x = 0.25; g.add(a); }
  return g;
}

function tree(x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s);
  g.add(box(0.35, 1.6, 0.35, '#8a5a35', 0, 0.8, 0));
  const leaf = mat('#58b84a');
  for (const [px, py, pz, r] of [[0, 2.2, 0, 0.95], [0.6, 1.9, 0.2, 0.65], [-0.55, 2.0, -0.1, 0.7], [0.1, 2.8, 0.1, 0.6]]) {
    const sp = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), leaf); sp.position.set(px, py, pz); sp.castShadow = true; g.add(sp);
  }
  return g;
}

function bunting(x1, x2, y, z) {
  const g = new THREE.Group();
  const n = Math.round(Math.abs(x2 - x1) / 0.6);
  const cols = ['#ff5d5d', '#ffd23f', '#4cc9f0', '#80ed99', '#c77dff', '#ff9f1c'];
  const line = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, Math.abs(x2 - x1), 4), mat('#ffffff'));
  line.rotation.z = Math.PI / 2; line.position.set((x1 + x2) / 2, y, z); g.add(line);
  for (let i = 0; i < n; i++) {
    const tri = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.38, 3), mat(cols[i % cols.length]));
    const k = (i + 0.5) / n; const sag = Math.sin(k * Math.PI) * 0.35;
    tri.position.set(x1 + (x2 - x1) * k, y - 0.22 - sag, z); tri.rotation.z = Math.PI; g.add(tri);
  }
  return g;
}

function street(scene, opts) {
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshStandardMaterial({ map: bricks(), roughness: 0.9 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const road = box(120, 0.02, 6, '#5c6170', 0, 0.01, 6.5); scene.add(road);
  for (let x = -40; x < 40; x += 3) scene.add(box(1.4, 0.03, 0.18, '#f5f5f5', x, 0.02, 6.5));
  scene.add(box(120, 0.18, 0.3, '#c9c3bd', 0, 0.09, 3.4));
  let x = -26; let i = opts.seed || 0;
  while (x < 26) {
    const w = 4 + ((i * 37) % 3) * 0.8; const h = 5 + ((i * 53) % 4) * 1.2;
    if (opts.gap && x + w > opts.gap[0] && x < opts.gap[1]) { x += w + 0.05; i++; continue; }
    scene.add(house(x + w / 2, -7, w, h, HOUSE_COLORS[i % HOUSE_COLORS.length], { roof: i % 2 ? '#c9584a' : '#e8e2dc', awning: i % 3 === 0 ? ['#2f6fd6', '#e64b4b', '#2fae6a'][i % 3] : null }));
    x += w + 0.05; i++;
  }
  for (const tx of [-9, -3.5, 4, 10]) if (!(opts.gap && tx > opts.gap[0] - 1 && tx < opts.gap[1] + 1)) scene.add(tree(tx, -3.6, 0.95));
  if (opts.bunting !== false) scene.add(bunting(-8, 8, 4.2, -3.2));
  for (const lx of [-6.5, 7]) { scene.add(box(0.12, 3.6, 0.12, '#333a4a', lx, 1.8, 2.8)); scene.add(box(0.5, 0.25, 0.5, '#fff6c8', lx, 3.6, 2.8)); }
  if (opts.sun !== false && (opts.time === 'day' || opts.time === 'sunset' || opts.time === 'morning' || !opts.time)) {
    const sun = new THREE.Mesh(new THREE.SphereGeometry(2.2, 24, 16), new THREE.MeshBasicMaterial({ color: '#fff35a', fog: false }));
    sun.position.set(18, 16, -45); scene.add(sun);
    const glow = new THREE.Mesh(new THREE.SphereGeometry(3.4, 24, 16), new THREE.MeshBasicMaterial({ color: '#fff7b0', transparent: true, opacity: 0.35, fog: false }));
    glow.position.copy(sun.position); scene.add(glow);
  }
}

// ---------- פנים: חדר בסיסי ----------
function room(scene, { wall = '#c9b8f0', wall2 = '#e9dcff', floor = 'wood', w = 14, d = 10, h = 5 } = {}) {
  const fm = floor === 'wood' ? new THREE.MeshStandardMaterial({ map: wood(), roughness: 0.7 }) : mat(floor);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(w, d), fm); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; fl.position.z = -d / 2 + 4; scene.add(fl);
  scene.add(box(w, h, 0.2, wall, 0, h / 2, -d + 4));
  scene.add(box(0.2, h, d, wall2, -w / 2, h / 2, -d / 2 + 4));
  scene.add(box(0.2, h, d, wall2, w / 2, h / 2, -d / 2 + 4));
  scene.add(box(w, 0.25, 0.1, '#ffffff', 0, 0.12, -d + 4.12));
  return -d + 4.1; // z של הקיר האחורי
}

function windowOn(scene, x, y, z, w = 2.4, h = 1.8, night = false) {
  scene.add(box(w + 0.25, h + 0.25, 0.08, '#ffffff', x, y, z));
  const skyTex = night ? canvasTex(256, 192, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#050a24'); gr.addColorStop(1, '#1c2a66'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { const x = (i * 97) % W, y = (i * 53) % H; g.fillRect(x, y, 2, 2); }
    g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(W * 0.75, H * 0.3, 18, 0, Math.PI * 2); g.fill();
  }) : gradientBg([[0, '#5aa6ff'], [1, '#d6eeff']]);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: skyTex }));
  sky.position.set(x, y, z + 0.05); scene.add(sky);
  scene.add(box(0.08, h, 0.06, '#ffffff', x, y, z + 0.07)); scene.add(box(w, 0.08, 0.06, '#ffffff', x, y, z + 0.07));
}

function table(x, z, w = 2.8, d = 1.4, h = 0.95, top = '#f3efe8', legs = '#b07a4a') {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  g.add(box(w, 0.12, d, top, 0, h, 0, 0.03));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(box(0.12, h, 0.12, legs, sx * (w / 2 - 0.15), h / 2, sz * (d / 2 - 0.15)));
  return g;
}

function chair(x, z, rot = 0, color = '#e07a3a', back = true) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot;
  g.add(box(0.75, 0.1, 0.75, color, 0, 0.58, 0)); if (back) g.add(box(0.75, 0.8, 0.1, color, 0, 1.0, -0.33));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(box(0.08, 0.58, 0.08, '#555', sx * 0.3, 0.29, sz * 0.3));
  return g;
}

function bowl(x, y, z, soup = '#f2a23a') {
  const g = new THREE.Group(); g.position.set(x, y, z);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.16, 0.16, 20), mat('#ffffff')); b.position.y = 0.08; b.castShadow = true; g.add(b);
  const s = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.02, 20), mat(soup)); s.position.y = 0.15; g.add(s);
  return g;
}

function kitchen(scene, opts) {
  const back = room(scene, { wall: '#bfe3d9', wall2: '#dff3ee' });
  windowOn(scene, 2.2, 2.7, back + 0.1);
  // ארונות ומקרר
  scene.add(box(4.5, 1.0, 0.9, '#ffffff', -4.4, 0.5, back + 0.5)); scene.add(box(4.6, 0.1, 1.0, '#7a8899', -4.4, 1.05, back + 0.5));
  scene.add(box(4.5, 0.9, 0.5, '#ffffff', -4.4, 3.2, back + 0.3));
  scene.add(box(1.3, 2.6, 1.0, '#e8eef4', -1.4, 1.3, back + 0.55, 0.06));
  scene.add(box(0.08, 0.6, 0.08, '#888', -0.85, 1.7, back + 1.08));
  const lamp = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.4, 20, 1, true), mat('#ffcf4d', { side: THREE.DoubleSide })); lamp.position.set(0, 4.0, -1.2); scene.add(lamp);
  scene.add(box(0.03, 0.8, 0.03, '#444', 0, 4.6, -1.2));
  scene.add(table(0, -1.2, 3.0, 1.5, 0.95, '#ffffff', '#c58a55'));
  if (opts.meal !== 'none') {
    const soup = opts.meal === 'breakfast' ? '#f5e7c4' : '#f2a23a';
    for (const bx of [-0.9, 0, 0.9]) scene.add(bowl(bx, 1.02, -0.85, soup));
    if (opts.meal === 'breakfast') { const cb = box(0.4, 0.6, 0.18, '#ff4d6d', 0.5, 1.32, -1.5); scene.add(cb); const t = sign('דגנים', 0.36, 0.3, { bg: '#ff4d6d', fg: '#fff', size: 300 }); t.position.set(0.5, 1.4, -1.40); scene.add(t); }
    else { const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.32, 0.4, 20), mat('#c0c4cc', { metalness: 0.5, roughness: 0.35 })); pot.position.set(-0.2, 1.22, -1.6); pot.castShadow = true; scene.add(pot); }
  }
  for (const cx of [-0.9, 0.9]) scene.add(chair(cx, -2.3, 0, '#e07a3a'));
}

function classroom(scene, opts) {
  const back = room(scene, { wall: '#fde2a7', wall2: '#fff1cf', w: 16 });
  const board = box(6.5, 2.6, 0.1, '#2f5d4a', 0, 2.8, back + 0.1); scene.add(board);
  const t = sign(opts.board || 'שיעור חשבון\n7 × 8 = ?', 6.1, 2.3, { bg: '#2f5d4a', fg: '#f4f4f4', size: 120, weight: 700 });
  t.position.set(0, 2.8, back + 0.17); scene.add(t);
  scene.add(box(6.8, 0.15, 0.3, '#b07a4a', 0, 1.42, back + 0.2));
  windowOn(scene, -6.5, 2.7, back + 0.1, 1.8, 1.6);
  const clock = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.08, 24), mat('#ffffff')); clock.rotation.x = Math.PI / 2; clock.position.set(5, 3.8, back + 0.15); scene.add(clock);
  scene.add(table(-2.8, back + 1.6, 2.0, 1.0, 1.0, '#c58a55', '#8a5a35'));
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
    const x = (c - 1) * 3.2, z = -1.2 + r * 2.2;
    scene.add(table(x, z, 1.6, 0.9, 0.85, '#f2d9a6', '#6a6a7a'));
    scene.add(chair(x, z + 0.85, Math.PI, ['#4cc9f0', '#f72585', '#80ed99'][c]));
  }
}

function dentist(scene, opts) {
  const back = room(scene, { wall: '#d4ecff', wall2: '#ecf7ff', floor: '#e6e9ee' });
  const p = sign('חייכו!', 1.6, 1.1, { bg: '#ffffff', fg: '#1f7ae0', size: 260, border: '#1f7ae0' }); p.position.set(-3, 2.9, back + 0.12); scene.add(p);
  const tooth = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 12), mat('#ffffff')); tooth.scale.set(1, 1.2, 0.6); tooth.position.set(3.2, 3.0, back + 0.3); scene.add(tooth);
  // כיסא טיפולים
  const g = new THREE.Group(); g.position.set(0, 0, -0.8);
  g.add(box(0.5, 0.7, 0.5, '#9aa4b2', 0, 0.35, 0));
  const seat = box(1.1, 0.25, 1.4, '#2bb3a0', 0, 0.8, 0.1, 0.08); g.add(seat);
  const backr = box(1.1, 0.25, 1.6, '#2bb3a0', 0, 1.25, -1.1, 0.08); backr.rotation.x = -0.6; g.add(backr);
  const legr = box(1.0, 0.22, 1.1, '#2bb3a0', 0, 0.62, 1.1, 0.08); legr.rotation.x = 0.4; g.add(legr);
  scene.add(g);
  scene.add(box(0.1, 3.4, 0.1, '#c9d1dc', 1.8, 1.7, -2.2));
  scene.add(box(1.4, 0.1, 0.1, '#c9d1dc', 1.2, 3.4, -2.2));
  const lamp = box(0.6, 0.2, 0.4, '#ffffff', 0.5, 3.25, -2.2, 0.05); scene.add(lamp);
  const light = new THREE.PointLight('#fff8e0', 6, 6); light.position.set(0.5, 3.0, -1.6); scene.add(light);
  scene.add(box(0.9, 0.06, 0.6, '#c9d1dc', -1.6, 1.4, -0.6));
}

function kioskBooth(x, z, priceText) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  g.add(box(4.2, 3.2, 2.6, '#f7f1e6', 0, 1.6, 0));
  g.add(box(3.0, 1.2, 0.1, '#33363f', 0, 1.95, 1.32));
  g.add(box(4.4, 0.25, 0.9, '#e8dccb', 0, 1.2, 1.6));
  for (let i = 0; i < 6; i++) { const a = box(0.75, 0.12, 1.4, i % 2 ? '#ffffff' : '#e63946', -1.85 + i * 0.74, 3.05, 1.8); a.rotation.x = 0.35; g.add(a); }
  const s = sign('קיוסק', 2.6, 0.7, { bg: '#ffd23f', fg: '#c1121f', size: 200, border: '#c1121f' }); s.position.set(0, 3.65, 1.32); g.add(s);
  for (let i = 0; i < 5; i++) g.add(box(0.35, 0.25, 0.25, ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93'][i], -1.3 + i * 0.6, 1.45, 1.5));
  if (priceText) {
    const p = sign(priceText, 1.9, 1.15, { bg: '#ffffff', fg: '#111', size: 170, border: '#111' });
    p.position.set(2.6, 1.6, 1.0); p.rotation.y = -0.25; g.add(p);
    g.add(box(0.08, 1.0, 0.08, '#6b4a2b', 2.6, 0.5, 0.95));
  }
  return g;
}

// ---------- חדר שינה ----------
const SCREENS = {};
function screenTex(state) {
  if (SCREENS[state]) return SCREENS[state];
  const t = canvasTex(512, 320, (g, W, H) => {
    if (state === 'static') {
      const img = g.createImageData(W, H); let sd = 99;
      for (let i = 0; i < img.data.length; i += 4) { sd = (sd * 16807) % 2147483647; const v = sd % 256; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
      g.putImageData(img, 0, 0); return;
    }
    if (state === 'show') { // תוכנית ילדים מצוירת: שמש, גבעות ויצור עגול
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#7fd3ff'); gr.addColorStop(1, '#e8f8ff'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.fillStyle = '#ffe14d'; g.beginPath(); g.arc(W * 0.82, H * 0.22, 36, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#7ad957'; g.beginPath(); g.ellipse(W * 0.3, H * 1.05, W * 0.5, H * 0.45, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#5cc24a'; g.beginPath(); g.ellipse(W * 0.85, H * 1.1, W * 0.45, H * 0.45, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ff6fae'; g.beginPath(); g.arc(W * 0.45, H * 0.56, 52, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff'; for (const x of [-18, 18]) { g.beginPath(); g.arc(W * 0.45 + x, H * 0.5, 13, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = '#111'; for (const x of [-15, 21]) { g.beginPath(); g.arc(W * 0.45 + x, H * 0.5, 6, 0, Math.PI * 2); g.fill(); }
      g.strokeStyle = '#111'; g.lineWidth = 5; g.beginPath(); g.arc(W * 0.45, H * 0.58, 20, 0.2, Math.PI - 0.2); g.stroke();
      return;
    }
    if (state === 'room') { // מבט מתוך הטלוויזיה אל סלון
      g.fillStyle = '#e9d9b8'; g.fillRect(0, 0, W, H); g.fillStyle = '#b07a4a'; g.fillRect(0, H * 0.72, W, H * 0.28);
      g.fillStyle = '#3fa39a'; g.fillRect(W * 0.18, H * 0.45, W * 0.64, H * 0.3); g.fillRect(W * 0.18, H * 0.32, W * 0.64, H * 0.16);
      g.fillStyle = '#9fd3ff'; g.fillRect(W * 0.7, H * 0.08, W * 0.18, H * 0.2);
      return;
    }
    if (state === 'off') { g.fillStyle = '#0a0a0e'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(40, 20, 120, H - 40); return; }
    if (state === 'win' || state === 'lose') {
      const win = state === 'win';
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, win ? '#ffcf26' : '#5a1a2a'); gr.addColorStop(1, win ? '#ff8a00' : '#1a0a14');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = '900 92px Rubik, sans-serif'; g.lineWidth = 14; g.strokeStyle = win ? '#7a3a00' : '#000'; g.fillStyle = '#fff';
      g.strokeText(win ? 'ניצחון!' : 'הפסדת!', W / 2, H * 0.42); g.fillText(win ? 'ניצחון!' : 'הפסדת!', W / 2, H * 0.42);
      g.font = '900 54px Rubik, sans-serif'; g.direction = 'ltr'; g.fillStyle = win ? '#fff6a0' : '#ff6b6b';
      g.fillText(win ? '#1' : '#2', W / 2, H * 0.75);
      return;
    }
    // משחק: שמיים, גבעות ודמויות קטנות
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#47a3ff'); gr.addColorStop(1, '#bfe6ff'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = '#5cc94a'; g.beginPath(); g.moveTo(0, H * 0.62); g.quadraticCurveTo(W * 0.3, H * 0.45, W * 0.6, H * 0.6); g.quadraticCurveTo(W * 0.85, H * 0.7, W, H * 0.55); g.lineTo(W, H); g.lineTo(0, H); g.fill();
    g.fillStyle = '#3e9c35'; g.fillRect(0, H * 0.8, W, H * 0.2);
    for (const [x, c] of [[120, '#ff5d5d'], [300, '#ffd23f'], [400, '#9b5de5']]) { g.fillStyle = c; g.fillRect(x, H * 0.55, 22, 34); g.fillStyle = '#f1c7a0'; g.fillRect(x + 2, H * 0.55 - 18, 18, 18); }
    g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(W / 2 - 14, H / 2); g.lineTo(W / 2 + 14, H / 2); g.moveTo(W / 2, H / 2 - 14); g.lineTo(W / 2, H / 2 + 14); g.stroke();
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(14, 14, 150, 34); g.fillStyle = '#fff'; g.font = '700 22px Rubik, sans-serif'; g.direction = 'rtl'; g.textAlign = 'center'; g.fillText('נשארו: 3', 89, 38);
    g.fillStyle = '#ff4d4d'; g.fillRect(W - 180, H - 40, 160, 16); g.fillStyle = '#3ee07a'; g.fillRect(W - 180, H - 40, 120, 16);
  });
  SCREENS[state] = t;
  return t;
}

function computerDesk() {
  const g = new THREE.Group();
  g.add(box(2.0, 0.1, 1.0, '#c58a55', 0, 0.95, 0, 0.02));
  for (const sx of [-1, 1]) g.add(box(0.1, 0.95, 0.9, '#8a5a35', sx * 0.92, 0.47, 0));
  g.add(box(1.36, 0.88, 0.08, '#1b1d24', 0, 1.62, -0.3, 0.03));
  g.add(box(0.12, 0.35, 0.12, '#1b1d24', 0, 1.15, -0.32));
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 0.76), new THREE.MeshBasicMaterial({ map: screenTex('game'), toneMapped: false }));
  screen.position.set(0, 1.62, -0.255); g.add(screen);
  g.add(box(0.8, 0.04, 0.28, '#2b2d36', -0.05, 1.02, 0.12, 0.01));
  g.add(box(0.14, 0.04, 0.2, '#2b2d36', 0.55, 1.02, 0.14, 0.02));
  const glow = new THREE.PointLight('#8fd0ff', 1.5, 3); glow.position.set(0, 1.6, 0.4); g.add(glow);
  g.userData.screen = screen;
  return g;
}

function bed(blanket = '#4c7bd9') {
  const g = new THREE.Group();
  g.add(box(1.9, 0.45, 3.2, '#a8693c', 0, 0.22, 0, 0.04));
  g.add(box(1.95, 1.25, 0.15, '#a8693c', 0, 0.62, -1.58, 0.04));
  g.add(box(1.8, 0.25, 3.0, '#f7f7fb', 0, 0.55, 0, 0.06));
  g.add(box(1.2, 0.22, 0.6, '#ffffff', 0, 0.75, -1.15, 0.1));
  g.add(box(1.86, 0.3, 2.0, blanket, 0, 0.78, 0.5, 0.08));
  return g;
}

function bedroom(scene, opts) {
  const night = opts.time === 'night';
  const back = room(scene, { wall: '#bcd7ff', wall2: '#dcebff' });
  windowOn(scene, opts.windowX ?? -3.4, 2.8, back + 0.1, 2.2, 1.7, night);
  const rug = box(3.4, 0.03, 2.4, '#ff9fb2', 0.2, 0.015, 0.4, 0.01); scene.add(rug);
  const poster = sign(opts.poster || 'אלוף!', 1.1, 1.4, { bg: '#ffd23f', fg: '#e63946', size: 240, border: '#e63946' });
  poster.position.set(opts.posterX ?? 4.2, 2.9, back + 0.12); scene.add(poster);
  scene.add(box(1.2, 1.6, 0.6, '#f2f2f2', 5.2, 0.8, back + 0.5, 0.04));
  if (night) { const moon = new THREE.PointLight('#9fb4ff', 5, 10); moon.position.set(opts.windowX ?? -3.4, 2.6, back + 1.5); scene.add(moon); }
  else { const lamp = new THREE.PointLight('#ffe9c0', 3, 8); lamp.position.set(0, 4.2, 0); scene.add(lamp); }
}


// ---------- חדר מדרגות אינסופי ----------
// ספירלה מרובעת סביב חלל מרכזי: 4 גרמי מדרגות לקומה, כל אחד עולה 0.8. פינות (נחיתות):
// C0=(1.65,1.65) גובה בסיס, C1=(-1.65,1.65) +0.8, C2=(-1.65,-1.65) +1.6, C3=(1.65,-1.65) +2.4, ואז C0 של הקומה הבאה (+3.2).
export const FLOOR_H = 3.2;
export const CORNERS = [[1.65, 1.65], [-1.65, 1.65], [-1.65, -1.65], [1.65, -1.65]];

function seededRnd(seed) { let s = seed % 2147483647 || 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

function stairwell(scene, opts) {
  const fMin = opts.floorMin ?? 0, fMax = opts.floorMax ?? 40;
  const label0 = opts.floorStart ?? 1;          // התווית של קומה 0
  const red = opts.red ?? 0.4, grow = opts.redGrow ?? 0.08;
  const open = opts.open !== false;              // בלי הקיר הקדמי – מבט "בית בובות"
  const concrete = mat(opts.stepColor || '#a39d93'), wallM = mat(opts.wallColor || '#cdbfa6');
  const n = fMax - fMin + 1;
  const yBot = fMin * FLOOR_H, yTop = (fMax + 1) * FLOOR_H;
  // קירות
  const H = yTop - yBot;
  const walls = [[2.5, 0, 0.1, 5.1, 0], [-2.5, 0, 0.1, 5.1, 0], [0, -2.5, 5.1, 0.1, 0]];
  if (!open) walls.push([0, 2.5, 5.1, 0.1, 0]);
  for (const [x, z, w, d] of walls) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, H, d), wallM); m.position.set(x, yBot + H / 2, z); m.receiveShadow = true; scene.add(m); }
  // רצפה בתחתית
  const fl = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.2, 5.1), concrete); fl.position.set(0, yBot - 0.1, 0); scene.add(fl);
  if (opts.cap != null) { // הקומה האחרונה: רצפה מלאה ותקרה
    const cy = opts.cap * FLOOR_H;
    const top = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.3, 5.0), concrete); top.position.set(0, cy - 0.15, 0); top.receiveShadow = true; scene.add(top);
    const ceil = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.3, 5.1), wallM); ceil.position.set(0, cy + 4.2, 0); scene.add(ceil);
    const glow = new THREE.PointLight('#ffd0d8', 6, 9); glow.position.set(0, cy + 3.2, 0.5); scene.add(glow);
  }
  // מדרגות ונחיתות (Instanced)
  const stepGeo = new THREE.BoxGeometry(1, 1, 1);
  const steps = new THREE.InstancedMesh(stepGeo, concrete, n * 4 * 4 + n * 4);
  steps.castShadow = true; steps.receiveShadow = true;
  const d = new THREE.Object3D(); let si = 0;
  const railM = mat('#3b3f4a', { metalness: 0.4, roughness: 0.5 });
  const rails = new THREE.InstancedMesh(stepGeo, railM, n * 8);
  let ri = 0;
  for (let f = fMin; f <= fMax; f++) {
    const base = f * FLOOR_H;
    if (opts.cap != null && f >= opts.cap) continue;
    for (let c = 0; c < 4; c++) {
      const [cx, cz] = CORNERS[c]; const y = base + c * 0.8;
      d.position.set(cx, y - 0.15, cz); d.rotation.set(0, 0, 0); d.scale.set(1.5, 0.3, 1.5); d.updateMatrix(); steps.setMatrixAt(si++, d.matrix);
      // גרם מדרגות מהפינה c לפינה c+1
      const [nx, nz] = CORNERS[(c + 1) % 4];
      for (let j = 0; j < 4; j++) {
        const k = (j + 0.5) / 4;
        const px = cx + (nx - cx) * (0.27 + 0.46 * k), pz = cz + (nz - cz) * (0.27 + 0.46 * k);
        const top = y + (j + 1) * 0.2;
        const alongX = Math.abs(nx - cx) > 0.1;
        d.position.set(px, top - 0.25, pz); d.scale.set(alongX ? 0.46 : 1.5, 0.5, alongX ? 1.5 : 0.46); d.updateMatrix(); steps.setMatrixAt(si++, d.matrix);
      }
      // מעקה בצד הפנימי
      const ix = cx * 0.55, iz = cz * 0.55, jx = nx * 0.55, jz = nz * 0.55;
      const len = Math.hypot(jx - ix, jz - iz);
      d.position.set((ix + jx) / 2, y + 0.4 + 0.9, (iz + jz) / 2);
      d.rotation.set(0, Math.atan2(jx - ix, jz - iz), 0); d.scale.set(0.06, 0.06, len); d.updateMatrix();
      const tilt = new THREE.Matrix4().makeRotationAxis(new THREE.Vector3(-(jz - iz), 0, jx - ix).normalize(), Math.atan2(0.8, len));
      const mtx = d.matrix.clone(); const pos = new THREE.Vector3().setFromMatrixPosition(mtx);
      mtx.setPosition(0, 0, 0); mtx.premultiply(tilt); mtx.setPosition(pos); rails.setMatrixAt(ri++, mtx);
      d.position.set(ix, y + 0.45, iz); d.rotation.set(0, 0, 0); d.scale.set(0.07, 0.9, 0.07); d.updateMatrix(); rails.setMatrixAt(ri++, d.matrix);
    }
  }
  steps.count = si; rails.count = ri; scene.add(steps); scene.add(rails);
  // אדום (מיץ? פטל?) – כתמים על המדרגות וטפטופים על הקירות, יותר ויותר בכל קומה
  const redM = new THREE.MeshStandardMaterial({ color: '#c8102e', roughness: 0.15, metalness: 0.05 });
  const rnd = seededRnd(opts.seed || 31);
  const spots = [], drips = [];
  for (let f = fMin; f <= fMax; f++) {
    const lvl = Math.max(0, f - (opts.redFrom ?? 0));
    const cnt = Math.min(40, Math.round(red * (2 + lvl * grow * 10)));
    for (let q = 0; q < cnt; q++) {
      const c = Math.floor(rnd() * 4); const [cx, cz] = CORNERS[c]; const [nx, nz] = CORNERS[(c + 1) % 4];
      const k = rnd(); const onStep = rnd() < 0.6;
      let px, pz, py;
      if (onStep) { const j = Math.floor(k * 4); const kk = (j + 0.5) / 4; px = cx + (nx - cx) * (0.27 + 0.46 * kk); pz = cz + (nz - cz) * (0.27 + 0.46 * kk); py = f * FLOOR_H + c * 0.8 + (j + 1) * 0.2; }
      else { px = cx + (rnd() - 0.5) * 1.2; pz = cz + (rnd() - 0.5) * 1.2; py = f * FLOOR_H + c * 0.8; }
      px += (rnd() - 0.5) * 0.3; pz += (rnd() - 0.5) * 0.6;
      spots.push([px, py + 0.012, pz, 0.08 + rnd() * 0.22 * (1 + lvl * grow)]);
    }
    const dc = Math.min(12, Math.round(red * lvl * grow * 6));
    for (let q = 0; q < dc; q++) {
      const side = Math.floor(rnd() * 3); const t = (rnd() - 0.5) * 4.6;
      const x = side === 0 ? 2.44 : side === 1 ? -2.44 : t, z = side === 2 ? -2.44 : t;
      drips.push([x, f * FLOOR_H + 1 + rnd() * 2, z, 0.3 + rnd() * 1.2, side]);
    }
  }
  if (spots.length) {
    const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 0.02, 14), redM, spots.length);
    spots.forEach(([x, y, z, r], i) => { d.position.set(x, y, z); d.rotation.set(0, 0, 0); d.scale.set(r, 1, r * (0.6 + (i % 5) * 0.15)); d.updateMatrix(); im.setMatrixAt(i, d.matrix); });
    scene.add(im);
  }
  if (drips.length) {
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), redM, drips.length);
    drips.forEach(([x, y, z, h, side], i) => { d.position.set(x, y, z); d.rotation.set(0, 0, 0); d.scale.set(side < 2 ? 0.03 : 0.07, h, side < 2 ? 0.07 : 0.03); d.updateMatrix(); im.setMatrixAt(i, d.matrix); });
    scene.add(im);
  }
  // שלטי קומות ומנורות על הקיר הימני, ליד נחיתה C0
  const lampM = new THREE.MeshBasicMaterial({ color: '#fff2b0' });
  for (let f = fMin; f <= fMax; f++) {
    const num = f + label0;
    const txt = opts.cap != null && f === opts.cap && opts.topLabel ? opts.topLabel : 'קומה \u200E' + num;
    const sg = sign(txt, 1.3, 0.5, { bg: '#f2ede2', fg: num > 10 && opts.redLabels ? '#b00020' : '#222', size: 150, border: '#333' });
    sg.position.set(2.44, f * FLOOR_H + 1.75, 0.9); sg.rotation.y = -Math.PI / 2; scene.add(sg);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 0.5), lampM); lamp.position.set(2.42, f * FLOOR_H + 2.6, 0.9); scene.add(lamp);
    const sg2 = sign(txt, 1.5, 0.58, { bg: '#f2ede2', fg: num > 10 && opts.redLabels ? '#b00020' : '#222', size: 150, border: '#333' });
    sg2.position.set(0.9, f * FLOOR_H + 2.05, -2.44); scene.add(sg2);
  }
}

function tower(p) {
  const floors = p.floors || 10;
  const g = house(0, 0, p.w || 6, floors * 2.1 + 1.2, p.color || '#8a8178', { roof: '#4a4440', doorColor: '#3a2a20' });
  const rnd = seededRnd(5);
  const redM = mat('#c8102e', { roughness: 0.2 });
  for (let i = 0; i < (p.drops ?? 18); i++) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.06 + rnd() * 0.12, 0.06 + rnd() * 0.12, 0.02, 12), redM);
    m.position.set(0.75 + (rnd() - 0.5) * 1.0, 0.02, 2.2 + rnd() * 3.2); g.add(m);
  }
  return g;
}

function drone() {
  const g = new THREE.Group();
  const dark = mat('#22252c'), grey = mat('#8a90a0');
  g.add(box(0.42, 0.12, 0.42, dark, 0, 0, 0, 0.04));
  for (const r of [Math.PI / 4, -Math.PI / 4]) { const a = box(1.0, 0.04, 0.06, grey, 0, 0.03, 0); a.rotation.y = r; g.add(a); }
  const rotors = [];
  for (const [x, z] of [[0.35, 0.35], [-0.35, 0.35], [0.35, -0.35], [-0.35, -0.35]]) {
    g.add(box(0.06, 0.08, 0.06, dark, x, 0.08, z));
    const r = new THREE.Group(); r.position.set(x, 0.13, z);
    for (const a of [0, Math.PI / 2]) { const b = box(0.36, 0.01, 0.05, mat('#d8dde8'), 0, 0, 0); b.rotation.y = a; r.add(b); }
    g.add(r); rotors.push(r);
  }
  const cam = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), dark); cam.position.set(0, -0.1, 0.12); g.add(cam);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: '#ff2020' })); led.position.set(0, 0.07, 0.2); g.add(led);
  g.userData.rotors = rotors; g.userData.led = led;
  return g;
}

// ---------- סלון ----------
function tvSet(state) {
  const g = new THREE.Group();
  g.add(box(2.8, 0.55, 0.6, '#5b3a26', 0, 0.28, 0, 0.04));
  g.add(box(2.5, 1.45, 0.1, '#15161b', 0, 1.5, -0.05, 0.03));
  const t = screenTex(state || 'show'); if (state === 'static') { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.36, 1.32), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
  screen.position.set(0, 1.5, 0.006); g.add(screen);
  const glow = new THREE.PointLight('#a8d8ff', 3, 6); glow.position.set(0, 1.5, 1.0); g.add(glow);
  g.userData.screen = screen; g.userData.glow = glow;
  return g;
}

function crt() {
  const g = new THREE.Group();
  g.add(box(1.0, 0.85, 0.85, '#6f6a62', 0, 0.43, 0, 0.06));
  const t = screenTex('static').clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.6), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
  screen.position.set(-0.05, 0.45, 0.431); g.add(screen);
  for (const x of [0.38]) g.add(box(0.08, 0.08, 0.04, '#333', x, 0.6, 0.44));
  g.userData.staticScreen = screen;
  return g;
}

function couch(color = '#2f8f86') {
  const g = new THREE.Group();
  g.add(box(2.7, 0.45, 1.0, color, 0, 0.32, 0, 0.08));
  g.add(box(2.7, 0.95, 0.28, color, 0, 0.75, -0.42, 0.08));
  for (const x of [-1.28, 1.28]) g.add(box(0.25, 0.7, 1.0, color, x, 0.5, 0, 0.08));
  for (const x of [-0.65, 0.65]) g.add(box(1.2, 0.14, 0.9, '#3aa39a', x, 0.6, 0.04, 0.06));
  return g;
}

function digitalClock() {
  const g = new THREE.Group();
  g.add(box(1.0, 0.42, 0.08, '#1a1a1a', 0, 0, 0, 0.03));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.34), new THREE.MeshBasicMaterial({ map: clockTex('23:59'), toneMapped: false }));
  face.position.z = 0.045; g.add(face); g.userData.clockFace = face;
  return g;
}
const CLOCKS = {};
export function clockTex(txt) {
  if (!CLOCKS[txt]) CLOCKS[txt] = canvasTex(256, 96, (g, W, H) => {
    g.fillStyle = '#0a0606'; g.fillRect(0, 0, W, H);
    g.font = '900 78px Rubik, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'ltr';
    g.shadowColor = '#ff2a2a'; g.shadowBlur = 14; g.fillStyle = '#ff3b3b'; g.fillText(txt, W / 2, H / 2 + 4);
  });
  return CLOCKS[txt];
}

function livingroom(scene, opts) {
  const night = opts.time === 'night';
  const back = room(scene, { wall: '#e8cfa8', wall2: '#f3e3c6' });
  windowOn(scene, -3.6, 2.8, back + 0.1, 2.0, 1.6, night);
  scene.add(box(4.2, 0.03, 2.8, '#c0504d', 0, 0.015, -1.2, 0.01));
  const fr = box(1.1, 0.8, 0.05, '#7a4a2a', 3.4, 2.9, back + 0.1); scene.add(fr);
  const pic = sign('משפחה', 0.95, 0.65, { bg: '#fff6e0', fg: '#7a4a2a', size: 200 }); pic.position.set(3.4, 2.9, back + 0.14); scene.add(pic);
  // מנורה עומדת
  scene.add(box(0.08, 2.2, 0.08, '#333', -4.6, 1.1, -3.2)); const shade = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.5, 20, 1, true), mat('#ffe3a3', { side: THREE.DoubleSide, emissive: '#ffcf70', emissiveIntensity: night ? 0.8 : 0.2 }));
  shade.position.set(-4.6, 2.35, -3.2); scene.add(shade);
  if (night) { const l = new THREE.PointLight('#ffcf8a', 5, 9); l.position.set(-4.6, 2.2, -3.2); scene.add(l); }
}

// ---------- ערוץ הנשכחים ----------
function tvworld(scene, opts) {
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (g, W, H) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#3a3a3a' : '#5a5a5a'; g.fillRect(x * 16, y * 16, 16, 16); } }, [20, 20]), roughness: 0.9 }));
  fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; scene.add(fl);
  const rnd = seededRnd(opts.seed || 77);
  const crts = [];
  for (let i = 0; i < 34; i++) {
    const side = i % 2 ? 1 : -1; const row = Math.floor(i / 2);
    const x = side * (2.4 + rnd() * 3.5), z = -1 - row * 1.4 - rnd(), stack = Math.floor(rnd() * 3);
    for (let k = 0; k <= stack; k++) { const c = crt(); c.position.set(x + (rnd() - 0.5) * 0.3, k * 0.86, z); c.rotation.y = -side * (0.3 + rnd() * 0.4); scene.add(c); crts.push(c); }
  }
  // טלוויזיה ענקית – השער
  const big = tvSet(opts.portal || 'room'); big.scale.setScalar(2.2); big.position.set(0, 0, opts.portalZ ?? -9); scene.add(big);
  scene.userData.crts = crts; scene.userData.portal = big;
}

// ---------- הבית של עשר השנים ----------
function clockFace(r = 0.45, ring = '#6b4a2a') {
  const g = new THREE.Group();
  const face = canvasTex(256, 256, (c, W) => {
    c.fillStyle = '#f6eedb'; c.beginPath(); c.arc(128, 128, 124, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#3a2a1a'; c.font = '700 34px Rubik, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'ltr';
    for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI * 2; c.fillText(String(i), 128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); }
  });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(r, 32), new THREE.MeshStandardMaterial({ map: face, roughness: 0.7 })); g.add(disc);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.08, 8, 32), mat(ring)); g.add(rim);
  const hands = [];
  for (const [len, w, col] of [[r * 0.55, 0.035, '#222'], [r * 0.8, 0.022, '#b00020']]) {
    const h = new THREE.Group(); const b = box(w, len, 0.01, col, 0, len / 2, 0.01); h.add(b); h.position.z = 0.01; g.add(h); hands.push(h);
  }
  g.userData.hands = hands;
  return g;
}

function oldHouse(p) {
  const g = new THREE.Group();
  const wood = mat('#5b4a5e'), dark = mat('#2d2433');
  g.add(box(7, 6, 5, wood, 0, 3, 0, 0.05));
  const roof = new THREE.Mesh(new THREE.ConeGeometry(5.4, 3.4, 4), dark); roof.position.set(0.2, 7.6, 0); roof.rotation.y = Math.PI / 4; roof.rotation.z = 0.06; roof.castShadow = true; g.add(roof);
  const glow = new THREE.MeshBasicMaterial({ color: '#ffd76a' });
  for (const [x, y] of [[-2.3, 4.2], [2.3, 4.2], [-2.3, 1.8], [2.3, 1.8]]) {
    g.add(box(1.1, 1.2, 0.1, '#1a141f', x, y, 2.52)); const w = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.0), glow); w.position.set(x, y, 2.58); g.add(w);
    g.add(box(0.08, 1.0, 0.04, '#1a141f', x, y, 2.6)); g.add(box(0.9, 0.08, 0.04, '#1a141f', x, y, 2.6));
  }
  g.add(box(1.7, 2.7, 0.12, '#1a141f', 0, 1.35, 2.52));
  const door = new THREE.Group(); door.position.set(-0.7, 0, 2.6);
  const dp = box(1.4, 2.5, 0.1, '#7a3a2a', 0.7, 1.25, 0); door.add(dp);
  door.add(box(0.12, 0.12, 0.12, '#ffd34d', 1.2, 1.25, 0.08));
  g.add(door);
  const inside = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.5), new THREE.MeshBasicMaterial({ color: '#c9a7ff' })); inside.position.set(0, 1.25, 2.55); g.add(inside);
  const clk = clockFace(0.7, '#d4af37'); clk.position.set(0, 3.6, 2.56); g.add(clk);
  const sg = sign('אסור להיכנס!', 2.2, 0.55, { bg: '#fff', fg: '#b00020', size: 170, border: '#b00020' }); sg.position.set(0, 2.95, 2.6); g.add(sg);
  for (let i = -5; i <= 5; i++) if (Math.abs(i) > 1) g.add(box(0.12, 1.0, 0.12, '#3a2a30', i * 0.75, 0.5, 5.2));
  g.add(box(3.4, 0.08, 0.08, '#3a2a30', -2.6, 0.85, 5.2)); g.add(box(3.4, 0.08, 0.08, '#3a2a30', 2.6, 0.85, 5.2));
  g.userData.door = door; g.userData.clocks = [clk];
  return g;
}

function clockhouse(scene, opts) {
  // מסדרון ארוך עם דלתות "שנה 1..10" ושעונים שרצים מהר
  const L = 34;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(6, L + 8), new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (g) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#3b2a4a' : '#5a4470'; g.fillRect(x * 16, y * 16, 16, 16); } }, [4, 20]), roughness: 0.8 }));
  fl.rotation.x = -Math.PI / 2; fl.position.z = -L / 2 + 2; fl.receiveShadow = true; scene.add(fl);
  const wallM = mat('#4a3a5e');
  for (const x of [-3, 3]) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.2, 6, L + 8), wallM); w.position.set(x, 3, -L / 2 + 2); scene.add(w); }
  const ceil = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.2, L + 8), mat('#2a2036')); ceil.position.set(0, 6, -L / 2 + 2); scene.add(ceil);
  const clocks = [];
  for (let i = 0; i < 10; i++) {
    const z = -2 - i * 3.2, side = i % 2 ? 1 : -1;
    const fr = box(0.15, 2.7, 1.6, '#1a141f', side * 2.9, 1.35, z); scene.add(fr);
    const d = box(0.1, 2.5, 1.4, ['#7a3a2a', '#2f6fd6', '#2fae6a', '#c9a24a', '#9b3fc4'][i % 5], side * 2.85, 1.25, z); scene.add(d);
    const sg = sign('שנה ' + (i + 1), 1.4, 0.45, { bg: '#f6eedb', fg: '#3a2a1a', size: 170, border: '#3a2a1a' });
    sg.position.set(side * 2.78, 2.95, z); sg.rotation.y = -side * Math.PI / 2; scene.add(sg);
    for (const dz of [-1.3, 1.3]) {
      const c = clockFace(0.32 + ((i * 7 + dz * 3) % 3) * 0.06); c.position.set(-side * 2.88, 3.2 + (i % 3) * 0.5, z + dz); c.rotation.y = side * Math.PI / 2; scene.add(c); clocks.push(c);
    }
    const lamp = new THREE.PointLight('#c9a7ff', 3, 7); lamp.position.set(0, 5.2, z); scene.add(lamp);
  }
  // דלת הכניסה מאחור (מאיפה שנכנסים)
  scene.add(box(1.7, 2.7, 0.12, '#1a141f', 0, 1.35, 3.0)); const ent = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.5), new THREE.MeshBasicMaterial({ color: '#ffe9b0' })); ent.position.set(0, 1.25, 2.93); ent.rotation.y = Math.PI; scene.add(ent);
  scene.userData.clocks = clocks;
}

// ---------- משחק מחשב ועוגיות ----------
// ---------- ציורים לבנים (הכוח הלבן): נראים כמו ציור של ילד ----------
function wob(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647 - 0.5; }
function circlePts(cx, cy, r, n = 28, j = 0.02, seed = 3, ry = r) { const w = wob(seed); const pts = []; for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2; pts.push([cx + Math.cos(a) * (r + w() * j), cy + Math.sin(a) * (ry + w() * j)]); } return pts; }
const DOODLES = {
  line: () => [[[0.1, 0.5], [0.3, 0.58], [0.5, 0.45], [0.7, 0.56], [0.9, 0.48]]],
  cookie: () => [circlePts(0.5, 0.5, 0.4, 30, 0.04, 5), circlePts(0.38, 0.6, 0.04, 8, 0.01, 7), circlePts(0.6, 0.62, 0.035, 8, 0.01, 8), circlePts(0.5, 0.38, 0.045, 8, 0.01, 9), circlePts(0.66, 0.42, 0.03, 8, 0.01, 10)],
  wings: () => [
    [[0.5, 0.55], [0.38, 0.8], [0.25, 0.92], [0.12, 0.85], [0.05, 0.7], [0.15, 0.68], [0.08, 0.55], [0.2, 0.52], [0.15, 0.4], [0.3, 0.42], [0.5, 0.5]],
    [[0.5, 0.55], [0.6, 0.7], [0.72, 0.78], [0.8, 0.72], [0.76, 0.62], [0.84, 0.58], [0.78, 0.5], [0.66, 0.48], [0.5, 0.5]]],
  dragon: () => [
    [[0.18, 0.35], [0.25, 0.5], [0.45, 0.56], [0.62, 0.52], [0.7, 0.4], [0.6, 0.3], [0.4, 0.28], [0.25, 0.3], [0.18, 0.35]],
    [[0.62, 0.52], [0.7, 0.66], [0.74, 0.76]], [[0.68, 0.48], [0.78, 0.64], [0.8, 0.72]],
    circlePts(0.79, 0.8, 0.09, 18, 0.015, 11),
    circlePts(0.81, 0.83, 0.018, 8, 0.004, 12), circlePts(0.85, 0.83, 0.032, 8, 0.004, 13),
    [[0.76, 0.75], [0.82, 0.74], [0.88, 0.76]],
    [[0.3, 0.55], [0.33, 0.64], [0.37, 0.56], [0.41, 0.66], [0.45, 0.57], [0.5, 0.67], [0.54, 0.56]],
    [[0.18, 0.35], [0.1, 0.42], [0.05, 0.55], [0.1, 0.6], [0.12, 0.52]],
    [[0.3, 0.29], [0.28, 0.12]], [[0.36, 0.28], [0.38, 0.12]], [[0.52, 0.29], [0.5, 0.12]], [[0.58, 0.3], [0.62, 0.13]],
    [[0.42, 0.52], [0.36, 0.78], [0.48, 0.72], [0.55, 0.85], [0.58, 0.6]]],
  ball: () => [circlePts(0.5, 0.5, 0.4, 26, 0.03, 15), [[0.12, 0.5], [0.3, 0.58], [0.5, 0.5], [0.7, 0.42], [0.88, 0.5]], [[0.5, 0.1], [0.42, 0.3], [0.5, 0.5], [0.58, 0.7], [0.5, 0.9]]],
  cape: () => [[[0.3, 0.92], [0.7, 0.92], [0.85, 0.12], [0.72, 0.2], [0.6, 0.1], [0.5, 0.2], [0.4, 0.1], [0.28, 0.2], [0.15, 0.12], [0.3, 0.92]], [[0.35, 0.82], [0.5, 0.76], [0.65, 0.82]]],
  star: () => { const p = []; for (let k = 0; k <= 10; k++) { const a = Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 0.18 : 0.42; p.push([0.5 + Math.cos(a) * r, 0.5 + Math.sin(a) * r]); } return [p]; },
};
const DOODLE_CACHE = new Map();
export function doodleTex(shape, k) {
  const step = Math.round(Math.max(0, Math.min(1, k)) * 20);
  const key = shape + '|' + step;
  if (DOODLE_CACHE.has(key)) return DOODLE_CACHE.get(key);
  const strokes = (DOODLES[shape] || DOODLES.line)();
  const tex = canvasTex(512, 512, (g, W) => {
    g.clearRect(0, 0, W, W); g.lineCap = 'round'; g.lineJoin = 'round';
    const segs = []; let total = 0;
    for (const st of strokes) for (let i = 1; i < st.length; i++) { const L = Math.hypot(st[i][0] - st[i - 1][0], st[i][1] - st[i - 1][1]); segs.push([st[i - 1], st[i], L, st]); total += L; }
    let left = total * step / 20;
    if (step === 20) { g.fillStyle = 'rgba(220,240,255,0.18)'; for (const st of strokes) if (st.length > 4) { g.beginPath(); st.forEach(([x, y], i) => (i ? g.lineTo(x * W, (1 - y) * W) : g.moveTo(x * W, (1 - y) * W))); g.fill(); } }
    for (const pass of [[26, 'rgba(160,210,255,0.35)'], [12, '#ffffff']]) {
      g.lineWidth = pass[0]; g.strokeStyle = pass[1]; let rem = left;
      for (const [a, b, L] of segs) { if (rem <= 0) break; const f = Math.min(1, rem / L); g.beginPath(); g.moveTo(a[0] * W, (1 - a[1]) * W); g.lineTo((a[0] + (b[0] - a[0]) * f) * W, (1 - (a[1] + (b[1] - a[1]) * f)) * W); g.stroke(); rem -= L; }
    }
  });
  DOODLE_CACHE.set(key, tex);
  return tex;
}
export function doodleMesh(shape, w = 1, h = 1) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: doodleTex(shape, 1), transparent: true, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
  m.renderOrder = 3; m.userData.doodle = shape;
  const g = new THREE.Group(); g.add(m); g.userData.doodleMesh = m; g.userData.doodle = shape;
  return g;
}

// ---------- כוחות־על: יהלום, לוח צבעים, הילה ----------
let HALO = null;
export function haloTex() {
  if (!HALO) HALO = canvasTex(128, 128, (g, W) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, W); });
  return HALO;
}

// ---------- עננים שמראים את העתיד ----------
const VISIONS = new Map();
function stick(g, x, y, s, o = {}) { // דמות מקלות: x,y = רגליים, s = גובה
  const head = y - s * 0.86, neck = y - s * 0.72, hip = y - s * 0.38;
  g.beginPath(); g.arc(x, head, s * 0.14, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.moveTo(x, neck); g.lineTo(x, hip); g.stroke();
  const a = o.arms || [[-0.3, 0.1], [0.3, 0.1]], l = o.legs || [[-0.18, 0.38], [0.18, 0.38]];
  for (const [dx, dy] of a) { g.beginPath(); g.moveTo(x, neck + s * 0.06); g.lineTo(x + dx * s, neck + s * 0.06 + dy * s); g.stroke(); }
  for (const [dx, dy] of l) { g.beginPath(); g.moveTo(x, hip); g.lineTo(x + dx * s, hip + dy * s); g.stroke(); }
  if (o.mouth === 'open') { g.beginPath(); g.ellipse(x + s * 0.03, head + s * 0.04, s * 0.05, s * 0.06, 0, 0, Math.PI * 2); g.stroke(); }
  if (o.mouth === 'smile') { g.beginPath(); g.arc(x, head, s * 0.08, 0.2, Math.PI - 0.2); g.stroke(); }
  if (o.mouth === 'sad') { g.beginPath(); g.arc(x, head + s * 0.1, s * 0.07, Math.PI + 0.3, -0.3); g.stroke(); }
}
export function visionTex(kind, frame) {
  const key = kind + '|' + frame;
  if (VISIONS.has(key)) return VISIONS.get(key);
  const tex = canvasTex(512, 384, (g, W, H) => {
    g.clearRect(0, 0, W, H);
    const gr = g.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, W * 0.5); gr.addColorStop(0, 'rgba(235,244,255,0.95)'); gr.addColorStop(0.75, 'rgba(225,238,255,0.8)'); gr.addColorStop(1, 'rgba(225,238,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#3a4a6a'; g.fillStyle = '#3a4a6a'; g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'round';
    const f = frame % 2;
    if (kind === 'slipcup') {
      if (!f) { stick(g, 190, 320, 210, { arms: [[-0.25, 0.25], [0.25, -0.05]], legs: [[-0.2, 0.38], [0.15, 0.38]] }); g.strokeRect(330, 290, 34, 30); }
      else { g.save(); g.translate(250, 250); g.rotate(-1.2); stick(g, 0, 100, 200, { arms: [[-0.35, -0.2], [0.35, -0.25]], legs: [[0.1, 0.38], [0.3, 0.3]], mouth: 'open' }); g.restore(); g.save(); g.translate(390, 200); g.rotate(0.8); g.strokeRect(-17, -15, 34, 30); g.restore(); g.font = '900 70px Rubik'; g.fillText('!', 120, 140); }
    }
    if (kind === 'ballwindow') {
      g.strokeRect(300, 130, 160, 190); g.strokeRect(335, 165, 90, 80);
      if (!f) { g.beginPath(); g.arc(140, 200, 26, 0, Math.PI * 2); g.stroke(); for (const d of [0, 1, 2]) { g.beginPath(); g.moveTo(90 - d * 18, 200 + d * 6); g.lineTo(60 - d * 18, 205 + d * 6); g.stroke(); } }
      else { for (let k = 0; k < 7; k++) { const a = k * 0.9; g.beginPath(); g.moveTo(380, 205); g.lineTo(380 + Math.cos(a) * 55, 205 + Math.sin(a) * 45); g.stroke(); } g.beginPath(); g.arc(380, 205, 22, 0, Math.PI * 2); g.stroke(); }
    }
    if (kind === 'birdpoop') {
      stick(g, 256, 340, 190, { mouth: f ? 'open' : 'smile' });
      const by = f ? 90 : 70; g.beginPath(); g.moveTo(200, by); g.quadraticCurveTo(230, by - 30, 256, by); g.quadraticCurveTo(282, by - 30, 312, by); g.stroke();
      if (!f) { g.beginPath(); g.arc(256, 130, 9, 0, Math.PI * 2); g.fill(); } else { g.beginPath(); g.ellipse(256, 170, 34, 16, 0, 0, Math.PI * 2); g.fill(); g.font = '900 54px Rubik'; g.fillText('!', 330, 190); }
    }
    if (kind === 'shout') {
      stick(g, 190, 345, 240, { arms: [[-0.25, 0.2], [0.35, -0.05]], mouth: 'open' });
      stick(g, 365, 345, 140, { arms: [[-0.22, 0.25], [0.22, 0.25]], mouth: 'sad' });
      for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(240, 150 + k * 22); g.lineTo(290 + (f ? 12 : 0), 140 + k * 26); g.stroke(); }
      if (f) { g.beginPath(); g.ellipse(352, 240, 6, 11, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(378, 250, 6, 11, 0, 0, Math.PI * 2); g.fill(); }
    }
    if (kind === 'laugh') {
      const j = f ? -18 : 0;
      stick(g, 205, 345 + j, 230, { arms: [[-0.3, -0.25], [0.32, 0.12]], mouth: 'smile' });
      stick(g, 330, 345 + j, 140, { arms: [[-0.3, 0.1], [0.3, -0.3]], mouth: 'smile' });
      g.beginPath(); g.arc(270, 330, 18, 0, Math.PI * 2); g.stroke();
      g.fillStyle = '#e63946'; for (const [hx, hy] of [[150, 90], [400, 80]]) { g.beginPath(); g.arc(hx - 10, hy, 12, 0, Math.PI * 2); g.arc(hx + 10, hy, 12, 0, Math.PI * 2); g.moveTo(hx - 22, hy + 4); g.lineTo(hx, hy + 30); g.lineTo(hx + 22, hy + 4); g.fill(); }
    }
    if (kind === 'blank') { /* ענן ריק */ }
  });
  VISIONS.set(key, tex);
  return tex;
}

function cloud(p) {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color: p.dark ? '#7d8597' : '#ffffff', roughness: 1, emissive: p.dark ? '#3c4250' : '#dfe9ff', emissiveIntensity: p.dark ? 0.25 : 0.35, fog: !p.dark });
  const rnd = seededRnd(p.seed || 9);
  const W = p.w || 4;
  if (p.vision) { // ענן "מסך": כדורים מאחור ומסביב, החזיון מלפנים
    for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; const r = W * (0.16 + rnd() * 0.08); const sp = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), m); sp.position.set(Math.cos(a) * W * 0.52, Math.sin(a) * W * 0.38, -r - W * 0.03); g.add(sp); }
    const back = new THREE.Mesh(new THREE.SphereGeometry(W * 0.5, 20, 14), m); back.scale.set(1.05, 0.75, 0.35); back.position.z = -W * 0.3; g.add(back);
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.05, W * 0.79), new THREE.MeshBasicMaterial({ map: visionTex(Array.isArray(p.vision) ? p.vision[0][0] : p.vision, 0), transparent: true, depthWrite: false, toneMapped: false, fog: false }));
    pl.position.set(0, 0, 0.02); pl.renderOrder = 4; g.add(pl); g.userData.vision = pl;
  } else {
    for (let i = 0; i < 9; i++) { const r = W * (0.18 + rnd() * 0.12); const sp = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), m); sp.position.set((rnd() - 0.5) * W * 0.9, (rnd() - 0.3) * W * 0.18, (rnd() - 0.5) * W * 0.2 - W * 0.12); sp.scale.y = 0.7; g.add(sp); }
  }
  return g;
}

// ---------- ענן שמקבל צורה (מאות "פופים" שזזים לצורה) ----------
function drawShape(g, shape, W, H) {
  g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineJoin = 'round';
  const C = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
  const L = (w, pts) => { g.lineWidth = w; g.beginPath(); g.moveTo(...pts[0]); for (const q of pts.slice(1)) g.lineTo(...q); g.stroke(); };
  const kid = (x, foot, hgt, wave, armOut) => { // דמות ילד: ראש גדול, גוף, רגליים, ידיים
    const head = hgt * 0.17, hy = foot - hgt + head;
    C(x, hy, head);
    g.fillRect(x - hgt * 0.15, hy + head * 0.9, hgt * 0.3, hgt * 0.36);
    L(hgt * 0.1, [[x - hgt * 0.08, foot - hgt * 0.36], [x - hgt * 0.1, foot - 4]]); L(hgt * 0.1, [[x + hgt * 0.08, foot - hgt * 0.36], [x + hgt * 0.1, foot - 4]]);
    const sy = hy + head * 1.2;
    L(hgt * 0.08, [[x - hgt * 0.15, sy], [x - hgt * 0.24, sy + hgt * 0.28]]);
    if (wave) L(hgt * 0.08, [[x + hgt * 0.15, sy], [x + hgt * (wave > 0 ? 0.33 : 0.38), sy - hgt * (wave > 0 ? 0.25 : 0.12)]]);
    else if (armOut) L(hgt * 0.08, [[x + hgt * 0.15, sy], [x + hgt * 0.36, sy + hgt * 0.16]]);
    else L(hgt * 0.08, [[x + hgt * 0.15, sy], [x + hgt * 0.24, sy + hgt * 0.28]]);
  };
  if (shape === 'blob') { for (const [x, y, r] of [[60, 95, 34], [100, 80, 42], [140, 92, 32], [80, 110, 30], [125, 112, 28]]) C(x, y, r); }
  if (shape === 'icecream') { g.beginPath(); g.moveTo(76, 104); g.lineTo(124, 104); g.lineTo(100, 190); g.closePath(); g.fill(); C(100, 62, 44); C(62, 84, 22); C(138, 84, 22); C(100, 14, 11); }
  if (shape === 'umbrella') { g.beginPath(); g.arc(100, 92, 74, Math.PI, 0); g.closePath(); g.fill(); L(11, [[100, 92], [100, 168], [88, 176], [80, 166]]); }
  if (shape === 'itay') kid(100, 186, 176, 0);
  if (shape === 'itayWave') kid(100, 186, 176, 1);
  if (shape === 'itayWave2') kid(100, 186, 176, -1);
  if (shape === 'arrowL') { g.beginPath(); g.moveTo(18, 100); g.lineTo(84, 44); g.lineTo(84, 76); g.lineTo(182, 76); g.lineTo(182, 124); g.lineTo(84, 124); g.lineTo(84, 156); g.closePath(); g.fill(); }
  if (shape === 'tree') { g.fillRect(88, 110, 24, 76); C(100, 72, 48); C(64, 92, 30); C(136, 92, 30); C(100, 34, 28); }
  if (shape === 'heart') { C(72, 72, 34); C(128, 72, 34); g.beginPath(); g.moveTo(40, 86); g.lineTo(100, 164); g.lineTo(160, 86); g.closePath(); g.fill(); }
  if (shape === 'brothers') { kid(62, 186, 176, 0, true); kid(138, 186, 130, 0); L(10, [[62 + 176 * 0.36, 186 - 176 + 176 * 0.34 + 176 * 0.16], [138 - 130 * 0.24, 186 - 130 + 130 * 0.34 + 130 * 0.28]]); }
}
const SHAPE_PTS = new Map();
export function cloudShapePoints(shape, N) {
  const key = shape + '|' + N;
  if (SHAPE_PTS.has(key)) return SHAPE_PTS.get(key);
  const W = 200, cv = document.createElement('canvas'); cv.width = W; cv.height = W;
  const g = cv.getContext('2d'); drawShape(g, shape, W, W);
  const d = g.getImageData(0, 0, W, W).data, inside = [];
  for (let y = 0; y < W; y += 3) for (let x = 0; x < W; x += 3) if (d[(y * W + x) * 4 + 3] > 128) inside.push([x, y]);
  const rnd = seededRnd(1234 + shape.length * 77);
  // בחירה אחידה של N נקודות (פיזור טוב: דילוג קבוע + רעש)
  const pts = [];
  for (let i = 0; i < N; i++) { const [x, y] = inside[Math.floor((i + rnd() * 0.9) * inside.length / N) % inside.length]; pts.push([x / W - 0.5 + (rnd() - 0.5) * 0.012, 0.5 - y / W, (rnd() - 0.5) * 0.12]); }
  pts.sort((a, b) => (Math.round(b[1] * 14) - Math.round(a[1] * 14)) || (a[0] - b[0])); // מיון לפי שורות: המעבר בין צורות "זורם"
  SHAPE_PTS.set(key, pts);
  return pts;
}
function cloudShape(p) {
  const N = p.n || 190;
  const m = new THREE.MeshStandardMaterial({ color: p.dark ? '#8a92a3' : '#ffffff', roughness: 1, emissive: p.dark ? '#3c4250' : '#dfe9ff', emissiveIntensity: p.dark ? 0.25 : 0.45, fog: false });
  const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 9), m, N);
  const rnd = seededRnd(p.seed || 3);
  const g = new THREE.Group(); g.add(mesh);
  g.userData.cloudShape = { mesh, N, sizes: Array.from({ length: N }, () => 0.75 + rnd() * 0.5), ph: Array.from({ length: N }, () => rnd() * 6.28) };
  return g;
}

function icecream() {
  const g = new THREE.Group();
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.26, 12), mat('#d9a35b')); cone.rotation.x = Math.PI; cone.position.y = 0.13; g.add(cone);
  const sc = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), mat('#ff9ecb')); sc.position.y = 0.3; g.add(sc);
  const sc2 = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 10), mat('#fff3c4')); sc2.position.y = 0.42; g.add(sc2);
  return g;
}

function cake(eaten) {
  const g = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.3, 0.03, 24), mat('#ffffff')); plate.position.y = 0.015; g.add(plate);
  if (eaten) { for (let i = 0; i < 6; i++) g.add(box(0.04, 0.03, 0.04, '#7a4a2a', Math.cos(i * 1.7) * 0.15, 0.045, Math.sin(i * 2.3) * 0.15)); const sm = new THREE.Mesh(new THREE.CircleGeometry(0.08, 12), mat('#ffffff')); sm.rotation.x = -Math.PI / 2; sm.position.set(0.05, 0.032, -0.04); g.add(sm); return g; }
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.18, 24), mat('#7a4a2a')); base.position.y = 0.12; base.castShadow = true; g.add(base);
  const icing = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.05, 24), mat('#ffffff')); icing.position.y = 0.22; g.add(icing);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const ch = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), mat('#e63946')); ch.position.set(Math.cos(a) * 0.18, 0.26, Math.sin(a) * 0.18); g.add(ch); }
  return g;
}
function trampoline() {
  const g = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.07, 8, 32), mat('#2f6fd6')); frame.rotation.x = Math.PI / 2; frame.position.y = 0.55; frame.castShadow = true; g.add(frame);
  const mat2 = new THREE.Mesh(new THREE.CircleGeometry(1.12, 32), mat('#22252c')); mat2.rotation.x = -Math.PI / 2; mat2.position.y = 0.54; g.add(mat2);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g.add(box(0.07, 0.55, 0.07, '#8a93a3', Math.cos(a) * 1.15, 0.27, Math.sin(a) * 1.15)); }
  return g;
}
function coinbag() {
  const g = new THREE.Group();
  const sack = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), mat('#b07a3a')); sack.scale.y = 1.1; sack.position.y = -0.2; sack.castShadow = true; g.add(sack);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.12, 0.12, 10), mat('#8a5a2a')); neck.position.y = 0.08; g.add(neck);
  const lab = sign('₪', 0.22, 0.22, { bg: '#ffd23f', fg: '#7a4a10', size: 200 }); lab.position.set(0, -0.18, 0.27); g.add(lab);
  return g;
}
function toothbrush() {
  const g = new THREE.Group();
  g.add(box(0.035, 0.32, 0.035, '#3fa9ff', 0, 0.16, 0));
  g.add(box(0.045, 0.07, 0.06, '#ffffff', 0, 0.3, 0.035));
  return g;
}
function vase(p) {
  const g = new THREE.Group();
  const whole = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.2, 0.5, 16), mat(p.color || '#2f6fd6')); body.position.y = 0.25; body.castShadow = true; whole.add(body);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.14, 16), mat(p.color || '#2f6fd6')); neck.position.y = 0.57; whole.add(neck);
  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.185, 0.06, 16), mat('#ffd23f')); stripe.position.y = 0.3; whole.add(stripe);
  g.add(whole);
  const shards = new THREE.Group(); const rnd = seededRnd(p.seed || 5);
  for (let i = 0; i < 9; i++) { const sh = box(0.12 + rnd() * 0.1, 0.03, 0.1 + rnd() * 0.08, i % 3 ? (p.color || '#2f6fd6') : '#ffd23f', (rnd() - 0.5) * 0.9, 0.02, (rnd() - 0.5) * 0.7); sh.rotation.y = rnd() * 3; shards.add(sh); }
  shards.visible = false; g.add(shards);
  g.userData.vase = { whole, shards };
  return g;
}

function cup() {
  const g = new THREE.Group();
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.26, 16, 1, true), mat('#ffffff', { side: THREE.DoubleSide })); c.rotation.z = Math.PI / 2; c.position.y = 0.11; c.castShadow = true; g.add(c);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.111, 0.1, 0.05, 16, 1, true), mat('#e63946', { side: THREE.DoubleSide })); st.rotation.z = Math.PI / 2; st.position.set(0.03, 0.11, 0); g.add(st);
  return g;
}

function umbrella(color = '#2f6fd6') {
  const g = new THREE.Group();
  const can = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.38, 10, 1, true), mat(color, { side: THREE.DoubleSide })); can.position.y = 0.95; can.castShadow = true; g.add(can);
  g.add(box(0.04, 1.0, 0.04, '#333333', 0, 0.5, 0));
  return g;
}

function rainbow(R = 9) {
  const g = new THREE.Group();
  ['#e63946', '#ff8c1a', '#ffd23f', '#3fae3a', '#2f6fd6', '#9b3fc4'].forEach((c, i) => {
    const t = new THREE.Mesh(new THREE.TorusGeometry(R * (1 - i * 0.05), R * 0.026, 8, 48, Math.PI), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.8, fog: false, depthWrite: false }));
    g.add(t);
  });
  return g;
}

function diamond() {
  const g = new THREE.Group();
  g.add(box(1.6, 0.25, 1.6, '#d9d2c3', 0, 0.12, 0, 0.04));
  g.add(box(1.0, 1.2, 1.0, '#ece6d8', 0, 0.85, 0, 0.06));
  g.add(box(1.3, 0.18, 1.3, '#d9d2c3', 0, 1.5, 0, 0.04));
  const mat = new THREE.MeshStandardMaterial({ color: '#cfe8ff', emissive: '#88aaff', emissiveIntensity: 0.4, roughness: 0.05, metalness: 0.1, flatShading: true, transparent: true, opacity: 0.92 });
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), mat); gem.scale.set(1, 1.45, 1); gem.position.y = 2.75; gem.castShadow = true; g.add(gem);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: '#88aaff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.5 }));
  halo.scale.setScalar(3.2); halo.position.y = 2.75; g.add(halo);
  const light = new THREE.PointLight('#88aaff', 2, 9); light.position.y = 2.8; g.add(light);
  g.userData.gem = { gem, mat, halo, light };
  return g;
}

function powerBoard() {
  const rows = [['#e63946', 'אדום', 'אש'], ['#2f6fd6', 'כחול', 'מים'], ['#7fd3ff', 'תכלת', 'קרח'], ['#8a5a35', 'חום', 'אדמה'], ['#3fae3a', 'ירוק', 'צמחים'], ['#9b3fc4', 'סגול', 'ברקים'], ['#ffd23f', 'צהוב', 'מהירות']];
  const tex = canvasTex(512, 720, (g, W, H) => {
    g.fillStyle = '#f6eedb'; g.fillRect(0, 0, W, H); g.strokeStyle = '#6b4a2a'; g.lineWidth = 16; g.strokeRect(8, 8, W - 16, H - 16);
    g.direction = 'rtl'; g.textAlign = 'center'; g.fillStyle = '#3a2a1a'; g.font = '900 56px Rubik, sans-serif'; g.fillText('צבעי הכוחות', W / 2, 78);
    rows.forEach(([c, name, power], i) => {
      const y = 150 + i * 80;
      g.fillStyle = c; g.beginPath(); g.arc(W - 70, y, 26, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#3a2a1a'; g.lineWidth = 4; g.stroke();
      g.fillStyle = '#3a2a1a'; g.textAlign = 'right'; g.font = '700 42px Rubik, sans-serif'; g.fillText(`${name} – ${power}`, W - 116, y + 15);
    });
  });
  const g = new THREE.Group();
  g.add(box(0.12, 2.6, 0.12, '#6b4a2a', -0.75, 1.3, -0.05)); g.add(box(0.12, 2.6, 0.12, '#6b4a2a', 0.75, 1.3, -0.05));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.25), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 })); m.position.set(0, 2.2, 0.03); g.add(m);
  g.add(box(1.7, 2.35, 0.06, '#6b4a2a', 0, 2.2, -0.02));
  return g;
}

function cookieShelf() {
  const g = new THREE.Group();
  g.add(box(2.2, 0.12, 0.6, '#c58a55', 0, 3.1, 0, 0.02));
  for (const x of [-1.0, 1.0]) g.add(box(0.1, 0.4, 0.5, '#a8693c', x, 2.85, 0));
  const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.3, 0.6, 20), new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, roughness: 0.1 }));
  jar.position.set(0, 3.46, 0); g.add(jar);
  g.add(box(0.5, 0.08, 0.5, '#e63946', 0, 3.8, 0, 0.04));
  for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 14), mat('#c58a3a')); c.position.set(((i * 37) % 5 - 2) * 0.07, 3.22 + i * 0.07, ((i * 13) % 3 - 1) * 0.07); c.rotation.x = 0.3 * (i % 2); g.add(c); }
  const lbl = sign('עוגיות', 0.6, 0.22, { bg: '#fff3d6', fg: '#7a3a00', size: 180 }); lbl.position.set(0, 3.42, 0.33); g.add(lbl);
  return g;
}

function hoop() {
  const g = new THREE.Group();
  g.add(box(0.15, 3.2, 0.15, '#555b66', 0, 1.6, 0));
  g.add(box(1.4, 0.9, 0.08, '#ffffff', 0, 3.3, 0.35));
  g.add(box(0.55, 0.4, 0.09, '#e63946', 0, 3.15, 0.36));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.03, 8, 24), mat('#ff7a1a')); ring.rotation.x = Math.PI / 2; ring.position.set(0, 2.95, 0.72); g.add(ring);
  const net = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.18, 0.4, 12, 1, true), new THREE.MeshStandardMaterial({ color: '#ffffff', wireframe: true })); net.position.set(0, 2.75, 0.72); g.add(net);
  return g;
}

function ball() {
  const t = canvasTex(128, 64, (g, W, H) => { g.fillStyle = '#ff7a1a'; g.fillRect(0, 0, W, H); g.strokeStyle = '#3a1a00'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.stroke(); });
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 14), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); m.castShadow = true;
  const g = new THREE.Group(); g.add(m); return g;
}

function slime(color = '#5fd35f') {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new RoundedBoxGeometry(0.9, 0.75, 0.9, 4, 0.25), new THREE.MeshStandardMaterial({ color, roughness: 0.25, transparent: true, opacity: 0.9 }));
  body.position.y = 0.38; body.castShadow = true; g.add(body);
  const eye = new THREE.MeshBasicMaterial({ color: '#ffffff' }), pupil = new THREE.MeshBasicMaterial({ color: '#111111' });
  for (const x of [-0.18, 0.18]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), eye); e.position.set(x, 0.5, 0.43); g.add(e);
    const pp = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), pupil); pp.position.set(x, 0.49, 0.53); g.add(pp);
  }
  g.add(box(0.3, 0.05, 0.02, '#1a3a1a', 0, 0.3, 0.46));
  g.userData.squash = body;
  return g;
}

function gameworld(scene, opts) {
  // עולם משחק צבעוני: אריחי דשא, פלטפורמות צפות, קוביות כוכב, עננים מרובעים
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (g) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#5cc94a' : '#4fb83f'; g.fillRect(x * 16, y * 16, 16, 16); } }, [24, 24]), roughness: 0.9 }));
  fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; scene.add(fl);
  const rnd = seededRnd(opts.seed || 21);
  for (let i = 0; i < 9; i++) {
    const x = (rnd() - 0.5) * 16, z = -4 - rnd() * 14, y = 2 + rnd() * 4;
    scene.add(box(2.2, 0.5, 1.2, '#b5651d', x, y, z, 0.04)); scene.add(box(2.2, 0.15, 1.2, '#5cc94a', x, y + 0.32, z, 0.03));
  }
  const starTex = canvasTex(128, 128, (g, W) => { g.fillStyle = '#ffcf26'; g.fillRect(0, 0, W, W); g.strokeStyle = '#a86400'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, W - 10);
    g.fillStyle = '#fff'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 22 : 48; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.fill(); });
  const starM = new THREE.MeshStandardMaterial({ map: starTex, emissive: '#ffcf26', emissiveIntensity: 0.25 });
  const blocks = [];
  for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.8), starM); b.position.set(-5 + i * 2.1, 3.2 + (i % 2) * 0.8, -3 - (i % 3) * 2); b.castShadow = true; scene.add(b); blocks.push(b); }
  for (let i = 0; i < 7; i++) { const c = new THREE.Group(); for (let k = 0; k < 3; k++) c.add(box(1.2, 0.6, 0.6, '#ffffff', k * 0.8, (k % 2) * 0.3, 0)); c.position.set(-14 + i * 5, 10 + (i % 3), -22 - (i % 2) * 4); scene.add(c); }
  for (const [x, z] of [[-7, -6], [7, -8], [-9, -14], [9, -16]]) { scene.add(box(0.5, 2.2, 0.5, '#8a5a35', x, 1.1, z)); scene.add(box(2.0, 1.6, 2.0, '#3fae3a', x, 2.8, z, 0.15)); }
  scene.userData.spinBlocks = blocks;
}

function juiceMachine() {
  const g = new THREE.Group();
  g.add(box(2.2, 2.0, 1.4, '#e23d5b', 0, 1.0, 0, 0.1));
  g.add(box(2.3, 0.15, 1.5, '#9b1d33', 0, 2.05, 0, 0.04));
  const glass = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.0, 1.1), new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.28, roughness: 0.05 }));
  glass.position.set(0, 2.62, 0); g.add(glass);
  g.add(box(1.7, 0.72, 1.0, '#c8102e', 0, 2.47, 0));
  for (const x of [-0.5, 0.5]) { const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.2, 12), mat('#8a90a0', { metalness: 0.6, roughness: 0.3 })); pipe.position.set(x, 3.7, 0); g.add(pipe); }
  const lbl = sign('מיץ פטל', 1.7, 0.6, { bg: '#fff3f5', fg: '#c8102e', size: 230, border: '#c8102e' }); lbl.position.set(0, 1.35, 0.71); g.add(lbl);
  const yr = sign('מאז 1924', 1.0, 0.28, { bg: '#e23d5b', fg: '#fff', size: 190 }); yr.position.set(0, 0.85, 0.71); g.add(yr);
  const tap = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.4, 12), mat('#c0c4cc', { metalness: 0.7, roughness: 0.25 })); tap.rotation.x = Math.PI / 2; tap.position.set(0.55, 0.6, 0.85); g.add(tap);
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.55, 10), new THREE.MeshStandardMaterial({ color: '#d0102e', roughness: 0.1 }));
  stream.position.set(0.55, 0.32, 1.03); g.add(stream);
  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.32, 16, 1, true), mat('#4a6fa5', { side: THREE.DoubleSide })); bucket.position.set(0.55, 0.16, 1.05); g.add(bucket);
  const pud = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.02, 28), new THREE.MeshStandardMaterial({ color: '#c8102e', roughness: 0.12 })); pud.scale.set(1, 1, 0.75); pud.position.set(0.7, 0.012, 1.6); g.add(pud);
  const valve = new THREE.Group(); valve.position.set(1.16, 1.3, 0);
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.05, 8, 24), mat('#ffd23f', { metalness: 0.4, roughness: 0.4 })); wheel.rotation.y = Math.PI / 2; valve.add(wheel);
  for (const a of [0, Math.PI / 2]) { const sp = box(0.04, 0.6, 0.04, '#ffd23f', 0, 0, 0); sp.rotation.x = a; valve.add(sp); }
  g.add(valve);
  g.userData.valve = valve; g.userData.stream = stream;
  return g;
}

function yarnBall(color = '#3a86ff') {
  const t = canvasTex(128, 64, (g, W, H) => { g.fillStyle = color; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; for (let i = -64; i < 128; i += 10) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 40, H); g.stroke(); } });
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }));
  m.castShadow = true;
  const g = new THREE.Group(); g.add(m); return g;
}

function remote() {
  const g = new THREE.Group();
  g.add(box(0.36, 0.08, 0.22, '#2b2d36', 0, 0, 0, 0.03));
  for (const x of [-0.1, 0.1]) g.add(box(0.05, 0.08, 0.05, '#888', x, 0.06, 0));
  return g;
}

// ---------- אביזרים ----------
export function coinMesh(r = 0.22) {
  const face = textTexture('₪', { w: 128, h: 128, bg: '#ffc61a', fg: '#a86400', size: 96 });
  const side = mat('#e0a400', { metalness: 0.6, roughness: 0.35 });
  const fm = new THREE.MeshStandardMaterial({ map: face, metalness: 0.5, roughness: 0.35 });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.06, 24), [side, fm, fm]);
  m.castShadow = true;
  return m;
}

export function pillow() {
  const g = new THREE.Group();
  const p = new THREE.Mesh(new RoundedBoxGeometry(1.0, 0.62, 0.3, 4, 0.14), mat('#f4f0ff')); p.castShadow = true; g.add(p);
  const s = box(1.02, 0.07, 0.32, '#9db4ff', 0, 0.14, 0); g.add(s);
  return g;
}

export function coinPile(n = 40, seed = 1) {
  const g = new THREE.Group();
  const geo = new THREE.CylinderGeometry(0.16, 0.16, 0.05, 16);
  const m = mat('#ffc61a', { metalness: 0.55, roughness: 0.35 });
  const inst = new THREE.InstancedMesh(geo, m, n); inst.castShadow = true;
  const d = new THREE.Object3D(); let s = seed;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) {
    const layer = Math.floor(Math.sqrt(i));
    const r = Math.max(0, 0.9 - layer * 0.12) * rnd();
    const a = rnd() * Math.PI * 2;
    d.position.set(Math.cos(a) * r, 0.03 + layer * 0.045, Math.sin(a) * r);
    d.rotation.set((rnd() - 0.5) * 0.4, rnd() * 3, (rnd() - 0.5) * 0.4); d.updateMatrix(); inst.setMatrixAt(i, d.matrix);
  }
  g.add(inst);
  return g;
}

export function propMesh(p) {
  switch (p.type) {
    case 'kiosk': return kioskBooth(0, 0, p.price);
    case 'crib': { const g = new THREE.Group(); g.add(box(1.6, 0.12, 1.0, '#f2e6d0', 0, 0.55, 0)); g.add(box(1.5, 0.15, 0.9, '#bfe3ff', 0, 0.66, 0, 0.05));
      for (let i = 0; i <= 8; i++) for (const z of [-0.5, 0.5]) g.add(box(0.05, 0.6, 0.05, '#f2e6d0', -0.8 + i * 0.2, 0.9, z));
      for (const z of [-0.5, 0.5]) g.add(box(1.65, 0.07, 0.07, '#f2e6d0', 0, 1.2, z));
      for (const x of [-0.8, 0.8]) { g.add(box(0.08, 1.25, 1.05, '#e8d8b8', x, 0.62, 0)); }
      for (const [x, z] of [[-0.75, -0.45], [0.75, -0.45], [-0.75, 0.45], [0.75, 0.45]]) g.add(box(0.07, 0.55, 0.07, '#e8d8b8', x, 0.27, z));
      return g; }
    case 'bottle': { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.3, 12), new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.85 })); g.add(b);
      const milk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.2, 12), mat('#fffaf0')); milk.position.y = -0.04; g.add(milk);
      const nip = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.1, 10), mat('#f5c38a')); nip.position.y = 0.2; g.add(nip); return g; }
    case 'coinpile': return coinPile(p.n || 60, p.seed || 3);
    case 'sign': { const s = sign(p.text, p.w || 2, p.h || 1, p.style || {}); s.position.y = p.y ?? 1.5; return s; }
    case 'tree': return tree(0, 0, p.scale || 1);
    case 'pillow': return pillow();
    case 'chair': return chair(0, 0, 0, p.color);
    case 'stool': return chair(0, 0, 0, p.color, false);
    case 'table': return table(0, 0, p.w, p.d, p.h);
    case 'bench': { const g = new THREE.Group(); g.add(box(2.2, 0.12, 0.6, '#b07a4a', 0, 0.55, 0)); g.add(box(2.2, 0.5, 0.1, '#b07a4a', 0, 0.9, -0.27)); for (const sx of [-1, 1]) g.add(box(0.1, 0.55, 0.5, '#444', sx * 0.95, 0.27, 0)); return g; }
    case 'computer': return computerDesk();
    case 'tower': return tower(p);
    case 'drone': return drone();
    case 'remote': return remote();
    case 'juicemachine': return juiceMachine();
    case 'oldhouse': return oldHouse(p);
    case 'cookieshelf': return cookieShelf();
    case 'diamond': return diamond();
    case 'cloud': return cloud(p);
    case 'cup': return cup();
    case 'toothbrush': return toothbrush();
    case 'trampoline': return trampoline();
    case 'cake': return cake(p.eaten);
    case 'plate': return cake(true);
    case 'coinbag': return coinbag();
    case 'vase': return vase(p);
    case 'cloudshape': return cloudShape(p);
    case 'icecream': { const g = icecream(); if (p.lying) { g.rotation.z = 1.4; g.position.y = 0.1; const w = new THREE.Group(); w.add(g); const pud = new THREE.Mesh(new THREE.CircleGeometry(0.25, 16), mat('#ff9ecb')); pud.rotation.x = -Math.PI / 2; pud.position.set(-0.3, 0.012, 0); w.add(pud); return w; } return g; }
    case 'umbrella': return umbrella(p.color);
    case 'rainbow': return rainbow(p.r);
    case 'doodle': return doodleMesh(p.shape, p.w || 1, p.h || 1);
    case 'powerboard': return powerBoard();
    case 'hoop': return hoop();
    case 'ball': return ball();
    case 'slime': return slime(p.color);
    case 'clock': return clockFace(p.r || 0.5);
    case 'tv': return tvSet(p.state);
    case 'crt': return crt();
    case 'couch': return couch(p.color);
    case 'digitalclock': return digitalClock();
    case 'yarnball': return yarnBall(p.color);
    case 'door': { const g = new THREE.Group(); g.add(box(1.5, 2.6, 0.12, '#ffffff', 0, 1.3, 0)); g.add(box(1.25, 2.4, 0.14, p.color || '#b9794a', 0, 1.2, 0.03)); g.add(box(0.1, 0.1, 0.12, '#ffd34d', 0.45, 1.2, 0.12)); return g; }
    case 'bed': return bed(p.color);
    case 'box': return box(p.w || 1, p.h || 1, p.d || 1, p.color || '#ccc', 0, (p.h || 1) / 2, 0);
    default: console.warn('אביזר לא מוכר', p.type); return new THREE.Group();
  }
}

export const SETS = { street, kitchen, classroom, dentist, bedroom, stairwell, livingroom, tvworld, clockhouse, gameworld };
export { screenTex };
export { cloud };

export function buildSet(scene, name, time, opts = {}) {
  const indoor = ['kitchen', 'classroom', 'dentist', 'bedroom', 'livingroom'].includes(name);
  lights(scene, name === 'stairwell' ? 'stairs' : name === 'tvworld' ? 'tvworld' : name === 'clockhouse' ? 'clockhouse' : name === 'gameworld' ? 'gameworld' : indoor ? (time === 'night' ? 'indoorNight' : 'indoor') : time);
  if (scene.fog && opts.fogNear != null) { scene.fog.near = opts.fogNear; scene.fog.far = opts.fogFar ?? scene.fog.far; }
  scene.traverse((o) => { if (o.isLight) o.layers.enableAll(); });
  const fn = SETS[name];
  if (!fn) { console.warn('תפאורה לא מוכרת', name); street(scene, { ...opts, time }); return; }
  fn(scene, { ...opts, time });
}
