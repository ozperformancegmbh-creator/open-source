// Geräusche und Musik – komplett im Browser erzeugt (keine Dateien, keine Aufnahmen).
import { S } from './state.js';

let ctx = null, musikTimer = null, musikGain = null;
function ac() {
  try {
    if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); }
    if (ctx.state === 'suspended') ctx.resume()?.catch(() => { });
    return ctx;
  } catch (e) { return null; }   // Ton ist nicht lebenswichtig
}

function ton(freq, dauer, { typ = 'sine', vol = 0.15, start = 0, ziel = null, ziel2 = null } = {}) {
  const c = ac(); if (!c) return;
  const t = c.currentTime + start, o = c.createOscillator(), g = c.createGain();
  o.type = typ; o.frequency.setValueAtTime(freq, t);
  if (ziel) o.frequency.exponentialRampToValueAtTime(ziel, t + dauer * (ziel2 ? 0.5 : 1));
  if (ziel2) o.frequency.exponentialRampToValueAtTime(ziel2, t + dauer);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + dauer + 0.05);
}

function rauschen(dauer, { vol = 0.15, start = 0, freq = 1000, q = 1, puls = 0 } = {}) {
  const c = ac(); if (!c) return;
  const t = c.currentTime + start, n = Math.floor(c.sampleRate * dauer), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (puls ? 0.5 + 0.5 * Math.sin(i / c.sampleRate * 2 * Math.PI * puls) : 1);
  const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  src.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
  src.connect(f).connect(g).connect(c.destination); src.start(t);
}

const KLANG = {
  klick: () => ton(660, 0.07, { typ: 'triangle', vol: 0.1 }),
  plopp: () => ton(300, 0.12, { ziel: 620, vol: 0.14 }),
  erfolg: () => [523, 659, 784, 1047].forEach((f, i) => ton(f, 0.22, { typ: 'triangle', start: i * 0.09, vol: 0.13 })),
  muenze: () => { ton(988, 0.08, { typ: 'square', vol: 0.06 }); ton(1319, 0.25, { typ: 'square', vol: 0.06, start: 0.08 }); },
  abzeichen: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => ton(f, 0.3, { typ: 'triangle', start: i * 0.08, vol: 0.12 })),
  wurf: () => rauschen(0.25, { freq: 1800, q: 0.7, vol: 0.12 }),
  aufprall: () => ton(160, 0.12, { ziel: 80, vol: 0.2 }),
  hmm: () => ton(330, 0.25, { ziel: 260, typ: 'triangle', vol: 0.1 }),
  bellen: () => [0, 0.28].forEach(s => { ton(420, 0.14, { typ: 'sawtooth', ziel: 190, vol: 0.2, start: s }); rauschen(0.12, { freq: 900, q: 0.8, vol: 0.18, start: s }); }),
  bellenKlein: () => [0, 0.2].forEach(s => { ton(700, 0.1, { typ: 'sawtooth', ziel: 380, vol: 0.15, start: s }); rauschen(0.08, { freq: 1600, vol: 0.12, start: s }); }),
  miau: () => { ton(620, 0.7, { typ: 'triangle', ziel: 980, ziel2: 520, vol: 0.16 }); ton(1240, 0.7, { typ: 'sine', ziel: 1960, ziel2: 1040, vol: 0.05 }); },
  schnurren: () => rauschen(1.6, { freq: 180, q: 1.2, vol: 0.35, puls: 24 }),
  quietschen: () => ton(1100, 0.28, { ziel: 1900, ziel2: 900, vol: 0.14 }),
  hecheln: () => { for (let i = 0; i < 6; i++) rauschen(0.13, { freq: i % 2 ? 1400 : 2400, q: 1.5, vol: 0.14, start: i * 0.17 }); },
  schlabbern: () => { for (let i = 0; i < 5; i++) ton(500 + (i % 2) * 180, 0.07, { ziel: 300, vol: 0.1, start: i * 0.16 }); },
  knuspern: () => { for (let i = 0; i < 6; i++) rauschen(0.05, { freq: 2600, q: 2, vol: 0.14, start: i * 0.13 }); },
};

// Geräusch abspielen. "immer" = auch wenn Ton aus ist (nur beim Geräusche-Rätsel sinnvoll: dort fragen wir vorher).
export function klang(name, immer = false) {
  if (!S.opt.ton && !immer) return;
  try { KLANG[name]?.(); } catch (e) { /* Ton ist nicht lebenswichtig */ }
}

const MELODIE = [0, 2, 4, 7, 9, 7, 4, 2, 0, 4, 7, 12, 9, 7, 4, 2];
export function musik(an) {
  clearInterval(musikTimer); musikTimer = null;
  if (!an) return;
  const c = ac(); if (!c) return;
  let i = 0;
  musikTimer = setInterval(() => {
    if (!S.opt.musik || document.hidden) return;
    const f = 261.63 * Math.pow(2, MELODIE[i % MELODIE.length] / 12);
    ton(f, 0.5, { typ: 'sine', vol: 0.035 });
    if (i % 4 === 0) ton(f / 2, 0.9, { typ: 'triangle', vol: 0.03 });
    i++;
  }, 420);
}
export const audioWecken = () => ac();
