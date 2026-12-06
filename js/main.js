// Start der App, Steuerung (Joystick, Tasten), Kommandos, Ballspiel und die Verbindung zur 3D-Welt.
import { S, laden, speichern, speichernSofort, aktivesTier, rasse, bedarf, belohnen, erinnerung, freieKommandos, leckerliAuffuellen } from './state.js';
import { COMMANDS, ORTE, FAKTEN } from './data.js';
import { Welt } from './world.js';
import { sag, sagSatz, satz, nochmal, zuhoerenStart, zuhoerenStopp, spracheMoeglich } from './speech.js';
import { klang, musik, audioWecken } from './audio.js';
import { $, bild, spiel, zeige, schliesse, toast, werteHTML, zaehl, esc } from './ui.js';
import { startSchirm, tierWahl, raum, karte, album, einstellungen, spieleMenue } from './screens.js';

laden();
document.title = S.appName;
let welt = null, katzeGesagt = false, offen = null, wuerfeAmStueck = 0, letzterHinweis = 0, letzteZoneAnsage = 0, sucheLaeuft = false, aktKey = '';

// ---------- Welt starten ----------
function weltBereit() {
  if (welt) return welt;
  welt = spiel.welt = new Welt($('welt'), {
    zone: zoneGewechselt, nah: () => aktionenNeu(true), bild: jedesBild,
    angekommen: t => { welt.emote(t, '❤️'); },
    ballGelandet, ballGeholt, ballZurueck, entdeckung, leckerliGefunden, gestreichelt,
  });
  return welt;
}

spiel.zurWelt = function zurWelt(ansage) {
  weltBereit(); schliesse(); $('hud').hidden = false;
  welt.setzeTiere(S.tiere, S.aktiv, S.welpen); welt.start(); hudNeu(); aktionenNeu(true);
  $('ortSchild').textContent = ortName(welt.zone);
  $('wurfUI').hidden = !welt.wurf.aktiv; if (!$('kommandos').hidden) kmdZeigen(false);
  if (ansage) sag(ansage);
};
spiel.hudNeu = hudNeu;
spiel.raum = id => raum(id);
spiel.suche = () => { if (!sucheLaeuft) aktion('suche'); };

// Reise über die Karte: Der aktive Hund kommt an der Leine mit, Katzen bleiben gemütlich zu Hause.
spiel.reise = function reise(ort) {
  weltBereit(); welt.setzeTiere(S.tiere, S.aktiv, S.welpen);
  const t = welt.aktiv;
  if (t && t.istHund) { welt.leine = true; t.modus = 'folgen'; t.ort = 'unterwegs'; }
  welt.ortWechsel(ort);
  if (welt.zone === 'garten' && t && welt.leine) { welt.leine = false; t.ort = 'garten'; t.modus = 'frei'; }   // im Garten läuft der Hund frei
  spiel.zurWelt();
  const name = t?.daten.name;
  if (ort === 'garten') sagSatz('garten', { name: name || 'dein Tier' });
  else if (ort === 'park' && t?.istHund) sagSatz('leineAn', { name });
  else if (ort === 'training' && t?.istHund) sag(`Willkommen auf dem Trainingsplatz! Hier könnt ihr Kommandos üben und Ball spielen.`);
  else if (t && !t.istHund && ort !== 'zuhause' && !katzeGesagt) { katzeGesagt = true; sagSatz('katzeBleibt', { name }); }
  else if (t && !t.istHund && ort === 'park') sag('Am Weg glitzert etwas. Schau dich um, hier gibt es viel zu entdecken!');
};

function ortName(z) { return { garten: '🌳 Garten', park: '🦮 Spazierweg im Park', training: '🎾 Trainingsplatz', strasse: '🏘️ Pfotenstraße' }[z] || ''; }

