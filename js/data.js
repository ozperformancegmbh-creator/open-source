// Spieldaten: Rassen, Kommandos, Laden, Abzeichen, Tierwissen und Texte der Hauptfigur.
// Alles hier ist leicht änderbar – zum Beispiel der Name der App.

export const DEFAULT_APP_NAME = 'Pfotenfreunde – Mein Tierabenteuer';

export const BREEDS = {
  kangal: { art: 'hund', name: 'Kangal', size: 1.15, speed: 5.2, temper: 'ruhig',
    fact: 'Sehr groß, stark und ruhig. Kangals passen gern auf ihre Familie auf.',
    look: 'Sandfarbenes Fell, schwarze Maske, geringelte Rute.' },
  mops: { art: 'hund', name: 'Mops', size: 0.5, speed: 3.4, temper: 'verspielt',
    fact: 'Klein, rund und lustig. Möpse haben eine sehr kurze Nase. Darum schnaufen sie und brauchen an heißen Tagen viele Pausen.',
    look: 'Faltiges Gesicht, Ringelschwanz, kurzes Fell.' },
  golden: { art: 'hund', name: 'Golden Retriever', size: 0.95, speed: 5.4, temper: 'freundlich',
    fact: 'Freundlich und geduldig. Golden Retriever holen gern Dinge und bringen sie zurück.',
    look: 'Langes goldenes Fell und eine buschige Rute.' },
  schaeferhund: { art: 'hund', name: 'Deutscher Schäferhund', size: 1.0, speed: 6.0, temper: 'aufmerksam',
    fact: 'Klug und aufmerksam. Schäferhunde lernen sehr gern neue Aufgaben.',
    look: 'Stehohren, schwarz-braunes Fell, sportlicher Körper.' },
  dackel: { art: 'hund', name: 'Dackel', size: 0.5, speed: 3.8, temper: 'mutig',
    fact: 'Kurze Beine, großer Mut! Dackel schnüffeln für ihr Leben gern.',
    look: 'Langer Körper, kurze Beine, lange Schlappohren.' },
  labrador: { art: 'hund', name: 'Labrador', size: 0.95, speed: 5.6, temper: 'fröhlich',
    fact: 'Fröhlich und verfressen. Labradore schwimmen gern und lieben Ballspiele.',
    look: 'Kurzes, glattes Fell und eine kräftige Rute.' },
  collie: { art: 'hund', name: 'Border Collie', size: 0.85, speed: 6.4, temper: 'flink',
    fact: 'Einer der schlausten Hunde. Border Collies brauchen viel Bewegung und Denkaufgaben.',
    look: 'Schwarz-weißes Fell und ein wacher Blick.' },
  hauskatze: { art: 'katze', name: 'Hauskatze', size: 0.5, speed: 4.5, temper: 'neugierig',
    fact: 'Neugierig und geschickt. Hauskatzen gibt es in vielen Farben und Mustern.',
    look: 'Getigertes Fell, schlanker Körper, langer Schwanz.' },
  mainecoon: { art: 'katze', name: 'Maine Coon', size: 0.68, speed: 4.2, temper: 'sanft',
    fact: 'Eine der größten Katzenrassen. Maine Coons sind sanfte Riesen mit Pinselohren.',
    look: 'Langes Fell, Luchs-Pinsel an den Ohren, buschiger Schwanz.' },
  bkh: { art: 'katze', name: 'Britisch Kurzhaar', size: 0.5, speed: 3.6, temper: 'gemütlich',
    fact: 'Gemütlich und ruhig. Ihr Fell ist dicht und weich wie bei einem Teddy.',
    look: 'Runder Kopf, dichtes graublaues Fell, orangefarbene Augen.' },
  perser: { art: 'katze', name: 'Perserkatze', size: 0.48, speed: 3.2, temper: 'verschmust',
    fact: 'Verschmust und ruhig. Ihr langes Fell muss jeden Tag gebürstet werden.',
    look: 'Sehr langes Fell und eine kleine, flache Nase.' },
};

