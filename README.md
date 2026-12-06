# Pfotenfreunde – Mein Tierabenteuer

Eine liebevolle Haustier-App für Kinder ab etwa 7 Jahren. Das Kind läuft mit der Hauptfigur frei durch
eine kleine 3D-Welt, nimmt Hunde und Katzen auf, versorgt sie, geht Gassi, übt Kommandos und spielt Ball.

Die App ist eine installierbare Web-App ohne Build-Schritt: reines HTML, CSS und JavaScript.
Für die 3D-Welt wird [three.js](https://threejs.org) verwendet (liegt in `vendor/`, MIT-Lizenz).

## Starten

Die Dateien müssen über einen Webserver ausgeliefert werden (ein Doppelklick auf `index.html` reicht nicht,
weil Browser JavaScript-Module nur über `http(s)` laden):

```bash
python3 -m http.server 8000
# dann im Browser öffnen: http://localhost:8000
```

Zum Veröffentlichen genügt jedes statische Hosting, zum Beispiel GitHub Pages
(Repository-Einstellungen → Pages → Branch auswählen). Über `https` lässt sich die App
„Zum Startbildschirm hinzufügen“ und läuft danach auch ohne Internet.

## Steuerung

| Gerät | Laufen | Aktion |
| --- | --- | --- |
| Handy / Tablet | Joystick unten links | große Tasten unten rechts, Tier antippen = streicheln |
| Computer | Pfeiltasten oder W A S D | Leertaste = oberste Aktion bzw. „Werfen“ |

## Was es zu tun gibt

- **Offene Welt:** Garten mit sicherem Zaun, Pfotenstraße mit Zuhause, Tierladen, Tierheim und Tierarzt,
  Park mit Spazierweg und Teich, eingezäunter Trainingsplatz. Über die Karte kommt man auch schnell überall hin.
- **Tiere:** 7 Hunderassen (Kangal, Mops, Golden Retriever, Deutscher Schäferhund, Dackel, Labrador, Border Collie)
  und 4 Katzenrassen (Hauskatze, Maine Coon, Britisch Kurzhaar, Perser). Bis zu vier Tiere können einziehen.
- **Freies Verhalten:** Tiere laufen im Garten selbstständig herum, setzen sich, schlafen, schnüffeln.
  Hunde gehen an der Leine mit; nur im Garten und auf dem Trainingsplatz kommt die Leine ab.
- **Kommandos:** Sitz, Komm, Platz, Gib Pfote, Warte, Bell – per Taste oder per Mikrofon. Neue Kommandos
  werden durch Üben freigeschaltet. Leckerlis sind begrenzt.
- **Ballspiel:** Richtungspfeil und bewegte Kraftanzeige mit grünem Bereich; später ein Zielring.
  Der Hund holt den Ball und bringt ihn zurück („Komm!“ / „Bring den Ball!“).
- **Pflege zu Hause:** Füttern (mit Futterwahl), Wasser, Bürsten als Wischspiel, Spielzeug, Körbchen, gemeinsame Ruhe.
- **Tierarzt, Tierladen (nur Spielmünzen), Tierheim** mit Frau Sommer als erwachsener Betreuungsperson.
- **Welpen-Geschichte:** Leben eine Hündin und ein Rüde im Haus, kann das Kind eine sanfte Geschichte erleben,
  in der Welpen in vier Stufen heranwachsen.
- **Minispiele:** Tier-Puzzle (3 Stufen), Tiergeräusche, Tierwissen-Quiz, Leckerli-Suche im Garten,
  Entdeckungen am Spazierweg.
- **Fortschritt:** Punkte, Spielmünzen, Abzeichen, Sammelalbum mit Erinnerungen. Keine Ranglisten, keine Streaks,
  kein Verlust von Fortschritt.

## Kinder- und Datenschutz

- Keine Werbung, keine Käufe mit echtem Geld, keine Chats, keine Links nach außen, keine Konten.
- Der Spielstand liegt ausschließlich im `localStorage` des Geräts.
- Das Mikrofon wird nur nach Antippen der Mikrofon-Taste benutzt. Die App speichert keine Aufnahmen und keinen
  erkannten Text. Die Spracherkennung ist eine Funktion des Browsers; je nach Browser wird das Gesprochene zur
  Erkennung an dessen Sprachdienst gesendet. Das Spiel ist ohne Mikrofon vollständig spielbar.
- Die Stimme der Hauptfigur nutzt die Sprachausgabe des Geräts. Jeder Satz erscheint zusätzlich als Text.

## Aufbau

```
index.html            Grundgerüst
css/style.css         Gestaltung
js/main.js            Start, Steuerung, Kommandos, Ballspiel
js/world.js           3D-Welt, Tierverhalten, Leine, Ballflug
js/screens.js         Start, Tierauswahl, Räume, Welpen, Minispiele, Karte, Album, Einstellungen
js/data.js            Rassen, Kommandos, Laden, Abzeichen, Texte (hier lässt sich fast alles anpassen)
js/state.js           Spielstand
js/speech.js          Sprachausgabe und Spracheingabe
js/audio.js           Geräusche und Musik (im Browser erzeugt)
js/sprites.js         Bildgrößen (automatisch erzeugt)
assets/               Bilder der Hauptfigur, Tiere, Welpen, Gebäude, Hintergründe
sw.js, asset-list.js  Offline-Betrieb
tools/slice_assets.py Schneidet Bildbögen in einzelne Grafiken
```

Der Name der App lässt sich in den Einstellungen ändern (Standard in `js/data.js`, `DEFAULT_APP_NAME`).

## Bilder

Alle Figuren, Tiere, Gebäude und Hintergründe wurden mit Higgsfield als Bildbögen erzeugt und mit
`tools/slice_assets.py` in einzelne Grafiken geschnitten. Die Hauptfigur basiert auf einem privaten Foto.
Das Kostüm der Figur zeigt ein geschütztes Markenzeichen; vor einer öffentlichen Verbreitung der App
sollte das Emblem durch ein eigenes ersetzt werden.
