// Alle Bildschirme außerhalb der 3D-Welt: Start, Tierauswahl, Räume, Welpen, Minispiele, Karte, Album, Einstellungen.
import { S, speichern, zuruecksetzen, aktivesTier, rasse, neuesTier, bedarf, belohnen, erinnerung, stufe } from './state.js';
import { BREEDS, NAME_IDEAS, SHOP, BADGES, FAKTEN, ENTDECKUNGEN, QUIZ, GERAEUSCHE, FUTTER_WAHL, WELPEN_STUFEN, BETREUERIN, ORTE, COMMANDS, DEFAULT_APP_NAME } from './data.js';
import { sag, sagSatz, satz, still } from './speech.js';
import { klang, musik } from './audio.js';
import { maleBoden, ORT_POS } from './world.js';
import { $, bild, spiel, zeige, klick, toast, werteHTML, zaehl, esc } from './ui.js';

const zufall = liste => liste[Math.floor(Math.random() * liste.length)];
const mischen = liste => [...liste].sort(() => Math.random() - 0.5);
const fakt = t => zufall(FAKTEN[rasse(t).art]);
const fuell = (text, werte) => text.replace(/\{(\w+)\}/g, (_, k) => werte[k] ?? '');

// ---------- Startbildschirm ----------
export function startSchirm() {
  zeige(`<div class="seite">
    <h1>${esc(S.appName)}</h1>
    <img class="startHeld" src="${bild('hero/wave')}" alt="Die Hauptfigur winkt">
    <button class="knopf gross gruen" id="los">▶ ${S.tiere.length ? 'Weiterspielen' : 'Spielen'}</button>
    <div class="reihe"><button class="knopf weiss" id="opt">⚙️ Einstellungen</button></div>
    <p><small>Ohne Werbung · ohne echte Käufe · Spielstand bleibt auf diesem Gerät</small></p>
  </div>`);
  klick('#los', () => {
    if (S.opt.musik) musik(true);
    if (S.tiere.length) { spiel.reise('garten'); sag(satz('hallo')); } else tierWahl({ erstes: true });
  });
  klick('#opt', () => einstellungen(startSchirm));
}

// ---------- Tier auswählen und benennen ----------
export function tierWahl({ erstes = false, kosten = 0, zurueck = null } = {}) {
  let art = 'hund', gewaehlt = null, g = 'w';
  const mal = () => {
    const karten = Object.entries(BREEDS).filter(([, r]) => r.art === art).map(([id, r]) =>
      `<button class="karte ${gewaehlt === id ? 'gewaehlt' : ''}" data-r="${id}"><img src="${bild(`pets/${id}/sit`)}" alt=""><span>${r.name}</span><small>${r.fact}</small></button>`).join('');
    const r = gewaehlt && BREEDS[gewaehlt];
    zeige(`<div class="seite hell">
      <div class="kopf">${zurueck ? '<button class="knopf weiss" id="zur" aria-label="Zurück">⬅</button>' : ''}<h2>${erstes ? 'Wen möchtest du aufnehmen?' : 'Wer darf bei dir einziehen?'}</h2></div>
      ${kosten ? `<div class="chip">Schutzgebühr: ${kosten} 🪙 · Du hast ${S.muenzen} 🪙</div>` : ''}
      <div class="tabs"><button class="knopf ${art === 'hund' ? 'an' : ''}" data-art="hund">🐕 Hunde</button><button class="knopf ${art === 'katze' ? 'an' : ''}" data-art="katze">🐈 Katzen</button></div>
      <div class="raster">${karten}</div>
      ${r ? `<div class="box" id="namensBox">
        <img src="${bild(`pets/${gewaehlt}/stand`)}" alt="" style="height:110px">
        <b>${r.name}</b><small>${r.look}</small>
        <div class="tabs"><button class="knopf ${g === 'w' ? 'an' : ''}" data-g="w">♀ Mädchen</button><button class="knopf ${g === 'm' ? 'an' : ''}" data-g="m">♂ Junge</button></div>
        <label for="tname"><b>Wie soll dein Tier heißen?</b></label>
        <input type="text" id="tname" maxlength="14" value="${zufall(NAME_IDEAS[art][g])}" autocomplete="off">
        <button class="knopf weiss" id="wuerfel">🎲 Anderer Name</button>
        <button class="knopf gross gruen" id="ok">💛 ${kosten ? `Aufnehmen · ${kosten} 🪙` : 'Aufnehmen'}</button>
      </div>` : ''}
    </div>`);
    klick('[data-art]', el => { art = el.dataset.art; gewaehlt = null; mal(); });
    klick('[data-r]', el => { gewaehlt = el.dataset.r; mal(); $('namensBox')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); sag(`${BREEDS[gewaehlt].name}: ${BREEDS[gewaehlt].fact}`); });
    klick('[data-g]', el => { g = el.dataset.g; mal(); });
    klick('#wuerfel', () => { $('tname').value = zufall(NAME_IDEAS[art][g]); });
    klick('#zur', () => zurueck());
    klick('#ok', () => {
      if (!$('tname')) return;
      const name = ($('tname').value.trim() || zufall(NAME_IDEAS[art][g])).slice(0, 14);
      if (kosten) { if (S.muenzen < kosten) { klang('hmm'); sag(`Dafür fehlen noch ${kosten - S.muenzen} Spielmünzen. Beim Spielen und Kümmern sammelst du neue.`); return; } S.muenzen -= kosten; }
      const t = neuesTier(gewaehlt, name, g); S.aktiv = t.id; belohnen(10); klang('erfolg'); speichern();
      if (erstes) { spiel.reise('garten'); sag(`${satz('adoptiert', { name })} Lauf mit dem Joystick. Tippe ${name} an, um zu streicheln!`, { bleib: true }); }
      else { spiel.reise('garten'); sagSatz('adoptiert', { name }); }
    });
  };
  mal(); if (erstes) sagSatz('wahl');
}

