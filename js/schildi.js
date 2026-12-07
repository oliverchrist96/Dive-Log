// Schildi, the app's turtle: swims in with a friendly line when the app opens,
// and presents the patch notes once after an update.

export const CHANGELOG = [
  { v: '0.19.0', notes: [
    'Tauchgänge bewertest du jetzt mit Schildkrötenpanzern statt mit Sternen. Fünf Panzer heißt Traumtauchgang!',
    'Die Temperaturregler sind kompakter, du musst nicht mehr scrollen.',
  ] },
  { v: '0.18.0', notes: [
    'Ich frage jetzt auch nach deiner Ausrüstung: Anzug und Dicke, Kopfhaube und Co., Blei und ob es gepasst hat, Flasche und Gas.',
    'Auf der Basis siehst du, wie warm Luft und Wasser gerade bei dir sind.',
    'Beim Loggen sitzt alles unten, damit dein Daumen gut hinkommt.',
  ] },
  { v: '0.17.0', notes: [
    'Die Uhrzeit drehst du jetzt an einem einzigen Rad, zum Beispiel 09:30. Beim Tag siehst du immer den Monat.',
    'Die Wetterdaten übernehme ich nur noch, wenn du auf „Übernehmen“ tippst.',
    'Meine Taucherbrille ist jetzt symmetrisch, und im Hintergrund liegen Korallen und ein Wrack.',
    'Unten gibt es jetzt drei gleiche Knöpfe: Zurück, Überspringen und Weiter.',
  ] },
  { v: '0.16.0', notes: [
    'Datum und Uhrzeit drehst du jetzt an Rädern.',
    'Bei „Wo warst du?“ siehst du eure Plätze auf der Karte. Tippen legt einen neuen an.',
    'Dauer am Viertelrad für den Daumen, Wasser und Luft an zwei senkrechten Reglern.',
    'Sicht schaust du durch eine Taucherbrille, und beim Einstieg gibt es Boot, Schlauchboot, Ufer und Steg.',
    'In der Zusammenfassung tippst du eine Zeile an und landest danach gleich wieder dort.',
  ] },
  { v: '0.15.0', notes: [
    'Strömung stellst du jetzt mit mir ein: einfach nach rechts schieben.',
    'Wenn du online bist, schau ich für Wasser und Luft im Wetter nach.',
  ] },
  { v: '0.14.0', notes: [
    'Beim Loggen frage ich dich jetzt Schritt für Schritt, wie dein Tauchgang war.',
    'Tiefe, Dauer und Temperatur stellst du mit Reglern ein. Alles kannst du überspringen.',
    'Vorlesen klappt jetzt besser. Am iPhone muss dafür der Lautlos-Schalter aus sein.',
  ] },
  { v: '0.13.0', notes: [
    'Backup ist jetzt eine einzige Datei. Ein Tipp, und du wählst selbst, wo sie hin soll.',
    'Fotos und Videos sind raus, die habt ihr ja in der Mediathek.',
  ] },
  { v: '0.12.1', notes: [
    'Ich singe jetzt bei jedem dritten Öffnen mein Lied.',
  ] },
  { v: '0.12.0', notes: [
    'Das Menü sitzt wieder ganz unten.',
    'Wissen besteht jetzt aus Kacheln.',
    'Neu: Ausrüstung mit Bild, auf Deutsch und Englisch.',
  ] },
  { v: '0.11.0', notes: [
    'Das Menü unten bleibt jetzt fest an seinem Platz.',
    'Der Startreiter heißt Basis und hat eine Tauchmaske. Die Einstellungen haben ein Zahnrad.',
    'Franzi ist als Buddy fest eingetragen.',
    'Backups gehen mit einem Tipp in die iCloud, und ihr könnt eure Tauchgänge direkt an euren Buddy schicken.',
  ] },
  { v: '0.10.0', notes: [
    'Ich bin jetzt da! Ich sag kurz Hallo, wenn ihr die App öffnet.',
    'Nach einem Update erzähle ich euch, was neu ist. So wie jetzt.',
    'Tippt auf den Lautsprecher, dann lese ich vor.',
  ] },
  { v: '0.9.0', notes: [
    'Die App heißt jetzt Schildi und ist schildkrötengrün.',
    'Neues Icon mit mir drauf.',
  ] },
  { v: '0.8.0', notes: [
    'Buddy-Check zum Abhaken im Reiter Wissen. Er setzt sich nach 3 Stunden selbst zurück.',
    'Wissen ist kürzer und übersichtlicher.',
  ] },
];

const SONG = 'Schildiii, Schlildi-Schillldiii, Schildiii-Schildooo-Schildaaa!';

const LINES = {
  any: [
    'Na, heute schon getaucht?',
    'Blub. Schön, dass du da bist.',
    'Langsam auftauchen, schnell loggen.',
    'Wer hat heute den Oktopus dabei?',
    'Hast du heute was Schönes gesehen?',
    'Ich bin übrigens 80 Jahre alt. Fast.',
    'Druckausgleich nicht vergessen.',
    'Kein Stress. Schildkröten haben Zeit.',
    'Wie war die Sicht?',
    'Ein Tauchgang ohne Log ist wie Meer ohne Wasser.',
    'Ich hab gehört, es gibt Seegras. Irgendwo.',
    'Tarierung sitzt? Dann ab ins Blaue.',
    'Heute schon einen Rotfeuerfisch gezählt?',
    'Atmen nicht vergessen. Immer schön weiteratmen.',
    'Schon den nächsten Tauchurlaub geplant?',
    'Wer war heute der bessere Buddy?',
    'Ich schwimm dann mal mit, ja?',
    'Das Rote Meer vermisst dich.',
  ],
  morning: ['Guten Morgen! Früher Tauchgang heute?', 'Morgens ist das Riff am ruhigsten.'],
  evening: ['Feierabend. Zeit, den Tauchgang zu loggen.', 'Schönen Abend! Wie war es unter Wasser?'],
  night: ['So spät noch wach? Ich schlafe eigentlich schon.', 'Nachttauchgang gewesen?'],
};

