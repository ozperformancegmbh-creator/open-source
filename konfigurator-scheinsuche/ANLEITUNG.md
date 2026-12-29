# Fahrzeugschein-Suche (HSN/TSN oder FIN) für den OZ Konfigurator

Grundlage: Live-Stand von konfigurator.ozperformance.de am 29.12.2026.

## Einbauen
1. Ordner `OZ_Konfigurator_App` sichern.
2. Im Ordner, in dem die `index.html` des Konfigurators liegt: `git apply --check scheinsuche.patch`, danach `git apply scheinsuche.patch`.
   Geändert werden `index.html`, `js/app.js`, `css/konfigurator.css`; neu ist `js/schein.js`.
3. Lokal ansehen, dann wie gewohnt bei Netlify veröffentlichen.

Meldet der Test einen Fehler, ist der Stand auf dem PC neuer als die Live-Seite. Dann nichts überschreiben, sondern die Änderungen von Hand übernehmen.

## TSN-Liste ergänzen
In `js/schein.js` steht `OZ.tsnListe` (noch leer). Format, Schreibweise wie in `js/marken.js`:

    OZ.tsnListe = { 'HSN/TSN': ['Marke', ['Modell']] };

## Datenschutz
Die Auswertung läuft im Browser, die FIN geht an keinen fremden Dienst. Sie wird auf dem Gerät des Kunden
gespeichert und erst mit der Terminanfrage an die Werkstatt gesendet.
