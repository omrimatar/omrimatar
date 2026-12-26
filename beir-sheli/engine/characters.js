// דמויות מרובעות בסגנון "בלוקים" – גוף, פנים מצוירות, תסרוקות ואנימציות פרוצדורליות.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const mats = new Map();
export function mat(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!mats.has(key)) mats.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0.0, ...opts }));
  return mats.get(key);
}

function box(w, h, d, m, r = 0.04) {
  const g = r > 0 ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d);
  const mesh = new THREE.Mesh(g, m);
  mesh.castShadow = true; mesh.receiveShadow = true;
  return mesh;
}

// ---------- פנים ----------
const faceCache = new Map();
// style: { gap: חסרה שן קדמית, freckles: נמשים, big: עיניים גדולות ועגולות, brows: גבות עבות }
function faceTexture(expr, mouthOpen, blink, style = {}) {
  const key = `${expr}|${mouthOpen}|${blink}|${style.gap ? 1 : 0}${style.freckles ? 1 : 0}${style.big ? 1 : 0}${style.brows ? 1 : 0}${style.stache ? 1 : 0}`;
  if (faceCache.has(key)) return faceCache.get(key);
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#111'; g.strokeStyle = '#111'; g.lineCap = 'round'; g.lineJoin = 'round';
  const eyeY = 112, ex = 58;
  const wide = ['shock', 'surprised', 'scared'].includes(expr);
  // עיניים
  for (const s of [-1, 1]) {
    const x = 128 + s * ex;
    if (blink || expr === 'sleep') { g.lineWidth = 9; g.beginPath(); g.moveTo(x - 15, eyeY); g.lineTo(x + 15, eyeY); g.stroke(); continue; }
    if (expr === 'happy' || expr === 'laugh') { g.lineWidth = 10; g.beginPath(); g.arc(x, eyeY + 8, 16, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); continue; }
    if (expr === 'dizzy') { g.lineWidth = 8; g.beginPath(); g.moveTo(x - 13, eyeY - 13); g.lineTo(x + 13, eyeY + 13); g.moveTo(x + 13, eyeY - 13); g.lineTo(x - 13, eyeY + 13); g.stroke(); continue; }
    if (wide) {
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, eyeY, 20, 25, 0, 0, Math.PI * 2); g.fill();
      g.lineWidth = 5; g.stroke(); g.fillStyle = '#111'; g.beginPath(); g.ellipse(x, eyeY + 2, 9, 11, 0, 0, Math.PI * 2); g.fill();
      continue;
    }
    if (style.big) { // עיניים גדולות ועגולות (ילד קטן)
      g.beginPath(); g.ellipse(x, eyeY + 4, 24, 29, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#5a3418'; g.beginPath(); g.ellipse(x, eyeY + 6, 15, 18, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#111'; g.beginPath(); g.ellipse(x, eyeY + 6, 9, 11, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 8, eyeY - 6, 8, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(x - 7, eyeY + 14, 3.5, 0, Math.PI * 2); g.fill(); g.fillStyle = '#111';
      continue;
    }
    g.beginPath(); g.ellipse(x, eyeY, 11, 17, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 4, eyeY - 6, 4, 0, Math.PI * 2); g.fill(); g.fillStyle = '#111';
  }
  // גבות
  g.lineWidth = style.brows ? 12 : 9;
  const brow = (dy, tilt) => {
    for (const s of [-1, 1]) {
      const x = 128 + s * ex;
      g.beginPath(); g.moveTo(x - 20, eyeY - 38 + dy - s * tilt); g.lineTo(x + 20, eyeY - 38 + dy + s * tilt); g.stroke();
    }
  };
  if (expr === 'angry' || expr === 'determined') brow(4, -9);
  else if (expr === 'worried' || expr === 'sad' || expr === 'scared') brow(0, 8);
  else if (wide) brow(-12, 0);
  else if (expr === 'smug') { g.beginPath(); g.moveTo(128 + ex - 20, eyeY - 44); g.lineTo(128 + ex + 20, eyeY - 50); g.stroke(); }
  else if (style.brows && !blink) brow(-4, 2);
  // פה
  const my = 184;
  g.lineWidth = 9;
  if (mouthOpen) {
    const big = mouthOpen === 2 || wide;
    g.fillStyle = '#3a0a0a';
    g.beginPath(); g.ellipse(128, my, big ? 26 : 22, big ? 24 : 13, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#e0506a'; g.beginPath(); g.ellipse(128, my + (big ? 10 : 5), big ? 14 : 11, big ? 8 : 5, 0, 0, Math.PI * 2); g.fill();
  } else if (wide) {
    g.fillStyle = '#3a0a0a'; g.beginPath(); g.ellipse(128, my, 18, 22, 0, 0, Math.PI * 2); g.fill();
  } else if (expr === 'smile' || expr === 'smug') {
    g.beginPath(); g.arc(expr === 'smug' ? 138 : 128, my - 22, 30, Math.PI * 0.2, Math.PI * 0.8); g.stroke();
  } else if (expr === 'happy' || expr === 'laugh') {
    g.fillStyle = '#3a0a0a'; g.beginPath(); g.moveTo(92, my - 12); g.quadraticCurveTo(128, my + 40, 164, my - 12); g.closePath(); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.roundRect(99, my - 12, 58, style.gap ? 13 : 11, [0, 0, 5, 5]); g.fill();
    if (style.gap) { g.fillStyle = '#3a0a0a'; g.fillRect(122, my - 12, 11, 13); } // השן שנפלה
  } else if (expr === 'smile' && style.gap) {
    g.fillStyle = '#3a0a0a'; g.beginPath(); g.moveTo(100, my - 8); g.quadraticCurveTo(128, my + 22, 156, my - 8); g.closePath(); g.fill();
    g.fillStyle = '#fff'; g.fillRect(106, my - 8, 44, 9); g.fillStyle = '#3a0a0a'; g.fillRect(123, my - 8, 9, 10);
  } else if (expr === 'worried' || expr === 'scared') {
    g.beginPath(); g.moveTo(100, my + 4);
    for (let i = 0; i <= 6; i++) g.lineTo(100 + i * 9.3, my + (i % 2 ? -6 : 4));
    g.stroke();
  } else if (expr === 'sad') {
    g.beginPath(); g.arc(128, my + 26, 26, Math.PI * 1.2, Math.PI * 1.8); g.stroke();
  } else if (expr === 'determined' || expr === 'angry') {
    g.beginPath(); g.moveTo(104, my); g.lineTo(152, my - 4); g.stroke();
  } else {
    g.beginPath(); g.moveTo(110, my); g.quadraticCurveTo(128, my + 8, 146, my); g.stroke();
  }
  if (style.stache) { // שפם
    g.fillStyle = '#2a1a10';
    g.beginPath(); g.moveTo(128, 150); g.quadraticCurveTo(92, 132, 66, 168); g.quadraticCurveTo(70, 178, 82, 174); g.quadraticCurveTo(104, 168, 128, 172);
    g.quadraticCurveTo(152, 168, 174, 174); g.quadraticCurveTo(186, 178, 190, 168); g.quadraticCurveTo(164, 132, 128, 150); g.fill();
  }
  if (style.freckles) {
    g.fillStyle = 'rgba(150,90,60,.55)';
    for (const s of [-1, 1]) for (const [dx, dy] of [[0, 0], [12, 6], [-10, 8], [4, 14], [16, -6]]) { g.beginPath(); g.arc(128 + s * (74 + dx), 150 + dy, 3.2, 0, Math.PI * 2); g.fill(); }
  }
  if (expr === 'blush' || expr === 'happy') {
    g.fillStyle = 'rgba(255,90,110,.35)';
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(128 + s * 80, 160, 18, 10, 0, 0, Math.PI * 2); g.fill(); }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  faceCache.set(key, tex);
  return tex;
}

// ---------- תסרוקות ----------
function addHair(head, style, color, hs) {
  const m = mat(color);
  const add = (w, h, d, x, y, z, r = 0.05) => { const b = box(w * hs, h * hs, d * hs, m, r * hs); b.position.set(x * hs, y * hs, z * hs); head.add(b); return b; };
  const top = 0.31;
  switch (style) {
    case 'messy': {
      add(0.68, 0.15, 0.68, 0, top + 0.02, 0); add(0.68, 0.34, 0.14, 0, 0.13, -0.29); add(0.1, 0.2, 0.58, 0.31, 0.19, -0.02); add(0.1, 0.2, 0.58, -0.31, 0.19, -0.02);
      const tufts = [[-0.18, 0.18, 0.3, -0.25], [0.02, 0.22, 0.05, 0.1], [0.2, 0.16, -0.25, 0.3], [-0.05, 0.05, -0.1, -0.15]];
      for (const [x, z, rz, rx] of tufts) { const b = add(0.24, 0.13, 0.22, x, top + 0.1, z, 0.04); b.rotation.set(rx, 0, rz); }
      const fr = add(0.6, 0.09, 0.12, 0.04, top - 0.03, 0.29); fr.rotation.z = -0.12;
      break;
    }
    case 'short':
      add(0.68, 0.16, 0.68, 0, top + 0.02, 0); add(0.68, 0.36, 0.14, 0, 0.12, -0.29); add(0.1, 0.22, 0.6, 0.31, 0.18, -0.02); add(0.1, 0.22, 0.6, -0.31, 0.18, -0.02);
      add(0.6, 0.08, 0.12, 0, top - 0.04, 0.29);
      break;
    case 'spiky': {
      add(0.68, 0.14, 0.68, 0, top + 0.01, 0); add(0.68, 0.34, 0.14, 0, 0.13, -0.29); add(0.1, 0.2, 0.55, 0.31, 0.2, -0.03); add(0.1, 0.2, 0.55, -0.31, 0.2, -0.03);
      const sp = [[-0.2, 0.15, 0.25], [0.05, 0.18, -0.3], [0.22, 0.12, 0.5], [-0.05, 0.05, 0.1], [0.18, -0.15, -0.2], [-0.2, -0.15, 0.3]];
      for (const [x, z, rz] of sp) { const b = add(0.2, 0.26, 0.2, x, top + 0.14, z, 0.03); b.rotation.set(-0.35 + z, 0, rz); }
      const fr = add(0.62, 0.1, 0.12, 0, top - 0.02, 0.3); fr.rotation.x = 0.25;
      break;
    }
    case 'long':
      add(0.7, 0.16, 0.7, 0, top + 0.02, 0); add(0.72, 0.9, 0.16, 0, -0.08, -0.29); add(0.1, 0.7, 0.5, 0.33, 0.0, -0.06); add(0.1, 0.7, 0.5, -0.33, 0.0, -0.06);
      add(0.64, 0.09, 0.12, 0, top - 0.03, 0.29);
      break;
    case 'bun':
      add(0.68, 0.14, 0.68, 0, top + 0.01, 0); add(0.68, 0.34, 0.14, 0, 0.13, -0.29); add(0.1, 0.24, 0.55, 0.31, 0.18, -0.03); add(0.1, 0.24, 0.55, -0.31, 0.18, -0.03);
      { const s = new THREE.Mesh(new THREE.SphereGeometry(0.2 * hs, 16, 12), m); s.position.set(0, (top + 0.22) * hs, -0.05 * hs); s.castShadow = true; head.add(s); }
      break;
    case 'curly': {
      const g = new THREE.SphereGeometry(0.13 * hs, 10, 8);
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const s = new THREE.Mesh(g, m);
        s.position.set(Math.cos(a) * 0.27 * hs, (top + 0.05 + (i % 2) * 0.04) * hs, Math.sin(a) * 0.27 * hs - 0.02 * hs);
        if (Math.sin(a) > 0.75) s.position.y -= 0.03 * hs;
        s.castShadow = true; head.add(s);
      }
      for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(g, m); s.position.set((i - 2) * 0.12 * hs, (top + 0.12) * hs, ((i % 2) * 0.1 - 0.05) * hs); head.add(s); }
      add(0.66, 0.36, 0.14, 0, 0.12, -0.29);
      break;
    }
    case 'sides':
      add(0.12, 0.2, 0.5, 0.33, 0.12, -0.05); add(0.12, 0.2, 0.5, -0.33, 0.12, -0.05); add(0.68, 0.22, 0.12, 0, 0.1, -0.3);
      { const b = add(0.4, 0.16, 0.1, 0.1, top + 0.08, 0.05, 0.03); b.rotation.z = -0.3; b.rotation.x = 0.2; }
      break;
    default: break;
  }
}