// ---------- Räume ----------
export function raum(id) {
  if (id === 'zuhause') zuhause(); else if (id === 'laden') laden(); else if (id === 'tierheim') tierheim(); else if (id === 'tierarzt') tierarzt();
}
const raumKopf = () => `<button class="knopf weiss zurueck" id="raus">⬅ Nach draußen</button><div class="chip raumWerte">${werteHTML()}</div>`;
const raus = () => klick('#raus', () => { still(); spiel.zurWelt(); });
function neueSchicht(eltern, html) {
  const s = document.createElement('div'); s.className = 'schicht';
  s.innerHTML = `<div class="box"><button class="rund zuKnopf" aria-label="Schließen">✖</button>${html}</div>`;
  s.querySelector('.zuKnopf').onclick = () => { klang('klick'); s.remove(); };
  s.addEventListener('pointerdown', e => { if (e.target === s) s.remove(); });
  eltern.appendChild(s); return s;
}
function herz(el) { const b = el.closest('.buehne'), h = document.createElement('div'); h.className = 'herz'; h.textContent = '❤️'; const r = el.getBoundingClientRect(), br = b.getBoundingClientRect(); h.style.left = (r.left - br.left + r.width * (0.3 + Math.random() * 0.4)) + 'px'; h.style.top = (r.top - br.top) + 'px'; b.appendChild(h); setTimeout(() => h.remove(), 1200); }

