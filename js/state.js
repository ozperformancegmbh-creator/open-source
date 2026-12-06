// Spielstand: wird nur lokal auf dem Gerät gespeichert (localStorage). Keine Server, keine Konten.
import { DEFAULT_APP_NAME, BADGES, COMMANDS, BREEDS } from './data.js';

const KEY = 'pfotenfreunde-spielstand-v1';
const listeners = new Set();

function neu() {
  return {
    v: 1, appName: DEFAULT_APP_NAME,
    opt: { stimme: true, ton: true, musik: false },
    muenzen: 30, punkte: 0, leckerli: 5, leckerliZeit: Date.now(), futter: 5,
    tiere: [], aktiv: null, welpen: null,
    besitz: [], abzeichen: [], album: [], funde: [],
    stat: {}, tricksGesamt: 0, puzzleStufe: 0, tutorial: {},
    pos: null, zuletzt: Date.now(),
  };
}

export let S = neu();

export function laden() {
  try {
    const raw = localStorage.getItem(KEY), p = raw && JSON.parse(raw);
    if (p && typeof p === 'object') {
      // Auch ein alter oder beschädigter Spielstand darf die App nie am Starten hindern.
      const n = neu();
      S = Object.assign(neu(), p);
      for (const k of ['opt', 'stat', 'tutorial']) S[k] = Object.assign(n[k], p[k] && typeof p[k] === 'object' ? p[k] : {});
      for (const k of ['tiere', 'besitz', 'abzeichen', 'album', 'funde']) if (!Array.isArray(S[k])) S[k] = [];
      S.tiere = S.tiere.filter(t => t && BREEDS[t.rasse]);
      for (const t of S.tiere) {
        t.b = Object.assign({ futter: 70, wasser: 70, spass: 60, pflege: 60 }, t.b); t.tricks ||= {};
        for (const k in t.b) if (!Number.isFinite(t.b[k])) t.b[k] = 60;
      }
      for (const k of ['muenzen', 'punkte', 'leckerli', 'futter', 'tricksGesamt', 'leckerliZeit']) if (!Number.isFinite(S[k])) S[k] = n[k];
    }
  } catch (e) { console.warn('Spielstand konnte nicht gelesen werden', e); S = neu(); }
  // Sanfte Zeit-Wirkung: Bedürfnisse sinken langsam, aber nie unter 35 %. Kein schlechtes Gewissen.
  const std = Math.max(0, Math.min(24, (Date.now() - (S.zuletzt || Date.now())) / 36e5));
  for (const t of S.tiere) for (const k of ['futter', 'wasser', 'spass', 'pflege']) t.b[k] = Math.min(t.b[k], Math.max(35, t.b[k] - std * 6));
  // Leckerlis füllen sich von selbst wieder auf (alle 20 Minuten eins, höchstens 5).
  leckerliAuffuellen();
  return S;
}

export function leckerliAuffuellen() {
  const n = Math.floor((Date.now() - S.leckerliZeit) / (20 * 60e3));
  if (n > 0) { if (S.leckerli < 5) S.leckerli = Math.min(5, S.leckerli + n); S.leckerliZeit = Date.now(); }
}

let timer = null;
export function speichern() {
  S.zuletzt = Date.now();
  clearTimeout(timer);
  timer = setTimeout(schreiben, 150);
  listeners.forEach(f => f(S));
}
function schreiben() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { console.warn('Speichern nicht möglich', e); } }
// Sofort schreiben, wenn die Seite in den Hintergrund geht – sonst könnte die letzte Aktion verloren gehen.
export function speichernSofort() { S.zuletzt = Date.now(); clearTimeout(timer); schreiben(); }
export function beiAenderung(f) { listeners.add(f); }
export function zuruecksetzen() { try { localStorage.removeItem(KEY); } catch (e) { } S = neu(); speichernSofort(); }

export const aktivesTier = () => S.tiere.find(t => t.id === S.aktiv) || S.tiere[0] || null;
export const rasse = t => BREEDS[t.rasse];

export function neuesTier(rasseId, name, geschlecht) {
  const t = { id: 't' + Date.now().toString(36) + Math.floor(Math.random() * 99), rasse: rasseId, name, g: geschlecht,
    b: { futter: 70, wasser: 70, spass: 60, pflege: 60 }, tricks: {}, seit: Date.now() };
  S.tiere.push(t); if (!S.aktiv) S.aktiv = t.id;
  erinnerung('🏡', `${name} ist eingezogen.`);
  speichern(); return t;
}

export function bedarf(t, key, plus) { t.b[key] = Math.max(0, Math.min(100, t.b[key] + plus)); speichern(); }

export function erinnerung(icon, text) {
  S.album.unshift({ icon, text, zeit: Date.now() });
  if (S.album.length > 300) S.album.length = 300;
}

// Punkte und Münzen. Es gibt immer auch Punkte fürs Versuchen.
export function belohnen(punkte, muenzen = 0) { S.punkte += punkte; S.muenzen += muenzen; speichern(); }

// Statistik hochzählen und prüfen, ob es ein neues Abzeichen gibt. Gibt neue Abzeichen zurück.
export function zaehle(stat, n = 1) {
  S.stat[stat] = (S.stat[stat] || 0) + n;
  const neuB = [];
  for (const [id, b] of Object.entries(BADGES)) {
    if (b.stat === stat && S.stat[stat] >= b.ziel && !S.abzeichen.includes(id)) {
      S.abzeichen.push(id); S.muenzen += 15; erinnerung(b.icon, `Abzeichen „${b.name}“ bekommen.`); neuB.push(b);
    }
  }
  speichern(); return neuB;
}

export const freieKommandos = () => Object.entries(COMMANDS).filter(([, c]) => S.tricksGesamt >= c.ab).map(([id]) => id);
export const stufe = () => 1 + Math.floor(S.punkte / 120);