function zoneGewechselt(z, alt, still) {
  $('ortSchild').textContent = ortName(z);
  $('wurfUI').hidden = !welt.wurf.aktiv; if (!$('kommandos').hidden) kmdZeigen(false);
  const t = welt.aktiv, name = t?.daten.name;
  if (sucheLaeuft && z !== 'garten') { sucheLaeuft = false; welt.sucheStopp(); }
  if (t && t.istHund) {
    if (z === 'garten' && welt.leine) { welt.leine = false; t.ort = 'garten'; t.modus = 'frei'; if (!still) sagSatz('garten', { name }); }
    else if (alt === 'training' && !welt.leine && t.ort === 'training') { welt.leine = true; t.modus = 'folgen'; t.ort = 'unterwegs'; if (!still) sag(`Leine dran! Draußen bleibt ${name} sicher bei dir.`); }
    else if (alt === 'garten' && !welt.leine && !still && Date.now() - letzteZoneAnsage > 60000) { letzteZoneAnsage = Date.now(); sagSatz('wartetHier', { name }); }
    else if (z === 'park' && welt.leine) { if (Date.now() - (S.stat.walkZeit || 0) > 120000) { S.stat.walkZeit = Date.now(); zaehl('spaziergaenge'); belohnen(6, 2); bedarf(t.daten, 'spass', 15); erinnerung('🦮', `Spaziergang mit ${name} im Park.`); } if (!still) sag(`Ein Spaziergang! Schau dich um – am Weg glitzert etwas. ${satz(FAKTEN.hund[0])}`); }
    else if (z === 'training' && !still) sag(welt.leine ? 'Der Trainingsplatz! Mach die Leine ab – hier ist alles sicher eingezäunt.' : `Der Trainingsplatz! ${name} wartet noch im Garten. Hol ${name} mit der Leine ab, dann könnt ihr hier üben.`);
  } else if (z === 'garten' && !still && S.welpen?.stufe >= 2) sagSatz('welpenGarten');
  aktionenNeu(true);
}

// ---------- HUD ----------
function hudNeu() {
  const t = aktivesTier();
  if (t) {
    const b = t.b, bal = (icon, w) => `<i>${icon}<b><u class="${w < 45 ? 'mittel' : ''}" style="width:${Math.round(w)}%"></u></b></i>`;
    $('tierChip').innerHTML = `<img src="${bild(`pets/${t.rasse}/stand`)}" alt=""><div><div class="name">${esc(t.name)}</div><div class="balken">${bal('🍖', b.futter)}${bal('💧', b.wasser)}${bal('🎾', b.spass)}${bal('🪮', b.pflege)}</div></div>`;
  }
  $('werte').innerHTML = werteHTML();
}

function aktionenNeu(sofort) {
  if (!welt || $('hud').hidden) return;
  const t = welt.aktiv, z = welt.zone, a = [];
  if (welt.wurf.aktiv) { $('aktionen').innerHTML = ''; aktKey = 'wurf'; return; }
  if (welt.nah) a.push(['tuer', `🚪 ${ORTE[welt.nah].name}`, 'gruen gross']);
  if (offen && Date.now() < offen.bis) a.push(['leckerli', '🦴 Leckerli geben', 'blink']);
  if (t?.modus === 'hatBall') { a.push(['komm', '👋 Komm!', 'blink']); a.push(['bring', '↩️ Bring den Ball!', 'blink']); }
  else if (t?.modus !== 'holen' && t?.modus !== 'bringen' && welt.darfWerfen()) a.push(['ball', '🎾 Ball werfen', 'gruen']);
  if (t?.istHund) { if (welt.leine) { if (z === 'garten' || z === 'training') a.push(['leine', '🦮 Leine ab', 'weiss']); } else if (t.ort === z && z !== 'garten') a.push(['leine', '🦮 Leine an', 'weiss']); else if (t.ort === 'garten' && z === 'garten') a.push(['leine', '🦮 Gassi gehen', 'weiss']); }
  if (z === 'garten' && !sucheLaeuft) a.push(['suche', '👃 Leckerli-Suche', 'weiss']);
  a.push(['kmd', '🗣️ Kommandos', 'blau']);
  const key = a.map(x => x[0] + x[1]).join('|'); if (key === aktKey && !sofort) return; aktKey = key;
  $('aktionen').innerHTML = a.map(x => `<button class="knopf ${x[2]}" data-a="${x[0]}">${x[1]}</button>`).join('');
  $('aktionen').querySelectorAll('button').forEach(b => b.onclick = () => aktion(b.dataset.a));
}

