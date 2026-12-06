// Die frei begehbare 3D-Welt: Garten, Straße, Park mit Spazierweg und Trainingsplatz.
// Figuren und Tiere sind gezeichnete Bilder (mit Higgsfield erzeugt), die in der 3D-Welt stehen und laufen.
import * as THREE from '../vendor/three.module.min.js';
import { SPRITES } from './sprites.js';
import { BREEDS, ENTDECKUNGEN } from './data.js';

export const ZONEN = {
  garten: { x0: -14, x1: 14, z0: -30, z1: -6, tor: { x: 11, z: -6 } },
  training: { x0: 32, x1: 72, z0: 20, z1: 58, tor: { x: 51, z: 20 } },
  park: { x0: -50, x1: 26, z0: 16, z1: 74 },
};
const WELT = { x0: -62, x1: 84, z0: -34, z1: 78 };
export const GEBAEUDE = [
  { id: 'zuhause', bild: 'haus', x: 0, b: 12, farbe: 0xf2c94c, dach: 0xc0392b },
  { id: 'laden', bild: 'laden', x: -28, b: 12, farbe: 0x2bb5b0, dach: 0xe67e22 },
  { id: 'tierheim', bild: 'tierheim', x: 28, b: 13, farbe: 0x9ccc65, dach: 0x8d5a3b },
  { id: 'tierarzt', bild: 'tierarzt', x: 54, b: 11, farbe: 0xf4f6f8, dach: 0x2f80ed },
];
export const ORT_POS = {
  zuhause: { x: 0, z: 2.2 }, garten: { x: 6, z: -14 }, laden: { x: -28, z: 2.2 }, tierheim: { x: 28, z: 2.2 },
  tierarzt: { x: 54, z: 2.2 }, park: { x: -10, z: 21 }, training: { x: 51, z: 26 },
};
const PARK = { cx: -11, cz: 46, rx: 29, rz: 19 };
const TEICH = { x: -14, z: 46, r: 6.5 };

const loader = new THREE.TextureLoader();
const texCache = {};
function tex(pfad) {
  if (!texCache[pfad]) { const t = loader.load(`assets/${pfad}.webp`); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; texCache[pfad] = t; }
  return texCache[pfad];
}
const QUAD = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0);   // Bild steht mit den Füßen auf dem Boden
const rnd = (a, b) => a + Math.random() * (b - a);
const inRect = (p, r, m = 0) => p.x > r.x0 + m && p.x < r.x1 - m && p.z > r.z0 + m && p.z < r.z1 - m;

