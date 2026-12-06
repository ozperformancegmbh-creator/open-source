// Stimme der Hauptfigur (Sprachausgabe des Geräts) und Spracheingabe für Kommandos.
// Es wird nichts aufgenommen oder gespeichert: Die Spracherkennung liefert nur den erkannten Text,
// und sie läuft ausschließlich, nachdem das Kind die Mikrofon-Taste angetippt hat.
import { S } from './state.js';
import { COMMANDS, WORT_WERFEN, SAETZE } from './data.js';

const $ = id => document.getElementById(id);
let letzter = null, mundTimer = null, stimme = null, ausblenden = null, nummer = 0;
const zuletztGesagt = {};

function stimmeWaehlen() {
  if (!('speechSynthesis' in window)) return null;
  const alle = speechSynthesis.getVoices().filter(v => v.lang && v.lang.toLowerCase().startsWith('de'));
  if (!alle.length) return null;
  // Stimmen, die auf dem Gerät selbst laufen, haben Vorrang: Dann verlässt kein gesprochener Satz das Gerät.
  const lokal = alle.filter(v => v.localService), de = lokal.length ? lokal : alle;
  const wunsch = ['natural', 'neural', 'premium', 'enhanced', 'katja', 'anna', 'petra'];
  de.sort((a, b) => wert(b) - wert(a));
  function wert(v) { const n = v.name.toLowerCase(); let w = v.lang.toLowerCase() === 'de-de' ? 2 : 0; wunsch.forEach((k, i) => { if (n.includes(k)) w += 10 - i; }); return w; }
  return de[0];
}
if ('speechSynthesis' in window) { speechSynthesis.onvoiceschanged = () => { stimme = stimmeWaehlen(); }; stimme = stimmeWaehlen(); }

function mund(an) {
  clearInterval(mundTimer);
  const img = $('dialogBild');
  if (!an || img.dataset.wer !== 'held') { if (img.dataset.wer === 'held') img.src = 'assets/hero/mouth0.webp'; return; }
  let i = 0; const folge = [1, 2, 1, 0, 2, 1, 2, 0];
  mundTimer = setInterval(() => { img.src = `assets/hero/mouth${folge[i++ % folge.length]}.webp`; }, 130);
}

// Text aus einer Satzliste wählen (nicht zweimal hintereinander derselbe) und Platzhalter füllen.
export function satz(key, werte = {}) {
  const liste = SAETZE[key] || [key];
  let i = Math.floor(Math.random() * liste.length);
  if (liste.length > 1 && i === zuletztGesagt[key]) i = (i + 1) % liste.length;
  zuletztGesagt[key] = i;
  return liste[i].replace(/\{(\w+)\}/g, (_, k) => werte[k] ?? '');
}

// Die Hauptfigur (oder Frau Sommer) sagt etwas: immer als Text sichtbar, zusätzlich als Stimme, wenn eingeschaltet.
export function sag(text, { wer = 'held', bleib = false } = {}) {
  letzter = { text, wer };
  const box = $('dialog'), img = $('dialogBild');
  img.dataset.wer = wer;
  img.src = wer === 'held' ? 'assets/hero/mouth0.webp' : 'assets/people/erklaert.webp';
  $('dialogName').textContent = wer === 'held' ? '' : 'Frau Sommer';
  $('dialogText').textContent = text;
  box.classList.add('sichtbar');
  clearTimeout(ausblenden);
  const dauer = Math.max(3500, text.length * 85);
  const meine = ++nummer;   // nur der neueste Satz darf die Sprechblase wieder ausblenden
  const fertig = () => { if (meine !== nummer) return; mund(false); clearTimeout(ausblenden); ausblenden = setTimeout(() => box.classList.remove('sichtbar'), bleib ? 9000 : 2500); };
  if (S.opt.stimme && 'speechSynthesis' in window) {
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text.replace(/[„“”"]/g, '').replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '').replace(/\s*–\s*/g, ', ').replace(/\s{2,}/g, ' '));
      u.lang = 'de-DE'; if (stimme) u.voice = stimme;
      u.rate = 1.02; u.pitch = wer === 'held' ? 1.35 : 1.05;
      let ende = false; const e = () => { if (!ende) { ende = true; fertig(); } };
      u.onend = e; u.onerror = e; setTimeout(e, dauer + 4000);
      mund(true); speechSynthesis.speak(u);
      return;
    } catch (err) { /* weiter mit reiner Textanzeige */ }
  }
  mund(true); setTimeout(fertig, dauer + 2000);   // ohne Stimme bleibt der Text lange genug zum Lesen stehen
}
export const sagSatz = (key, werte, opt) => sag(satz(key, werte), opt);
export function nochmal() { if (letzter) sag(letzter.text, { wer: letzter.wer }); }
export function still() { try { speechSynthesis.cancel(); } catch (e) { } mund(false); }
// Sprechblase sofort wegnehmen (zum Beispiel beim Wechsel in ein Menü).
export function blaseWeg() { nummer++; still(); clearTimeout(ausblenden); $('dialog').classList.remove('sichtbar'); }

// ---------- Spracheingabe ----------
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null, hoertZu = false;
export const spracheMoeglich = () => !!SR;

const norm = s => s.toLowerCase().replace(/[^a-zäöüß ]/g, ' ').replace(/\s+/g, ' ').trim();

// Erkannten Text einem Kommando zuordnen. Gängige Varianten sind erlaubt ("Komm her" = "Komm").
export function kommandoAusText(text) {
  const t = ' ' + norm(text) + ' ';
  let best = null, laenge = 0;
  for (const [id, c] of Object.entries(COMMANDS)) for (const w of c.worte) {
    if (t.includes(' ' + w + ' ') && w.length > laenge) { best = id; laenge = w.length; }
  }
  if (!best) for (const w of WORT_WERFEN) if (t.includes(' ' + w + ' ')) return 'werfen';
  return best;
}

export function zuhoerenStart(beiKommando, beiFehler) {
  if (!SR) { beiFehler('Dein Gerät kann hier leider keine Sprache erkennen. Nimm einfach die Tasten – das klappt genauso gut.'); return; }
  if (hoertZu) return;
  hoertZu = true;
  const r = rec = new SR(); rec.lang = 'de-DE'; rec.interimResults = false; rec.maxAlternatives = 4; rec.continuous = false;
  const ui = $('zuhoeren');
  rec.onstart = () => { ui.classList.add('sichtbar'); };
  rec.onresult = ev => {
    let gefunden = null, gehoert = '';
    for (const alt of ev.results[0]) { gehoert = gehoert || alt.transcript; gefunden = kommandoAusText(alt.transcript); if (gefunden) break; }
    beiKommando(gefunden, gehoert);   // der Text wird nur kurz angezeigt und nirgends gespeichert
  };
  rec.onerror = ev => {
    if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') beiFehler('Das Mikrofon ist nicht erlaubt. Das ist in Ordnung – die Tasten funktionieren immer.');
    else if (ev.error === 'no-speech') beiKommando(null, '');
    else if (ev.error !== 'aborted') beiFehler('Die Spracheingabe klappt gerade nicht. Nimm einfach die Tasten.');
  };
  rec.onend = () => { if (rec === r) { hoertZu = false; ui.classList.remove('sichtbar'); } };
  try { still(); rec.start(); } catch (e) { hoertZu = false; beiFehler('Die Spracheingabe klappt gerade nicht. Nimm einfach die Tasten.'); }
}
export function zuhoerenStopp() { try { rec && rec.abort(); } catch (e) { } hoertZu = false; $('zuhoeren').classList.remove('sichtbar'); }
