// Basic diving knowledge for quick refreshers. Short, practical, in German.
// This is a reminder, not a replacement for training or the rules of your dive centre.

export const SIGNALS = [
  { name: 'OK / Alles in Ordnung', how: 'Daumen und Zeigefinger bilden einen Kreis, die anderen Finger gestreckt. Ist Frage und Antwort zugleich.' },
  { name: 'OK an der Oberfläche', how: 'Beide Arme über dem Kopf zu einem Kreis schließen, oder eine Hand flach auf den Kopf legen.' },
  { name: 'Problem / Nicht OK', how: 'Flache Hand mit der Handfläche nach unten hin und her kippen, dann auf die Ursache zeigen (z. B. das Ohr).' },
  { name: 'Auftauchen', how: 'Faust mit Daumen nach oben.' },
  { name: 'Abtauchen', how: 'Faust mit Daumen nach unten.' },
  { name: 'Stopp / Halt', how: 'Flache Hand, Handfläche zum Partner. Manche Basen nutzen auch die geballte Faust.' },
  { name: 'Langsam', how: 'Flache Hand, Handfläche nach unten, langsam auf und ab bewegen.' },
  { name: 'Auf dieser Tiefe bleiben', how: 'Flache Hand, Handfläche nach unten, waagerecht hin und her bewegen.' },
  { name: 'Wie viel Luft hast du?', how: 'Zwei Finger (Zeige- und Mittelfinger) auf die offene Handfläche der anderen Hand tippen. Antwort: Druck mit Fingern anzeigen oder Finimeter zeigen.' },
  { name: 'Wenig Luft / Reserve', how: 'Faust gegen die Brust drücken.' },
  { name: 'Keine Luft mehr', how: 'Flache Hand quer vor dem Hals hin und her ziehen ("Halsabschneider").' },
  { name: 'Luft teilen', how: 'Auf den Mund zeigen bzw. Finger zum Atemregler führen, dann auf die Zweitstufe (Oktopus) des Partners zeigen.' },
  { name: 'Zusammenbleiben / Buddy', how: 'Beide Zeigefinger nebeneinander halten.' },
  { name: 'Schau mal / Ich sehe', how: 'Zeige- und Mittelfinger als V auf die eigenen Augen richten, dann in die Richtung zeigen.' },
  { name: 'Mir ist kalt', how: 'Arme vor der Brust verschränken und mit den Händen über die Oberarme reiben.' },
  { name: 'Sicherheitsstopp', how: 'Drei Finger über die flache Hand halten (3 Minuten auf 5 m).' },
  { name: 'Hilfe an der Oberfläche', how: 'Einen Arm über dem Kopf weit hin und her winken.' },
];