export const NAME_IDEAS = {
  hund: { w: ['Luna', 'Bella', 'Nala', 'Emma', 'Frieda', 'Maja'], m: ['Balu', 'Max', 'Sammy', 'Bruno', 'Rocky', 'Finn'] },
  katze: { w: ['Mimi', 'Lilly', 'Minka', 'Kira', 'Nelly'], m: ['Felix', 'Simba', 'Leo', 'Tiger', 'Momo'] },
};

// Kommandos. "ab" = ab wie vielen gelungenen Tricks das Kommando freigeschaltet wird.
export const COMMANDS = {
  sitz: { label: 'Sitz', icon: '🐕', pose: 'sit', ab: 0, worte: ['sitz', 'sitzen', 'mach sitz'] },
  komm: { label: 'Komm', icon: '👋', pose: 'run', ab: 0, worte: ['komm', 'komm her', 'hierher', 'zu mir', 'hier'] },
  platz: { label: 'Platz', icon: '🛏️', pose: 'down', ab: 3, worte: ['platz', 'mach platz', 'leg dich'] },
  pfote: { label: 'Gib Pfote', icon: '🐾', pose: 'paw', ab: 6, worte: ['gib pfote', 'pfote', 'pfötchen', 'gib pfötchen'] },
  warte: { label: 'Warte', icon: '✋', pose: 'sit', ab: 10, worte: ['warte', 'warten', 'bleib', 'stopp'] },
  bell: { label: 'Bell', icon: '🔊', pose: 'bark', ab: 14, worte: ['bell', 'belle', 'gib laut', 'laut'] },
  hol: { label: 'Hol den Ball', icon: '🎾', pose: 'run', ab: 0, worte: ['hol den ball', 'hol', 'such den ball', 'hol ball'], ball: true },
  bring: { label: 'Bring den Ball', icon: '↩️', pose: 'fetch', ab: 0, worte: ['bring den ball', 'bring', 'bring ball', 'gib her'], ball: true },
};
export const WORT_WERFEN = ['werfen', 'wirf', 'los', 'wurf'];

export const SHOP = [
  { id: 'leckerli', name: 'Leckerli-Tüte', icon: 'treat', preis: 10, text: '5 Leckerlis zum Belohnen.', mehrfach: true },
  { id: 'futter', name: 'Futter-Vorrat', icon: 'bag', preis: 8, text: 'Futter für 5 Mahlzeiten.', mehrfach: true },
  { id: 'seil', name: 'Zerr-Seil', icon: 'rope', preis: 15, text: 'Ein buntes Seil zum Zerren und Tragen.' },
  { id: 'ente', name: 'Quietsche-Ente', icon: 'duck', preis: 15, text: 'Quiek! Bringt viel Spielspaß.' },
  { id: 'maus', name: 'Spielmaus', icon: 'mouse', preis: 15, text: 'Katzen jagen sie besonders gern.' },
  { id: 'kissen', name: 'Kuschelkissen', icon: 'bed', preis: 20, text: 'Macht das Körbchen extra gemütlich.' },
  { id: 'buerste', name: 'Weiche Bürste', icon: 'brush', preis: 20, text: 'Fellpflege geht damit noch sanfter.' },
  { id: 'kratzbaum', name: 'Kratzbaum', icon: 'post', preis: 30, text: 'Katzen kratzen und klettern für ihr Leben gern.' },
];