const emojiCache = {};
function emojiTex(zeichen, groesse = 96) {
  if (emojiCache[zeichen]) return emojiCache[zeichen];
  const c = document.createElement('canvas'); c.width = c.height = groesse;
  const g = c.getContext('2d'); g.font = `${groesse * 0.78}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(zeichen, groesse / 2, groesse / 2 + 4);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; emojiCache[zeichen] = t; return t;
}
function schildTex(text) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d');
  g.font = 'bold 34px system-ui, sans-serif'; const w = Math.min(246, g.measureText(text).width + 28);
  g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.roundRect((256 - w) / 2, 8, w, 48, 24); g.fill();
  g.fillStyle = '#3b2a1a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 128, 33, 230);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---------- Boden malen (wird auch für die Karte benutzt) ----------
export function maleBoden(c, pxProEinheit) {
  const g = c.getContext('2d'), k = pxProEinheit;
  const X = x => (x - WELT.x0) * k, Z = z => (z - WELT.z0) * k;
  const rect = (x0, z0, x1, z1, farbe) => { g.fillStyle = farbe; g.fillRect(X(x0), Z(z0), (x1 - x0) * k, (z1 - z0) * k); };
  rect(WELT.x0, WELT.z0, WELT.x1, WELT.z1, '#79c24a');
  // Gras lebendig machen
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = ['rgba(60,150,40,.18)', 'rgba(170,220,90,.2)', 'rgba(40,120,40,.12)'][i % 3];
    g.beginPath(); g.ellipse(Math.random() * c.width, Math.random() * c.height, rnd(4, 26) * k / 14, rnd(3, 14) * k / 14, 0, 0, 7); g.fill();
  }
  // Garten und Trainingsplatz: gemähter Rasen mit Streifen
  for (const z of [ZONEN.garten, ZONEN.training]) {
    rect(z.x0, z.z0, z.x1, z.z1, '#8fd45a');
    for (let x = z.x0; x < z.x1; x += 4) rect(x, z.z0, Math.min(x + 2, z.x1), z.z1, 'rgba(255,255,255,.07)');
  }
  // Gehwege, Straße, Zebrastreifen
  rect(WELT.x0, 1.2, WELT.x1, 5.5, '#e2d9c8'); rect(WELT.x0, 12, WELT.x1, 15, '#e2d9c8'); rect(WELT.x0, 5.5, WELT.x1, 12, '#8b8f99');
  g.strokeStyle = 'rgba(120,105,85,.35)'; g.lineWidth = 1;
  for (let x = WELT.x0; x < WELT.x1; x += 1.5) { g.beginPath(); g.moveTo(X(x), Z(1.2)); g.lineTo(X(x), Z(5.5)); g.moveTo(X(x), Z(12)); g.lineTo(X(x), Z(15)); g.stroke(); }
  for (let x = WELT.x0; x < WELT.x1; x += 5) rect(x, 8.55, x + 2.6, 8.95, '#f4f1e6');
  for (const zx of [-10, 51]) { rect(zx - 2.2, 5.5, zx + 2.2, 12, '#8b8f99'); for (let z = 5.9; z < 11.8; z += 1.2) rect(zx - 2, z, zx + 2, z + 0.6, '#f7f5ee'); }
  // Wege aus hellem Sand
  const weg = '#e8c98c';
  rect(10, -6.5, 12, 1.2, weg); rect(-8, -14.8, 12, -13.2, weg); rect(10, -14, 12, -6, weg);
  for (const b of GEBAEUDE) rect(b.x - 1.3, -1.6, b.x + 1.3, 1.2, '#d9c9a8');
  rect(-11.4, 15, -8.6, 28, weg); rect(49.6, 15, 52.4, 22, weg);
  g.strokeStyle = weg; g.lineWidth = 3.2 * k; g.beginPath(); g.ellipse(X(PARK.cx), Z(PARK.cz), PARK.rx * k, PARK.rz * k, 0, 0, 7); g.stroke();
  g.strokeStyle = 'rgba(160,120,60,.25)'; g.lineWidth = 0.25 * k; g.setLineDash([k * 0.5, k * 1.4]);
  g.beginPath(); g.ellipse(X(PARK.cx), Z(PARK.cz), PARK.rx * k, PARK.rz * k, 0, 0, 7); g.stroke(); g.setLineDash([]);
  // Teich
  g.fillStyle = '#c8b27a'; g.beginPath(); g.ellipse(X(TEICH.x), Z(TEICH.z), (TEICH.r + 0.7) * k, (TEICH.r * 0.8 + 0.7) * k, 0, 0, 7); g.fill();
  const w = g.createRadialGradient(X(TEICH.x), Z(TEICH.z), 2, X(TEICH.x), Z(TEICH.z), TEICH.r * k);
  w.addColorStop(0, '#8fdcf5'); w.addColorStop(1, '#3fa9d6'); g.fillStyle = w;
  g.beginPath(); g.ellipse(X(TEICH.x), Z(TEICH.z), TEICH.r * k, TEICH.r * 0.8 * k, 0, 0, 7); g.fill();
  // Blümchen
  for (let i = 0; i < 500; i++) {
    const p = { x: rnd(WELT.x0, WELT.x1), z: rnd(WELT.z0, WELT.z1) };
    if (p.z > 0.5 && p.z < 15.5) continue;
    g.fillStyle = ['#fff', '#ffe066', '#ff9ecb', '#c3a6ff'][i % 4]; g.beginPath(); g.arc(X(p.x), Z(p.z), 0.11 * k, 0, 7); g.fill();
  }
  return { X, Z };
}

// ---------- Figuren ----------
class Figur {
  constructor(welt, basis, startPose, hoehe, bezugPose = startPose) {
    this.welt = welt; this.basis = basis; this.x = 0; this.z = 0; this.y = 0; this.dir = 1; this.hop = 0; this.t = 0;
    this.k = hoehe / SPRITES[`${basis}/${bezugPose}`][1];
    this.mat = new THREE.MeshBasicMaterial({ map: tex(`${basis}/${startPose}`), alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(QUAD, this.mat); this.mesh.userData.figur = this;
    this.schatten = new THREE.Mesh(welt.schattenGeo, welt.schattenMat);
    this.schatten.rotation.x = -Math.PI / 2; this.schatten.position.y = 0.02;
    welt.scene.add(this.mesh, this.schatten); this.pose = null; this.setPose(startPose);
  }
  setPose(p) {
    if (this.pose === p) return; this.pose = p;
    const s = SPRITES[`${this.basis}/${p}`]; if (!s) return;
    this.mat.map = tex(`${this.basis}/${p}`); this.w = s[0] * this.k; this.h = s[1] * this.k;
  }
  sync() {
    this.mesh.position.set(this.x, this.y + this.hop, this.z); this.mesh.scale.set(this.w * this.dir, this.h, 1);
    this.mesh.quaternion.copy(this.welt.camera.quaternion);
    const s = Math.max(0.35, this.w * 0.45); this.schatten.scale.set(s, s * 0.45, 1); this.schatten.position.set(this.x, 0.02, this.z + 0.05);
    if (this.schild) this.schild.position.set(this.x, this.h + 0.35, this.z);
  }
  entfernen() { this.welt.scene.remove(this.mesh, this.schatten); if (this.schild) this.welt.scene.remove(this.schild); }
  // Läuft ein Stück auf ein Ziel zu. Gibt true zurück, wenn es erreicht ist.
  geheZu(tx, tz, tempo, dt, nah = 0.3) {
    const dx = tx - this.x, dz = tz - this.z, d = Math.hypot(dx, dz);
    if (d <= nah || !(tempo > 0)) return true;
    const s = Math.min(d, tempo * dt); this.x += dx / d * s; this.z += dz / d * s;
    if (Math.abs(dx) > 0.15) this.dir = dx > 0 ? 1 : -1;
    return false;
  }
}

class Tier extends Figur {
  constructor(welt, daten, ort) {
    const r = BREEDS[daten.rasse];
    super(welt, `pets/${daten.rasse}`, 'stand', r.size * 1.15);
    this.daten = daten; this.r = r; this.ort = ort; this.modus = 'frei'; this.warte = rnd(0.5, 2); this.ziel = null; this.lauf = 0; this.poseZeit = 0;
    this.schild = new THREE.Sprite(new THREE.SpriteMaterial({ map: schildTex(daten.name), depthTest: false })); this.schild.scale.set(2.2, 0.55, 1); this.schild.renderOrder = 5;
    welt.scene.add(this.schild);
  }
  get istHund() { return this.r.art === 'hund'; }
  laufAnim(dt, schnell, mitBall = false) {
    this.lauf += dt; this.hop = Math.abs(Math.sin(this.lauf * (schnell ? 13 : 9))) * (schnell ? 0.12 : 0.05) * this.r.size;
    if (mitBall) this.setPose('fetch'); else this.setPose(schnell && Math.floor(this.lauf / 0.14) % 2 ? 'run' : 'stand');
  }
  haltePose(pose, sekunden, danach = null) { this.vorher = danach || (this.modus === 'pose' ? this.vorher : this.modus); this.modus = 'pose'; this.setPose(pose); this.poseZeit = sekunden; this.hop = 0; }
  update(dt) {
    const w = this.welt, h = w.held; this.t += dt;
    // Ohne Leine bleibt jedes Tier in seinem sicheren Bereich – auch wenn die Hauptfigur hinausgeht.
    if (ZONEN[this.ort] && w.zone !== this.ort && ['bereit', 'komm', 'bringen', 'hatBall', 'holen'].includes(this.modus)) {
      if (w.ball.getragen || this.modus === 'holen') { w.ball.getragen = false; w.ball.liegt = false; w.ball.mesh.visible = false; }
      this.modus = 'frei'; this.ziel = null; this.warte = 1; this.vorher = 'frei';
    }
    if (this.modus === 'pose') {
      this.poseZeit -= dt; if (this.pose === 'bark' || this.pose === 'paw') this.hop = Math.abs(Math.sin(this.t * 9)) * 0.04;
      if (this.poseZeit <= 0) { this.modus = ['frei', 'bereit', 'folgen'].includes(this.vorher || 'frei') ? this.heim() : this.vorher; this.warte = 0.5; this.ziel = null; }
    } else if (this.modus === 'folgen') {
      const d = Math.hypot(h.x - this.x, h.z - this.z);
      if (d > 1.9) { this.geheZu(h.x - h.dir * 0.6, h.z + 0.4, Math.min(this.r.speed * 1.5, 2 + d * 1.6), dt, 1.2); this.laufAnim(dt, d > 3.2); this.ruhe = 0; }
      else { this.hop = 0; this.ruhe = (this.ruhe || 0) + dt; this.setPose(this.ruhe > 3.5 ? 'sit' : 'stand'); }
    } else if (this.modus === 'bereit') {
      const seite = this.x >= h.x ? 1.5 : -1.5;
      if (this.geheZu(h.x + seite, h.z + 0.5, this.r.speed * 1.4, dt, 0.35)) { this.hop = 0; this.dir = seite > 0 ? -1 : 1; this.setPose(w.wurf.aktiv ? 'sit' : 'stand'); }
      else this.laufAnim(dt, true);
    } else if (this.modus === 'komm') {
      if (this.geheZu(h.x + (this.x > h.x ? 1.2 : -1.2), h.z + 0.3, this.r.speed * 1.5, dt, 0.4)) { this.dir = this.x > h.x ? -1 : 1; this.haltePose('sit', 3, this.heim()); w.cb.angekommen?.(this); }
      else this.laufAnim(dt, true);
    } else if (this.modus === 'holen') {
      const b = w.ball;
      if (this.geheZu(b.x, b.z, this.r.speed * 1.7, dt, 0.5) && b.liegt) { b.mesh.visible = false; b.liegt = false; b.getragen = true; this.modus = 'hatBall'; this.poseZeit = 5; this.setPose('fetch'); this.hop = 0; w.cb.ballGeholt?.(this); }
      else this.laufAnim(dt, true);
    } else if (this.modus === 'hatBall') {
      this.hop = Math.abs(Math.sin(this.t * 7)) * 0.04; this.dir = h.x > this.x ? 1 : -1;
      this.poseZeit -= dt; if (this.poseZeit <= 0) this.modus = 'bringen';   // kommt nach kurzer Zeit auch von allein
    } else if (this.modus === 'bringen') {
      if (this.geheZu(h.x + (this.x > h.x ? 1.1 : -1.1), h.z + 0.3, this.r.speed * 1.4, dt, 0.4)) { w.ball.getragen = false; this.dir = this.x > h.x ? -1 : 1; this.haltePose('sit', 2.5, 'frei'); w.cb.ballZurueck?.(this); }
      else this.laufAnim(dt, true, true);
    } else if (this.modus === 'schnueffeln' && this.ziel) {
      if (this.geheZu(this.ziel.x, this.ziel.z, this.r.speed * 0.8, dt, 1.4)) { this.setPose('stand'); this.hop = Math.abs(Math.sin(this.t * 10)) * 0.03; }
      else this.laufAnim(dt, false);
    } else {   // frei herumlaufen im sicheren Bereich
      const zone = ZONEN[this.ort] || ZONEN.garten;
      if (this.ziel) {
        if (this.geheZu(this.ziel.x, this.ziel.z, this.ziel.tempo, dt)) { this.ziel = null; this.warte = rnd(1.5, 5); const katze = !this.istHund; const m = Math.random(); this.setPose(m < (katze ? 0.3 : 0.4) ? 'stand' : m < 0.7 ? 'sit' : m < (katze ? 0.85 : 0.92) ? 'down' : 'sleep'); if (this.pose === 'sleep') this.warte += 4; this.hop = 0; }
        else this.laufAnim(dt, this.ziel.tempo > this.r.speed * 0.8);
      } else {
        this.warte -= dt;
        if (this.pose === 'stand') this.hop = Math.abs(Math.sin(this.t * 3)) * 0.015;
        if (this.warte <= 0) { const flott = Math.random() < 0.35; this.ziel = { x: rnd(zone.x0 + 2, zone.x1 - 2), z: rnd(zone.z0 + 2, zone.z1 - 2), tempo: this.r.speed * (flott ? 1.1 : 0.45) }; }
      }
    }
    this.sync();
  }
  heim() { const w = this.welt; if (this !== w.aktiv) return 'frei'; return w.leine ? 'folgen' : (w.aufmerksam || w.wurf.aktiv) ? 'bereit' : 'frei'; }
}

class Welpe extends Figur {
  constructor(welt, daten, stufe) {
    super(welt, `puppies/${daten.rasse}`, String(stufe), BREEDS[daten.rasse].size * 0.6, '3');
    this.daten = daten; this.warte = rnd(0, 2); this.ziel = null; this.x = rnd(-9, -3); this.z = rnd(-24, -18);
  }
  update(dt) {
    this.t += dt;
    if (this.ziel) { if (this.geheZu(this.ziel.x, this.ziel.z, 1.6, dt)) { this.ziel = null; this.warte = rnd(1, 4); this.hop = 0; } else this.hop = Math.abs(Math.sin(this.t * 11)) * 0.07; }
    else { this.warte -= dt; if (this.warte <= 0) this.ziel = { x: rnd(-12, 2), z: rnd(-27, -15) }; }
    this.sync();
  }
}

// ---------- Die Welt ----------
export class Welt {
  constructor(canvas, cb) {
    this.cb = cb; this.canvas = canvas; this.tiere = []; this.welpen = []; this.aktiv = null; this.leine = false;
    this.eingabe = { x: 0, z: 0 }; this.laeuft = false; this.zone = 'strasse'; this.funde = []; this.suche = []; this.effekte = [];
    this.wurf = { aktiv: false, winkel: 0, kraft: 0, t: 0 }; this.kollision = [];
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color(0x9fdcff); this.scene.fog = new THREE.Fog(0x9fdcff, 55, 120);
    this.camera = new THREE.PerspectiveCamera(42, 1, 0.5, 200);
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x88aa66, 2.4));
    this.schattenGeo = new THREE.CircleGeometry(1, 20); this.schattenMat = new THREE.MeshBasicMaterial({ color: 0x1b3b12, transparent: true, opacity: 0.28, depthWrite: false });
    this.kamZiel = new THREE.Vector3(); this.kamTmp = new THREE.Vector3(); this.baueBoden(); this.baueGebaeude(); this.baueZaeune(); this.baueNatur(); this.baueBall();
    this.held = new Figur(this, 'hero', 'idle', 1.8); this.held.x = 0; this.held.z = 3; this.heldEmote = null; this.heldSchritt = 0;
    this.leineLinie = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0xc0392b }));
    this.leineLinie.frustumCulled = false; this.leineLinie.visible = false; this.scene.add(this.leineLinie);
    this.npc = []; for (const [x, pose] of [[31.5, 'erklaert'], [57, 'erklaert']]) { const f = new Figur(this, 'people', pose, 1.95); f.x = x; f.z = 0.6; this.npc.push(f); }
    this.raycaster = new THREE.Raycaster();
    canvas.addEventListener('pointerdown', e => this.tippen(e));
    window.addEventListener('resize', () => this.groesse()); this.groesse();
    this.uhr = performance.now(); this.schleife = this.schleife.bind(this);
    this.setzeKamera(true);
  }

  groesse() {
    const w = this.canvas.clientWidth || window.innerWidth, h = this.canvas.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    const hoch = w / h < 0.9; this.hochkant = hoch; this.kamAbstand = hoch ? 16 : 12; this.kamHoehe = hoch ? 12.5 : 9.5;
  }
  setzeKamera(sofort) {
    const h = this.held, b = this.ball, wf = this.wurf, a = this.aktiv; let zx = h.x, zz = h.z, weit = 1;
    const unterwegs = a && (a.modus === 'holen' || a.modus === 'hatBall' || a.modus === 'bringen');
    if (wf.aktiv) {   // beim Zielen: Hauptfigur, Pfeil und Zielring gemeinsam im Bild
      if (wf.ziel) { zx = (zx + wf.ziel.x) / 2; zz = (zz + wf.ziel.z) / 2; weit = 2; }
      else { zx += Math.sin(wf.winkel) * 7; zz -= Math.cos(wf.winkel) * 7; weit = 1.5; }
      zz += 4;   // hebt das Geschehen über die Wurf-Tasten
    } else if (b && b.fliegt) { zx = (zx + b.x) / 2; zz = (zz + b.z) / 2; weit = 1.5; }
    else if (unterwegs) { zx = (zx + a.x) / 2; zz = (zz + a.z) / 2; weit = Math.min(2.2, Math.max(1, Math.hypot(a.x - h.x, a.z - h.z) / 9)); }   // Hund mit Ball bleibt sichtbar
    else if (this.hochkant) zz += 2;   // am Handy liegt unten die Steuerung
    const ziel = this.kamTmp.set(zx, 0.8, zz); if (sofort) this.kamZiel.copy(ziel); else this.kamZiel.lerp(ziel, 0.08);
 this.zoom = sofort ? weit : (this.zoom || 1) + (weit - (this.zoom || 1)) * 0.06;   // beim Werfen etwas mehr Überblick
    this.camera.position.set(this.kamZiel.x, this.kamHoehe * this.zoom, this.kamZiel.z + this.kamAbstand * this.zoom); this.camera.lookAt(this.kamZiel);
  }

  baueBoden() {
    const k = 14, c = document.createElement('canvas'); c.width = (WELT.x1 - WELT.x0) * k; c.height = (WELT.z1 - WELT.z0) * k; maleBoden(c, k);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(WELT.x1 - WELT.x0, WELT.z1 - WELT.z0), new THREE.MeshBasicMaterial({ map: t }));
    m.rotation.x = -Math.PI / 2; m.position.set((WELT.x0 + WELT.x1) / 2, 0, (WELT.z0 + WELT.z1) / 2); this.scene.add(m);
    const aussen = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshBasicMaterial({ color: 0x6fb944 })); aussen.rotation.x = -Math.PI / 2; aussen.position.y = -0.05; this.scene.add(aussen);
    this.kollision.push({ kreis: true, x: TEICH.x, z: TEICH.z, r: TEICH.r * 0.9 });
  }
  baueGebaeude() {
    this.tueren = []; this.haeuser = [];
    for (const b of GEBAEUDE) {
      const s = SPRITES[`buildings/${b.bild}`], h = b.b * s[1] / s[0];
      const f = new THREE.Mesh(new THREE.PlaneGeometry(b.b, h), new THREE.MeshBasicMaterial({ map: tex(`buildings/${b.bild}`), alphaTest: 0.5 }));
      f.position.set(b.x, h / 2, -1.6); this.scene.add(f);
      const koerper = new THREE.Mesh(new THREE.BoxGeometry(b.b * 0.9, h * 0.62, 4.2), new THREE.MeshLambertMaterial({ color: b.farbe })); koerper.position.set(b.x, h * 0.31, -3.75); this.scene.add(koerper);
      const dach = new THREE.Mesh(new THREE.BoxGeometry(b.b * 0.96, 0.3, 4.5), new THREE.MeshLambertMaterial({ color: b.dach })); dach.position.set(b.x, h * 0.62 + 0.15, -3.75); this.scene.add(dach);
      this.kollision.push({ x0: b.x - b.b / 2, x1: b.x + b.b / 2, z0: -6, z1: -0.3 });
      this.haeuser.push(f, koerper, dach);
      this.tueren.push({ id: b.id, x: b.x, z: -0.4 });
    }
  }
  baueZaeune() {
    const holz = new THREE.MeshLambertMaterial({ color: 0xf6efe0 }), teile = [];
    const strecke = (x0, z0, x1, z1) => {
      const l = Math.hypot(x1 - x0, z1 - z0), quer = Math.abs(x1 - x0) > Math.abs(z1 - z0);
      for (const y of [0.35, 0.75]) { const m = new THREE.Mesh(new THREE.BoxGeometry(quer ? l : 0.08, 0.12, quer ? 0.08 : l), holz); m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); this.scene.add(m); }
      for (let i = 0; i <= l; i += 1) teile.push([x0 + (x1 - x0) * i / l, z0 + (z1 - z0) * i / l]);
      this.kollision.push({ x0: Math.min(x0, x1) - 0.15, x1: Math.max(x0, x1) + 0.15, z0: Math.min(z0, z1) - 0.15, z1: Math.max(z0, z1) + 0.15 });
    };
    const g = ZONEN.garten, t = ZONEN.training;
    strecke(g.x0, g.z0, g.x1, g.z0); strecke(g.x0, g.z0, g.x0, g.z1); strecke(g.x1, g.z0, g.x1, g.z1); strecke(g.x0, g.z1, -6, g.z1); strecke(6, g.z1, 9.4, g.z1); strecke(12.6, g.z1, g.x1, g.z1);
    strecke(t.x0, t.z1, t.x1, t.z1); strecke(t.x0, t.z0, t.x0, t.z1); strecke(t.x1, t.z0, t.x1, t.z1); strecke(t.x0, t.z0, 49.2, t.z0); strecke(52.8, t.z0, t.x1, t.z0);
    const pfosten = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 1, 0.14), holz, teile.length), d = new THREE.Object3D();
    teile.forEach((p, i) => { d.position.set(p[0], 0.5, p[1]); d.updateMatrix(); pfosten.setMatrixAt(i, d.matrix); }); this.scene.add(pfosten);
    // Hürden und Hütchen auf dem Trainingsplatz (nur Deko)
    for (const [x, z] of [[40, 50], [46, 53], [64, 51]]) { const m = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.7, 12), new THREE.MeshLambertMaterial({ color: 0xff7a1a })); m.position.set(x, 0.35, z); this.scene.add(m); }
  }
  baueNatur() {
    this.deko = [];
    const stell = (name, x, z, hoehe, fest = 0) => {
      const s = SPRITES[`props/${name}`], m = new THREE.Mesh(QUAD, new THREE.MeshBasicMaterial({ map: tex(`props/${name}`), alphaTest: 0.5 }));
      m.position.set(x, 0, z); m.scale.set(hoehe * s[0] / s[1], hoehe, 1); this.scene.add(m); this.deko.push(m);
      const sch = new THREE.Mesh(this.schattenGeo, this.schattenMat); sch.rotation.x = -Math.PI / 2; sch.position.set(x, 0.015, z); sch.scale.set(hoehe * 0.28, hoehe * 0.12, 1); this.scene.add(sch);
      if (fest) this.kollision.push({ kreis: true, x, z, r: fest });
    };
    stell('apple', 9, -25, 5.5, 0.6); stell('doghouse', -10.5, -26.5, 2.3, 1.1); stell('flowers', -12.5, -9, 1.5); stell('flowers', 4, -28.6, 1.5); stell('bush', -4, -28.8, 1.7); stell('bush', 12.6, -18, 1.6);
    for (let x = -56; x <= 80; x += 14) stell('lamp', x + 5, 12.6, 4.2, 0.25);
    const baum = ['oak', 'pine', 'oak', 'apple'];
    const orte = [[-44, 22], [-36, 30], [-46, 44], [-42, 62], [-30, 70], [-12, 71], [6, 70], [20, 62], [23, 40], [18, 24], [-2, 44], [-26, 58], [0, 58], [-30, 38], [-56, -8], [-44, -12], [-18, -10], [18, -10], [40, -10], [66, -8], [76, 4], [78, 30], [76, 62], [50, 66], [30, 66], [-58, 70], [-58, 34], [-16, -32], [20, -32], [44, -22], [-40, -26], [62, -24]];
    orte.forEach((p, i) => stell(baum[i % 4], p[0], p[1], baum[i % 4] === 'apple' ? 5.5 : rnd(6.5, 8), 0.6));
    for (const [x, z] of [[-24, 26.2], [10, 64], [-38, 52]]) stell('bench', x, z, 1.5, 1);
    for (const [x, z] of [[-20, 30], [-4, 26], [12, 34], [-34, 46], [-20, 66], [8, 50], [-6, 60], [36, 16], [70, 16], [-52, 18]]) stell(Math.random() < 0.5 ? 'bush' : 'flowers', x, z, 1.5);
  }
  baueBall() {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), new THREE.MeshLambertMaterial({ color: 0xd9f02a })); m.visible = false; this.scene.add(m);
    this.ball = { mesh: m, x: 0, z: 0, y: 0, fliegt: false, liegt: false, getragen: false };
    const form = new THREE.Shape(); form.moveTo(-0.22, 0.9); form.lineTo(-0.22, 3.2); form.lineTo(-0.6, 3.2); form.lineTo(0, 4.3); form.lineTo(0.6, 3.2); form.lineTo(0.22, 3.2); form.lineTo(0.22, 0.9); form.closePath();
    this.pfeil = new THREE.Mesh(new THREE.ShapeGeometry(form), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false })); this.pfeil.visible = false; this.scene.add(this.pfeil);
    this.zielRing = new THREE.Mesh(new THREE.RingGeometry(1.6, 2.3, 32), new THREE.MeshBasicMaterial({ color: 0xff4d6d, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false }));
    this.zielRing.rotation.x = -Math.PI / 2; this.zielRing.position.y = 0.04; this.zielRing.visible = false; this.scene.add(this.zielRing);
  }

  // ---------- Tiere ----------
  setzeTiere(liste, aktivId, welpenInfo) {
    const alt = new Map(this.tiere.map(t => [t.daten.id, t])); this.tiere = [];
    for (const d of liste) {
      let t = alt.get(d.id);
      if (!t) { t = new Tier(this, d, 'garten'); t.x = rnd(-10, 10); t.z = rnd(-26, -10); } else { alt.delete(d.id); t.daten = d; }
      this.tiere.push(t);
    }
    alt.forEach(t => t.entfernen());
    const neuAktiv = this.tiere.find(t => t.daten.id === aktivId) || this.tiere[0] || null;
    if (neuAktiv !== this.aktiv) {
      if (this.wurf.aktiv) this.wurfAbbrechen();
      if (this.aktiv && !this.leine && !['frei', 'pose'].includes(this.aktiv.modus)) { this.aktiv.modus = 'frei'; this.aktiv.ziel = null; }
      if (this.aktiv) this.aktiv.vorher = 'frei';
      this.ball.getragen = false; this.ball.liegt = false; this.ball.mesh.visible = false;
      if (this.aktiv && this.leine) { this.aktiv.modus = 'frei'; this.aktiv.ort = ZONEN[this.zone] ? this.zone : 'garten'; if (!ZONEN[this.zone]) { this.aktiv.x = rnd(-8, 8); this.aktiv.z = rnd(-24, -12); } } this.leine = false; this.aktiv = neuAktiv;
    }
    this.welpen.forEach(w => w.entfernen()); this.welpen = [];
    if (welpenInfo && welpenInfo.stufe >= 2) for (const d of welpenInfo.kinder) this.welpen.push(new Welpe(this, d, welpenInfo.stufe));
  }
  // Leine an/ab. Gibt einen kurzen Status zurück, damit die Hauptfigur passend reagieren kann.
  leineUmschalten() {
    const t = this.aktiv; if (!t) return 'keinTier';
    if (!t.istHund) return 'katze';
    if (this.leine) { if (!ZONEN[this.zone] || this.zone === 'park') return 'nurImZaun'; this.leine = false; t.ort = this.zone; t.modus = 'frei'; t.ziel = null; return 'ab'; }
    if (t.ort !== this.zone) return 'woanders';
    this.leine = true; t.modus = 'folgen'; t.ort = 'unterwegs'; return 'an';
  }
  kommando(id) {   // Pose-Kommandos für das aktive Tier; Ball-Kommandos siehe ballKommando
    const t = this.aktiv; if (!t) return false;
    if ((id !== 'komm' && Math.hypot(t.x - this.held.x, t.z - this.held.z) > 22) || (t.ort !== 'unterwegs' && t.ort !== this.zone)) return 'zuWeit';
    t.dir = this.held.x > t.x ? 1 : -1;
    if (id === 'komm') { t.modus = 'komm'; return true; }
    const pose = { sitz: 'sit', platz: 'down', pfote: 'paw', bell: 'bark', warte: 'sit' }[id];
    t.haltePose(pose, id === 'warte' ? 9 : 4.5, t.heim()); return true;
  }
  zeigRatlos() { const t = this.aktiv; if (t) { t.haltePose('stand', 1.6, t.heim()); this.emote(t, '❓'); } }
  ballKommando(id) {
    const t = this.aktiv; if (!t || !t.istHund) return false;
    if (id === 'hol' && this.ball.liegt && !this.ball.getragen && t.modus !== 'holen') { t.modus = 'holen'; return true; }
    if ((id === 'bring' || id === 'komm') && t.modus === 'hatBall') { t.modus = 'bringen'; return true; }
    return false;
  }

  // ---------- Ball werfen ----------
  darfWerfen() { return (this.zone === 'garten' || this.zone === 'training') && this.aktiv && this.aktiv.istHund && (this.aktiv.ort === this.zone || this.leine); }
  wurfStart(mitZiel) {
    if (!this.darfWerfen()) return false;
    if (this.leine) this.leineUmschalten();
    const z = ZONEN[this.zone], h = this.held, w = this.wurf;
    w.aktiv = true; w.t = 0; w.winkel = Math.atan2((z.x0 + z.x1) / 2 - h.x, -((z.z0 + z.z1) / 2 - h.z)); w.ziel = null;
    this.pfeil.visible = true; this.ball.mesh.visible = false; this.ball.liegt = false; this.ball.getragen = false;
    if (mitZiel) { const a = w.winkel + rnd(-0.7, 0.7), d = rnd(13, 19); const p = { x: h.x + Math.sin(a) * d, z: h.z - Math.cos(a) * d }; if (inRect(p, z, 3)) { w.ziel = p; this.zielRing.position.set(p.x, 0.04, p.z); this.zielRing.visible = true; } }
    this.aktiv.modus = 'bereit';
    return true;
  }
  wurfDrehen(d) { this.wurf.winkel += d; }
  wurfAbbrechen() { this.wurf.aktiv = false; this.pfeil.visible = false; this.zielRing.visible = false; if (this.aktiv?.modus === 'bereit') this.aktiv.modus = this.aktiv.heim(); }
  // Beim Üben bleibt das Tier aufmerksam in der Nähe, statt wegzulaufen.
  setzeAufmerksam(an) { this.aufmerksam = an; const t = this.aktiv; if (!t || this.leine) return; if (an && (t.modus === 'frei') && t.ort === this.zone) t.modus = 'bereit'; else if (!an && t.modus === 'bereit') { t.modus = 'frei'; t.ziel = null; t.warte = 1; } }
  werfen() {
    const w = this.wurf; if (!w.aktiv) return null;
    if (!this.aktiv?.istHund) { this.wurfAbbrechen(); return null; }
    w.aktiv = false; this.pfeil.visible = false;
    const z = ZONEN[this.zone], h = this.held, b = this.ball, kraft = w.kraft;
    const weite = 3 + kraft * 24; let tx = h.x + Math.sin(w.winkel) * weite, tz = h.z - Math.cos(w.winkel) * weite;
    const cx = Math.max(z.x0 + 1.2, Math.min(z.x1 - 1.2, tx)), cz = Math.max(z.z0 + 1.2, Math.min(z.z1 - 1.2, tz)); const amZaun = cx !== tx || cz !== tz; tx = cx; tz = cz;
    let art = kraft < 0.42 ? 'schwach' : kraft > 0.78 ? 'stark' : 'gut'; if (amZaun && art === 'gut') art = 'stark';
    const treffer = !!(w.ziel && Math.hypot(tx - w.ziel.x, tz - w.ziel.z) < 2.6);
    Object.assign(b, { fliegt: true, liegt: false, getragen: false, sx: h.x + h.dir * 0.4, sz: h.z, tx, tz, flug: 0, dauer: 0.55 + Math.hypot(tx - h.x, tz - h.z) * 0.045, bogen: 1.6 + weite * 0.13 });
    b.mesh.visible = true; h.dir = Math.sin(w.winkel) >= 0 ? 1 : -1; this.heldEmote = { pose: 'throw', zeit: 0.7 };
    this.aktiv.modus = 'holen'; this.aktiv.vorher = 'frei';
    this.wurfInfo = { art, treffer }; return this.wurfInfo;
  }
  updateBall(dt) {
    const b = this.ball, w = this.wurf, h = this.held;
    if (w.aktiv) {
      w.t += dt; w.kraft = 0.5 - 0.5 * Math.cos(w.t * 2.3);
      this.pfeil.position.set(h.x, 0.05, h.z); this.pfeil.rotation.set(-Math.PI / 2, 0, -w.winkel); const s = 0.75 + w.kraft * 0.6; this.pfeil.scale.set(1, s, 1);
      this.pfeil.material.color.setHex(w.kraft < 0.42 || w.kraft > 0.78 ? 0xff6b6b : 0x5ddc6a);
      if (this.zielRing.visible) { const p = 1 + Math.sin(w.t * 5) * 0.06; this.zielRing.scale.set(p, p, 1); }
    }
    if (b.fliegt) {
      b.flug += dt / b.dauer; const t = Math.min(1, b.flug);
      b.x = b.sx + (b.tx - b.sx) * t; b.z = b.sz + (b.tz - b.sz) * t; b.y = 0.17 + 4 * b.bogen * t * (1 - t) + (1 - t) * 1.1;
      if (t >= 1) { b.fliegt = false; b.liegt = true; b.y = 0.17; this.zielRing.visible = false; this.cb.ballGelandet?.(this.wurfInfo); }
    }
    if (b.mesh.visible) b.mesh.position.set(b.x, b.y, b.z);
  }

  // ---------- Entdeckungen am Spazierweg und Leckerli-Suche im Garten ----------
  streueEntdeckungen() {
    this.funde.forEach(f => this.scene.remove(f.mesh)); this.funde = [];
    const pool = [...ENTDECKUNGEN].sort(() => Math.random() - 0.5).slice(0, 6), start = Math.random() * 6.28;
    pool.forEach((e, i) => {
      const a = start + i * (6.283 / pool.length) + rnd(-0.2, 0.2); let x = PARK.cx + Math.cos(a) * (PARK.rx + rnd(-1, 1)), z = PARK.cz + Math.sin(a) * (PARK.rz + rnd(-1, 1));
      if (e.id === 'ente') { x = TEICH.x + TEICH.r + 1.6; z = TEICH.z + 2; }
      const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiTex('✨') })); m.scale.set(1.1, 1.1, 1); m.position.set(x, 0.9, z); this.scene.add(m);
      this.funde.push({ e, x, z, mesh: m });
    });
  }
  sucheStart(anzahl = 5) {
    this.suche.forEach(s => this.scene.remove(s.mesh)); this.suche = []; const g = ZONEN.garten;
    for (let i = 0; i < anzahl; i++) {
      const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex('items/treat'), transparent: true, opacity: 0 })); m.scale.set(0.8, 0.45, 1);
      const p = { x: rnd(g.x0 + 2, g.x1 - 2), z: rnd(g.z0 + 2, g.z1 - 3) }; m.position.set(p.x, 0.35, p.z); this.scene.add(m); this.suche.push({ ...p, mesh: m });
    }
  }
  sucheStopp() { this.suche.forEach(s => { this.scene.remove(s.mesh); s.mesh.material.dispose(); }); this.suche = []; if (this.aktiv?.modus === 'schnueffeln') { this.aktiv.modus = 'frei'; this.aktiv.ziel = null; this.aktiv.warte = 1; } }
  updateFunde(dt, zeit) {
    const h = this.held;
    for (let i = this.funde.length - 1; i >= 0; i--) {
      const f = this.funde[i]; f.mesh.position.y = 0.9 + Math.sin(zeit * 3 + i) * 0.15; f.mesh.material.rotation = Math.sin(zeit * 2 + i) * 0.3;
      if (Math.hypot(f.x - h.x, f.z - h.z) < 1.7) { this.scene.remove(f.mesh); this.funde.splice(i, 1); this.cb.entdeckung?.(f.e, this.funde.length); }
    }
    if (this.suche.length) {
      let nah = null, nd = 1e9;
      for (let i = this.suche.length - 1; i >= 0; i--) {
        const s = this.suche[i], d = Math.hypot(s.x - h.x, s.z - h.z);
        s.mesh.material.opacity = d < 5 ? Math.min(1, (5 - d) / 2.5) : 0; s.mesh.position.y = 0.35 + Math.sin(zeit * 4 + i) * 0.06;
        if (d < 1.2) { this.scene.remove(s.mesh); s.mesh.material.dispose(); if (this.aktiv?.ziel === s) this.aktiv.ziel = null; this.suche.splice(i, 1); this.cb.leckerliGefunden?.(this.suche.length); continue; }
        if (d < nd) { nd = d; nah = s; }
      }
      const t = this.aktiv;   // der Hund schnüffelt in die richtige Richtung – das ist der Tipp
      if (t && t.istHund && t.ort === 'garten' && (t.modus === 'frei' || t.modus === 'schnueffeln')) { if (nah) { t.modus = 'schnueffeln'; t.ziel = nah; } else { t.modus = 'frei'; t.ziel = null; } }
      if (!this.suche.length && t?.modus === 'schnueffeln') { t.modus = 'frei'; t.ziel = null; }
    }
  }

  emote(figur, zeichen) {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiTex(zeichen), transparent: true, depthTest: false })); m.scale.set(0.9, 0.9, 1);
    m.position.set(figur.x, figur.h + 0.5, figur.z); m.renderOrder = 6; this.scene.add(m); this.effekte.push({ m, t: 0, figur });   // die Textur stammt aus dem Zwischenspeicher
  }
  heldPose(pose, sekunden = 2) { this.heldEmote = { pose, zeit: sekunden }; }

  tippen(e) {   // Tier antippen = streicheln
    const r = this.canvas.getBoundingClientRect(), p = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.raycaster.setFromCamera(p, this.camera);
    const treffer = this.raycaster.intersectObjects([...this.tiere, ...this.welpen].map(t => t.mesh))[0];
    if (treffer) this.cb.gestreichelt?.(treffer.object.userData.figur);
  }

  ortWechsel(ort) {
    const p = ORT_POS[ort]; if (!p) return; const h = this.held; h.x = p.x; h.z = p.z;
    const t = this.aktiv;
    if (t && this.leine) { t.x = h.x - 1.2; t.z = h.z + 0.4; }
    this.pruefeZone(true); this.setzeKamera(true);
  }
  pruefeZone(still) {
    const h = this.held; let z = 'strasse';
    for (const [id, r] of Object.entries(ZONEN)) if (inRect(h, r)) z = id;
    if (z !== this.zone) { const alt = this.zone; this.zone = z; if (this.wurf.aktiv) this.wurfAbbrechen(); if (this.aufmerksam) this.setzeAufmerksam(false); if (z === 'park' && !this.funde.length) this.streueEntdeckungen(); this.cb.zone?.(z, alt, still); }
  }
  frei(x, z) {
    if (x < WELT.x0 + 1 || x > WELT.x1 - 1 || z < WELT.z0 + 1 || z > WELT.z1 - 1) return false;
    for (const k of this.kollision) { if (k.kreis) { if (Math.hypot(x - k.x, z - k.z) < k.r + 0.35) return false; } else if (x > k.x0 - 0.35 && x < k.x1 + 0.35 && z > k.z0 - 0.35 && z < k.z1 + 0.35) return false; }
    return true;
  }
  updateHeld(dt) {
    const h = this.held, e = this.eingabe; let vx = e.x, vz = e.z; const l = Math.hypot(vx, vz);
    const gesperrt = this.wurf.aktiv;
    if (l > 0.12 && !gesperrt) {
      if (l > 1) { vx /= l; vz /= l; } const tempo = 6.2;
      const nx = h.x + vx * tempo * dt, nz = h.z + vz * tempo * dt;
      if (this.frei(nx, h.z)) h.x = nx; if (this.frei(h.x, nz)) h.z = nz;
      this.heldSchritt += dt * (0.6 + Math.min(1, l)); this.heldEmote = null;
      if (Math.abs(vx) >= Math.abs(vz) * 0.8) { h.dir = vx > 0 ? 1 : -1; h.setPose(Math.floor(this.heldSchritt / 0.2) % 2 ? 'walk1' : 'walk2'); h.hop = 0; }
      else { h.dir = Math.floor(this.heldSchritt / 0.22) % 2 ? 1 : -1; h.setPose(vz > 0 ? 'front' : 'back'); h.hop = Math.abs(Math.sin(this.heldSchritt * 12)) * 0.07; }
      this.pruefeZone();
    } else if (this.heldEmote) { this.heldEmote.zeit -= dt; h.setPose(this.heldEmote.pose); h.hop = this.heldEmote.pose === 'cheer' ? Math.abs(Math.sin(this.heldEmote.zeit * 9)) * 0.25 : 0; if (this.heldEmote.pose !== 'throw' && this.heldEmote.pose !== 'point') h.dir = 1; if (this.heldEmote.zeit <= 0) this.heldEmote = null; }
    else { h.setPose('idle'); h.dir = 1; h.hop = Math.sin(performance.now() / 500) * 0.012 + 0.012; }
    h.sync();
    // Was ist in der Nähe? (Tür, Tor …) – für die große Aktionstaste
    let nah = null; for (const t of this.tueren) if (Math.hypot(t.x - h.x, t.z - h.z) < 3.5) nah = t.id;
    if (nah !== this.nah) { this.nah = nah; this.cb.nah?.(nah); }
  }
  updateLeine() {
    const t = this.aktiv, h = this.held, an = this.leine && t && t.istHund; this.leineLinie.visible = !!an; if (!an) return;
    const p = this.leineLinie.geometry.attributes.position, ax = h.x + h.dir * 0.3, bx = t.x + t.dir * t.w * 0.3;
    p.setXYZ(0, ax, 0.85, h.z + 0.05); p.setXYZ(1, (ax + bx) / 2, 0.35, (h.z + t.z) / 2 + 0.05); p.setXYZ(2, bx, t.h * 0.62, t.z + 0.05); p.needsUpdate = true;
  }

  start() { if (this.laeuft) return; this.laeuft = true; this.uhr = performance.now(); this.groesse(); cancelAnimationFrame(this.raf); this.raf = requestAnimationFrame(this.schleife); }
  stopp() { this.laeuft = false; cancelAnimationFrame(this.raf); this.eingabe.x = this.eingabe.z = 0; }
  schleife(jetzt) {
    if (!this.laeuft) return;
    const dt = Math.min(0.05, (jetzt - this.uhr) / 1000); this.uhr = jetzt; const zeit = jetzt / 1000;
    this.updateHeld(dt); this.tiere.forEach(t => t.update(dt)); this.welpen.forEach(w => w.update(dt)); this.npc.forEach(n => n.sync());
    this.updateBall(dt); this.updateFunde(dt, zeit); this.updateLeine();
    for (let i = this.effekte.length - 1; i >= 0; i--) { const f = this.effekte[i]; f.t += dt; f.m.position.set(f.figur.x, f.figur.h + 0.5 + f.t * 0.9, f.figur.z); f.m.material.opacity = 1 - f.t / 1.4; if (f.t > 1.4) { this.scene.remove(f.m); f.m.material.dispose(); this.effekte.splice(i, 1); } }
    this.setzeKamera(false);
    const hinten = this.held.z < -5.5; if (hinten !== this.hinten) { this.hinten = hinten; this.haeuser.forEach(m => { m.visible = !hinten; }); }   // Häuser ausblenden, wenn man dahinter im Garten steht
    for (const m of this.deko) m.quaternion.copy(this.camera.quaternion);
    this.renderer.render(this.scene, this.camera);
    this.cb.bild?.(this);
    this.raf = requestAnimationFrame(this.schleife);
  }
}
