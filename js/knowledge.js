// Small diver knowledge refresher. Short and practical, in German.
// A reminder only; it does not replace training or the dive centre's briefing.

// Buddy check (BWRAF) as a tickable list.
export const BUDDY_CHECK = [
  { k: 'B', title: 'Jacket', items: [
    ['b1', 'Inflator angeschlossen'],
    ['b2', 'Aufblasen und Ablassen funktioniert'],
    ['b3', 'Schnellablässe beim Buddy gefunden'],
  ] },
  { k: 'W', title: 'Blei', items: [
    ['w1', 'Blei dabei und gut verteilt'],
    ['w2', 'Wissen, wie der Buddy es abwirft'],
  ] },
  { k: 'R', title: 'Verschlüsse', items: [
    ['r1', 'Alle Schnallen und Klett zu'],
    ['r2', 'Flaschengurt fest, Flasche rutscht nicht'],
  ] },
  { k: 'A', title: 'Luft', items: [
    ['a1', 'Flasche ganz aufgedreht'],
    ['a2', 'Druck geprüft'],
    ['a3', 'Aus Atemregler und Oktopus geatmet, Finimeter-Nadel bleibt ruhig'],
  ] },
  { k: 'F', title: 'Final OK', items: [
    ['f1', 'Maske, Flossen, Computer an'],
    ['f2', 'Gegenseitiges OK'],
  ] },
];

export const TOPICS = [
  {
    id: 'signals',
    title: 'Handzeichen',
    teaser: 'Die wichtigsten unter Wasser',
    body: [
      ['OK', 'Daumen und Zeigefinger zum Kreis. Frage und Antwort zugleich.'],
      ['Problem', 'Flache Hand hin und her kippen, dann auf die Ursache zeigen.'],
      ['Auftauchen / Abtauchen', 'Daumen hoch / Daumen runter.'],
      ['Stopp', 'Flache Hand, Handfläche zum Buddy.'],
      ['Wie viel Luft?', 'Zwei Finger auf die offene Handfläche tippen. Antwort mit Fingern oder Finimeter zeigen.'],
      ['Wenig Luft', 'Faust auf die Brust.'],
      ['Keine Luft', 'Flache Hand quer am Hals entlang.'],
      ['Langsam', 'Flache Hand langsam auf und ab.'],
      ['Sicherheitsstopp', 'Drei Finger über die flache Hand.'],
      ['OK an der Oberfläche', 'Arme über dem Kopf zum Kreis, oder Hand auf den Kopf.'],
    ],
    note: 'Zeichen können je nach Basis leicht abweichen. Im Briefing kurz abgleichen.',
  },
  {
    id: 'equalize',
    title: 'Druckausgleich',
    teaser: 'Früh, oft und sanft',
    body: [
      ['Regel', 'Schon an der Oberfläche einmal, dann etwa jeden Meter, bevor es drückt.'],
      ['Valsalva', 'Nase zu, sanft gegen die Nase ausatmen. Nie mit Gewalt.'],
      ['Schlucken / Kiefer', 'Nase zu und schlucken, oder Kiefer vorschieben.'],
      ['Klappt nicht', 'Ein bis zwei Meter hoch, nochmal versuchen. Geht es gar nicht: abbrechen.'],
      ['Maske', 'Beim Abtauchen durch die Nase in die Maske ausatmen.'],
      ['Nicht', 'Mit Erkältung tauchen oder beim Aufstieg Valsalva machen.'],
    ],
  },
  {
    id: 'ascent',
    title: 'Aufstieg',
    teaser: 'Langsam, mit Sicherheitsstopp',
    body: [
      ['Tempo', 'Höchstens 18 m pro Minute, langsamer ist besser. Der Computer warnt.'],
      ['Sicherheitsstopp', '3 Minuten auf 5 m, bei jedem Tauchgang.'],
      ['Atmen', 'Normal weiteratmen, nie die Luft anhalten.'],
      ['Jacket', 'Beim Aufsteigen Luft ablassen, oben aufblasen.'],
    ],
  },
  {
    id: 'air',
    title: 'Luft & Notfall',
    teaser: 'Reserve planen, Buddy nah halten',
    body: [
      ['Reserve', 'Mit mindestens 50 bar oben ankommen. Regelmäßig Druck vergleichen.'],
      ['Luft aus', 'Zeichen geben, Oktopus des Buddys nehmen, gemeinsam langsam auftauchen.'],
      ['Buddy weg', 'Höchstens eine Minute suchen, dann langsam auftauchen und oben treffen.'],
    ],
  },
  {
    id: 'after',
    title: 'Nach dem Tauchen',
    teaser: 'Fliegen, Warnzeichen, Notruf',
    body: [
      ['Fliegen', 'Nach einem Tauchgang mindestens 12 Stunden warten, nach mehreren Tauchgängen oder Tagen mindestens 18 Stunden. Am letzten Urlaubstag also nicht mehr tauchen.'],
      ['Warnzeichen', 'Gelenkschmerzen, Kribbeln, Taubheit, starke Müdigkeit, Schwindel oder Atemnot nach dem Tauchen.'],
      ['Dann', 'Hinlegen, 100 % Sauerstoff, Basis informieren, Notruf. Nicht abwarten.'],
      ['DAN Europe', '+39 06 4211 5685 (rund um die Uhr)'],
    ],
  },
  {
    id: 'reef',
    title: 'Riff & Tiere',
    teaser: 'Rotes Meer: nichts anfassen',
    body: [
      ['Grundregel', 'Nichts anfassen, nirgends abstützen, Abstand halten.'],
      ['Feuerkoralle', 'Brennt bei Berührung. Mit Meerwasser spülen, nicht reiben.'],
      ['Stein-, Skorpion-, Rotfeuerfisch', 'Giftige Stacheln. Bei Stich: Wunde in heißes Wasser (etwa 45 °C), Arzt.'],
      ['Drückerfisch', 'Verteidigt sein Revier nach oben. Waagerecht wegschwimmen, nicht nach oben.'],
    ],
  },
];

export const DISCLAIMER = 'Zum Auffrischen. Ersetzt keine Ausbildung und kein Briefing.';