export const BADGES = {
  freund: { name: 'Guter Freund', icon: '💛', text: '10-mal liebevoll gekümmert', stat: 'pflege', ziel: 10 },
  trainer: { name: 'Geduldiger Trainer', icon: '🎓', text: '20-mal geduldig geübt', stat: 'uebungen', ziel: 20 },
  ballprofi: { name: 'Ballprofi', icon: '🎾', text: '10 richtig gute Würfe', stat: 'guteWuerfe', ziel: 10 },
  zielwurf: { name: 'Zielwerfer', icon: '🎯', text: '3-mal ins Ziel geworfen', stat: 'zielWuerfe', ziel: 3 },
  entdecker: { name: 'Entdecker', icon: '🔍', text: '8 Dinge am Weg entdeckt', stat: 'entdeckungen', ziel: 8 },
  spazier: { name: 'Gassi-Held', icon: '🦮', text: '5 Spaziergänge gemacht', stat: 'spaziergaenge', ziel: 5 },
  kenner: { name: 'Tierkenner', icon: '📚', text: '10 Wissensfragen gelöst', stat: 'wissen', ziel: 10 },
  puzzle: { name: 'Puzzle-Meister', icon: '🧩', text: '5 Puzzles gelegt', stat: 'puzzles', ziel: 5 },
  spuernase: { name: 'Spürnase', icon: '👃', text: '15 versteckte Leckerlis gefunden', stat: 'fundstuecke', ziel: 15 },
  fell: { name: 'Fellpflege-Profi', icon: '🪮', text: '5-mal gebürstet', stat: 'gebuerstet', ziel: 5 },
  welpen: { name: 'Welpen-Pate', icon: '🍼', text: 'Welpen beim Großwerden geholfen', stat: 'welpenGross', ziel: 1 },
  doc: { name: 'Gesundheits-Helfer', icon: '🩺', text: 'Zur Untersuchung begleitet', stat: 'tierarzt', ziel: 1 },
};

export const FAKTEN = {
  hund: [
    'Hunde brauchen jeden Tag Bewegung an der frischen Luft.',
    'Hunde riechen viel, viel besser als wir Menschen.',
    'Schokolade ist für Hunde giftig. Sie bekommen nur Hundefutter und Hunde-Leckerlis.',
    'Ein Hund wedelt nicht nur aus Freude. Schau immer auf den ganzen Hund.',
    'Hunde hecheln, um sich abzukühlen. Sie schwitzen fast nur an den Pfoten.',
    'Frisches Wasser muss für einen Hund immer bereitstehen.',
    'Hunde schlafen viele Stunden am Tag. Im Körbchen lässt man sie in Ruhe.',
    'Zu viele Leckerlis sind ungesund. Echte Hunde bekommen nur wenige am Tag.',
  ],
  katze: [
    'Katzen schlafen gern an gemütlichen, warmen Plätzen.',
    'Katzen schnurren oft, wenn sie sich wohlfühlen.',
    'Katzen brauchen einen Kratzbaum, um ihre Krallen zu pflegen.',
    'Katzen sehen in der Dämmerung viel besser als wir.',
    'Milch vertragen viele Katzen nicht. Wasser ist das beste Getränk.',
    'Mit ihren Schnurrhaaren spüren Katzen, ob sie durch eine Lücke passen.',
    'Katzen putzen sich selbst. Langes Fell muss man trotzdem bürsten.',
  ],
};

export const ENTDECKUNGEN = [
  { id: 'feder', icon: '🪶', name: 'Vogelfeder', text: 'Eine Feder! Hier hat sich ein Vogel geputzt.' },
  { id: 'zapfen', icon: '🌲', name: 'Zapfen', text: 'Ein Zapfen von der Kiefer. Eichhörnchen knabbern die Samen heraus.' },
  { id: 'spur', icon: '🐾', name: 'Pfotenspur', text: 'Pfotenabdrücke im Sand. Hier war schon ein anderer Hund.' },
  { id: 'blume', icon: '🌼', name: 'Gänseblümchen', text: 'Gänseblümchen. Bienen holen sich hier ihren Nektar.' },
  { id: 'schnecke', icon: '🐌', name: 'Schneckenhaus', text: 'Ein Schneckenhaus. Die Schnecke trägt ihr Zuhause immer bei sich.' },
  { id: 'stock', icon: '🪵', name: 'Stöckchen', text: 'Ein Stöckchen. Zum Werfen nehmen wir aber lieber den weichen Ball.' },
  { id: 'schmetterling', icon: '🦋', name: 'Schmetterling', text: 'Ein Schmetterling! Wir schauen nur und lassen ihn fliegen.' },
  { id: 'ente', icon: '🦆', name: 'Enten am Teich', text: 'Enten! Dein Tier bleibt ruhig bei dir. Die Enten wollen ihre Ruhe.' },
  { id: 'pilz', icon: '🍄', name: 'Pilz', text: 'Ein Pilz. Den lassen wir stehen – Hunde dürfen keine Pilze fressen.' },
  { id: 'kaefer', icon: '🐞', name: 'Marienkäfer', text: 'Ein Marienkäfer. Dieser hier hat sieben Punkte auf dem Rücken.' },
];