function zuhause() {
  const t = aktivesTier(); if (!t) return; const r = rasse(t), katze = r.art === 'katze', klein = r.size < 0.6;
  const hunde = S.tiere.filter(x => rasse(x).art === 'hund'), mama = hunde.find(x => x.g === 'w'), papa = hunde.find(x => x.g === 'm');
  const welpenKnopf = S.welpen ? '<button class="knopf" data-a="welpen"><span>🍼</span>Welpen</button>' : (mama && papa ? '<button class="knopf blink" data-a="welpenFrage"><span>🐶</span>Geschichte</button>' : '');
  zeige(`<div class="raum" style="background-image:url(${bild('bg/zuhause')})">${raumKopf()}
    <div class="buehne" id="buehne"><img class="tier ${klein ? 'klein' : ''}" id="rt" src="${bild(`pets/${t.rasse}/stand`)}" alt="${esc(t.name)}"></div>
    <div class="leiste">
      <button class="knopf" data-a="futter"><span>🍖</span>Füttern</button><button class="knopf" data-a="wasser"><span>💧</span>Wasser</button>
      <button class="knopf" data-a="buerste"><span>🪮</span>Bürsten</button><button class="knopf" data-a="spiel"><span>🧸</span>Spielzeug</button>
      <button class="knopf" data-a="korb"><span>🛏️</span>Körbchen</button><button class="knopf" data-a="ruhe"><span>😌</span>Ausruhen</button>
      ${welpenKnopf}${S.tiere.length > 1 ? '<button class="knopf weiss" data-a="wechsel"><span>🔄</span>Anderes Tier</button>' : ''}
    </div></div>`);
  raus();
  const rt = $('rt'), buehne = $('buehne');
  const pose = (p, cls = '') => { rt.src = bild(`pets/${t.rasse}/${p}`); rt.className = `tier ${klein ? 'klein' : ''} ${cls}`; };
  const ding = (name, links) => { buehne.querySelectorAll('.ding').forEach(d => d.remove()); if (!name) return; const d = document.createElement('img'); d.className = 'ding'; d.src = bild(`items/${name}`); d.style.left = links; buehne.appendChild(d); };
  const werte = () => { buehne.parentNode.querySelector('.raumWerte').innerHTML = werteHTML(); };
  const schicht = html => neueSchicht(buehne.parentNode, html);
  const satt = key => t.b[key] >= 95;   // Belohnung gibt es fürs Kümmern, wenn das Tier es gerade braucht
  rt.onclick = () => { herz(rt); klang(katze ? 'schnurren' : 'hecheln'); bedarf(t, 'spass', 1); };
  sag(zufall([`Willkommen zu Hause! Was braucht ${t.name} gerade?`, `Hier ist es gemütlich. Schau auf die kleinen Balken: Was fehlt ${t.name}?`, fakt(t)]));

  klick('[data-a]', el => {
    const a = el.dataset.a; ding(null); pose('stand');
    if (a === 'futter') {
      if (satt('futter')) { pose('sit'); sag(`Der Napf ist noch voll. ${t.name} ist satt und zufrieden.`); return; }
      if (S.futter <= 0) { S.futter = 2; sag('Der Futter-Vorrat war leer. Frau Sommer hat euch etwas geschenkt. Im Tierladen gibt es Nachschub!'); }
      const s = schicht(`<b>Welches Futter passt zu ${esc(t.name)}?</b><div class="reihe">${mischen(FUTTER_WAHL).map(f => `<button class="knopf gross weiss" data-f="${f.id}">${f.icon}<br><small>${f.name}</small></button>`).join('')}</div>`);
      s.querySelectorAll('[data-f]').forEach(b => b.onclick = () => {
        const f = b.dataset.f;
        if (f === 'schoko') { klang('hmm'); sag('Halt! Schokolade ist für Hunde und Katzen giftig. Die essen nur wir Menschen. Such noch einmal aus.'); b.disabled = true; return; }
        if (f !== r.art) { klang('hmm'); sag(katze ? 'Das ist Hundefutter. Katzen brauchen ihr eigenes Katzenfutter.' : 'Das ist Katzenfutter. Hunde brauchen ihr eigenes Hundefutter.'); b.disabled = true; return; }
        s.remove(); S.futter--; ding('food', '62%'); pose('stand', 'frisst'); klang('knuspern'); setTimeout(() => klang('knuspern'), 900);
        bedarf(t, 'futter', 40); belohnen(4, 1); zaehl('pflege'); werte(); sagSatz('gefuettert', { name: t.name });
        setTimeout(() => { if ($('rt') === rt) { pose('sit'); herz(rt); } }, 2600);
      });
    } else if (a === 'wasser') {
      if (satt('wasser')) { ding('water', '62%'); pose('sit'); sag(`Der Napf ist noch voll. ${t.name} hat gerade keinen Durst.`); return; }
      ding('water', '62%'); pose('stand', 'frisst'); klang('schlabbern'); setTimeout(() => klang('schlabbern'), 900);
      bedarf(t, 'wasser', 45); belohnen(4, 1); zaehl('pflege'); werte(); sag(`${satz('wasser')} ${zufall(['Frisches Wasser muss immer bereitstehen.', ''])}`);
      setTimeout(() => { if ($('rt') === rt) pose('sit'); }, 2600);
    } else if (a === 'buerste') buersten();
    else if (a === 'spiel') {
      const sachen = [['ball', 'Ball'], ...S.besitz.filter(b => ['seil', 'ente', 'maus', 'kratzbaum'].includes(b)).map(b => [{ seil: 'rope', ente: 'duck', maus: 'mouse', kratzbaum: 'post' }[b], SHOP.find(x => x.id === b).name])];
      const s = schicht(`<b>Womit wollt ihr spielen?</b><div class="reihe">${sachen.map(([i, n]) => `<button class="karte" data-s="${i}"><img src="${bild(`items/${i}`)}" alt=""><span>${n}</span></button>`).join('')}</div><small>Mehr Spielzeug gibt es im Tierladen.</small>`);
      s.querySelectorAll('[data-s]').forEach(b => b.onclick = () => {
        s.remove(); const i = b.dataset.s; ding(i, '64%'); pose(i === 'post' ? 'paw' : 'fetch', 'huepft'); if (i === 'duck') klang('quietschen'); else klang(katze ? 'miau' : 'bellenKlein');
        const lohn = v => { if (v) { belohnen(4, 1); zaehl('pflege'); } }; lohn(!satt('spass')); bedarf(t, 'spass', (katze && (i === 'mouse' || i === 'post')) || (!katze && i !== 'mouse') ? 28 : 18); werte();
        sag(i === 'post' ? (katze ? 'Kratzen und klettern – so pflegen Katzen ihre Krallen.' : `${t.name} schnuppert neugierig am Kratzbaum. Der ist eigentlich für Katzen.`) : `${t.name} hat richtig Spaß! Spielen macht Tiere glücklich.`);
        setTimeout(() => { if ($('rt') === rt) pose('sit'); }, 3200);
      });
    } else if (a === 'korb') {
      ding('bed', '50%'); const bett = buehne.querySelector('.ding'); bett.classList.add('bett'); buehne.insertBefore(bett, rt); pose('sleep', 'imBett');
      if (!satt('pflege')) { belohnen(3); zaehl('pflege'); } bedarf(t, 'pflege', 10); werte();
      sag(S.besitz.includes('kissen') ? `Mit dem Kuschelkissen ist es extra weich. ${satz('schlafen', { name: t.name })}` : satz('schlafen', { name: t.name }));
      if (katze) setTimeout(() => klang('schnurren'), 800);
    } else if (a === 'ruhe') {
      pose('down', 'atmet'); let n = 0; const s = schicht(`<b>Gemeinsam zur Ruhe kommen</b><div class="atemKreis" id="atem">Einatmen</div><small>Atme mit dem Kreis: Wird er groß, atme ein. Wird er klein, atme aus.</small><button class="knopf weiss" id="fertig">Fertig</button>`);
      sagSatz('ruhe', { name: t.name }); const iv = setInterval(() => { n++; const el = $('atem'); if (!el) return clearInterval(iv); el.textContent = n % 2 ? 'Ausatmen' : 'Einatmen'; if (n === 6) el.textContent = 'Schön ruhig 💛'; }, 3000);
      s.querySelector('#fertig').onclick = () => { clearInterval(iv); s.remove(); if (n >= 2) { bedarf(t, 'pflege', 15); bedarf(t, 'spass', 5); belohnen(5, 1); zaehl('pflege'); } werte(); if (katze) klang('schnurren'); sag(`Das war schön ruhig. ${t.name} fühlt sich sicher bei dir.`); };
    } else if (a === 'wechsel') { const i = S.tiere.findIndex(x => x.id === t.id); S.aktiv = S.tiere[(i + 1) % S.tiere.length].id; speichern(); zuhause(); }
    else if (a === 'welpen') welpen();
    else if (a === 'welpenFrage') {
      const s = schicht(`<img src="${bild('people/kniet')}" alt="" style="height:150px"><b>Frau Sommer</b><small>${BETREUERIN.welpenHinweis}</small><div class="reihe"><button class="knopf gruen" id="ja">Ja, gern</button><button class="knopf weiss" id="nein">Später</button></div>`);
      sag(fuell(BETREUERIN.welpenFrage, { mama: mama.name, papa: papa.name }), { wer: 'frau' });
      s.querySelector('#nein').onclick = () => s.remove();
      s.querySelector('#ja').onclick = () => {
        const namen = mischen(['Flocke', 'Krümel', 'Pünktchen', 'Wuschel', 'Keks', 'Sternchen']);
        S.welpen = { mama: mama.id, papa: papa.id, stufe: 0, fortschritt: 0, kinder: [0, 1, 2].map(i => ({ rasse: zufall([mama.rasse, papa.rasse]), name: namen[i] })) };
        erinnerung('🍼', `${mama.name} hat drei Welpen bekommen.`); speichern(); klang('abzeichen'); welpen(true);
      };
    }
  });

  function buersten() {
    pose('sit'); let weg = 0, letzter = null; const ziel = 1600;
    const s = schicht(`<b>Streiche sanft über das Fell von ${esc(t.name)}</b><img id="bt" src="${bild(`pets/${t.rasse}/sit`)}" alt="" style="height:min(34vh,260px);touch-action:none;cursor:grab"><div class="fortschritt"><u id="bf"></u></div><small>${S.besitz.includes('buerste') ? 'Mit der weichen Bürste geht es besonders sanft.' : 'Immer in Fellrichtung bürsten.'}</small>`);
    s.style.touchAction = 'none'; const bt = s.querySelector('#bt');
    bt.addEventListener('pointerdown', e => { letzter = [e.clientX, e.clientY]; bt.setPointerCapture(e.pointerId); });
    bt.addEventListener('pointermove', e => {
      if (!letzter) return; weg += Math.hypot(e.clientX - letzter[0], e.clientY - letzter[1]) * (S.besitz.includes('buerste') ? 1.4 : 1); letzter = [e.clientX, e.clientY];
      s.querySelector('#bf').style.width = Math.min(100, weg / ziel * 100) + '%';
      if (weg >= ziel) { letzter = null; s.remove(); klang('erfolg'); bedarf(t, 'pflege', 45); belohnen(6, 2); zaehl('pflege'); zaehl('gebuerstet'); werte(); pose('sit'); herz(rt); sagSatz('gebuerstet', { name: t.name }); }
    });
    bt.addEventListener('pointerup', () => { letzter = null; });
    sag(katze ? 'Langes Katzenfell verknotet schnell. Bürsten hilft!' : 'Bürsten ist wie eine kleine Massage. Streiche mit dem Finger über das Fell.');
  }
}