// ---------- בניית דמות ----------
export function makeCharacter(look) {
  const kid = look.kind === 'kid';
  const banana = look.costume === 'banana';
  if (banana) look = { ...look, shirt: '#ffd83a', pants: '#f5c518' };
  const S = (kid ? 0.84 : 1.0) * (look.height || 1);           // height: גובה יחסי (ילד קטן / גדול)
  const hs = (kid ? 1.12 : 1.0) * (look.headScale || 1);      // לילדים ראש קצת יותר גדול
  const skin = mat(look.skin || '#f1c7a0');
  const shirt = mat(look.shirt || '#3a7bd5');
  const pants = mat(look.pants || '#223');
  const shoes = mat(look.shoes || '#222');

  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  const legH = 0.92, torsoH = 0.92, torsoW = 0.96, depth = 0.48, armW = 0.44;

  const hips = new THREE.Group(); hips.position.y = legH; body.add(hips);
  const legs = [];
  for (const s of [-1, 1]) {
    const pivot = new THREE.Group(); pivot.position.set(s * 0.24, 0, 0); hips.add(pivot);
    const leg = box(0.47, legH - 0.12, depth, pants); leg.position.y = -(legH - 0.12) / 2; pivot.add(leg);
    const shoe = box(0.48, 0.14, depth + 0.04, shoes, 0.03); shoe.position.set(0, -legH + 0.07, 0.02); pivot.add(shoe);
    legs.push(pivot);
  }
  const torso = new THREE.Group(); hips.add(torso);
  const t = box(torsoW, torsoH, depth, shirt, 0.05); t.position.y = torsoH / 2; torso.add(t);
  const arms = [];
  for (const s of [-1, 1]) {
    const pivot = new THREE.Group(); pivot.position.set(s * (torsoW / 2 + armW / 2 + 0.01), torsoH - 0.18, 0); torso.add(pivot);
    const arm = box(armW, torsoH - 0.12, armW, shirt); arm.position.y = -(torsoH - 0.12) / 2 + 0.18; pivot.add(arm);
    const hand = box(armW - 0.02, 0.16, armW - 0.02, skin, 0.04); hand.position.y = -(torsoH - 0.12) + 0.18 - 0.05; pivot.add(hand);
    const tip = new THREE.Group(); tip.position.y = -(torsoH - 0.12) + 0.1; pivot.add(tip);
    pivot.userData.tip = tip;
    arms.push(pivot);
  }
  const neck = new THREE.Group(); neck.position.y = torsoH; torso.add(neck);
  const head = new THREE.Group(); head.position.y = 0.35 * hs; neck.add(head);
  const headMesh = box(0.62 * hs, 0.62 * hs, 0.6 * hs, skin, 0.16 * hs); head.add(headMesh);
  const faceMat = new THREE.MeshBasicMaterial({ map: faceTexture('neutral', 0, 0), transparent: true, depthWrite: false });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.5 * hs, 0.5 * hs), faceMat);
  face.position.set(0, -0.01 * hs, 0.3 * hs + 0.006); face.renderOrder = 2; head.add(face);
  if (banana) {
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.36 * hs, 28), mat(look.skin || '#f1c7a0', { emissive: look.skin || '#f1c7a0', emissiveIntensity: 0.3 })); hole.scale.y = 1.12; hole.position.set(0, -0.01 * hs, 0.42); head.add(hole);
    face.position.z = 0.43;
  }
  if (!banana) addHair(head, look.hair, look.hairColor || '#333', hs);
  else {
    // תחפושת: גוף בננה צהוב ומעוקל, קצוות חומים, חור לפנים
    const yel = mat('#ffd83a'), brown = mat('#6b4a1e');
    const R = 0.56;
    const parts = [[0, 0.55, 0, 0], [0.04, 1.25, 0, -0.06], [0.0, 1.85, 0, 0.12]];
    for (const [x, y, z, rz] of parts) {
      const c = new THREE.Mesh(new THREE.CapsuleGeometry(R, 0.55, 8, 20), yel); c.position.set(x, y, z - 0.02); c.rotation.z = rz; c.castShadow = true; torso.add(c);
    }
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.12, 0.42, 10), brown); tip.position.set(-0.12, 2.75, -0.02); tip.rotation.z = 0.45; torso.add(tip);
    const bot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), brown); bot.position.set(0.02, -0.02, -0.02); bot.scale.y = 0.6; torso.add(bot);
    for (const sx of [-0.22, 0.22]) for (const [y, h] of [[0.35, 0.9], [2.2, 0.6]]) { const l = box(0.03, h, 0.03, mat('#e0b020'), 0); l.position.set(sx, y, R - 0.01); torso.add(l); }
    head.position.z = 0.2;
  }
  if (look.wristButton) { // כפתור זוהר על פרק היד השמאלי
    const band = new THREE.Mesh(new THREE.TorusGeometry(armW / 2 + 0.02, 0.04, 6, 20), mat('#2b2d36'));
    band.rotation.x = Math.PI / 2; band.position.y = -(torsoH - 0.12) + 0.34; arms[0].add(band);
    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.07, 18), new THREE.MeshStandardMaterial({ color: look.wristButton, emissive: look.wristButton, emissiveIntensity: 0.9 }));
    btn.rotation.x = Math.PI / 2; btn.position.set(0, -(torsoH - 0.12) + 0.34, armW / 2 + 0.05); arms[0].add(btn);
  }
  if (look.partyHat) { // כובע יום הולדת
    const tex = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d'); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#ffd23f' : '#ff4d8d'; x.fillRect(0, i * 16, 128, 16); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.2 * hs, 0.5 * hs, 20), new THREE.MeshStandardMaterial({ map: tex })); hat.position.set(0.05 * hs, 0.62 * hs, 0); hat.rotation.z = -0.15; hat.castShadow = true; head.add(hat);
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.06 * hs, 10, 8), mat('#ffffff')); pom.position.set(0.09 * hs, 0.88 * hs, 0); head.add(pom);
  }
  if (look.pacifier) { // מוצץ
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.07 * hs, 0.018 * hs, 6, 16), mat('#ff8fc8'));
    ring.position.set(0, -0.15 * hs, 0.33 * hs + 0.05); head.add(ring);
    const disk = new THREE.Mesh(new THREE.CylinderGeometry(0.1 * hs, 0.1 * hs, 0.03, 16), mat('#7fd3ff')); disk.rotation.x = Math.PI / 2; disk.position.set(0, -0.15 * hs, 0.33 * hs + 0.02); head.add(disk);
  }
  if (look.bracelet) { // צמיד חוט על יד שמאל
    const br = new THREE.Mesh(new THREE.TorusGeometry(armW / 2 + 0.02, 0.035, 6, 20), mat(look.bracelet));
    br.rotation.x = Math.PI / 2; br.position.y = -(torsoH - 0.12) + 0.36; arms[0].add(br);
  }
  if (look.glasses) {
    const gm = mat('#1a1a1a');
    for (const s of [-1, 1]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.075 * hs, 0.013 * hs, 6, 16), gm); ring.position.set(s * 0.115 * hs, 0.05 * hs, 0.31 * hs); head.add(ring);
    }
    const br = box(0.08 * hs, 0.02 * hs, 0.02 * hs, gm, 0); br.position.set(0, 0.06 * hs, 0.31 * hs); head.add(br);
  }
  root.scale.setScalar(S);
  root.userData = { faceStyle: { gap: !!look.gapTooth, freckles: !!look.freckles, big: !!look.bigEyes, brows: !!look.thickBrows, stache: !!look.mustache }, banana, body, hips, torso, legs, arms, head, neck, faceMat, S, kid, heightTop: (legH + torsoH + 0.7 * hs) * S };
  return root;
}