export const QUIZ = [
  { f: 'Was braucht ein Hund jeden Tag?', a: ['Bewegung und frisches Wasser', 'Schokolade', 'Ein Bad mit Schaum'], r: 0 },
  { f: 'Was trinken Katzen am besten?', a: ['Limonade', 'Frisches Wasser', 'Kakao'], r: 1 },
  { f: 'Womit kühlt sich ein Hund ab?', a: ['Er schwitzt am Rücken', 'Er hechelt', 'Er wedelt'], r: 1 },
  { f: 'Wofür braucht eine Katze einen Kratzbaum?', a: ['Zum Krallenpflegen', 'Zum Fressen', 'Zum Baden'], r: 0 },
  { f: 'Dein Hund schläft im Körbchen. Was machst du?', a: ['Ich wecke ihn laut', 'Ich lasse ihn in Ruhe schlafen', 'Ich hüpfe mit ins Körbchen'], r: 1 },
  { f: 'Wie viele Leckerlis sind gut für einen Hund?', a: ['Nur wenige am Tag', 'So viele wie möglich', 'Eine ganze Tüte'], r: 0 },
  { f: 'Was spürt eine Katze mit den Schnurrhaaren?', a: ['Musik', 'Ob sie durch eine Lücke passt', 'Die Uhrzeit'], r: 1 },
  { f: 'Wer hilft, wenn ein Tier krank ist?', a: ['Die Tierärztin', 'Der Briefträger', 'Der Bäcker'], r: 0 },
  { f: 'Ein fremder Hund kommt dir entgegen. Was tust du?', a: ['Ich renne hin', 'Ich frage zuerst den Menschen, dem der Hund gehört', 'Ich schreie'], r: 1 },
  { f: 'Welches Körperteil nutzt ein Hund am meisten zum Erkunden?', a: ['Die Nase', 'Den Schwanz', 'Die Ohren'], r: 0 },
  { f: 'Was darf ein Hund auf keinen Fall fressen?', a: ['Hundefutter', 'Schokolade', 'Hunde-Leckerli'], r: 1 },
  { f: 'Warum wird langes Katzenfell gebürstet?', a: ['Damit es nicht verknotet', 'Damit es bunt wird', 'Damit die Katze wächst'], r: 0 },
  { f: 'Welche Farbe hat das Fell vom Golden Retriever?', a: ['Blau', 'Golden', 'Grün'], r: 1 },
  { f: 'Was brauchen kleine Welpen besonders?', a: ['Wärme, Ruhe und ihre Mama', 'Laute Musik', 'Lange Wanderungen'], r: 0 },
];

export const GERAEUSCHE = [
  { id: 'bellen', name: 'Hund bellt', icon: '🐕' },
  { id: 'miau', name: 'Katze miaut', icon: '🐈' },
  { id: 'schnurren', name: 'Katze schnurrt', icon: '😺' },
  { id: 'quietschen', name: 'Quietsche-Ente', icon: '🦆' },
  { id: 'hecheln', name: 'Hund hechelt', icon: '👅' },
];

export const FUTTER_WAHL = [
  { id: 'hund', name: 'Hundefutter', icon: '🦴' },
  { id: 'katze', name: 'Katzenfutter', icon: '🐟' },
  { id: 'schoko', name: 'Schokolade', icon: '🍫' },
];

export const WELPEN_STUFEN = [
  { name: 'Ganz neu auf der Welt', text: 'Die Welpen sind ganz klein. Ihre Augen sind noch zu. Sie brauchen Wärme, Ruhe und ihre Mama.' },
  { name: 'Augen auf!', text: 'Die Welpen haben die Augen geöffnet. Jetzt machen sie ihre ersten tapsigen Schritte.' },
  { name: 'Spielzeit', text: 'Die Welpen spielen und toben. Jetzt dürfen sie in den sicheren Garten.' },
  { name: 'Kleine Schüler', text: 'Die Welpen sind gewachsen. Sie können schon ihr erstes Kommando lernen: Sitz!' },
];