// ---------- Welpen ----------
function welpen(neu = false) {
  const w = S.welpen, mama = S.tiere.find(t => t.id === w.mama) || aktivesTier(), st = WELPEN_STUFEN[w.stufe];
  zeige(`<div class="raum" style="background-image:url(${bild('bg/zuhause')})">${raumKopf()}
    <div class="buehne" id="buehne">
      <div class="welpenReihe"><figure><img class="mama" src="${bild(`pets/${mama.rasse}/down`)}" alt=""><br><figcaption>${esc(mama.name)}</figcaption></figure>
      ${w.kinder.map((k, i) => `<figure><img data-w="${i}" src="${bild(`puppies/${k.rasse}/${w.stufe}`)}" style="animation-delay:${i * 0.3}s" alt=""><br><figcaption>${esc(k.name)}</figcaption></figure>`).join('')}</div>
      <img class="frau" src="${bild('people/kniet')}" alt="Frau Sommer" style="height:min(30vh,240px);right:1%">
    </div>
    <div class="leiste">
      <div class="chip" style="flex:none">🐶 ${st.name}<div class="fortschritt" style="width:90px;height:16px"><u style="width:${w.stufe >= 3 ? 100 : w.fortschritt / 5 * 100}%"></u></div></div>
      <button class="knopf" data-a="futter"><span>🍼</span>Füttern</button><button class="knopf" data-a="wasser"><span>💧</span>Wasser</button>
      <button class="knopf" data-a="sauber"><span>🧹</span>Saubermachen</button>${w.stufe >= 1 ? '<button class="knopf" data-a="spiel"><span>🧸</span>Spielen</button>' : ''}
      <button class="knopf" data-a="kuscheln"><span>🤗</span>Ruhe geben</button>${w.stufe >= 3 ? '<button class="knopf gruen" data-a="sitz"><span>🎓</span>Sitz üben</button>' : ''}
      <button class="knopf weiss" data-a="namen"><span>✏️</span>Namen</button><button class="knopf weiss" data-a="heim"><span>🏠</span>Zurück</button>
    </div></div>`);
  raus();
  sag(neu ? fuell(BETREUERIN.welpenDa, { mama: mama.name }) : st.text, { wer: 'frau', bleib: neu });
  $('buehne').querySelectorAll('[data-w]').forEach(el => el.onclick = () => { herz(el); klang('bellenKlein'); });
  const texte = {
    futter: ['Ganz kleine Welpen trinken bei ihrer Mama. Du füllst Mamas Napf – so hilfst du allen.', 'Jetzt probieren die Welpen schon weiches Welpenfutter.', 'Welpen bekommen mehrere kleine Mahlzeiten am Tag.', 'Welpenfutter macht stark fürs Wachsen.'],
    wasser: 'Frisches Wasser für die Hundemama. Das ist wichtig!', sauber: 'Die Decke ist wieder frisch und trocken. Sauber und warm – so fühlen sich Welpen wohl.',
    spiel: 'Die Welpen purzeln und toben! Beim Spielen lernen sie, vorsichtig miteinander zu sein.', kuscheln: 'Pssst. Welpen schlafen fast den ganzen Tag. Im Schlaf wachsen sie.',
  };
  klick('[data-a]', el => {
    const a = el.dataset.a;
    if (a === 'heim') return zuhause();
    if (a === 'namen') { const i = w.kinder.findIndex((_, n) => n === (w.nameIdx = ((w.nameIdx ?? -1) + 1) % 3)); const k = w.kinder[i]; const s = neueSchicht($('buehne').parentNode, `<img src="${bild(`puppies/${k.rasse}/${w.stufe}`)}" style="height:90px" alt=""><b>Wie soll dieser Welpe heißen?</b><input type="text" id="wn" maxlength="12" value="${esc(k.name)}"><button class="knopf gruen" id="wok">Speichern</button>`); s.querySelector('#wok').onclick = () => { k.name = s.querySelector('#wn').value.trim().slice(0, 12) || k.name; speichern(); welpen(); }; return; }
    if (a === 'sitz') { klang('erfolg'); if (Date.now() - (w.sitzZeit || 0) > 60000) { w.sitzZeit = Date.now(); zaehl('uebungen'); belohnen(4, 1); } $('buehne').querySelectorAll('[data-w]').forEach(i => herz(i)); sag('Sitz! Schau, wie die Kleinen sich Mühe geben. Mit Geduld und Lob lernen Welpen am besten.', { wer: 'frau' }); return; }
    klang(a === 'spiel' ? 'bellenKlein' : a === 'futter' ? 'knuspern' : a === 'wasser' ? 'schlabbern' : 'plopp');
    $('buehne').querySelectorAll('[data-w]').forEach(i => herz(i));
    const text = Array.isArray(texte[a]) ? texte[a][w.stufe] : texte[a];
    // Die Welpen wachsen, wenn man sich abwechslungsreich kümmert: Dieselbe Sache zweimal hintereinander zählt nur einmal.
    const zaehlt = w.stufe < 3 && a !== w.letzte; w.letzte = a;
    if (zaehlt) { belohnen(4, 1); zaehl('pflege'); $('schirm').querySelector('.raumWerte').innerHTML = werteHTML(); }
    else if (w.stufe < 3) { sag(`${text} Jetzt brauchen die Welpen etwas anderes. Was könnte das sein?`, { wer: 'frau' }); return; }
    if (zaehlt && ++w.fortschritt >= 5) {
      w.stufe++; w.fortschritt = 0; speichern(); klang('abzeichen'); erinnerung('🐶', `Die Welpen sind gewachsen: ${WELPEN_STUFEN[w.stufe].name}.`);
      if (w.stufe === 3) zaehl('welpenGross'); toast(`🐶 ${WELPEN_STUFEN[w.stufe].name}`, 3000); welpen();
      if (w.stufe === 2) sag(`${WELPEN_STUFEN[2].text} Geh nach draußen in den Garten und schau ihnen zu!`, { wer: 'frau', bleib: true });
    } else { speichern(); sag(text, { wer: 'frau' }); $('schirm').querySelector('.fortschritt u').style.width = (w.stufe >= 3 ? 100 : w.fortschritt / 5 * 100) + '%'; }
  });
}