export function setFace(ch, expr, mouth, blink) {
  ch.userData.faceMat.map = faceTexture(expr, mouth, blink, ch.userData.faceStyle);
}

// ---------- אנימציות ----------
// כל אנימציה מחזירה תנוחה: סיבובי מפרקים + היסטים. t = זמן מתחילת האנימציה, g = זמן גלובלי.
const Z = () => ({ legL: [0, 0, 0], legR: [0, 0, 0], armL: [0, 0, 0], armR: [0, 0, 0], torso: [0, 0, 0], head: [0, 0, 0], hips: [0, 0, 0], y: 0, x: 0, z: 0 });
const sin = Math.sin, cos = Math.cos, PI = Math.PI;

export const ANIMS = {
  idle(t, g) { const p = Z(); const b = sin(g * 2.2); p.armL[2] = -0.05 - 0.02 * b; p.armR[2] = 0.05 + 0.02 * b; p.y = 0.008 * b; p.head[0] = 0.02 * b; return p; },
  talk(t, g) { const p = ANIMS.idle(t, g); p.head[0] = 0.07 * sin(g * 7); p.head[1] = 0.08 * sin(g * 2.3); p.armR[0] = -0.5 + 0.15 * sin(g * 4); p.armR[2] = 0.15; return p; },
  walk(t, g) { const p = Z(); const w = sin(g * 8); p.legL[0] = 0.6 * w; p.legR[0] = -0.6 * w; p.armL[0] = -0.55 * w; p.armR[0] = 0.55 * w; p.y = 0.04 * Math.abs(cos(g * 8)); return p; },
  run(t, g) { const p = Z(); const w = sin(g * 12); p.legL[0] = 1.0 * w; p.legR[0] = -1.0 * w; p.armL[0] = -1.0 * w; p.armR[0] = 1.0 * w; p.torso[0] = 0.25; p.y = 0.08 * Math.abs(cos(g * 12)); return p; },
  // ריקוד "חוט דנטלי": ידיים ישרות מתנדנדות מצד לצד, אגן לכיוון ההפוך
  dance(t, g) {
    const p = Z(); const f = 2.6; const ph = sin(g * f * PI); const alt = cos(g * f * PI * 2) > 0 ? 1 : -1;
    p.armL[2] = 0.55 * ph - 0.1; p.armR[2] = 0.55 * ph + 0.1; p.armL[0] = 0.45 * alt; p.armR[0] = -0.45 * alt;
    p.hips[2] = -0.18 * ph; p.x = -0.16 * ph; p.torso[2] = 0.12 * ph; p.head[2] = -0.1 * ph;
    p.legL[2] = 0.12 * ph; p.legR[2] = 0.12 * ph; p.y = 0.03 * Math.abs(sin(g * f * PI * 2));
    return p;
  },
  // ריקוד ידיים למעלה
  dance2(t, g) {
    const p = Z(); const b = sin(g * 2 * PI * 1.9);
    p.armL[2] = -2.6 - 0.25 * b; p.armR[2] = 2.6 - 0.25 * b; p.armL[0] = 0.2 * b; p.armR[0] = -0.2 * b;
    p.torso[2] = 0.12 * b; p.hips[1] = 0.25 * b; p.y = 0.07 * Math.abs(b); p.head[2] = 0.15 * b;
    p.legL[0] = 0.25 * Math.max(0, b); p.legR[0] = 0.25 * Math.max(0, -b);
    return p;
  },
  // ריקוד "היפ" – אגרופים לשמיים לסירוגין וקפיצות
  dance3(t, g) {
    const p = Z(); const b = sin(g * 2 * PI * 2.2); const up = b > 0;
    p.armL[2] = up ? -2.8 : -0.3; p.armR[2] = up ? 0.3 : 2.8; p.armL[0] = up ? 0 : -0.6; p.armR[0] = up ? -0.6 : 0;
    p.y = 0.12 * Math.abs(b); p.legL[0] = -0.3 * Math.abs(b); p.legR[0] = 0.3 * Math.abs(b); p.torso[1] = 0.2 * b; p.head[0] = -0.1 * Math.abs(b);
    return p;
  },
  // ריקוד איטי של סבא
  danceSlow(t, g) { const p = ANIMS.dance(t, g * 0.45); p.armL[2] *= 0.6; p.armR[2] *= 0.6; p.x *= 0.5; p.torso[0] = 0.12; return p; },
  // יושב
  sit(t, g) { const p = ANIMS.idle(t, g); p.legL[0] = -1.5; p.legR[0] = -1.5; p.y = -0.3; return p; },
  sitDance(t, g) { const p = ANIMS.dance(t, g); p.legL = [-1.5, 0, 0]; p.legR = [-1.5, 0, 0]; p.hips = [0, 0, 0]; p.x = 0; p.y = -0.3 + 0.04 * Math.abs(sin(g * 8)); return p; },
  // רגליים רוקדות, הידיים מנסות לעצור אותן
  struggle(t, g) {
    const p = ANIMS.dance(t, g * 1.3);
    p.armL = [-0.9 + 0.2 * sin(g * 11), 0, -0.3]; p.armR = [-0.9 + 0.2 * sin(g * 13), 0, 0.3];
    p.torso[0] = 0.35; p.head[0] = 0.25 + 0.05 * sin(g * 15); p.torso[2] = 0.05 * sin(g * 9);
    return p;
  },
  wave(t, g) { const p = ANIMS.idle(t, g); p.armR = [0, 0, 2.6 + 0.35 * sin(g * 10)]; return p; },
  point(t, g) { const p = ANIMS.idle(t, g); p.armR = [-1.5, 0, 0.1]; return p; },
  shrug(t, g) { const p = Z(); const k = Math.min(1, t * 5); p.armL = [-0.3 * k, 0, -0.7 * k]; p.armR = [-0.3 * k, 0, 0.7 * k]; p.head[2] = 0.15 * k; p.y = 0.03 * k; return p; },
  surprised(t, g) { const p = Z(); const k = Math.min(1, t * 6); p.armL = [-0.4 * k, 0, -1.2 * k]; p.armR = [-0.4 * k, 0, 1.2 * k]; p.torso[0] = -0.15 * k; p.head[0] = -0.1 * k; p.y = 0.06 * k * Math.exp(-t * 3); return p; },
  facepalm(t, g) { const p = ANIMS.idle(t, g); p.armR = [-2.3, 0, 0.55]; p.head[0] = 0.3; return p; },
  think(t, g) { const p = ANIMS.idle(t, g); p.armR = [-1.9, 0, 0.7]; p.head[2] = 0.12; p.head[0] = -0.08; return p; },
  celebrate(t, g) { const p = Z(); const b = Math.abs(sin(g * 2 * PI * 1.6)); p.armL = [0, 0, -2.7]; p.armR = [0, 0, 2.7]; p.y = 0.35 * b; p.legL[0] = 0.3 * b; p.legR[0] = -0.3 * b; return p; },
  freeze(t, g) { const p = ANIMS.dance(0, 0.19); p.head[2] = 0.003 * sin(g * 60); return p; },
  // הנפת כרית (יד ימין)
  swing(t, g) {
    // הרמה מעל הראש (0.18 שנ') ואז מכה קדימה־למטה
    const p = ANIMS.idle(t, g);
    const up = Math.min(1, t / 0.18), hit = Math.max(0, Math.min(1, (t - 0.18) / 0.17));
    p.armR = [-0.9 - 2.0 * up + 1.55 * hit * hit, 0, 0.25]; p.torso[1] = -0.35 * up + 0.7 * hit; p.torso[0] = -0.1 * up + 0.3 * hit;
    return p;
  },
  hold(t, g) { const p = ANIMS.idle(t, g); p.armR = [-2.3 + 0.05 * sin(g * 3), 0, 0.25]; return p; },
  holdUp(t, g) { const p = ANIMS.idle(t, g); p.armR = [-1.4, 0, 0.1]; p.armL = [-1.4, 0, -0.1]; return p; },
  eatDance(t, g) { const p = ANIMS.sitDance(t, g * 1.2); p.armR = [-1.3 + 0.6 * sin(g * 14), 0, 0.2 + 0.5 * sin(g * 7)]; return p; },
  lookDown(t, g) { const p = ANIMS.idle(t, g); p.head[0] = 0.45; p.armL = [-0.6, 0, -0.1]; p.armR = [-0.6, 0, 0.1]; return p; },
  sad(t, g) { const p = ANIMS.idle(t, g); p.head[0] = 0.35; p.torso[0] = 0.12; p.armL[2] = -0.02; p.armR[2] = 0.02; return p; },
  sitPlay(t, g) { const p = ANIMS.sit(t, g); p.armL = [-1.25 + 0.06 * sin(g * 21), 0, -0.12]; p.armR = [-1.25 + 0.06 * sin(g * 24 + 1), 0, 0.12]; p.torso[0] = 0.12; p.head[0] = 0.05 + 0.03 * sin(g * 3); return p; },
  laugh(t, g) { const p = ANIMS.idle(t, g); const b = sin(g * 18); p.armL = [-0.5, 0, -0.25]; p.armR = [-0.5, 0, 0.25]; p.torso[0] = 0.15 + 0.05 * b; p.head[0] = -0.2 + 0.08 * b; p.y = 0.02 * Math.abs(b); return p; },
  pointLaugh(t, g) { const p = ANIMS.laugh(t, g); p.armR = [-1.5, 0, 0.1]; return p; },
  sleepSit(t, g) { const p = ANIMS.sit(t, g); p.head = [0.35, 0, 0.25 + 0.03 * sin(g * 1.5)]; p.torso[0] = 0.1; p.armL = [-0.3, 0, -0.05]; p.armR = [-0.3, 0, 0.05]; return p; },
  bedSit(t, g) { const p = ANIMS.sit(t, g); p.armL = [-0.4, 0, -0.35]; p.armR = [-0.4, 0, 0.35]; return p; },
  climb(t, g) { const p = Z(); const w = sin(g * 7); p.legL[0] = -0.2 + 0.75 * w; p.legR[0] = -0.2 - 0.75 * w; p.armL[0] = -0.5 * w; p.armR[0] = 0.5 * w; p.torso[0] = 0.25; p.head[0] = -0.15; p.y = 0.05 * Math.abs(cos(g * 7)); return p; },
  climbTired(t, g) { const p = ANIMS.climb(t, g * 0.55); p.torso[0] = 0.45; p.head[0] = 0.25; p.armL[2] = -0.1; p.armR[2] = 0.1; return p; },
  walkDown(t, g) { const p = ANIMS.walk(t, g * 0.9); p.torso[0] = -0.08; p.head[0] = 0.2; return p; },
  lookUp(t, g) { const p = ANIMS.idle(t, g); p.head[0] = -0.55; p.torso[0] = -0.1; return p; },
  turnValve(t, g) { const p = ANIMS.idle(t, g); const w = sin(g * 7); p.armL = [-1.35 + 0.25 * w, 0, -0.15]; p.armR = [-1.35 - 0.25 * w, 0, 0.15]; p.torso[1] = 0.15 * w; p.torso[0] = 0.1; return p; },
  hug(t, g) { const p = ANIMS.idle(t, g); const k = Math.min(1, t * 4); p.armL = [-1.3 * k, -0.6 * k, 0.35 * k]; p.armR = [-1.3 * k, 0.6 * k, -0.35 * k]; p.head[2] = 0.15 * k; p.y = 0.03 * Math.abs(sin(g * 3)); return p; },
  offerHand(t, g) { const p = ANIMS.idle(t, g); p.armR = [-1.1, 0, -0.1]; p.torso[0] = 0.12; return p; },
  pull(t, g) { const p = Z(); const j = 0.04 * sin(g * 25); p.armL = [-1.25 + j, 0, -0.1]; p.armR = [-1.25 - j, 0, 0.1]; p.torso[0] = -0.3; p.legL[0] = 0.35; p.legR[0] = -0.2; p.head[0] = -0.1; return p; },
  coverEyes(t, g) { const p = ANIMS.idle(t, g); p.armL = [-2.5, 0.35, 0.55]; p.armR = [-2.5, -0.35, -0.55]; p.head[0] = 0.15; p.y = 0.01 * sin(g * 20); return p; },
  sitCoverEyes(t, g) { const p = ANIMS.coverEyes(t, g); p.legL = [-1.5, 0, 0]; p.legR = [-1.5, 0, 0]; p.y = -0.3; return p; },
  sitWatch(t, g) { const p = ANIMS.sit(t, g); p.armL = [-0.6, 0, -0.1]; p.armR = [-0.6, 0, 0.1]; p.head[0] = -0.05; return p; },
  lookAround(t, g) { const p = ANIMS.idle(t, g); p.head[1] = 0.6 * sin(g * 1.6); return p; },
  press(t, g) { const p = ANIMS.idle(t, g); const tap = Math.max(0, sin(g * 9)); p.armL = [-1.3, 0, 0.45]; p.armR = [-1.15 - 0.15 * tap, 0, -0.75]; p.head[0] = 0.25; return p; },
  pressFast(t, g) { const p = ANIMS.idle(t, g); const tap = Math.max(0, sin(g * 30)); p.armL = [-1.3, 0, 0.45]; p.armR = [-1.15 - 0.18 * tap, 0, -0.75]; p.head[0] = 0.25; p.y = 0.015 * tap; p.torso[2] = 0.03 * tap; return p; },
  highFive(t, g) { const p = ANIMS.idle(t, g); const k = Math.min(1, t * 4); p.armR = [-2.4 * k + (t > 0.35 ? 1.1 * Math.min(1, (t - 0.35) * 6) : 0), 0, 0.2]; p.y = 0.15 * Math.max(0, sin(Math.min(t, 0.5) * 6.28)); return p; },
  feed(t, g) { const p = ANIMS.idle(t, g); p.armR = [-1.25, 0, -0.25 + 0.05 * sin(g * 3)]; p.armL = [-0.9, 0, -0.1]; p.torso[0] = 0.15; return p; },
  babyCry(t, g) { const p = ANIMS.sit(t, g); const b = sin(g * 14); p.armL = [-0.3, 0, -1.0 - 0.3 * b]; p.armR = [-0.3, 0, 1.0 + 0.3 * b]; p.head[0] = -0.2; return p; },
  holdHands(t, g) { const p = ANIMS.idle(t, g); p.armR = [-0.9, 0, -0.35]; p.armL = [-1.2, 0, 0.4]; return p; },
  peek(t, g) { const p = ANIMS.idle(t, g); p.torso[0] = 0.45; p.head[0] = -0.25; p.armR = [-1.2, 0, 0.3]; p.armL = [-0.4, 0, -0.2]; return p; },
  shout(t, g) { const p = ANIMS.idle(t, g); p.armL = [-2.0, 0.3, 0.7]; p.armR = [-2.0, -0.3, -0.7]; p.head[0] = -0.1 + 0.05 * sin(g * 8); p.torso[0] = 0.15; return p; },
  fly(t, g) { const p = Z(); const b = sin(g * 5); p.armL = [-0.2, 0, -1.4 - 0.3 * b]; p.armR = [-0.2, 0, 1.4 + 0.3 * b]; p.legL[0] = 0.4; p.legR[0] = 0.25; p.torso[0] = 0.2; p.torso[2] = 0.25 * sin(g * 3); p.y = 0.1 * b; return p; },
  draw(t, g) { const p = ANIMS.idle(t, g); p.armR = [-1.4 + 0.35 * sin(g * 5), 0, 0.1 + 0.35 * cos(g * 4)]; p.head[0] = -0.05; return p; },
  throw(t, g) { const p = ANIMS.idle(t, g); const k = Math.min(1, t / 0.35); p.armR = [-2.6 + 2.0 * k * k, 0, 0.2]; p.torso[0] = 0.15 * k; return p; },
  slip(t, g) { const p = Z(); const k = Math.min(1, t / 0.35); const w = sin(g * 18); p.legL = [-1.6 * k, 0, 0]; p.legR = [-1.3 * k, 0, 0.1]; p.armL = [0, 0, -2.2 * k + 0.3 * w]; p.armR = [0, 0, 2.2 * k - 0.3 * w]; p.torso[0] = -0.7 * k; p.head[0] = -0.3 * k; p.y = 0.25 * Math.sin(Math.min(1, t / 0.5) * Math.PI) - 0.45 * Math.max(0, Math.min(1, (t - 0.35) / 0.2)); return p; },
  sitFloor(t, g) { const p = ANIMS.idle(t, g); p.legL = [-1.5, 0, 0.1]; p.legR = [-1.5, 0, -0.1]; p.y = -0.48; p.armL = [0.3, 0, -0.4]; p.armR = [0.3, 0, 0.4]; return p; },
  catchBall(t, g) { const p = ANIMS.idle(t, g); const k = Math.min(1, t * 5); p.armL = [-2.2 * k, 0.2, 0.2]; p.armR = [-2.2 * k, -0.2, -0.2]; p.y = 0.15 * Math.sin(Math.min(1, t * 2) * Math.PI); return p; },
  umbrellaUp(t, g) { const p = ANIMS.idle(t, g); const k = Math.min(1, t * 4); p.armR = [-3.05 * k, 0, 0]; return p; },
  kneel(t, g) { const p = ANIMS.idle(t, g); const k = Math.min(1, t * 3); p.legL = [-1.5 * k, 0, 0]; p.legR = [0.4 * k, 0, 0]; p.y = -0.3 * k; p.torso[0] = 0.1; p.armR = [-0.9 * k, 0, -0.2]; return p; },
  jump(t, g) { const p = Z(); const ph = (g * 1.7) % 1, air = Math.sin(ph * Math.PI); p.y = 0.55 * air; p.armL = [-2.6 * air - 0.2, 0, -0.3]; p.armR = [-2.6 * air - 0.2, 0, 0.3]; p.legL = [-0.5 * air, 0, 0]; p.legR = [-0.5 * air, 0, 0]; p.head[0] = -0.1 * air; return p; },
  bounceAir(t, g) { const p = Z(); p.armL = [-2.7, 0, -0.35]; p.armR = [-2.7, 0, 0.35]; p.legL = [-0.4, 0, -0.05]; p.legR = [-0.4, 0, 0.05]; p.head[0] = -0.15; return p; },
  floatUp(t, g) { const p = Z(); const w = sin(g * 5); p.armL = [-0.4 + 0.5 * w, 0, -1.3]; p.armR = [-0.4 - 0.5 * w, 0, 1.3]; p.legL = [0.4 * w, 0, -0.15]; p.legR = [-0.4 * w, 0, 0.15]; p.head[0] = 0.2; return p; },
  brush(t, g) { const p = ANIMS.idle(t, g); p.armR = [-1.9, 0.6 + 0.18 * sin(g * 30), -0.55]; p.head[0] = -0.05; return p; },
  armsCross(t, g) { const p = ANIMS.idle(t, g); p.armL = [-1.2, 0.9, 0.35]; p.armR = [-1.2, -0.9, -0.35]; return p; },
  lie(t, g) { const p = ANIMS.idle(t, g); return p; },
};