// Texte der Hauptfigur. Mehrere Varianten, damit sie sich nicht ständig wiederholt.
export const SAETZE = {
  hallo: ['Hallo! Schön, dass du da bist. Wollen wir zu den Tieren?', 'Hey! Ich habe schon auf dich gewartet. Los geht das Abenteuer!', 'Hallo! Wen möchtest du heute besuchen?'],
  wahl: ['Wen möchtest du heute kennenlernen?', 'Schau dir alle in Ruhe an. Wer passt zu dir?'],
  adoptiert: ['Willkommen, {name}! Ihr werdet bestimmt beste Freunde.', '{name} freut sich riesig. Zeig {name} doch gleich den Garten!'],
  durst: ['{name} hat Durst. Sollen wir frisches Wasser holen?', 'Ich glaube, {name} möchte etwas trinken.'],
  hunger: ['{name} hat Hunger. Zuhause steht der Napf bereit.', 'Hörst du den Magen knurren? {name} freut sich über Futter.'],
  pflege: ['{name} möchte gebürstet werden. Zu Hause liegt die Bürste.', 'Das Fell von {name} freut sich über die Bürste.'],
  spielen: ['{name} möchte spielen. Hast du Lust?', '{name} schaut dich an. Zeit zum Toben!'],
  gefuettert: ['Mmh, das schmeckt! Danke, dass du dich kümmerst.', 'Der Napf ist voll. {name} lässt es sich schmecken.'],
  wasser: ['Frisches Wasser – genau richtig!', 'Schlabber, schlabber. Das tut gut.'],
  gebuerstet: ['Wie das Fell glänzt! {name} hat stillgehalten.', 'So weich! Bürsten ist wie eine kleine Massage.'],
  trickKlappt: ['Super! Du hast ganz ruhig gezeigt, was {cmd} bedeutet.', 'Toll! {name} hat {cmd} verstanden.', 'Klasse gemacht, ihr zwei!', 'Das war richtig gut. Ihr seid ein Team!'],
  trickNochNicht: ['Das klappt noch nicht ganz. Macht nichts, wir üben einfach weiter.', '{name} überlegt noch. Geduld hilft am meisten.', 'Noch einmal in Ruhe. Du machst das gut!'],
  leckerli: ['Lecker! {name} nimmt es ganz vorsichtig.', 'Ein Leckerli zur Belohnung. Das hat {name} sich verdient.'],
  leckerliLeer: ['Die Leckerlis sind gerade alle. Bald gibt es neue. Ein Lob ist genauso schön!'],
  leckerliNein: ['Leckerlis gibt es als Belohnung nach einem Trick. Ein liebes Wort geht immer!'],
  wurfGut: ['Toll geworfen! {name} holt den Ball!', 'Was für ein Wurf! Schau, wie {name} flitzt!', 'Genau richtig! Los, {name}!'],
  wurfSchwach: ['Ein kleiner Wurf. {name} holt ihn trotzdem gern.', 'Der Ball liegt ganz nah. Beim nächsten Mal etwas mehr Kraft!'],
  wurfStark: ['Hui, das war weit! Der Zaun hält den Ball auf.', 'Viel Kraft! Versuch mal, im grünen Bereich zu stoppen.'],
  wurfZiel: ['Volltreffer! Mitten ins Ziel!', 'Wow, genau getroffen!'],
  ballDa: ['{name} hat den Ball! Ruf „Komm!“ oder „Bring den Ball!“', 'Geschafft! Jetzt ruf {name} zurück.'],
  ballZurueck: ['Danke, {name}! Möchtest du noch einmal werfen oder erst eine Pause machen?', 'Der Ball ist zurück. Noch eine Runde?'],
  nichtVerstanden: ['Das habe ich nicht ganz verstanden. Möchtest du es noch einmal versuchen?'],
  katzeKommando: ['Katzen haben ihren eigenen Kopf. {name} entscheidet selbst – aber Üben macht trotzdem Spaß.'],
  entdeckt: ['Schau mal, was wir gefunden haben!', 'Oh, eine Entdeckung!'],
  leineAn: ['Leine dran! Draußen bleibt {name} sicher bei dir.', 'Auf zum Spaziergang! Hunde brauchen täglich Bewegung.'],
  leineAb: ['Hier ist ein sicherer Zaun. {name} darf frei laufen.'],
  wartetHier: ['{name} bleibt hier im sicheren Garten. Mit der Leine kann {name} mitkommen.'],
  katzeBleibt: ['{name} bleibt lieber hier. Katzen gehen nicht an der Leine spazieren.'],
  ruhe: ['Atme ganz ruhig ein … und aus. {name} wird auch ganz ruhig.', 'Wir kuscheln und kommen zur Ruhe. Das tut euch beiden gut.'],
  schlafen: ['Pssst. {name} schläft. Im Körbchen lassen wir Tiere in Ruhe.', 'Gute Ruhe, {name}!'],
  abzeichen: ['Du hast ein Abzeichen bekommen: {name}!', 'Wow, ein neues Abzeichen: {name}!'],
  neuerTrick: ['Überraschung! Ihr könnt jetzt ein neues Kommando üben: {cmd}.'],
  zuWenigMuenzen: ['Dafür fehlen noch ein paar Spielmünzen. Beim Spielen und Kümmern sammelst du neue.'],
  gekauft: ['Gute Wahl! Das wird euch Freude machen.', 'Eingepackt! Viel Spaß damit.'],
  pause: ['Ihr habt toll gespielt. Eine Pause tut jetzt gut.', '{name} ist ein bisschen müde. Zuhause wartet das Körbchen.'],
  garten: ['Im Garten darf {name} frei laufen. Der Zaun passt auf.', 'Hier kann {name} nach Herzenslust schnüffeln und toben.'],
  welpenGarten: ['Die Welpen spielen im sicheren Garten. Schau, wie sie tapsen!'],
};