// ---------- Tierladen ----------
function laden() {
  const mal = () => {
    zeige(`<div class="raum" style="background-image:url(${bild('bg/laden')})">${raumKopf()}
      <div class="regal"><div style="width:100%;max-width:900px;display:flex;flex-direction:column;gap:12px;align-items:center">
      <h2>🛍️ Tierladen</h2><p><small>Hier bezahlst du nur mit Spielmünzen 🪙. Die bekommst du fürs Spielen und Kümmern. Echtes Geld gibt es hier nicht.</small></p>
      <div class="raster">${SHOP.map(s => { const hat = !s.mehrfach && S.besitz.includes(s.id); return `<button class="karte ${hat ? 'grau' : ''}" data-s="${s.id}" ${hat ? 'disabled' : ''}><img src="${bild(`items/${s.icon}`)}" alt=""><span>${s.name}</span><small>${s.text}</small><span class="preis">${hat ? '✔ Hast du' : s.preis + ' 🪙'}</span></button>`; }).join('')}</div>
      <p><small>Vorrat: 🍖 ${S.futter} Mahlzeiten · 🦴 ${S.leckerli} Leckerlis</small></p></div></div></div>`);
    raus();
    klick('[data-s]', el => {
      const s = SHOP.find(x => x.id === el.dataset.s);
      if (S.muenzen < s.preis) { klang('hmm'); sagSatz('zuWenigMuenzen'); return; }
      if (s.id === 'leckerli' && S.leckerli >= 10) { sag('Ihr habt noch genug Leckerlis. Zu viele sind nicht gesund.'); return; }
      if (s.id === 'futter' && S.futter >= 20) { sag('Euer Futter-Vorrat reicht noch lange. Mehr passt nicht in den Schrank.'); return; }
      S.muenzen -= s.preis; if (s.id === 'leckerli') S.leckerli = Math.min(10, S.leckerli + 5); else if (s.id === 'futter') S.futter += 5; else S.besitz.push(s.id);
      klang('muenze'); speichern(); mal(); sagSatz('gekauft');
    });
  };
  mal(); sag('Willkommen im Tierladen! Was könnte deinem Tier Freude machen?');
}

// ---------- Tierheim ----------
function tierheim() {
  const voll = S.tiere.length >= 4, kosten = 40;
  zeige(`<div class="raum" style="background-image:url(${bild('bg/tierheim')})">${raumKopf()}
    <div class="buehne"><img class="frau" src="${bild('people/erklaert')}" alt="Frau Sommer">
      <img class="tier klein" style="left:26%" src="${bild('pets/hauskatze/sit')}" alt=""><img class="tier klein" style="left:52%" src="${bild('pets/mops/stand')}" alt=""></div>
    <div class="leiste"><button class="knopf gross gruen" id="kennen" ${voll ? 'disabled' : ''}>💗 Tiere kennenlernen</button><div class="chip" style="flex:none">Schutzgebühr: ${kosten} 🪙</div></div></div>`);
  raus();
  sag(voll ? 'Du kümmerst dich schon um vier Tiere. Das ist eine Menge Fürsorge – mehr geht gerade nicht.' : BETREUERIN.tierheim, { wer: 'frau', bleib: true });
  klick('#kennen', () => { tierWahl({ kosten, zurueck: tierheim }); sag(BETREUERIN.zweites, { wer: 'frau' }); });
}

// ---------- Tierarzt ----------
function tierarzt() {
  const t = aktivesTier(); if (!t) return; const klein = rasse(t).size < 0.6; const fertig = new Set();
  zeige(`<div class="raum" style="background-image:url(${bild('bg/tierarzt')})">${raumKopf()}
    <div class="buehne" id="buehne"><img class="frau" src="${bild('people/erklaert')}" alt="Frau Sommer">
      <img class="tier ${klein ? 'klein' : ''}" id="rt" style="left:40%" src="${bild(`pets/${t.rasse}/sit`)}" alt="">
      <button class="punkt" data-p="herz" aria-label="Herz abhören">💓</button><button class="punkt" data-p="ohren" aria-label="Ohren anschauen">👂</button><button class="punkt" data-p="pfoten" aria-label="Pfoten anschauen">🐾</button>
    </div><div class="leiste"><div class="chip" style="flex:none">🩺 Untersuchung von ${esc(t.name)}</div></div></div>`);
  raus(); sag(BETREUERIN.tierarzt, { wer: 'frau' });
  // Die drei Tipp-Punkte sitzen immer auf dem Tier, egal wie groß der Bildschirm ist.
  const setzePunkte = () => {
    const rt = $('rt'), b = $('buehne'); if (!rt || !b) return window.removeEventListener('resize', setzePunkte);
    const r = rt.getBoundingClientRect(), br = b.getBoundingClientRect();
    for (const [p, fx, fy] of [['ohren', 0.5, 0.12], ['herz', 0.5, 0.55], ['pfoten', 0.5, 0.92]]) {
      const el = b.querySelector(`[data-p="${p}"]`); el.style.left = (r.left - br.left + r.width * fx) + 'px'; el.style.top = (r.top - br.top + r.height * fy) + 'px'; el.style.bottom = 'auto'; el.style.transform = 'translate(-50%,-50%)';
    }
  };
  $('rt').addEventListener('load', setzePunkte); window.addEventListener('resize', setzePunkte); setTimeout(setzePunkte, 60); setTimeout(setzePunkte, 600);
  const heute = new Date().toDateString(), schonDa = S.stat.arztTag === heute;
  const texte = { herz: 'Bumm, bumm, bumm. Das Herz schlägt kräftig und gleichmäßig.', ohren: 'Die Ohren sind sauber. Hunde und Katzen hören viel besser als wir.', pfoten: 'Die Pfoten und Krallen sehen gut aus. Ballen sind wie kleine Schuhsohlen.' };
  klick('[data-p]', el => {
    if (fertig.has(el.dataset.p)) return; fertig.add(el.dataset.p); el.classList.add('fertig'); el.textContent = '✔'; klang('plopp'); herz($('rt'));
    if (fertig.size < 3) return sag(texte[el.dataset.p], { wer: 'frau' });
    klang('erfolg'); bedarf(t, 'pflege', 20);
    if (!schonDa) { S.stat.arztTag = heute; zaehl('tierarzt'); zaehl('pflege'); belohnen(10, 3); erinnerung('🩺', `${t.name} war bei der Untersuchung: alles gesund.`); }
    sag(`${texte[el.dataset.p]} ${fuell(BETREUERIN.gesund, { name: t.name })}`, { wer: 'frau', bleib: true }); $('schirm').querySelector('.raumWerte').innerHTML = werteHTML();
  });
}

