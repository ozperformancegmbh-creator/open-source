// Kleine Helfer für die Oberfläche, die von allen Teilen benutzt werden.
import { S, zaehle, aktivesTier } from './state.js';
import { sagSatz, blaseWeg, zuhoerenStopp } from './speech.js';
import { klang } from './audio.js';

export const $ = id => document.getElementById(id);
export const bild = pfad => `assets/${pfad}.webp`;
export const spiel = { welt: null, zurWelt: null, hudNeu: null, reise: null, raum: null };   // wird in main.js gefüllt
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function zeige(html) {
  blaseWeg(); zuhoerenStopp();   // alte Sprechblasen und das Mikrofon bleiben nicht über einem Menü stehen
  const s = $('schirm'); s.innerHTML = html; s.classList.add('offen'); s.scrollTop = 0;
  $('hud').hidden = true; spiel.welt?.stopp();
  $('dialog').classList.toggle('unten', html.includes('class="seite'));   // auf Menü-Seiten steht die Sprechblase unten
  return s;
}
export function schliesse() { const s = $('schirm'); s.classList.remove('offen'); s.innerHTML = ''; $('dialog').classList.remove('unten'); blaseWeg(); }
export function klick(sel, fn) { $('schirm').querySelectorAll(sel).forEach(el => el.addEventListener('click', e => { klang('klick'); fn(el, e); })); }

let toastTimer;
export function toast(text, ms = 2200) { const t = $('toast'); t.textContent = text; t.classList.add('sichtbar'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('sichtbar'), ms); }

export const werteHTML = () => `⭐ ${Math.round(S.punkte)} &nbsp;🪙 ${S.muenzen} &nbsp;🦴 ${S.leckerli}`;

// Statistik zählen und neue Abzeichen fröhlich verkünden.
export function zaehl(stat, n = 1) {
  const neu = zaehle(stat, n);
  neu.forEach((b, i) => setTimeout(() => { klang('abzeichen'); toast(`${b.icon} Abzeichen: ${b.name}!`, 3500); sagSatz('abzeichen', { name: b.name }); spiel.welt?.heldPose('cheer', 2.5); }, 1800 + i * 3800));
  return neu;
}
export const tierName = () => aktivesTier()?.name || 'dein Tier';