function lerp3(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
function blend(a, b, k) {
  const o = {};
  for (const key of Object.keys(a)) o[key] = Array.isArray(a[key]) ? lerp3(a[key], b[key], k) : a[key] + (b[key] - a[key]) * k;
  return o;
}

export function poseAt(schedule, t, phase) {
  // schedule: [[name, startTime], ...]
  let cur = 0;
  for (let i = 0; i < schedule.length; i++) if (t >= schedule[i][1]) cur = i;
  const [name, st] = schedule[cur];
  const fn = ANIMS[name] || ANIMS.idle;
  const g = t + phase;
  let p = fn(Math.max(0, t - st), g);
  const fade = 0.16;
  if (cur > 0 && t - st < fade) {
    const [pn, pst] = schedule[cur - 1];
    const prev = (ANIMS[pn] || ANIMS.idle)(Math.max(0, t - pst), g);
    p = blend(prev, p, (t - st) / fade);
  }
  return p;
}

export function applyPose(ch, p) {
  const u = ch.userData;
  u.legs[0].rotation.set(...p.legL); u.legs[1].rotation.set(...p.legR);
  u.arms[0].rotation.set(...p.armL); u.arms[1].rotation.set(...p.armR);
  u.torso.rotation.set(...p.torso);
  if (u.banana) u.head.rotation.set(p.head[0] * 0.25, p.head[1] * 0.5, p.head[2] * 0.4); // הפנים נשארות בחור של התחפושת
  else u.head.rotation.set(...p.head); u.hips.rotation.set(...p.hips);
  u.body.position.set(p.x, p.y, p.z);
}