export const TOPICS = [
  {
    id: 'buddy',
    title: 'Buddy-Check',
    teaser: 'Vor jedem Tauchgang: B-W-R-A-F',
    body: [
      ['Merksatz', '„**B**evor **W**ir **R**ichtig **A**btauchen, **F**reuen wir uns.“'],
      ['B – Jacket (BCD)', 'Inflator verbunden? Aufblasen und Ablassen funktioniert? Schnellablässe prüfen.'],
      ['W – Blei', 'Ist Blei dabei und richtig verteilt? Wie wird es im Notfall abgeworfen?'],
      ['R – Verschlüsse', 'Alle Schnallen und Klettverschlüsse zu? Flaschengurt fest? Wo ist was beim Partner?'],
      ['A – Luft', 'Flasche ganz offen? Druck prüfen. Aus Haupt- und Zweitautomat atmen und dabei aufs Finimeter schauen: Die Nadel darf nicht zucken.'],
      ['F – Final OK', 'Maske, Flossen, Computer, Licht. Gegenseitig ein letztes OK.'],
    ],
  },
  {
    id: 'equalize',
    title: 'Druckausgleich',
    teaser: 'Früh, oft und sanft',
    body: [
      ['Grundregel', 'Schon an der Oberfläche einmal ausgleichen und beim Abstieg etwa jeden Meter, bevor es drückt. Schmerz ist zu spät.'],
      ['Valsalva', 'Nase zuhalten und sanft gegen die geschlossene Nase ausatmen. Nie mit Gewalt pressen.'],
      ['Toynbee', 'Nase zuhalten und schlucken.'],
      ['Frenzel', 'Nase zuhalten, Zunge wie einen Kolben nach hinten oben drücken. Sehr schonend, braucht Übung.'],
      ['Hands-free', 'Kiefer vorschieben, gähnen oder schlucken, ohne die Nase zuzuhalten.'],
      ['Klappt nicht?', 'Ein bis zwei Meter aufsteigen, erneut ausgleichen, langsam weiter abtauchen. Kopf nach oben (Füße zuerst) hilft. Klappt es gar nicht: Tauchgang abbrechen.'],
      ['Maske', 'Beim Abstieg durch die Nase in die Maske ausatmen, sonst droht ein Maskenbarotrauma.'],
      ['Nie', 'Mit Erkältung oder verstopfter Nase tauchen, abschwellende Mittel als Trick nutzen oder beim Aufstieg Valsalva machen.'],
    ],
  },
  {
    id: 'ascent',
    title: 'Aufstieg & Sicherheitsstopp',
    teaser: 'Langsam hoch, 3 Minuten auf 5 m',
    body: [
      ['Geschwindigkeit', 'Höchstens 18 m pro Minute, langsamer ist besser. Der Tauchcomputer warnt, wenn du zu schnell bist.'],
      ['Sicherheitsstopp', 'Bei jedem Tauchgang 3 Minuten auf 5 m. Danach die letzten Meter besonders langsam.'],
      ['Atmen', 'Normal weiteratmen, nie die Luft anhalten. Die Luft in der Lunge dehnt sich beim Aufstieg aus.'],
      ['Jacket', 'Beim Aufstieg rechtzeitig Luft aus dem Jacket ablassen, sonst wirst du immer schneller.'],
      ['Oben', 'Jacket aufblasen, OK-Zeichen an das Boot, auf Boote und Strömung achten.'],
    ],
  },
  {
    id: 'air',
    title: 'Luft & Notfälle',
    teaser: 'Luftmanagement und was tun, wenn nichts mehr kommt',
    body: [
      ['Regel', 'Mit genug Reserve auftauchen, üblich sind mindestens 50 bar. Mit dem Buddy regelmäßig den Druck vergleichen.'],
      ['Luft aus: 1. Buddy', 'Zeichen „Keine Luft“, Oktopus des Buddys nehmen, gemeinsam kontrolliert aufsteigen.'],
      ['Luft aus: 2. CESA', 'Kontrollierter Notaufstieg, wenn der Buddy zu weit weg und die Oberfläche nah ist: Atemregler im Mund lassen, beim Aufsteigen ununterbrochen ausatmen („aaah“), Kopf nach oben, Hand am Inflator.'],
      ['Luft aus: 3. Auftrieb', 'Nur als letzte Möglichkeit: Blei abwerfen und aufsteigen, dabei weiter ausatmen.'],
      ['Abblasender Automat', 'Aus dem abblasenden Atemregler kann man noch atmen: Lippen locker, Luft seitlich entweichen lassen, Tauchgang beenden.'],
      ['Buddy verloren', 'Maximal eine Minute suchen (einmal umdrehen, nach oben und unten schauen), dann langsam auftauchen und oben treffen.'],
    ],
  },
  {
    id: 'buoyancy',
    title: 'Tarierung & Blei',
    teaser: 'Schweben statt schwimmen',
    body: [
      ['Bleicheck', 'An der Oberfläche mit leerem Jacket und normalem Atemzug solltest du etwa auf Augenhöhe schweben. Ausatmen lässt dich langsam sinken.'],
      ['Feintarierung', 'Mit der Lunge: Einatmen hebt, Ausatmen senkt. Das Jacket nur in kleinen Stößen nachregeln.'],
      ['Trimm', 'Waagerecht im Wasser liegen, Knie leicht gebeugt, Flossen hoch. So wirbelst du keinen Sand auf.'],
      ['Flasche', 'Eine Alu-Flasche wird gegen Ende leichter. Plane ein bis zwei Kilo mehr ein als mit Stahl.'],
      ['Shorty vs. Langer', 'Ein dickerer Anzug braucht mehr Blei. Notier dir im Logbuch, was gepasst hat.'],
    ],
  },
  {
    id: 'physics',
    title: 'Druck & Physik',
    teaser: 'Warum Ohren drücken und Luft schneller leer wird',
    body: [
      ['Druck', 'Alle 10 m Meerwasser kommt 1 bar dazu. Auf 10 m sind es 2 bar, auf 30 m 4 bar.'],
      ['Volumen', 'Luft wird mit dem Druck kleiner: auf 10 m halb so groß wie oben, auf 30 m ein Viertel. Die größte Änderung passiert in den obersten 10 m.'],
      ['Verbrauch', 'Auf 20 m verbrauchst du etwa dreimal so viel Luft wie an der Oberfläche.'],
      ['Licht & Farben', 'Rot verschwindet schon nach wenigen Metern, darum wirkt alles blau. Eine Lampe bringt die Farben zurück.'],
      ['Schall', 'Unter Wasser ist Schall schneller, die Richtung ist schwer zu orten.'],
    ],
  },
  {
    id: 'nitrogen',
    title: 'Stickstoff & Nullzeit',
    teaser: 'Computer, Nullzeit, Wiederholungstauchgänge',
    body: [
      ['Nullzeit', 'So lange darfst du auf einer Tiefe bleiben, ohne Dekompressionsstopps zu brauchen. Nicht bis zur letzten Minute ausreizen.'],
      ['Reihenfolge', 'Den tiefsten Tauchgang des Tages zuerst, jeden Tauchgang tief beginnen und flacher beenden.'],
      ['Computer', 'Jeder taucht nach seinem eigenen Computer. Wer keinen hat, taucht konservativer als der Buddy.'],
      ['Oberflächenpause', 'Zwischen zwei Tauchgängen genug Pause machen, viel trinken, nicht in die Sonne legen.'],
      ['Faktoren', 'Kälte, Anstrengung, Alkohol, wenig Schlaf und wenig Trinken erhöhen das Risiko.'],
    ],
  },
  {
    id: 'flying',
    title: 'Fliegen nach dem Tauchen',
    teaser: '12 bis 24 Stunden warten',
    body: [
      ['Ein Tauchgang', 'Mindestens 12 Stunden bis zum Abflug (ohne Dekompression).'],
      ['Mehrere Tauchgänge', 'Mehrere Tauchgänge am Tag oder mehrere Tage hintereinander: mindestens 18 Stunden.'],
      ['Deko-Tauchgänge', 'Deutlich länger als 18 Stunden warten, besser 24 Stunden oder mehr.'],
      ['Praxis im Urlaub', 'Am letzten Tag vor dem Rückflug nicht mehr tauchen, Schnorcheln geht.'],
      ['Auch beachten', 'Fahrten über Berge (z. B. Wüstentour nach Luxor über Pässe) zählen wie Höhe.'],
    ],
  },
  {
    id: 'dcs',
    title: 'Dekounfall erkennen',
    teaser: 'Symptome und erste Hilfe',
    body: [
      ['Mögliche Symptome', 'Gelenkschmerzen, Kribbeln oder Taubheit, ungewöhnliche Müdigkeit, Hautflecken oder Juckreiz, Schwindel, Atemnot, Lähmungen, Verwirrtheit. Oft erst nach 15 Minuten bis Stunden.'],
      ['Sofort', 'Hinlegen, 100 % Sauerstoff geben (an Bord ist meist welcher), viel trinken lassen, wenn bei Bewusstsein.'],
      ['Holen', 'Tauchbasis und Guide informieren, Notruf. Tauchcomputer mitnehmen, er zeigt das Tauchprofil.'],
      ['DAN Europe Notruf', '+39 06 4211 5685 (rund um die Uhr)'],
      ['Nicht', 'Abwarten, ob es von selbst weggeht. Lieber einmal zu viel anrufen.'],
    ],
  },
  {
    id: 'redsea',
    title: 'Meeresleben im Roten Meer',
    teaser: 'Nichts anfassen, ein paar Tiere kennen',
    body: [
      ['Grundregel', 'Nichts anfassen, nichts mitnehmen, Abstand halten. Gute Tarierung schützt Riff und Haut.'],
      ['Feuerkoralle', 'Gelblich-braun mit weißen Spitzen, brennt bei Berührung. Mit Meerwasser abspülen (kein Süßwasser), nicht reiben, bei starker Reaktion zum Arzt.'],
      ['Steinfisch & Skorpionfisch', 'Perfekt getarnt am Boden. Giftige Rückenstacheln. Nie irgendwo abstützen. Bei Stich: Wunde in heißes Wasser (so heiß wie erträglich, etwa 45 °C), Arzt.'],
      ['Rotfeuerfisch', 'Wunderschön, aber giftige Stacheln. Nicht bedrängen. Bei Stich wie beim Steinfisch.'],
      ['Riesen-Drückerfisch', 'Verteidigt in der Brutzeit sein Revier trichterförmig nach oben. Nicht nach oben flüchten, sondern waagerecht wegschwimmen und die Flossen zeigen.'],
      ['Muräne & Seeigel', 'Nie in Löcher und Spalten greifen. Auf Seeigel beim Einstieg vom Ufer achten.'],
      ['Haie & Delfine', 'Ruhig bleiben, in der Gruppe bleiben, nicht hinterherjagen.'],
    ],
  },
];

export const DISCLAIMER = 'Zum Auffrischen gedacht. Ersetzt keine Ausbildung und keine Briefings deiner Tauchbasis.';