// ---------- Karte ----------
export function karte() {
  const k = 5, w = 146 * k, h = 112 * k, t = aktivesTier();
  zeige(`<div class="seite hell"><div class="kopf"><button class="knopf weiss" id="zu" aria-label="Zurück">⬅</button><h2>🗺️ Wohin möchtest du?</h2></div>
    <div class="karteBild"><canvas id="kc" width="${w}" height="${h}"></canvas>
    ${Object.entries(ORT_POS).map(([id, p]) => `<button data-o="${id}" style="left:${(p.x + 62) / 146 * 100}%;top:${(p.z + 34 + ({ garten: -6, park: 24, training: 12, zuhause: 7, tierarzt: 7 }[id] ?? -9)) / 112 * 100}%">${ORTE[id].icon} ${ORTE[id].name}</button>`).join('')}
    <div class="ich" style="left:${(spiel.welt.held.x + 62) / 146 * 100}%;top:${(spiel.welt.held.z + 34) / 112 * 100}%">📍</div></div>
    <p><small>Tippe auf einen Ort – oder lauf einfach selbst hin. ${t && rasse(t).art === 'hund' ? `${esc(t.name)} kommt an der Leine mit.` : ''}</small></p></div>`);
  maleBoden($('kc'), k);
  klick('#zu', () => spiel.zurWelt()); klick('[data-o]', el => spiel.reise(el.dataset.o));
}

// ---------- Album ----------
export function album(tab = 'tiere') {
  let inhalt = '';
  if (tab === 'tiere') inhalt = `<div class="raster">${S.tiere.map(t => { const r = rasse(t), tricks = Object.entries(t.tricks).filter(([, n]) => n >= 1).map(([id]) => COMMANDS[id]?.label).filter(Boolean); return `<div class="karte ${t.id === S.aktiv ? 'gewaehlt' : ''}"><img src="${bild(`pets/${t.rasse}/sit`)}" alt=""><span>${esc(t.name)} ${t.g === 'w' ? '♀' : '♂'}</span><small>${r.name}<br>${r.fact}</small><small>🎓 ${tricks.length ? tricks.join(', ') : 'Noch keine Tricks – das wird!'}</small>${t.id === S.aktiv ? '<small>💛 Ist gerade bei dir</small>' : `<button class="knopf" data-akt="${t.id}">Mitnehmen</button>`}</div>`; }).join('')}</div>
    ${S.welpen ? `<div class="box"><b>🐶 Welpen: ${WELPEN_STUFEN[S.welpen.stufe].name}</b><div class="reihe">${S.welpen.kinder.map(k => `<figure style="margin:0"><img src="${bild(`puppies/${k.rasse}/${S.welpen.stufe}`)}" style="height:60px" alt=""><figcaption>${esc(k.name)}</figcaption></figure>`).join('')}</div></div>` : ''}`;
  else if (tab === 'abzeichen') inhalt = `<div class="raster">${Object.entries(BADGES).map(([id, b]) => { const hat = S.abzeichen.includes(id); return `<div class="karte ${hat ? '' : 'grau'}"><span style="font-size:2.6rem">${b.icon}</span><span>${b.name}</span><small>${b.text}</small><small>${hat ? '✔ Geschafft' : `${Math.min(S.stat[b.stat] || 0, b.ziel)} von ${b.ziel}`}</small></div>`; }).join('')}</div>`;
  else if (tab === 'funde') inhalt = `<div class="raster">${ENTDECKUNGEN.map(e => { const hat = S.funde.includes(e.id); return `<div class="karte ${hat ? '' : 'grau'}"><span style="font-size:2.6rem">${hat ? e.icon : '❔'}</span><span>${hat ? e.name : '???'}</span><small>${hat ? e.text : 'Am Spazierweg im Park zu entdecken.'}</small></div>`; }).join('')}</div>`;
  else inhalt = `<div class="liste">${S.album.length ? S.album.map(a => `<div>${a.icon} ${esc(a.text)} <small style="opacity:.75">· ${new Date(a.zeit).toLocaleDateString('de-DE')}</small></div>`).join('') : '<div>Hier sammeln sich eure schönsten Erinnerungen.</div>'}</div>`;
  zeige(`<div class="seite hell"><div class="kopf"><button class="knopf weiss" id="zu" aria-label="Zurück">⬅</button><h2>📖 Mein Sammelalbum</h2></div>
    <div class="chip">⭐ ${Math.round(S.punkte)} Punkte · Stufe ${stufe()} · 🪙 ${S.muenzen}</div>
    <div class="tabs">${[['tiere', '🐾 Tiere'], ['abzeichen', '🏅 Abzeichen'], ['funde', '🔍 Entdeckungen'], ['erinnerung', '💛 Erinnerungen']].map(([id, n]) => `<button class="knopf ${tab === id ? 'an' : ''}" data-tab="${id}">${n}</button>`).join('')}</div>${inhalt}</div>`);
  klick('#zu', () => spiel.zurWelt()); klick('[data-tab]', el => album(el.dataset.tab));
  klick('[data-akt]', el => { S.aktiv = el.dataset.akt; speichern(); const t = aktivesTier(); spiel.reise('garten'); sag(`${t.name} ist jetzt bei dir.`); });
}