function aktion(a) {
  klang('klick'); audioWecken();
  const t = welt.aktiv, name = t?.daten.name;
  if (a === 'tuer') raum(welt.nah);
  else if (a === 'leckerli') leckerliGeben();
  else if (a === 'komm' || a === 'bring') kommando(a);
  else if (a === 'ball') wurfBeginnen();
  else if (a === 'kmd') kmdZeigen($('kommandos').hidden)
  else if (a === 'suche') { sucheLaeuft = true; welt.sucheStart(5); sag(t?.istHund && t.ort === 'garten' ? `Im Garten sind 5 Leckerlis versteckt. Lauf ${name} hinterher – die Nase zeigt den Weg!` : 'Im Garten sind 5 Leckerlis versteckt. Lauf herum und halte die Augen offen!'); }
  else if (a === 'leine') {
    const r = welt.leineUmschalten();
    if (r === 'an') { sagSatz('leineAn', { name }); klang('plopp'); } else if (r === 'ab') { sagSatz('leineAb', { name }); klang('plopp'); }
    else if (r === 'katze') sagSatz('katzeBleibt', { name }); else if (r === 'woanders') sagSatz('wartetHier', { name });
    else if (r === 'nurImZaun') sag('Die Leine machen wir nur dort ab, wo ein sicherer Zaun ist: im Garten und auf dem Trainingsplatz.');
  }
  aktionenNeu(true);
}

// ---------- Kommandos ----------
function kmdZeigen(an) { $('kommandos').hidden = !an; $('hud').classList.toggle('kmd', an); welt.setzeAufmerksam(an); if (an) kommandosNeu(); }
function kommandosNeu() {
  const frei = freieKommandos(), t = aktivesTier();
  const kn = Object.entries(COMMANDS).filter(([, c]) => !c.ball).map(([id, c]) => frei.includes(id)
    ? `<button class="knopf" data-k="${id}">${c.icon} ${c.label}</button>` : `<button class="knopf" disabled title="Kommt später">🔒 ${c.label}</button>`).join('');
  const ballKn = welt.aktiv?.modus === 'hatBall' ? '<button class="knopf blink" data-k="bring">↩️ Bring den Ball</button>' : '';
  $('kommandos').innerHTML = `${ballKn}${kn}<button class="knopf rot" data-k="leckerli">🦴 Leckerli (${S.leckerli})</button>
    <button class="knopf blau" data-k="mikro">🎤 Sprechen</button><button class="knopf weiss" data-k="zu" aria-label="Kommandos schließen">✖</button>`;
  $('kommandos').querySelectorAll('button[data-k]').forEach(b => b.onclick = () => {
    const k = b.dataset.k; klang('klick');
    if (k === 'zu') kmdZeigen(false); else if (k === 'mikro') mikro(); else if (k === 'leckerli') leckerliGeben(); else kommando(k);
  });
  if (t && rasse(t).art === 'katze' && !S.tutorial.katze) { S.tutorial.katze = 1; sagSatz('katzeKommando', { name: t.name }); }
}

function mikro() {
  zuhoerenStart((k, gehoert) => {
    if ($('hud').hidden) return;   // in Menüs passiert nichts
    if (k === 'werfen') { if (welt.wurf.aktiv) wurfLos(); else wurfBeginnen(); }
    else if (k) { toast(`„${COMMANDS[k].label}“`); kommando(k); }
    else sagSatz('nichtVerstanden');
  }, text => sag(text));
}