const SEEN_KEY = 'schildiSeen';
const LAST_KEY = 'schildiLast';
const AWAY_MS = 30 * 60 * 1000; // greet again after 30 minutes in the background

const cmp = (a, b) => {
  const x = a.split('.').map(Number), y = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0);
  return 0;
};

function pickLine() {
  // Every third greeting is Schildi's song.
  const count = (+localStorage.getItem('schildiCount') || 0) + 1;
  localStorage.setItem('schildiCount', count);
  if (count % 3 === 0) return SONG;
  const h = new Date().getHours();
  const pool = [...LINES.any];
  if (h >= 5 && h < 10) pool.push(...LINES.morning, ...LINES.morning);
  else if (h >= 18 && h < 23) pool.push(...LINES.evening, ...LINES.evening);
  else if (h >= 23 || h < 5) pool.push(...LINES.night, ...LINES.night);
  const lb = +localStorage.getItem('lastBackup') || 0;
  if (localStorage.getItem(SEEN_KEY) && Date.now() - lb > 30 * 864e5 && Math.random() < 0.3) {
    return 'Lange kein Backup gemacht. Magst du in den Einstellungen eins speichern?';
  }
  const last = localStorage.getItem(LAST_KEY);
  let line;
  do line = pool[Math.floor(Math.random() * pool.length)]; while (pool.length > 1 && line === last);
  localStorage.setItem(LAST_KEY, line);
  return line;
}

let utterance = null; // keep a reference, iOS drops unreferenced utterances
function speak(text, btn) {
  if (!('speechSynthesis' in window)) return;
  const synth = window.speechSynthesis;
  if (synth.speaking) {
    synth.cancel();
    if (btn) btn.dataset.state = '';
    return;
  }
  utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'de-DE';
  const voices = synth.getVoices().filter((v) => v.lang?.replace('_', '-').startsWith('de'));
  const voice = voices.find((v) => v.localService) || voices[0];
  if (voice) utterance.voice = voice;
  let started = false;
  utterance.onstart = () => { started = true; if (btn) btn.dataset.state = 'on'; };
  utterance.onend = utterance.onerror = () => { if (btn) btn.dataset.state = ''; };
  synth.speak(utterance);
  // iOS stays silent when the ring/silent switch is on; tell the user instead of doing nothing.
  setTimeout(() => {
    if (!started && current) {
      const hint = current.querySelector('.schildi-hint');
      if (hint) hint.hidden = false;
    }
  }, 1500);
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

let current = null;
function clear() {
  if (!current) return;
  const el = current;
  current = null;
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  el.classList.add('out');
  setTimeout(() => el.remove(), 450);
}

function show(logo, html, { side, sticky }) {
  clear();
  const el = document.createElement('div');
  el.className = `schildi from-${side}${sticky ? ' sticky' : ''}`;
  el.innerHTML = `<div class="schildi-bubble">${html}</div><div class="schildi-turtle">${logo}</div>`;
  document.body.appendChild(el);
  current = el;
  return el;
}

function greet(logo) {
  const side = Math.random() < 0.5 ? 'left' : 'right';
  const el = show(logo, `<p>${esc(pickLine())}</p>`, { side });
  el.addEventListener('click', clear);
  setTimeout(() => current === el && clear(), 5200);
}

function patchNotes(logo, version, seen) {
  const entries = CHANGELOG.filter((e) => cmp(e.v, version) <= 0 && cmp(e.v, seen) > 0).slice(0, 3);
  if (!entries.length) return false;
  const notes = entries.flatMap((e) => e.notes);
  const intro = entries.length > 1 ? 'Ich hab ein paar Neuigkeiten für dich:' : `Neu in Version ${entries[0].v}:`;
  const el = show(logo, `
    <p class="schildi-title">${esc(intro)}</p>
    <ul>${notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>
    <div class="schildi-actions">
      ${'speechSynthesis' in window ? '<button class="btn small" data-act="read" aria-label="Vorlesen"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg> Vorlesen</button>' : ''}
      <button class="btn small primary" data-act="ok">Alles klar</button>
    </div>
    <p class="schildi-hint" hidden>Ich höre nichts? Schalte den Lautlos-Schalter am iPhone aus und dreh die Lautstärke hoch.</p>`, { side: 'right', sticky: true });
  el.querySelector('[data-act=ok]').onclick = clear;
  el.querySelector('[data-act=read]')?.addEventListener('click', (e) => speak(`${intro} ${notes.join(' ')}`, e.currentTarget));
  return true;
}

// Call once on start. Shows patch notes after an update, otherwise a greeting.
// `returning` = the app was installed before Schildi existed (no record yet, but an older version ran).
export function startSchildi(logo, version, returning = false) {
  const seen = localStorage.getItem(SEEN_KEY) || (returning ? '0.9.0' : null);
  localStorage.setItem(SEEN_KEY, version);
  const run = () => {
    if (!(seen && cmp(version, seen) > 0 && patchNotes(logo, version, seen))) greet(logo);
  };
  setTimeout(run, 500);

  // iOS keeps home-screen apps alive in the background: greet again after a longer break.
  let hiddenAt = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') hiddenAt = Date.now();
    else if (hiddenAt && Date.now() - hiddenAt > AWAY_MS && !current) setTimeout(() => greet(logo), 400);
  });
}