// ---------- Einstellungen ----------
export function einstellungen(zurueck) {
  const z = typeof zurueck === 'function' ? zurueck : () => spiel.zurWelt();
  const sch = (id, text, an) => `<div class="schalter"><span>${text}</span><button class="knopf ${an ? 'gruen' : 'weiss'}" data-opt="${id}" aria-pressed="${an}" aria-label="${text}">${an ? 'An' : 'Aus'}</button></div>`;
  zeige(`<div class="seite hell"><div class="kopf"><button class="knopf weiss" id="zu" aria-label="Zurück">⬅</button><h2>⚙️ Einstellungen</h2></div>
    <div class="box">${sch('stimme', '🗣️ Stimme der Hauptfigur', S.opt.stimme)}${sch('ton', '🔔 Geräusche', S.opt.ton)}${sch('musik', '🎵 Musik', S.opt.musik)}</div>
    <div class="box"><label for="an"><b>Name der App</b></label><input type="text" id="an" maxlength="40" value="${esc(S.appName)}"><button class="knopf" id="anOk">Speichern</button></div>
    <div class="box"><b>Für Eltern</b><small>Diese App hat keine Werbung, keine Käufe mit echtem Geld, keine Chats und keine Links nach außen. Der Spielstand liegt nur auf diesem Gerät. Das Mikrofon hört nur zu, wenn die Mikrofon-Taste gedrückt wurde. Es wird nichts aufgenommen oder gespeichert. Je nach Browser wird das Gesprochene zum Erkennen an den Sprachdienst des Browsers geschickt. Das Spiel funktioniert auch ganz ohne Mikrofon.</small>
    <button class="knopf rot" id="reset">Spielstand löschen</button></div></div>`);
  klick('#zu', z);
  klick('[data-opt]', el => { const o = el.dataset.opt; S.opt[o] = !S.opt[o]; speichern(); if (o === 'musik') musik(S.opt.musik); if (o === 'stimme' && !S.opt.stimme) still(); const entwurf = $('an').value; einstellungen(zurueck); $('an').value = entwurf; if (o === 'stimme' && S.opt.stimme) sag('Hallo! So klinge ich.'); });
  klick('#anOk', () => { S.appName = $('an').value.trim() || DEFAULT_APP_NAME; document.title = S.appName; speichern(); toast('Gespeichert'); });
  // Löschen ist nur für Erwachsene: erst eine kleine Rechenaufgabe, dann wird gelöscht.
  klick('#reset', el => {
    const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4), f = document.createElement('div'); f.className = 'reihe';
    f.innerHTML = `<label for="rz"><b>Nur für Eltern: Wie viel ist ${a} × ${b}?</b></label><input type="text" inputmode="numeric" id="rz" maxlength="3" style="width:90px"><button class="knopf rot" id="rzOk">Alles löschen</button>`;
    el.replaceWith(f);
    f.querySelector('#rzOk').onclick = () => { if (+f.querySelector('#rz').value === a * b) { zuruecksetzen(); location.reload(); } else toast('Das stimmt nicht. Es wurde nichts gelöscht.'); };
  });
}

// ---------- Spiele ----------
let spielTimer = null;   // Wartezeit bis zur nächsten Frage – wird beim Verlassen gelöscht
const stapel = {};       // gemischte Stapel, damit nichts zweimal hintereinander kommt
function ziehe(key, liste) { if (!stapel[key]?.length) stapel[key] = mischen(liste); return stapel[key].pop(); }
const runde = { laute: 0, quiz: 0 };

export function spieleMenue() {
  clearTimeout(spielTimer); runde.laute = runde.quiz = 0;
  const t = aktivesTier(), hund = t && rasse(t).art === 'hund';
  const spiele = [['puzzle', '🧩', 'Tier-Puzzle', '3 Stufen: leicht bis schwer'], ['laute', '🔊', 'Tiergeräusche', 'Wer macht dieses Geräusch?'], ['quiz', '📚', 'Tierwissen', 'Was brauchen Tiere?'],
    ['ball', '🎾', 'Ball werfen', hund ? 'Auf dem Trainingsplatz' : 'Ein Spiel für Hunde'], ['suche', '👃', 'Leckerli-Suche', 'Im Garten'], ['weg', '🦮', hund ? 'Spaziergang' : 'Ausflug in den Park', 'Entdeckungen im Park']];
  zeige(`<div class="seite hell"><div class="kopf"><button class="knopf weiss" id="zu" aria-label="Zurück">⬅</button><h2>🎮 Was möchtest du spielen?</h2></div>
    <div class="raster">${spiele.map(([id, icon, name, text]) => `<button class="karte ${id === 'ball' && !hund ? 'grau' : ''}" data-sp="${id}"><span style="font-size:2.8rem">${icon}</span><span>${name}</span><small>${text}</small></button>`).join('')}</div></div>`);
  klick('#zu', () => spiel.zurWelt());
  klick('[data-sp]', el => ({
    puzzle: () => puzzle(), laute, quiz,
    ball: () => { if (hund) spiel.reise('training'); else sag('Ball holen ist ein Hundespiel. Im Album kannst du einen Hund mitnehmen – oder du spielst zu Hause mit deiner Katze.'); },
    suche: () => { spiel.reise('garten'); spiel.suche(); }, weg: () => spiel.reise('park'),
  })[el.dataset.sp]());
}
const spielKopf = titel => `<div class="kopf"><button class="knopf weiss" id="zu" aria-label="Zurück">⬅</button><h2>${titel}</h2></div>`;
const sterne = n => `<div class="chip" aria-label="${n} von 5 geschafft">${'⭐'.repeat(n)}${'☆'.repeat(5 - n)}</div>`;
function rundeFertig(nochmal) {
  belohnen(6, 3); klang('abzeichen');
  zeige(`<div class="seite hell">${spielKopf('🎉 Runde geschafft!')}<div class="box"><span style="font-size:3rem">⭐⭐⭐⭐⭐</span><b>Fünf richtige Antworten!</b><span>Dafür gibt es 3 Spielmünzen extra.</span></div>
    <div class="reihe"><button class="knopf gruen gross" id="nochmal">Noch eine Runde</button></div></div>`);
  klick('#zu', spieleMenue); klick('#nochmal', () => nochmal()); sag('Runde geschafft! Das hast du toll gemacht.');
}