function kommando(id) {
  const t = welt.aktiv; if (!t) return;
  const d = t.daten, name = d.name, c = COMMANDS[id];
  if (c.ball || (id === 'komm' && t.modus === 'hatBall')) {
    if (welt.ballKommando(id === 'komm' ? 'bring' : id)) { klang('plopp'); if (id !== 'hol') { d.tricks.bring = (d.tricks.bring || 0) + 1; zaehl('uebungen'); belohnen(3); } }
    else sag(id === 'hol' ? 'Wirf zuerst den Ball – dann kann ' + name + ' ihn holen.' : name + ' hat gerade keinen Ball. Wirf ihn zuerst!');
    aktionenNeu(true); return;
  }
  if (!freieKommandos().includes(id)) { sag(`„${c.label}“ lernt ihr ein bisschen später. Übt erst die anderen Kommandos.`); return; }
  if (t.ort !== 'unterwegs' && t.ort !== welt.zone) { sagSatz('wartetHier', { name }); return; }
  if (t.modus === 'holen' || t.modus === 'bringen' || t.modus === 'hatBall') return;
  if (id !== 'komm' && Math.hypot(t.x - welt.held.x, t.z - welt.held.z) > 22) { sag(`${name} ist zu weit weg. Ruf „Komm“ oder geh näher hin.`); return; }
  const katze = !t.istHund, kann = d.tricks[id] || 0;
  const chance = katze ? 0.3 + Math.min(0.3, kann * 0.05) : Math.min(0.96, (id === 'komm' ? 0.75 : 0.55) + kann * 0.12);
  zaehl('uebungen'); belohnen(2); bedarf(d, 'spass', 3);   // schon das Üben wird belohnt
  const pech = (d.pech ||= {});
  if (Math.random() < chance || (pech[id] || 0) >= 2) {
    pech[id] = 0; welt.kommando(id); d.tricks[id] = kann + 1; S.tricksGesamt++; belohnen(5, 1); klang('erfolg');
    if (id === 'bell') setTimeout(() => klang(katze ? 'miau' : rasse(d).size < 0.6 ? 'bellenKlein' : 'bellen'), 250);
    offen = { id, bis: Date.now() + 9000 };
    const neu = Object.entries(COMMANDS).find(([, k]) => k.ab === S.tricksGesamt && k.ab > 0);
    if (neu) { setTimeout(() => { klang('abzeichen'); toast(`🎁 Neues Kommando: ${neu[1].label}!`, 3500); sagSatz('neuerTrick', { cmd: neu[1].label }); kommandosNeu(); }, 2500); erinnerung('🎁', `Neues Kommando freigeschaltet: ${neu[1].label}.`); }
    else sagSatz('trickKlappt', { name, cmd: c.label });
    if (kann === 0) erinnerung('🎓', `${name} hat „${c.label}“ zum ersten Mal geschafft.`);
    welt.heldPose('thumb', 1.8);
  } else {
    pech[id] = (pech[id] || 0) + 1; welt.zeigRatlos(); klang('hmm'); sagSatz(katze ? 'katzeKommando' : 'trickNochNicht', { name });
  }
  speichern(); aktionenNeu(true); if (!$('kommandos').hidden) kommandosNeu();
}

function leckerliGeben() {
  const t = welt.aktiv; if (!t) return; const name = t.daten.name;
  leckerliAuffuellen();
  if (!offen || Date.now() > offen.bis) { sagSatz('leckerliNein'); return; }
  if (S.leckerli <= 0) { sagSatz('leckerliLeer'); offen = null; aktionenNeu(true); return; }
  S.leckerli--; if (S.leckerli === 4) S.leckerliZeit = Date.now();
  t.daten.tricks[offen.id] = (t.daten.tricks[offen.id] || 0) + 0.5; offen = null;
  welt.emote(t, '🦴'); setTimeout(() => welt.emote(t, '❤️'), 500); klang('knuspern'); bedarf(t.daten, 'futter', 2);
  if (!S.tutorial.leckerli) { S.tutorial.leckerli = 1; sag(`${satz('leckerli', { name })} Übrigens: Echte ${t.istHund ? 'Hunde' : 'Katzen'} sollten nicht zu viele Leckerlis bekommen.`); }
  else sagSatz('leckerli', { name });
  hudNeu(); aktionenNeu(true); if (!$('kommandos').hidden) kommandosNeu();
}

