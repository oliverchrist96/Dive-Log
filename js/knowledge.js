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
    ic: '<path d="M8 12V6.5a1.5 1.5 0 0 1 3 0V11"/><path d="M11 10.5V5a1.5 1.5 0 0 1 3 0v6"/><path d="M14 10.5V6.5a1.5 1.5 0 0 1 3 0V14a6 6 0 0 1-6 6h-.5a5.5 5.5 0 0 1-4.6-2.5L4 14.5a1.5 1.5 0 0 1 2.4-1.8L8 14"/>',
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
    ic: '<path d="M6.5 9a5.5 5.5 0 0 1 11 0c0 3.2-3 4.3-3 7.3a3.2 3.2 0 0 1-6 1.4"/><path d="M9.5 9.3a2.5 2.5 0 0 1 5 0c0 1.5-1.4 2.1-1.9 3.2"/>',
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
    ic: '<path d="M12 21V6M6.5 11.5L12 6l5.5 5.5"/><circle cx="18.5" cy="4" r="1.3"/><circle cx="5.5" cy="3.5" r="1"/>',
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
    ic: '<circle cx="12" cy="13" r="8"/><path d="M12 13l3.5-3"/><path d="M9.5 2.5h5"/><path d="M7 17h10"/>',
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
    ic: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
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
    id: 'buoyancy',
    ic: '<path d="M12 4v16M8 20h8M4 7h16"/><path d="M6 7l-3 6a3 3 0 0 0 6 0zM18 7l-3 6a3 3 0 0 0 6 0z"/>',
    title: 'Tarierung',
    teaser: 'Schweben statt strampeln',
    body: [
      ['Bleicheck', 'An der Oberfläche mit leerem Jacket und normalem Atemzug etwa auf Augenhöhe schweben. Ausatmen lässt dich langsam sinken.'],
      ['Feintarieren', 'Mit der Lunge: Einatmen hebt, Ausatmen senkt. Das Jacket nur in kleinen Stößen nachregeln.'],
      ['Trimm', 'Waagerecht liegen, Knie leicht gebeugt, Flossen oben. So wirbelst du keinen Sand auf.'],
      ['Alu-Flasche', 'Wird gegen Ende leichter. Ein bis zwei Kilo mehr als mit Stahl einplanen.'],
    ],
  },
  {
    id: 'reef',
    ic: '<path d="M2.5 12c3.5-5.5 10.5-6 14.5 0-4 6-11 5.5-14.5 0z"/><path d="M17 12l4.5-3.5v7z"/><circle cx="7.5" cy="11" r=".9" fill="currentColor"/>',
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

export const BUDDY_IC = '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.5 2.5L16 9.5"/>';
export const GEAR_IC = '<rect x="8" y="7" width="8" height="14" rx="4"/><path d="M10.5 7V4h3v3M13.5 5h3.5"/>';

// Equipment: [number, German, English, short explanation]
export const GEAR_UNIT = [
  [1, 'Flasche', 'Tank / Cylinder', 'Meist 12 Liter Alu oder Stahl, gefüllt mit etwa 200 bar Luft oder Nitrox.'],
  [2, 'Jacket / Tarierweste', 'BCD (Buoyancy Control Device)', 'Hält die Flasche und regelt mit Luft deinen Auftrieb.'],
  [3, 'Inflator', 'Power Inflator', 'Knöpfe zum Aufblasen und Ablassen des Jackets.'],
  [4, '1. Stufe', 'First Stage', 'Sitzt am Flaschenventil und senkt den hohen Flaschendruck auf einen Mitteldruck.'],
  [5, 'Atemregler (2. Stufe)', 'Second Stage / Regulator', 'Daraus atmest du. Liefert Luft mit Umgebungsdruck.'],
  [6, 'Oktopus', 'Octopus / Alternate Air Source', 'Zweiter Atemregler für den Buddy im Notfall, meist gelb.'],
  [7, 'Finimeter / Konsole', 'SPG (Submersible Pressure Gauge)', 'Zeigt, wie viel bar noch in der Flasche sind.'],
  [8, 'Bleitaschen', 'Weight Pockets', 'Blei im Jacket. Alternativ ein Bleigurt (Weight Belt).'],
];
export const GEAR_BASIC = [
  [9, 'Maske', 'Mask', 'Mit Nasenerker, damit du den Druck ausgleichen kannst.'],
  [10, 'Schnorchel', 'Snorkel', 'Für die Oberfläche, spart Luft aus der Flasche.'],
  [11, 'Flossen', 'Fins', 'Geräteflossen mit Fersenband, dazu Füßlinge (Booties).'],
  [12, 'Tauchcomputer', 'Dive Computer', 'Zeigt Tiefe, Zeit, Nullzeit und warnt bei zu schnellem Aufstieg.'],
  [13, 'Neoprenanzug', 'Wetsuit', 'Im Roten Meer meist 3 bis 5 mm, im Winter auch 7 mm.'],
  [14, 'Boje', 'SMB (Surface Marker Buoy)', 'Macht dich an der Oberfläche für Boote sichtbar.'],
];

const badge = (n, x, y) => `<g class="gb"><circle cx="${x}" cy="${y}" r="10"/><text x="${x}" y="${y + 4}">${n}</text></g>`;
export const GEAR_UNIT_SVG = `<svg class="gear-svg" viewBox="40 20 300 285" role="img" aria-label="Tauchgerät mit nummerierten Teilen">
  <path d="M110 70 Q170 52 230 70 L246 210 Q248 246 216 250 L124 250 Q92 246 94 210 Z" fill="rgba(76,195,138,.14)" stroke="#4cc38a" stroke-width="2"/>
  <rect x="100" y="200" width="34" height="32" rx="7" fill="rgba(76,195,138,.28)" stroke="#4cc38a" stroke-width="1.5" stroke-dasharray="4 3"/>
  <rect x="206" y="200" width="34" height="32" rx="7" fill="rgba(76,195,138,.28)" stroke="#4cc38a" stroke-width="1.5" stroke-dasharray="4 3"/>
  <rect x="140" y="70" width="60" height="200" rx="28" fill="#1c1c1e" stroke="#c7c7cc" stroke-width="2"/>
  <rect x="136" y="118" width="68" height="10" rx="3" fill="#4cc38a"/>
  <rect x="162" y="48" width="16" height="24" rx="2" fill="#8e8e93"/>
  <circle cx="170" cy="40" r="8" fill="none" stroke="#c7c7cc" stroke-width="2"/>
  <g fill="none" stroke="#8e8e93" stroke-width="3" stroke-linecap="round">
    <path d="M182 58 C140 18 96 40 100 90 L100 150"/>
    <path d="M204 54 C250 30 290 50 288 90"/>
    <path d="M204 63 C270 80 300 128 292 160"/>
    <path d="M196 68 C232 140 210 214 252 248"/>
  </g>
  <rect x="178" y="49" width="28" height="20" rx="6" fill="#c7c7cc"/>
  <rect x="92" y="148" width="16" height="30" rx="5" fill="#4cc38a"/>
  <circle cx="288" cy="104" r="14" fill="#2c2c2e" stroke="#c7c7cc" stroke-width="2"/><rect x="270" y="99" width="8" height="10" rx="2" fill="#c7c7cc"/>
  <circle cx="290" cy="172" r="12" fill="#f2c94c"/><rect x="273" y="168" width="7" height="8" rx="2" fill="#f2c94c"/>
  <rect x="238" y="248" width="36" height="46" rx="8" fill="#2c2c2e" stroke="#c7c7cc" stroke-width="2"/>
  <circle cx="256" cy="264" r="9" fill="none" stroke="#c7c7cc" stroke-width="1.5"/><path d="M256 264l5-4" stroke="#c7c7cc" stroke-width="1.5"/>
  <rect x="247" y="279" width="18" height="8" rx="2" fill="#4cc38a"/>
  ${badge(1, 170, 190)}${badge(2, 122, 98)}${badge(3, 74, 163)}${badge(4, 192, 59)}
  ${badge(5, 316, 104)}${badge(6, 316, 172)}${badge(7, 292, 280)}${badge(8, 117, 216)}
</svg>`;

const cell = (i, n, paths) => `<g transform="translate(${8 + i * 55} 6)"><g transform="scale(1.9)" fill="none" stroke="#c7c7cc" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">${paths}</g>${badge(n, 23, 62)}</g>`;
export const GEAR_BASIC_SVG = `<svg class="gear-svg" viewBox="0 0 340 82" role="img" aria-label="Grundausrüstung mit Nummern">
  ${cell(0, 9, '<path d="M1.5 10a3.5 3.5 0 0 1 3.5-3.5h14a3.5 3.5 0 0 1 3.5 3.5v1.5a4 4 0 0 1-4 4h-4l-1.5-2a1 1 0 0 0-1.6 0L10 15.5H5.5a4 4 0 0 1-4-4z"/>')}
  ${cell(1, 10, '<path d="M15 2v13.5a5 5 0 0 1-5 5H8"/><rect x="4.5" y="18" width="3.5" height="5" rx="1"/>')}
  ${cell(2, 11, '<path d="M9 2h6l1 6c1 5 3 8 3 14H5c0-6 2-9 3-14z"/><path d="M12 8v13"/>')}
  ${cell(3, 12, '<rect x="5.5" y="6" width="13" height="12" rx="3"/><path d="M9 6V2h6v4M9 18v4h6v-4M9 12h6"/>')}
  ${cell(4, 13, '<path d="M8 2.5h8l5.5 4.5-2.5 4-3-2v13H8V9l-3 2-2.5-4z"/>')}
  ${cell(5, 14, '<rect x="9" y="1.5" width="6" height="16" rx="3"/><path d="M12 17.5v5"/>')}
</svg>`;

export const DISCLAIMER = 'Zum Auffrischen. Ersetzt keine Ausbildung und kein Briefing.';