async function puzzle(stufeWahl) {
  const frei = Math.min(2, S.puzzleStufe), st = Number.isInteger(stufeWahl) ? Math.min(stufeWahl, frei) : frei;
  const n = 2 + st, id = ziehe('puzzle', Object.keys(BREEDS)), r = BREEDS[id];
  // Quadratisches Puzzle-Bild: das Tier auf einer Wiese
  const img = new Image(); img.src = bild(`pets/${id}/${zufall(['stand', 'sit', 'run'])}`); await img.decode().catch(() => { });
  const c = document.createElement('canvas'); c.width = c.height = 480; const g = c.getContext('2d');
  g.fillStyle = '#9fdcff'; g.fillRect(0, 0, 480, 480); g.fillStyle = '#fff'; for (const [x, y, w] of [[90, 80, 60], [330, 60, 80], [220, 130, 50]]) { g.beginPath(); g.ellipse(x, y, w, w * 0.4, 0, 0, 7); g.fill(); }
  g.fillStyle = '#8fd45a'; g.fillRect(0, 330, 480, 150); g.fillStyle = '#79c24a'; for (let x = 0; x < 480; x += 60) g.fillRect(x, 330, 30, 150);
  const f = Math.min(420 / (img.width || 1), 360 / (img.height || 1)); g.drawImage(img, 240 - img.width * f / 2, 440 - img.height * f, img.width * f, img.height * f);
  const url = c.toDataURL('image/jpeg', 0.85);
  let ordnung = mischen([...Array(n * n).keys()]); if (ordnung.every((v, i) => v === i)) ordnung.reverse();
  let wahl = null;
  const stufen = `<div class="tabs">${['Leicht', 'Mittel', 'Schwer'].map((name, i) => `<button class="knopf ${i === st ? 'an' : ''}" data-st="${i}" ${i > frei ? 'disabled' : ''}>${i > frei ? '🔒 ' : ''}${name}</button>`).join('')}</div>`;
  const mal = () => {
    zeige(`<div class="seite hell">${spielKopf('🧩 Welches Tier versteckt sich hier?')}${stufen}
      <div class="puzzle" style="grid-template-columns:repeat(${n},1fr)">${ordnung.map((teil, i) => `<button data-i="${i}" aria-label="Puzzleteil ${i + 1}" class="${wahl === i ? 'gewaehlt' : ''}" style="background-image:url(${url});background-size:${n * 100}% ${n * 100}%;background-position:${(teil % n) / (n - 1) * 100}% ${Math.floor(teil / n) / (n - 1) * 100}%"></button>`).join('')}</div>
      <p>Tippe zwei Teile an, um sie zu tauschen.</p></div>`);
    klick('#zu', spieleMenue); klick('[data-st]', el => puzzle(+el.dataset.st));
    klick('[data-i]', el => {
      const i = +el.dataset.i; if (wahl === null) { wahl = i; return mal(); }
      if (i === wahl) { wahl = null; return mal(); }   // dasselbe Teil noch einmal: Auswahl aufheben
      [ordnung[wahl], ordnung[i]] = [ordnung[i], ordnung[wahl]]; wahl = null;
      if (ordnung.every((v, k) => v === k)) {
        klang('erfolg'); zaehl('puzzles'); belohnen(8, 2); let neuFrei = false; if ((S.stat.puzzles || 0) % 2 === 0 && S.puzzleStufe < 2) { S.puzzleStufe++; neuFrei = true; } speichern();
        zeige(`<div class="seite hell">${spielKopf('🧩 Geschafft!')}<div class="box"><img src="${url}" style="width:min(70vw,260px);border-radius:14px" alt=""><b>${r.name}</b><span>${r.fact}</span><small>${r.look}</small></div>
          <div class="reihe"><button class="knopf gruen gross" id="nochmal">Noch ein Puzzle</button></div></div>`);
        if (neuFrei) toast('🎁 Neue Puzzle-Stufe freigeschaltet!', 3000);
        klick('#zu', spieleMenue); klick('#nochmal', () => puzzle(neuFrei ? S.puzzleStufe : st)); sag(`Geschafft! Das ist ${r.art === 'katze' ? 'eine' : 'ein'} ${r.name}. ${r.fact}`);
      } else mal();
    });
  };
  mal();
}

function laute() {
  clearTimeout(spielTimer);
  const richtig = ziehe('laute', GERAEUSCHE), wahl = mischen([richtig, ...mischen(GERAEUSCHE.filter(g => g.id !== richtig.id)).slice(0, 2)]);
  zeige(`<div class="seite hell">${spielKopf('🔊 Wer macht dieses Geräusch?')}${sterne(runde.laute)}
    <button class="knopf gross blau" id="hoer">▶ Geräusch anhören</button>
    <div class="antworten">${wahl.map(g => `<button class="knopf weiss gross" data-g="${g.id}">${g.icon} ${g.name}</button>`).join('')}</div>
    ${S.opt.ton ? '' : '<p><small>Die Geräusche sind ausgeschaltet. Für dieses Rätsel spielen wir sie trotzdem ab, wenn du auf „anhören“ tippst.</small></p>'}</div>`);
  const knopf = $('hoer'), spielAb = () => { if ($('hoer') === knopf) klang(richtig.id, true); };   // nur solange diese Frage noch zu sehen ist
  let fertig = false;
  klick('#zu', spieleMenue); klick('#hoer', spielAb); setTimeout(spielAb, 500);
  klick('[data-g]', el => {
    if (fertig) return;
    if (el.dataset.g === richtig.id) { fertig = true; el.classList.add('richtig'); klang('erfolg'); zaehl('wissen'); belohnen(5, 1); sag(`Richtig! ${richtig.name}.`); spielTimer = setTimeout(() => (++runde.laute >= 5 ? (runde.laute = 0, rundeFertig(laute)) : laute()), 1800); }
    else { el.classList.add('hinweis'); el.disabled = true; belohnen(1); sag('Fast! Hör noch einmal genau hin.'); setTimeout(spielAb, 1500); }
  });
}

function quiz() {
  clearTimeout(spielTimer);
  const q = ziehe('quiz', QUIZ), antworten = mischen(q.a.map((text, i) => ({ text, richtig: i === q.r })));
  zeige(`<div class="seite hell">${spielKopf('📚 Tierwissen')}${sterne(runde.quiz)}<div class="box"><b>${q.f}</b></div>
    <div class="antworten">${antworten.map((a, i) => `<button class="knopf weiss gross" data-i="${i}">${a.text}</button>`).join('')}</div></div>`);
  let fertig = false;
  klick('#zu', spieleMenue); sag(q.f);
  klick('[data-i]', el => {
    if (fertig) return;
    if (antworten[+el.dataset.i].richtig) { fertig = true; el.classList.add('richtig'); klang('erfolg'); zaehl('wissen'); belohnen(5, 1); sag(zufall(['Richtig! Du kennst dich aus.', 'Genau! Gut gewusst.', 'Stimmt! Du kennst dich super mit Tieren aus.'])); spielTimer = setTimeout(() => (++runde.quiz >= 5 ? (runde.quiz = 0, rundeFertig(quiz)) : quiz()), 2400); }
    else { el.classList.add('hinweis'); el.disabled = true; belohnen(1); sag('Gute Idee, aber überleg noch einmal in Ruhe.'); }
  });
}