// ---------- Ball werfen ----------
function wurfBeginnen() {
  const mitZiel = (S.stat.guteWuerfe || 0) >= 3;
  if ($('hud').hidden) return;
  kmdZeigen(false);
  if (!welt.wurfStart(mitZiel)) { sag(welt.aktiv && !welt.aktiv.istHund ? 'Ball holen ist ein Hundespiel. Katzen spielen lieber zu Hause mit der Spielmaus.' : 'Ball spielen geht im Garten und auf dem Trainingsplatz – dort ist ein sicherer Zaun.'); return; }
  $('wurfUI').hidden = false; $('aktionen').innerHTML = ''; aktKey = 'wurf';
  if (!S.tutorial.wurf) { S.tutorial.wurf = 1; sag('Dreh den Pfeil mit den beiden Pfeil-Tasten. Tippe auf „Werfen“, wenn der Zeiger im grünen Bereich ist!'); }
  else if (mitZiel && welt.wurf.ziel && !S.tutorial.ziel) { S.tutorial.ziel = 1; sag('Neu: Siehst du den roten Ring? Versuch, den Ball genau dort landen zu lassen!'); }
}
function wurfLos() {
  const info = welt.werfen(); if (!info) return;
  $('wurfUI').hidden = true; klang('wurf'); zaehl('wuerfe'); wuerfeAmStueck++;
  const name = welt.aktiv.daten.name;
  if (info.art === 'gut') { zaehl('guteWuerfe'); belohnen(6, 2); sagSatz('wurfGut', { name }); } else { belohnen(3); sagSatz(info.art === 'schwach' ? 'wurfSchwach' : 'wurfStark', { name }); }
  aktionenNeu(true);
}
function ballGelandet(info) { klang('aufprall'); if (info?.treffer) { zaehl('zielWuerfe'); belohnen(8, 3); klang('erfolg'); toast('🎯 Volltreffer!'); sagSatz('wurfZiel'); welt.heldPose('cheer', 2); } }
function ballGeholt(t) { sagSatz('ballDa', { name: t.daten.name }); aktionenNeu(true); if (!$('kommandos').hidden) kommandosNeu(); }
function ballZurueck(t) {
  const name = t.daten.name; belohnen(4, 1); bedarf(t.daten, 'spass', 10); klang('plopp'); welt.emote(t, '🎾'); welt.heldPose('thumb', 1.5);
  if (wuerfeAmStueck >= 6) { wuerfeAmStueck = 0; sagSatz('pause', { name }); } else sagSatz('ballZurueck', { name });
  if ((S.stat.wuerfe || 0) === 1) erinnerung('🎾', `Erstes Ballspiel mit ${name}.`);
  hudNeu(); aktionenNeu(true);
}

// ---------- Entdecken, Suchen, Streicheln ----------
function entdeckung(e, rest) {
  klang('erfolg'); toast(`${e.icon} ${e.name} entdeckt!`); belohnen(5, 2); zaehl('entdeckungen');
  if (!S.funde.includes(e.id)) { S.funde.push(e.id); erinnerung(e.icon, `${e.name} am Spazierweg entdeckt.`); }
  sag(e.text + (rest === 0 ? ' Jetzt habt ihr alles am Weg entdeckt. Toller Spaziergang!' : '')); hudNeu(); speichern();
}
function leckerliGefunden(rest) {
  klang('muenze'); zaehl('fundstuecke'); belohnen(3, 1); const t = welt.aktiv; if (t && t.ort === 'garten') { welt.emote(t, '🦴'); bedarf(t.daten, 'spass', 5); }
  if (rest === 0) { sucheLaeuft = false; welt.sucheStopp(); klang('erfolg'); welt.heldPose('cheer', 2); sag('Alle Leckerlis gefunden! Suchen macht richtig Spaß.'); belohnen(6, 2); }
  else toast(`🦴 Gefunden! Noch ${rest}`);
  hudNeu(); aktionenNeu(true);
}
let letztesStreicheln = 0;
function gestreichelt(f) {
  if (Date.now() - letztesStreicheln < 700) return; letztesStreicheln = Date.now();
  welt.emote(f, '❤️'); const d = f.daten;
  if (f.r) { if (f.r.art === 'katze') klang(Math.random() < 0.5 ? 'schnurren' : 'miau'); else if (Math.random() < 0.3) klang(f.r.size < 0.6 ? 'bellenKlein' : 'hecheln'); if (d.b) bedarf(d, 'spass', 1.5); if (f.modus === 'frei') { f.ziel = null; f.warte = 2.5; f.setPose('sit'); f.dir = welt.held.x > f.x ? 1 : -1; } }
  else klang('bellenKlein');
}

// ---------- Jedes Bild: Kraftanzeige und Knöpfe aktuell halten ----------
let bildNr = 0;
function jedesBild(w) {
  if (w.wurf.aktiv) { $('kraftZeiger').style.left = (w.wurf.kraft * 100) + '%'; if (dreh) w.wurfDrehen(dreh * 0.03); }   // Pfeil drehen
  if (++bildNr % 15 === 0) { if (offen && Date.now() > offen.bis) offen = null; aktionenNeu(false); }
}