export const BETREUERIN = {
  tierheim: 'Hallo, ich bin Frau Sommer. Bei uns warten Tiere auf ein Zuhause. Echte Tiere sind kein Spielzeug. Sie brauchen jeden Tag Zeit und Liebe – ein Leben lang.',
  zweites: 'Noch ein Tier bedeutet noch mehr Fürsorge. Im Spiel gibst du dafür Spielmünzen als Schutzgebühr.',
  tierarzt: 'Schön, dass ihr zur Untersuchung kommt! Tippe auf Herz, Ohren und Pfoten. Ich schaue mir alles ganz in Ruhe an.',
  gesund: 'Alles in Ordnung! {name} ist gesund und munter. Einmal im Jahr zur Untersuchung – das machen gute Tierfreunde.',
  welpenFrage: '{mama} und {papa} mögen sich sehr. In unserer Geschichte könnte {mama} Welpen bekommen. Welpen brauchen sehr viel Fürsorge. Möchtest du die Geschichte erleben?',
  welpenDa: 'Es ist so weit: {mama} hat Welpen bekommen! Sie liegen warm und geschützt bei ihr. Wir sind ganz leise.',
  welpenHinweis: 'Im echten Leben entscheiden Erwachsene und Tierärzte sehr sorgfältig, ob ein Tier Junge bekommt. Jedes Tier braucht später ein gutes Zuhause.',
};

export const ORTE = {
  zuhause: { name: 'Zuhause', icon: '🏠', text: 'Schlafplatz, Futter und Spielzeug' },
  garten: { name: 'Garten', icon: '🌳', text: 'Frei laufen hinter dem sicheren Zaun' },
  laden: { name: 'Tierladen', icon: '🛍️', text: 'Futter, Spielzeug und Zubehör' },
  tierheim: { name: 'Tierheim', icon: '💗', text: 'Neue Tiere kennenlernen' },
  tierarzt: { name: 'Tierarzt', icon: '🩺', text: 'Untersuchung bei Frau Sommer' },
  park: { name: 'Spazierweg', icon: '🦮', text: 'Gassi gehen und Dinge entdecken' },
  training: { name: 'Trainingsplatz', icon: '🎾', text: 'Kommandos und Ballspiele' },
};