// ---------- Steuerung ----------
let dreh = 0; const tasten = {};
function steuerung() {
  const joy = $('joystick'), knauf = $('knauf'); let aktivId = null;
  const setze = e => {
    const r = joy.getBoundingClientRect(), max = r.width / 2 - 14; let x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
    const l = Math.hypot(x, y); if (l > max) { x *= max / l; y *= max / l; }
    knauf.style.transform = `translate(${x}px, ${y}px)`; if (welt) { welt.eingabe.x = x / max; welt.eingabe.z = y / max; }
  };
  const ende = () => { aktivId = null; knauf.style.transform = ''; if (welt) welt.eingabe.x = welt.eingabe.z = 0; };
  joy.addEventListener('pointerdown', e => { aktivId = e.pointerId; joy.setPointerCapture(e.pointerId); audioWecken(); setze(e); });
  joy.addEventListener('pointermove', e => { if (e.pointerId === aktivId) setze(e); });
  joy.addEventListener('pointerup', ende); joy.addEventListener('pointercancel', ende);

  const tastenEingabe = () => {
    if (!welt || aktivId !== null) return;
    const x = (tasten.ArrowRight || tasten.d ? 1 : 0) - (tasten.ArrowLeft || tasten.a ? 1 : 0), z = (tasten.ArrowDown || tasten.s ? 1 : 0) - (tasten.ArrowUp || tasten.w ? 1 : 0);
    if (welt.wurf.aktiv) { dreh = x; welt.eingabe.x = welt.eingabe.z = 0; } else { welt.eingabe.x = x; welt.eingabe.z = z; }
  };
  window.addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT' || $('hud').hidden) return;
    if ((e.key === ' ' || e.key === 'Enter') && e.target.closest?.('button, a, [tabindex]')) return;   // eine Taste mit Fokus behält ihre eigene Wirkung
    tasten[e.key.length === 1 ? e.key.toLowerCase() : e.key] = true; tastenEingabe();
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (welt?.wurf.aktiv) wurfLos(); else { const b = $('aktionen').querySelector('button'); b && b.click(); } }
  });
  window.addEventListener('keyup', e => { tasten[e.key.length === 1 ? e.key.toLowerCase() : e.key] = false; if (!$('hud').hidden) tastenEingabe(); if (!tasten.ArrowLeft && !tasten.ArrowRight && !tasten.a && !tasten.d) dreh = 0; });

  const halten = (el, wert) => { el.addEventListener('pointerdown', () => { dreh = wert; }); for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) el.addEventListener(ev, () => { dreh = 0; }); };
  halten($('wurfLinks'), -1); halten($('wurfRechts'), 1);
  $('wurfLos').onclick = wurfLos; $('wurfMikro').onclick = mikro;
  $('wurfAbbruch').onclick = () => { welt.wurfAbbrechen(); $('wurfUI').hidden = true; aktionenNeu(true); };
  $('zuhoerenStopp').onclick = zuhoerenStopp; $('dialogNochmal').onclick = nochmal;
  $('btnKarte').onclick = () => { klang('klick'); karte(); }; $('btnSpiele').onclick = () => { klang('klick'); spieleMenue(); };
  $('btnAlbum').onclick = () => { klang('klick'); album(); }; $('btnOpt').onclick = () => { klang('klick'); einstellungen(); };
  $('tierChip').onclick = () => { klang('klick'); album(); };
  if (!spracheMoeglich()) $('wurfMikro').hidden = true;
}

// ---------- Bedürfnisse: sinken sanft, die Hauptfigur gibt freundliche Tipps ----------
setInterval(() => {
  if ($('hud').hidden || document.hidden) return;
  for (const t of S.tiere) { const b = t.b; b.futter = Math.max(25, b.futter - 1.2); b.wasser = Math.max(25, b.wasser - 1.6); b.spass = Math.max(25, b.spass - 1.2); b.pflege = Math.max(25, b.pflege - 0.6); }
  leckerliAuffuellen(); speichern(); hudNeu();
  const t = aktivesTier(); if (!t || Date.now() - letzterHinweis < 100000 || $('dialog').classList.contains('sichtbar')) return;
  const [key, wert] = Object.entries(t.b).sort((a, b) => a[1] - b[1])[0];
  if (wert < 45) { letzterHinweis = Date.now(); sagSatz({ futter: 'hunger', wasser: 'durst', spass: 'spielen', pflege: 'pflege' }[key], { name: t.name }); }
}, 30000);

// ---------- Los geht's ----------
steuerung();
document.addEventListener('pointerdown', audioWecken, { once: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) { speichernSofort(); zuhoerenStopp(); } });
window.addEventListener('pagehide', speichernSofort);
if (S.opt.musik) document.addEventListener('pointerdown', () => musik(true), { once: true });
startSchirm();
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => { });
window.__spiel = spiel;   // nur zum Testen

