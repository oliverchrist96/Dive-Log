import * as db from './db.js';
import { readZip } from './zip.js';
import * as plus from './pluscode.js';
import { BUDDY_CHECK, TOPICS, DISCLAIMER, BUDDY_IC, GEAR_IC, GEAR_UNIT, GEAR_BASIC, GEAR_UNIT_SVG, GEAR_BASIC_SVG } from './knowledge.js';
import { startSchildi } from './schildi.js';
import { diveWizard, ENTRY_TYPES, WCHECK, TANK_MAT } from './wizard.js';

const VERSION = '0.18.0';
const $app = document.getElementById('app');
const RED_SEA = [26.5, 34.5];

// ---------- icons (simple line icons) ----------
const I = {
  log: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  card: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M7 15h4M3 9.5h18"/>',
  chart: '<path d="M5 20V10M12 20V4M19 20v-7"/>',
  home: '<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-5h4v5"/>',
  gear: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  mask: '<path d="M1.5 10a3.5 3.5 0 0 1 3.5-3.5h9.5a3.5 3.5 0 0 1 3.5 3.5v1.5a4 4 0 0 1-4 4h-1.8l-1.3-1.7a1 1 0 0 0-1.6 0L8 15.5H5.5a4 4 0 0 1-4-4z"/><path d="M21 3v12.5a5 5 0 0 1-5 5h-3.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  chev: '<path d="M9 5l7 7-7 7"/>',
  gps: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  book: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"/><path d="M12 6.5v13"/>',
  wave: '<path d="M2 15c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/><path d="M2 19c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/>',
};
const LOGO = '<svg class="ic logo" viewBox="160 250 730 510" aria-hidden="true"><g fill="var(--accent)"><path d="M250 640 Q250 400 480 400 Q710 400 710 640 Z"/><rect x="215" y="628" width="540" height="44" rx="22"/><path d="M690 640 Q700 560 770 560 Q830 560 830 615 Q830 660 770 660 L690 660 Z"/><rect x="300" y="650" width="70" height="95" rx="35"/><rect x="575" y="650" width="70" height="95" rx="35"/><path d="M230 636 Q190 646 178 672 L240 672 Z"/></g><g fill="none" stroke="#000" stroke-width="16" stroke-linecap="round"><path d="M300 560 Q480 520 660 560"/><path d="M400 418 L430 548 M560 418 L530 548"/></g><circle cx="788" cy="598" r="14" fill="#000"/><g fill="none" stroke="var(--accent)" stroke-width="16" opacity=".7"><circle cx="820" cy="470" r="26"/><circle cx="862" cy="370" r="19"/><circle cx="832" cy="285" r="13"/></g></svg>';
const icon = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${I[n]}</svg>`;

// ---------- helpers ----------
let maps = [];
let objectUrls = [];
function cleanup() {
  maps.forEach((m) => m.remove());
  maps = [];
  objectUrls.forEach((u) => URL.revokeObjectURL(u));
  objectUrls = [];
}
function blobUrl(blob) {
  const u = URL.createObjectURL(blob);
  objectUrls.push(u);
  return u;
}
const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = (v) => {
  if (v === null || v === undefined || v === '') return null;
  const n = parseFloat(String(v).replace(',', '.'));
  return Number.isFinite(n) ? n : null;
};
const fmt = (n, unit, digits = 1) =>
  n === null || n === undefined ? '–' : `${Number(n).toLocaleString('de-DE', { maximumFractionDigits: digits })}${unit ? ' ' + unit : ''}`;
const pad = (n, l = 3) => String(n ?? '').padStart(l, '0');
const today = () => new Date().toISOString().slice(0, 10);
const nowTime = () => new Date().toTimeString().slice(0, 5);
const fmtDate = (d, opts = { day: '2-digit', month: '2-digit', year: 'numeric' }) => (d ? new Date(d + 'T00:00').toLocaleDateString('de-DE', opts) : '–');
const hours = (min) => `${Math.floor(min / 60)}:${pad(Math.round(min % 60), 2)}`;
const sortDives = (a, b) => (b.date + (b.time || '')).localeCompare(a.date + (a.time || '')) || (b.no || 0) - (a.no || 0);
const qs = (sel, root = $app) => root.querySelector(sel);
const params = () => new URLSearchParams(location.hash.split('?')[1] || '');
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const header = (title, { back, action } = {}) =>
  `<header class="bar">${back ? `<a class="back" href="${back[0]}">${icon('back')}<span>${back[1]}</span></a>` : '<span></span>'}
   ${action || '<span></span>'}</header>${title ? `<h1 class="page">${title}</h1>` : ''}`;

function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove('show'), 2200);
}

function makeMap(el, center = RED_SEA, zoom = 6, opts = {}) {
  const map = L.map(el, { zoomControl: false, ...opts }).setView(center, zoom);
  // Esri basemaps work without an API key (CARTO started requiring one).
  const dark = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 19, maxNativeZoom: 16, attribution: '© Esri, HERE, Garmin, © OpenStreetMap',
  });
  const sat = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 19, maxNativeZoom: 18, attribution: '© Esri, Maxar, Earthstar',
  });
  dark.addTo(map);
  if (!opts.static) L.control.layers({ Karte: dark, Satellit: sat }, null, { position: 'topright' }).addTo(map);
  maps.push(map);
  return map;
}
const pin = (label, active) =>
  L.divIcon({
    className: 'pin' + (active ? ' active' : ''),
    html: `<span></span>${label ? `<b>${esc(label)}</b>` : ''}`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  });

function locate() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('Kein GPS verfügbar'));
    navigator.geolocation.getCurrentPosition(
      (p) => resolve([p.coords.latitude, p.coords.longitude]),
      () => reject(new Error('Standort nicht verfügbar')),
      { enableHighAccuracy: true, timeout: 15000 }
    );
  });
}

async function askPersist() {
  try {
    if (navigator.storage?.persist && !(await navigator.storage.persisted())) await navigator.storage.persist();
  } catch {}
}

// ---------- field visibility & gear profiles ----------
const FIELDS = [
  ['time', 'Uhrzeit'], ['title', 'Titel'], ['maxDepth', 'Max. Tiefe'], ['duration', 'Dauer'],
  ['waterTemp', 'Wassertemperatur'], ['airTemp', 'Lufttemperatur'], ['visibility', 'Sicht'], ['pressure', 'Flaschendruck'],
  ['entry', 'Einstieg'], ['current', 'Strömung'], ['buddy', 'Buddy'], ['center', 'Tauchbasis'], ['training', 'Kurs'],
  ['sightings', 'Sichtungen'], ['rating', 'Bewertung'], ['notes', 'Notizen'], ['gear', 'Ausrüstung'],
];
async function fieldVisibility() {
  const hidden = new Set(await db.getSetting('hiddenFields', []));
  return (k) => !hidden.has(k);
}
// Gear profiles live in settings; older single "Standard-Ausrüstung" settings become the first profile.
async function gearProfiles() {
  let list = await db.getSetting('gearProfiles', null);
  let defaultId = await db.getSetting('defaultGear', null);
  if (!list) {
    const old = Object.fromEntries((await db.all('settings')).map((s) => [s.key, s.value]));
    list = [];
    if (old.suit || old.weight != null || old.tank != null || old.gas) {
      list.push({ id: db.uid(), name: 'Standard', suit: old.suit || '', weight: old.weight ?? null, tank: old.tank ?? null, gas: old.gas || '', extra: '' });
      defaultId = list[0].id;
      await db.setSetting('gearProfiles', list);
      await db.setSetting('defaultGear', defaultId);
    }
  }
  return { list, defaultId };
}
const W3W_RE = /^[\p{L}]+\.[\p{L}]+\.[\p{L}]+$/u;
const normW3w = (v) => (v || '').trim().replace(/^\/+/, '').replace(/\s+/g, '').toLowerCase();
const plusLink = (lat, lng) => {
  if (lat == null) return '';
  const c = plus.encode(lat, lng);
  return `<a class="link pluscode" href="https://plus.codes/${encodeURIComponent(c)}">${c}</a>`;
};
const w3wLink = (w) => (w ? `<a class="link w3w" href="https://what3words.com/${encodeURIComponent(w)}">///${esc(w)}</a>` : '');

// ---------- router ----------
const routes = [
  [/^#\/?$/, homeView],
  [/^#\/log$/, logView],
  [/^#\/dive\/new$/, startWizard],
  [/^#\/dive\/new\/form$/, () => diveForm(null)],
  [/^#\/dive\/([\w-]+)\/edit$/, (m) => diveForm(m[1])],
  [/^#\/dive\/([\w-]+)$/, (m) => diveView(m[1])],
  [/^#\/(sites|map)$/, sitesView],
  [/^#\/site\/new(\?.*)?$/, () => siteForm(null)],
  [/^#\/site\/([\w-]+)\/edit$/, (m) => siteForm(m[1])],
  [/^#\/site\/([\w-]+)$/, (m) => siteView(m[1])],
  [/^#\/certs$/, certsView],
  [/^#\/cert\/new$/, () => certForm(null)],
  [/^#\/cert\/([\w-]+)\/edit$/, (m) => certForm(m[1])],
  [/^#\/cert\/([\w-]+)$/, (m) => certView(m[1])],
  [/^#\/stats$/, statsView],
  [/^#\/setup$/, setupView],
  [/^#\/fields$/, fieldsView],
  [/^#\/gear$/, gearListView],
  [/^#\/gear\/(new|[\w-]+)$/, (m) => gearForm(m[1])],
  [/^#\/learn$/, learnView],
  [/^#\/learn\/([\w-]+)$/, (m) => learnTopic(m[1])],
];

function setTab(hash) {
  const tab = /^#\/(sites|map|site)/.test(hash) ? 'sites'
    : /^#\/(log|dive)/.test(hash) ? 'log'
    : /^#\/cert/.test(hash) ? 'certs'
    : /^#\/learn/.test(hash) ? 'learn'
    : 'home';
  document.querySelectorAll('nav.tabs a').forEach((a) => a.classList.toggle('on', a.dataset.tab === tab));
}

async function route() {
  cleanup();
  const h = location.hash || '#/';
  for (const [re, fn] of routes) {
    const m = h.match(re);
    if (m) {
      setTab(h);
      try {
        await fn(m);
      } catch (e) {
        console.error(e);
        $app.innerHTML = `<p class="err">Fehler: ${esc(e.message)}</p>`;
      }
      document.getElementById('scroller').scrollTop = 0;
      return;
    }
  }
  location.hash = '#/';
}
window.addEventListener('hashchange', route);

// ---------- home ----------
// Weather where you are right now: air and sea temperature from Open-Meteo. Only online, only after you allowed it.
async function hereWeather(box, sites) {
  if (!box) return;
  const show = (html, cls = '') => { box.className = `card here-wx ${cls}`; box.innerHTML = html; };
  const cached = JSON.parse(localStorage.hereWx || 'null');
  const paint = (w) => {
    const near = sites.filter((s) => s.lat != null).map((s) => ({ s, km: distKm(w.lat, w.lng, s.lat, s.lng) })).sort((a, b) => a.km - b.km)[0];
    const where = near && near.km < 25 ? `bei ${esc(near.s.name)}` : 'an deinem Ort';
    const age = Math.round((Date.now() - w.at) / 6e4);
    show(`<div class="wx-vals">
        <div class="air"><span>Luft</span><b>${w.air != null ? fmt(w.air, '°C', 0) : '–'}</b></div>
        <div class="water"><span>Wasser</span><b>${w.water != null ? fmt(w.water, '°C') : '–'}</b></div>
      </div>
      <p class="wx-foot">Gerade ${where}${age > 20 ? ` · vor ${age < 120 ? age + ' min' : Math.round(age / 60) + ' h'}` : ''}${w.water == null ? ' · kein Meer in der Nähe' : ''} · <a href="#" id="wxRe">aktualisieren</a><br><small>Daten: Open-Meteo.com</small></p>`);
    box.querySelector('#wxRe').onclick = (e) => { e.preventDefault(); load(true); };
  };
  async function load(force) {
    if (!force && cached && Date.now() - cached.at < 30 * 6e4) return paint(cached);
    if (!navigator.onLine) return cached ? paint(cached) : show('<p class="wx-msg">Offline. Sobald du Internet hast, zeige ich dir hier Luft- und Wassertemperatur.</p>', 'muted');
    if (!navigator.geolocation) return show('<p class="wx-msg">Dein Gerät verrät mir leider nicht, wo du bist.</p>', 'muted');
    show('<p class="wx-msg">Ich schau, wie warm es bei dir ist …</p>', 'muted');
    const pos = await new Promise((ok) => navigator.geolocation.getCurrentPosition((p) => ok(p.coords), () => ok(null), { timeout: 10000, maximumAge: 15 * 6e4 }));
    if (!pos) { localStorage.removeItem('hereWxOn'); return ask('Ich durfte deinen Standort nicht sehen. Du kannst es nochmal versuchen.'); }
    const q = `latitude=${pos.latitude.toFixed(3)}&longitude=${pos.longitude.toFixed(3)}&timezone=auto&forecast_days=1`;
    const get = async (url, k) => {
      try {
        const ctl = new AbortController();
        const t = setTimeout(() => ctl.abort(), 8000);
        const r = await fetch(url, { signal: ctl.signal });
        clearTimeout(t);
        if (!r.ok) return null;
        const j = await r.json();
        if (j.current?.[k] != null) return j.current[k];
        const vals = j.hourly?.[k] || [];
        const h = new Date().getHours();
        for (let off = 0; off < 24; off++) for (const x of [h - off, h + off]) if (vals[x] != null) return vals[x];
        return null;
      } catch { return null; }
    };
    const [air, water] = await Promise.all([
      get(`https://api.open-meteo.com/v1/forecast?${q}&current=temperature_2m`, 'temperature_2m'),
      get(`https://marine-api.open-meteo.com/v1/marine?${q}&hourly=sea_surface_temperature`, 'sea_surface_temperature'),
    ]);
    if (air == null && water == null) return cached ? paint(cached) : show('<p class="wx-msg">Ich komme gerade nicht an die Wetterdaten. Versuch es später nochmal.</p>', 'muted');
    const w = { at: Date.now(), lat: pos.latitude, lng: pos.longitude, air, water };
    localStorage.hereWx = JSON.stringify(w);
    paint(w);
  }
  function ask(text) {
    show(`<p class="wx-msg">${text || 'Möchtest du hier sehen, wie warm Luft und Wasser gerade bei dir sind?'}</p><button class="btn small primary" id="wxOn">Wetter hier zeigen</button>`);
    box.querySelector('#wxOn').onclick = () => { localStorage.hereWxOn = '1'; load(true); };
  }
  if (localStorage.hereWxOn) load(false); else ask();
}
function distKm(a, b, c, d) {
  const r = Math.PI / 180;
  const x = Math.sin(((c - a) * r) / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(((d - b) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(x));
}

async function homeView() {
  const [dives, sites, certs, owner] = await Promise.all([db.all('dives'), db.all('sites'), db.all('certs'), db.getSetting('owner', '')]);
  dives.sort(sortDives);
  const last = dives[0];
  const lastSite = last?.siteId ? sites.find((s) => s.id === last.siteId) : null;
  const time = dives.reduce((s, d) => s + (d.duration || 0), 0);
  const deepest = dives.reduce((m, d) => Math.max(m, d.maxDepth || 0), 0);
  const topCert = [...certs].sort((a, b) => (b.date || '').localeCompare(a.date || ''))[0];
  const placed = sites.filter((s) => s.lat != null);
  const dateStr = new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });

  $app.innerHTML = `
    <header class="home-head">
      <div><p class="eyebrow">${esc(dateStr)}</p><h1 class="hero-title">${LOGO}${owner ? `Hallo ${esc(owner)}` : 'Schildi'}</h1></div>
      <a class="icon-btn" href="#/setup" aria-label="Einstellungen">${icon('gear')}</a>
    </header>

    <section class="hero">
      <div class="hero-main"><b>${dives.length}</b><span>${dives.length === 1 ? 'Tauchgang' : 'Tauchgänge'}</span></div>
      <div class="hero-row">
        <div><b>${hours(time)}</b><span>Stunden unter Wasser</span></div>
        <div><b>${deepest ? fmt(deepest, 'm') : '–'}</b><span>tiefster Tauchgang</span></div>
      </div>
      ${icon('wave', 'hero-wave')}
    </section>

    <div class="card here-wx" id="hereWx"></div>

    <a class="btn primary block" href="#/dive/new">${icon('plus')} Tauchgang loggen</a>

    ${last ? `
    <p class="label">Letzter Tauchgang</p>
    <a class="card last" href="#/dive/${last.id}">
      <div class="noimg">${icon('wave')}</div>
      <div><b>${esc(lastSite?.name || 'Unbekannter Platz')}</b>
      <span>${fmtDate(last.date, { day: 'numeric', month: 'long', year: 'numeric' })}</span>
      <span>${fmt(last.maxDepth, 'm')} · ${fmt(last.duration, 'min', 0)}</span></div>
      ${icon('chev', 'chev')}
    </a>` : ''}

    <p class="label">Entdecken</p>
    <div class="tiles">
      <a class="tile-link" href="#/log">${icon('log')}<b>Logbuch</b><span>${plural(dives.length, 'Eintrag', 'Einträge')}</span></a>
      <a class="tile-link" href="#/sites">${icon('pin')}<b>Tauchplätze</b><span>${plural(sites.length, 'Platz', 'Plätze')}</span></a>
      <a class="tile-link" href="#/certs">${icon('card')}<b>Brevets</b><span>${topCert ? esc(topCert.level) : 'Noch keins'}</span></a>
      <a class="tile-link" href="#/stats">${icon('chart')}<b>Statistik</b><span>Rekorde &amp; mehr</span></a>
      <a class="tile-link wide" href="#/learn">${icon('book')}<b>Wissen</b><span>Buddy-Check, Ausrüstung &amp; mehr</span></a>
    </div>

    <p class="label">Eure Plätze</p>
    <a class="card mapcard" href="#/sites"><div id="homemap"></div><span class="mapcard-cap">${placed.length ? plural(placed.length, 'Platz', 'Plätze') + ' auf der Karte' : 'Ersten Platz anlegen'} ${icon('chev')}</span></a>
  `;
  hereWeather($app.querySelector('#hereWx'), sites);
  const map = makeMap('homemap', RED_SEA, 5, { static: true, dragging: false, touchZoom: false, scrollWheelZoom: false, doubleClickZoom: false, boxZoom: false, keyboard: false, attributionControl: false });
  const markers = placed.map((s) => L.marker([s.lat, s.lng], { icon: pin(null), interactive: false }).addTo(map));
  if (markers.length) map.fitBounds(L.featureGroup(markers).getBounds().pad(0.6), { maxZoom: 9 });
}

// ---------- log ----------
const diveRow = (d, s) => `<li data-text="${esc([s?.name, s?.area, d.title, d.center, d.buddy, d.notes, ...(d.sightings || [])].join(' ').toLowerCase())}"><a href="#/dive/${d.id}">
  <span class="cover none">${icon('wave')}</span>
  <span class="main"><span class="t">${esc(s?.name || 'Unbekannter Platz')}</span>
  <span class="s">${fmtDate(d.date)} · ${fmt(d.maxDepth, 'm')} · ${fmt(d.duration, 'min', 0)}${d.title ? ' · ' + esc(d.title) : ''}</span></span>
  <span class="no">#${d.no ?? ''}</span></a></li>`;

async function logView() {
  const [dives, sites] = await Promise.all([db.all('dives'), db.all('sites')]);
  const siteMap = new Map(sites.map((s) => [s.id, s]));
  dives.sort(sortDives);
  let html = header('Logbuch', { action: `<a class="btn small" href="#/dive/new">${icon('plus')} Neu</a>` });
  if (!dives.length) {
    html += `<div class="empty">${icon('log', 'big-ic')}<p>Noch keine Tauchgänge geloggt.</p>
      <a class="btn primary" href="#/dive/new">Ersten Tauchgang loggen</a></div>`;
  } else {
    html += `<input type="search" id="q" class="search" placeholder="Suchen: Platz, Buddy, Sichtung …" autocomplete="off">
      <ul class="list" id="list">${dives.map((d) => diveRow(d, siteMap.get(d.siteId))).join('')}</ul>`;
  }
  $app.innerHTML = html;
  const q = qs('#q');
  if (q)
    q.addEventListener('input', () => {
      const v = q.value.trim().toLowerCase();
      $app.querySelectorAll('#list li').forEach((li) => (li.hidden = v && !li.dataset.text.includes(v)));
    });
}

// ---------- dive detail ----------
async function diveView(id) {
  const dive = await db.get('dives', id);
  if (!dive) return (location.hash = '#/log');
  const site = dive.siteId ? await db.get('sites', dive.siteId) : null;
  const used = dive.startBar && dive.endBar ? dive.startBar - dive.endBar : null;
  const row = (k, v) => (v === null || v === undefined || v === '' ? '' : `<dt>${k}</dt><dd>${v}</dd>`);
  const stars = dive.rating ? '★'.repeat(dive.rating) + '<span class="off">' + '★'.repeat(5 - dive.rating) + '</span>' : '';
  const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
  const on = await fieldVisibility();
  const tiles = [
    on('maxDepth') && `<div><b>${fmt(dive.maxDepth, '')}</b><span>m Tiefe</span></div>`,
    on('duration') && `<div><b>${fmt(dive.duration, '', 0)}</b><span>Minuten</span></div>`,
    on('waterTemp') && `<div><b>${fmt(dive.waterTemp, '', 0)}</b><span>°C Wasser</span></div>`,
    on('visibility') && `<div><b>${fmt(dive.visibility, '', 0)}</b><span>m Sicht</span></div>`,
  ].filter(Boolean);
  const details = [
    on('buddy') && row('Buddy', esc(dive.buddy)),
    on('center') && row('Tauchbasis', esc(dive.center)),
    on('training') && row('Kurs', esc(dive.training)),
    on('airTemp') && row('Lufttemperatur', dive.airTemp != null ? fmt(dive.airTemp, '°C', 0) : ''),
    on('entry') && row('Einstieg', esc(ENTRIES.find((e) => e[0] === dive.entry)?.[1] || cap(dive.entry))),
    on('current') && row('Strömung', esc(cap(dive.current))),
    on('pressure') && row('Flasche', [dive.startBar && dive.startBar + ' bar', dive.endBar && dive.endBar + ' bar'].filter(Boolean).join(' → ') + (used ? ` <span class="muted">(${used} bar)</span>` : '')),
    on('gear') && row('Ausrüstung', esc(dive.gearName)),
    on('gear') && row('Anzug', esc(dive.suit)),
    on('gear') && row('Blei', [dive.weight != null ? fmt(dive.weight, 'kg') : '', WCHECK.find((w) => w[0] === dive.weightCheck)?.[1] || ''].filter(Boolean).join(' · ')),
    on('gear') && row('Flaschengröße', [TANK_MAT.find((t) => t[0] === dive.tankMat)?.[1] || '', dive.tank != null ? fmt(dive.tank, 'l', 0) : ''].filter(Boolean).join(' · ')),
    on('gear') && row('Gas', esc(cap(dive.gas))),
    on('gear') && row('Zusatz', esc(dive.extra)),
  ].filter(Boolean).join('');

  $app.innerHTML = `
    ${header('', { back: ['#/log', 'Logbuch'], action: `<a class="btn small" href="#/dive/${id}/edit">Bearbeiten</a>` })}
    <p class="eyebrow">Tauchgang #${dive.no ?? ''}${dive.title && on('title') ? ' · ' + esc(dive.title) : ''}</p>
    <h1 class="page tight">${esc(site?.name || 'Unbekannter Platz')}</h1>
    <p class="sub">${fmtDate(dive.date, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })}${dive.time && on('time') ? ', ' + esc(dive.time) + ' Uhr' : ''}${site?.area ? ' · ' + esc(site.area) : ''}</p>
    ${stars && on('rating') ? `<p class="stars">${stars}</p>` : ''}
    ${tiles.length ? `<div class="stats4" style="grid-template-columns:repeat(${tiles.length},1fr)">${tiles.join('')}</div>` : ''}

    ${details ? `<p class="label">Details</p><dl class="kv card">${details}</dl>` : ''}

    ${dive.sightings?.length && on('sightings') ? `<p class="label">Sichtungen</p><p class="chips">${dive.sightings.map((s) => `<span>${esc(s)}</span>`).join('')}</p>` : ''}
    ${dive.notes && on('notes') ? `<p class="label">Notizen</p><p class="notes card">${esc(dive.notes)}</p>` : ''}
    ${site?.lat != null || site?.w3w ? `<p class="label">Tauchplatz</p>${site.lat != null ? '<div class="minimap" id="mini"></div>' : ''}<p class="small">${site.lat != null ? plusLink(site.lat, site.lng) : ''}${site.lat != null && site.w3w ? ' · ' : ''}${site.w3w ? w3wLink(site.w3w) : ''}</p><a class="link" href="#/site/${site.id}">Alle Tauchgänge an diesem Platz ${icon('chev')}</a>` : ''}
    <p class="danger-zone"><button class="btn ghost danger" id="del">Tauchgang löschen</button></p>
  `;

  if (site?.lat != null) {
    const map = makeMap('mini', [site.lat, site.lng], 12);
    L.marker([site.lat, site.lng], { icon: pin(null, true) }).addTo(map);
    map.dragging.disable();
  }

  qs('#del').addEventListener('click', async () => {
    if (!confirm(`Tauchgang #${dive.no} löschen?`)) return;
    await db.deleteDive(id);
    toast('Gelöscht');
    location.hash = '#/log';
  });
}

// ---------- media ----------
function drawThumb(src, w, h, max = 480, q = 0.75) {
  const s = Math.min(1, max / Math.max(w, h));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * s));
  c.height = Math.max(1, Math.round(h * s));
  c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  return new Promise((r) => c.toBlob(r, 'image/jpeg', q));
}
async function imageThumb(file, max, q) {
  try {
    const bmp = await createImageBitmap(file);
    return await drawThumb(bmp, bmp.width, bmp.height, max, q);
  } catch {
    const img = new Image();
    const u = URL.createObjectURL(file);
    try {
      img.src = u;
      await img.decode();
      return await drawThumb(img, img.naturalWidth, img.naturalHeight, max, q);
    } finally {
      URL.revokeObjectURL(u);
    }
  }
}
function openViewer(list, start, onChange, { readonly = false } = {}) {
  let i = start;
  const ov = document.createElement('div');
  ov.className = 'viewer';
  ov.innerHTML = `<div class="vbar"><button data-a="close">Schließen</button><span class="cnt"></span>
    <span>${readonly ? '' : '<button data-a="share">Teilen</button><button data-a="cover">Cover</button><button data-a="del" class="red">Löschen</button>'}</span></div>
    <div class="stage"></div>
    <button class="nav prev" data-a="prev">‹</button><button class="nav next" data-a="next">›</button>`;
  document.body.appendChild(ov);
  document.body.classList.add('noscroll');
  let url;
  let dirty = false;
  const stage = ov.querySelector('.stage');
  const show = () => {
    if (url) URL.revokeObjectURL(url);
    const m = list[i];
    url = URL.createObjectURL(m.blob);
    stage.innerHTML = m.type === 'video' ? `<video src="${url}" controls playsinline autoplay></video>` : `<img src="${url}" alt="">`;
    ov.querySelector('.cnt').textContent = list.length > 1 ? `${i + 1} / ${list.length}` : '';
    ov.querySelector('.prev').hidden = i === 0;
    ov.querySelector('.next').hidden = i === list.length - 1;
  };
  const close = () => {
    if (url) URL.revokeObjectURL(url);
    ov.remove();
    document.body.classList.remove('noscroll');
    if (dirty) onChange();
  };
  ov.addEventListener('click', async (e) => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    const m = list[i];
    if (a === 'close') close();
    if (a === 'prev' && i > 0) { i--; show(); }
    if (a === 'next' && i < list.length - 1) { i++; show(); }
    if (a === 'share') {
      const f = new File([m.blob], m.name || `divelog-${m.id}`, { type: m.mime });
      if (navigator.canShare?.({ files: [f] })) navigator.share({ files: [f] }).catch(() => {});
      else toast('Teilen wird hier nicht unterstützt');
    }
    if (a === 'cover' && m.thumb) {
      const d = await db.get('dives', m.diveId);
      d.cover = m.thumb;
      await db.put('dives', d);
      dirty = true;
      toast('Als Cover gesetzt');
    }
    if (a === 'del') {
      if (!confirm('Dieses Foto/Video löschen?')) return;
      await db.del('media', m.id);
      const d = await db.get('dives', m.diveId);
      list.splice(i, 1);
      d.cover = list.find((x) => x.thumb)?.thumb || null;
      await db.put('dives', d);
      dirty = true;
      if (!list.length) return close();
      i = Math.min(i, list.length - 1);
      show();
    }
  });
  let x0 = null;
  stage.addEventListener('touchstart', (e) => (x0 = e.touches[0].clientX), { passive: true });
  stage.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    x0 = null;
    if (Math.abs(dx) < 60 || stage.querySelector('video')) return;
    if (dx < 0 && i < list.length - 1) i++;
    else if (dx > 0 && i > 0) i--;
    show();
  });
  show();
}

// ---------- dive form ----------
const CURRENTS = [['', '–'], ['keine', 'Keine'], ['leicht', 'Leicht'], ['mittel', 'Mittel'], ['stark', 'Stark']];
const ENTRIES = [['', '–'], ...ENTRY_TYPES];
const opt = (arr, v) => arr.map(([val, label]) => `<option value="${esc(val)}" ${val === (v || '') ? 'selected' : ''}>${esc(label)}</option>`).join('');
const field = (name, label, val, attrs = '') =>
  `<label><span>${label}</span><input name="${name}" value="${esc(val ?? '')}" ${attrs}></label>`;
const numField = (name, label, val) => field(name, label, val, 'inputmode="decimal" type="text"');
const GEAR_KEYS = ['suit', 'weight', 'tank', 'gas', 'extra'];
// Pack visible inputs two per row.
const rows2 = (items) => {
  const v = items.filter(Boolean);
  let out = '';
  for (let i = 0; i < v.length; i += 2) out += v[i + 1] ? `<div class="row2">${v[i]}${v[i + 1]}</div>` : v[i];
  return out;
};

async function diveForm(id) {
  const [dives, sites, settings, on, gear] = await Promise.all([db.all('dives'), db.all('sites'), db.all('settings'), fieldVisibility(), gearProfiles()]);
  const S = Object.fromEntries(settings.map((s) => [s.key, s.value]));
  dives.sort(sortDives);
  const last = dives[0];
  const defGear = gear.list.find((g) => g.id === gear.defaultId) || gear.list[0];
  let d;
  if (id) {
    d = await db.get('dives', id);
    if (!d) return (location.hash = '#/log');
  } else {
    const maxNo = dives.reduce((m, x) => Math.max(m, x.no || 0), 0);
    d = {
      no: maxNo ? maxNo + 1 : num(S.startNo) || 1,
      date: today(),
      time: nowTime(),
      siteId: last?.siteId || '',
      buddy: S.buddy ?? last?.buddy ?? '',
      center: last?.center || '',
      entry: last?.entry || 'boot',
      startBar: 200,
      ...(defGear ? { suit: defGear.suit, weight: defGear.weight, tank: defGear.tank, gas: defGear.gas, extra: defGear.extra, gearName: defGear.name }
        : { suit: last?.suit ?? '', weight: last?.weight ?? null, tank: last?.tank ?? 12, gas: last?.gas ?? 'Luft' }),
    };
  }
  sites.sort((a, b) => a.name.localeCompare(b.name));
  const back = id ? `#/dive/${id}` : '#/log';
  const gearSummary = (x) => esc([x.suit, x.weight != null && x.weight !== '' ? x.weight + ' kg' : '', x.tank ? x.tank + ' l' : '', x.gas].filter(Boolean).join(' · '));

  const diveFields = rows2([
    on('maxDepth') && numField('maxDepth', 'Max. Tiefe (m)', d.maxDepth),
    on('duration') && numField('duration', 'Dauer (min)', d.duration),
    on('waterTemp') && numField('waterTemp', 'Wasser (°C)', d.waterTemp),
    on('airTemp') && numField('airTemp', 'Luft (°C)', d.airTemp),
    on('visibility') && numField('visibility', 'Sicht (m)', d.visibility),
    on('entry') && `<label><span>Einstieg</span><select name="entry">${opt(ENTRIES, d.entry)}</select></label>`,
    on('current') && `<label><span>Strömung</span><select name="current">${opt(CURRENTS, d.current)}</select></label>`,
  ]) + (on('pressure') ? `<div class="row2">${numField('startBar', 'Start (bar)', d.startBar)}${numField('endBar', 'Ende (bar)', d.endBar)}</div>` : '');
  const expFields = [
    on('title') && field('title', 'Titel', d.title, 'placeholder="z. B. Bootstour Vormittag"'),
    rows2([on('buddy') && field('buddy', 'Buddy', d.buddy), on('center') && field('center', 'Tauchbasis', d.center)]),
    on('training') && field('training', 'Kurs', d.training, 'placeholder="z. B. Advanced Open Water · TG 3"'),
    on('sightings') && field('sightings', 'Sichtungen, mit Komma getrennt', (d.sightings || []).join(', '), 'placeholder="Napoleon, Schildkröte, Delfine"'),
    on('rating') && `<label><span>Bewertung</span><div class="rating" id="rating">${[1, 2, 3, 4, 5].map((r) => `<button type="button" data-r="${r}" class="${r <= (d.rating || 0) ? 'on' : ''}">★</button>`).join('')}</div></label>`,
    on('notes') && `<label><span>Notizen</span><textarea name="notes" rows="4">${esc(d.notes)}</textarea></label>`,
  ].filter(Boolean).join('');

  $app.innerHTML = `
    ${header(id ? 'Bearbeiten' : 'Neuer Tauchgang', { back: [back, 'Abbrechen'] })}
    <form id="f" class="form" autocomplete="off">
      <div class="group">
        ${on('time') ? `<div class="row3">${field('no', 'Nr.', d.no, 'inputmode="numeric"')}${field('date', 'Datum', d.date, 'type="date" required')}${field('time', 'Uhrzeit', d.time, 'type="time"')}</div>`
          : `<div class="row2 nodate">${field('no', 'Nr.', d.no, 'inputmode="numeric"')}${field('date', 'Datum', d.date, 'type="date" required')}</div>`}
        <label><span>Tauchplatz</span><select name="siteId" id="siteSel">
          <option value="">Wählen …</option>
          ${sites.map((s) => `<option value="${s.id}" ${s.id === d.siteId ? 'selected' : ''}>${esc(s.name)}${s.area ? ' · ' + esc(s.area) : ''}</option>`).join('')}
          <option value="__new">+ Neuer Platz …</option></select></label>
        <div id="newSite" class="sub-block" hidden>
          <div class="row2">${field('newName', 'Name', '', 'placeholder="z. B. Elphinstone"')}${field('newArea', 'Gebiet', '', 'placeholder="z. B. Marsa Alam"')}</div>
          <div class="minimap pick" id="pickMap"></div>
          <p class="small muted"><button type="button" class="btn small" id="gps">${icon('gps')} Mein Standort</button> oder auf die Karte tippen <span id="pickInfo"></span></p>
        </div>
      </div>

      ${diveFields ? `<p class="label">Tauchgang</p><div class="group">${diveFields}</div>` : ''}
      ${expFields ? `<p class="label">Erlebnis</p><div class="group">${expFields}</div>` : ''}

      ${on('gear') ? `<p class="label">Ausrüstung</p>
      <div class="group">
        ${gear.list.length ? `<div class="chips pick-gear" id="gearPick">${gear.list.map((g) => `<button type="button" data-g="${g.id}" class="${g.name === d.gearName ? 'on' : ''}">${esc(g.name)}</button>`).join('')}</div>` : ''}
        <input type="hidden" name="gearName" value="${esc(d.gearName || '')}">
        <details ${gear.list.length ? '' : 'open'}><summary class="small" id="gearSum">${gearSummary(d) || 'Details'}</summary>
          <div class="row2">${field('suit', 'Anzug', d.suit)}${numField('weight', 'Blei (kg)', d.weight)}</div>
          <div class="row2">${numField('tank', 'Flasche (l)', d.tank)}${field('gas', 'Gas', d.gas, 'placeholder="Luft / Nitrox 32"')}</div>
          <div class="row2"><label><span>Material</span><select name="tankMat"><option value="">–</option>${TANK_MAT.map(([v, l]) => `<option value="${v}" ${d.tankMat === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label><label><span>Blei passte</span><select name="weightCheck"><option value="">–</option>${WCHECK.map(([v, l]) => `<option value="${v}" ${d.weightCheck === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>
          ${field('extra', 'Zusatz', d.extra, 'placeholder="z. B. Füßlinge, Lampe, Computer"')}
        </details>
      </div>` : ''}

      <button class="btn primary block" type="submit">Speichern</button>
    </form>`;

  let rating = d.rating || 0;
  qs('#rating')?.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    rating = +b.dataset.r === rating ? 0 : +b.dataset.r;
    qs('#rating').querySelectorAll('button').forEach((x) => x.classList.toggle('on', +x.dataset.r <= rating));
  });

  qs('#gearPick')?.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const g = gear.list.find((x) => x.id === b.dataset.g);
    const f = qs('#f');
    for (const k of GEAR_KEYS) f.elements[k].value = g[k] ?? '';
    f.elements.gearName.value = g.name;
    qs('#gearPick').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
    qs('#gearSum').textContent = gearSummary(g) || 'Details';
  });

  let pick = null, pickMap = null, pickMarker = null;
  const setPick = (ll) => {
    pick = L.latLng(ll);
    if (pickMarker) pickMarker.setLatLng(pick);
    else pickMarker = L.marker(pick, { icon: pin(null, true), draggable: true }).addTo(pickMap).on('dragend', (e) => setPick(e.target.getLatLng()));
    qs('#pickInfo').textContent = `· ${pick.lat.toFixed(5)}, ${pick.lng.toFixed(5)}`;
  };
  qs('#siteSel').addEventListener('change', (e) => {
    const show = e.target.value === '__new';
    qs('#newSite').hidden = !show;
    if (show && !pickMap) {
      pickMap = makeMap('pickMap');
      sites.filter((s) => s.lat != null).forEach((s) => L.marker([s.lat, s.lng], { icon: pin(s.name) }).addTo(pickMap));
      pickMap.on('click', (ev) => setPick(ev.latlng));
      setTimeout(() => pickMap.invalidateSize(), 50);
    }
  });
  qs('#gps').addEventListener('click', async () => {
    try {
      const ll = await locate();
      pickMap.setView(ll, 13);
      setPick(ll);
    } catch (e) { toast(e.message); }
  });

  qs('#f').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(e.target));
    let siteId = fd.siteId;
    if (siteId === '__new') {
      if (!fd.newName.trim()) return toast('Bitte einen Namen für den Platz eingeben');
      const site = { id: db.uid(), name: fd.newName.trim(), area: fd.newArea.trim(), lat: pick?.lat ?? null, lng: pick?.lng ?? null, notes: '' };
      await db.put('sites', site);
      siteId = site.id;
    }
    // Only fields shown in the form are written; hidden fields keep their old values.
    const has = (k) => k in fd;
    const txt = (k) => fd[k].trim();
    const out = { ...d, id: d.id || db.uid(), no: num(fd.no), date: fd.date, siteId: siteId || null, updatedAt: Date.now() };
    for (const k of ['maxDepth', 'duration', 'waterTemp', 'airTemp', 'visibility', 'startBar', 'endBar', 'weight', 'tank']) if (has(k)) out[k] = num(fd[k]);
    for (const k of ['time', 'entry', 'current', 'buddy', 'center', 'title', 'training', 'notes', 'suit', 'gas', 'extra', 'gearName', 'tankMat', 'weightCheck']) if (has(k)) out[k] = txt(k);
    if (has('sightings')) out.sightings = fd.sightings.split(',').map((s) => s.trim()).filter(Boolean);
    if (qs('#rating')) out.rating = rating;
    out.createdAt = out.createdAt || Date.now();
    await db.put('dives', out);
    askPersist();
    toast('Gespeichert');
    location.hash = `#/dive/${out.id}`;
  });
}

async function startWizard() {
  const [dives, sites, settings, on, gear] = await Promise.all([db.all('dives'), db.all('sites'), db.all('settings'), fieldVisibility(), gearProfiles()]);
  dives.sort(sortDives);
  const S = Object.fromEntries(settings.map((s) => [s.key, s.value]));
  return diveWizard({ db, esc, LOGO, toast, app: $app, on, gear, dives, sites, S, askPersist, makeMap, pin, L });
}

// ---------- sites ----------
async function sitesView() {
  const [sites, dives] = await Promise.all([db.all('sites'), db.all('dives')]);
  const count = {};
  const lastDate = {};
  dives.forEach((d) => {
    if (!d.siteId) return;
    count[d.siteId] = (count[d.siteId] || 0) + 1;
    if (!lastDate[d.siteId] || d.date > lastDate[d.siteId]) lastDate[d.siteId] = d.date;
  });
  sites.sort((a, b) => (count[b.id] || 0) - (count[a.id] || 0) || a.name.localeCompare(b.name));
  const placed = sites.filter((s) => s.lat != null);

  $app.innerHTML = `
    ${header('Tauchplätze', { action: `<button class="btn small" id="add">${icon('plus')} Platz</button>` })}
    <div class="bigmap"><div id="map"></div><div class="hint" id="hint" hidden>Tippe auf die Karte, um den Platz zu setzen. <a href="#/sites" id="cancel">Abbrechen</a></div></div>
    ${sites.length ? `<ul class="list sites">${sites
      .map((s) => `<li><a href="#/site/${s.id}"><span class="cover none">${icon('pin')}</span>
        <span class="main"><span class="t">${esc(s.name)}</span><span class="s">${esc(s.area || 'Ohne Gebiet')}${lastDate[s.id] ? ' · zuletzt ' + fmtDate(lastDate[s.id]) : ''}</span></span>
        <span class="no">${count[s.id] || 0}</span></a></li>`)
      .join('')}</ul>` : `<div class="empty small-empty"><p>Noch keine Plätze. Tippe auf „Platz“ oder lege beim Loggen einen neuen an.</p></div>`}`;

  const map = makeMap('map');
  const markers = placed.map((s) =>
    L.marker([s.lat, s.lng], { icon: pin(s.name) })
      .addTo(map)
      .bindPopup(`<b>${esc(s.name)}</b><br><span class="muted">${esc(s.area || '')}</span><br>${plural(count[s.id] || 0, 'Tauchgang', 'Tauchgänge')}<br><a href="#/site/${s.id}">Öffnen ›</a>`)
  );
  if (markers.length) map.fitBounds(L.featureGroup(markers).getBounds().pad(0.3), { maxZoom: 12 });
  let adding = false;
  qs('#add').addEventListener('click', () => {
    adding = true;
    qs('#hint').hidden = false;
    qs('.bigmap').scrollIntoView({ behavior: 'smooth' });
  });
  qs('#cancel').addEventListener('click', (e) => {
    e.preventDefault();
    adding = false;
    qs('#hint').hidden = true;
  });
  map.on('click', (e) => {
    if (!adding) return;
    location.hash = `#/site/new?lat=${e.latlng.lat.toFixed(6)}&lng=${e.latlng.lng.toFixed(6)}`;
  });
  setTimeout(() => map.invalidateSize(), 50);
}

async function siteView(id) {
  const site = await db.get('sites', id);
  if (!site) return (location.hash = '#/sites');
  const dives = (await db.byIndex('dives', 'siteId', id)).sort(sortDives);
  const deepest = Math.max(0, ...dives.map((d) => d.maxDepth || 0));
  $app.innerHTML = `
    ${header('', { back: ['#/sites', 'Tauchplätze'], action: `<a class="btn small" href="#/site/${id}/edit">Bearbeiten</a>` })}
    <p class="eyebrow">${esc(site.area || 'Tauchplatz')}</p>
    <h1 class="page tight">${esc(site.name)}</h1>
    ${site.lat != null ? `<p class="sub"><a class="link" href="https://maps.apple.com/?ll=${site.lat},${site.lng}&q=${encodeURIComponent(site.name)}">${site.lat.toFixed(4)}, ${site.lng.toFixed(4)} · In Karten öffnen</a></p><div class="minimap" id="mini"></div>` : '<p class="sub">Noch keine Position gesetzt.</p>'}
    ${site.lat != null || site.w3w ? `<dl class="kv card codes">${site.lat != null ? `<dt>Plus Code</dt><dd>${plusLink(site.lat, site.lng)}</dd>` : ''}${site.w3w ? `<dt>what3words</dt><dd>${w3wLink(site.w3w)}</dd>` : ''}</dl>` : ''}
    <div class="stats4 two"><div><b>${dives.length}</b><span>Tauchgänge</span></div><div><b>${deepest ? fmt(deepest, '') : '–'}</b><span>m tiefster</span></div></div>
    ${site.notes ? `<p class="label">Notizen</p><p class="notes card">${esc(site.notes)}</p>` : ''}
    <p class="label">Tauchgänge</p>
    ${dives.length ? `<ul class="list">${dives.map((d) => diveRow(d, site)).join('')}</ul>` : '<p class="muted small">Noch keine Tauchgänge an diesem Platz.</p>'}
    ${dives.length ? '' : '<p class="danger-zone"><button class="btn ghost danger" id="del">Platz löschen</button></p>'}`;
  if (site.lat != null) {
    const map = makeMap('mini', [site.lat, site.lng], 12);
    L.marker([site.lat, site.lng], { icon: pin(null, true) }).addTo(map);
  }
  qs('#del')?.addEventListener('click', async () => {
    if (!confirm(`Platz „${site.name}“ löschen?`)) return;
    await db.del('sites', id);
    location.hash = '#/sites';
  });
}

async function siteForm(id) {
  const p = params();
  const site = id ? await db.get('sites', id) : { name: '', area: '', notes: '', lat: num(p.get('lat')), lng: num(p.get('lng')) };
  if (!site) return (location.hash = '#/sites');
  const others = (await db.all('sites')).filter((s) => s.id !== id && s.lat != null);
  $app.innerHTML = `
    ${header(id ? 'Platz bearbeiten' : 'Neuer Platz', { back: [id ? `#/site/${id}` : '#/sites', 'Abbrechen'] })}
    <form id="f" class="form" autocomplete="off">
      <div class="group">
        <label><span>Name</span><input name="name" required value="${esc(site.name)}" placeholder="z. B. Abu Dabbab"></label>
        <label><span>Gebiet</span><input name="area" value="${esc(site.area)}" placeholder="z. B. Marsa Alam"></label>
        <label><span>what3words-Adresse</span><input name="w3w" value="${site.w3w ? '///' + esc(site.w3w) : ''}" placeholder="///wort.wort.wort" autocapitalize="off" autocorrect="off" spellcheck="false"></label>
        <p class="small muted">Die drei Wörter findest du in der what3words-App. Sie werden hier gespeichert und öffnen den Platz in what3words.</p>
      </div>
      <p class="label">Position</p>
      <div class="minimap pick" id="pickMap"></div>
      <p class="small muted"><button type="button" class="btn small" id="gps">${icon('gps')} Mein Standort</button> Auf die Karte tippen oder den Pin ziehen <span id="info"></span></p>
      <div class="group"><label><span>Plus Code</span><input name="plus" id="plus" value="${site.lat != null ? plus.encode(site.lat, site.lng) : ''}" placeholder="z. B. 7GRMXWR3+6C" autocapitalize="characters" autocorrect="off" spellcheck="false"></label>
      <p class="small muted">Wird aus dem Pin berechnet, auch offline. Du kannst auch einen Plus Code eingeben, dann springt der Pin dorthin.</p></div>
      <div class="group"><label><span>Notizen</span><textarea name="notes" rows="3" placeholder="Einstieg, Riff, Besonderheiten">${esc(site.notes)}</textarea></label></div>
      <button class="btn primary block" type="submit">Speichern</button>
    </form>`;
  let ll = site.lat != null ? L.latLng(site.lat, site.lng) : null;
  const map = makeMap('pickMap', ll || RED_SEA, ll ? 13 : 6);
  others.forEach((s) => L.marker([s.lat, s.lng], { icon: pin(s.name) }).addTo(map));
  let marker = null;
  const set = (x) => {
    ll = L.latLng(x);
    if (marker) marker.setLatLng(ll);
    else marker = L.marker(ll, { icon: pin(null, true), draggable: true }).addTo(map).on('dragend', (e) => set(e.target.getLatLng()));
    qs('#info').textContent = `· ${ll.lat.toFixed(5)}, ${ll.lng.toFixed(5)}`;
    if (!fromPlus) qs('#plus').value = plus.encode(ll.lat, ll.lng);
  };
  let fromPlus = false;
  qs('#plus').addEventListener('input', (e) => {
    const p = plus.decode(e.target.value);
    if (!p) return;
    fromPlus = true;
    set(p);
    fromPlus = false;
    map.setView(p, 15);
  });
  if (ll) set(ll);
  map.on('click', (e) => set(e.latlng));
  qs('#gps').addEventListener('click', async () => {
    try {
      const x = await locate();
      map.setView(x, 14);
      set(x);
    } catch (e) { toast(e.message); }
  });
  qs('#f').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(e.target));
    const w3w = normW3w(fd.w3w);
    if (w3w && !W3W_RE.test(w3w)) return toast('what3words bitte als ///wort.wort.wort eingeben');
    const out = { ...site, id: site.id || db.uid(), name: fd.name.trim(), area: fd.area.trim(), w3w, notes: fd.notes.trim(), lat: ll?.lat ?? null, lng: ll?.lng ?? null };
    await db.put('sites', out);
    toast('Gespeichert');
    location.hash = `#/site/${out.id}`;
  });
}

// ---------- certifications (Brevets) ----------
const AGENCIES = ['PADI', 'SSI', 'CMAS', 'VDST', 'NAUI', 'SDI / TDI', 'RAID', 'BSAC', 'GUE', 'Andere'];
const LEVELS = [
  'Open Water Diver', 'Advanced Open Water Diver', 'Rescue Diver', 'Divemaster', 'Instructor',
  'CMAS * (Bronze)', 'CMAS ** (Silber)', 'CMAS *** (Gold)',
  'Enriched Air Nitrox', 'Deep Diver', 'Wreck Diver', 'Night Diver', 'Drift Diver',
  'Peak Performance Buoyancy', 'Underwater Photographer', 'Emergency First Response', 'Perfect Buoyancy',
];

async function certCard(c, owner, big = false) {
  return `<div class="cert ${big ? 'big' : ''}">
    <div class="cert-top"><span class="agency">${esc(c.agency || 'Brevet')}</span>${icon('wave', 'cert-wave')}</div>
    <div class="cert-level">${esc(c.level || '')}</div>
    <div class="cert-bottom">
      <div><span>Taucher</span><b>${esc(c.holder || owner || '–')}</b></div>
      <div><span>Nr.</span><b>${esc(c.number || '–')}</b></div>
      <div><span>Datum</span><b>${c.date ? fmtDate(c.date) : '–'}</b></div>
    </div>
  </div>`;
}

async function certsView() {
  const [certs, owner] = await Promise.all([db.all('certs'), db.getSetting('owner', '')]);
  certs.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const cards = await Promise.all(certs.map((c) => certCard(c, owner)));
  $app.innerHTML = `
    ${header('Brevets', { action: `<a class="btn small" href="#/cert/new">${icon('plus')} Neu</a>` })}
    ${certs.length ? `<p class="sub">Tippe auf ein Brevet, um es an der Tauchbasis vorzuzeigen.</p>
      <div class="certs">${certs.map((c, i) => `<a href="#/cert/${c.id}">${cards[i]}</a>`).join('')}</div>`
      : `<div class="empty">${icon('card', 'big-ic')}<p>Hinterlege hier eure Tauchscheine, damit ihr sie an der Basis immer dabei habt.</p>
        <a class="btn primary" href="#/cert/new">Brevet hinzufügen</a></div>`}`;
}

async function certView(id) {
  const [c, owner] = await Promise.all([db.get('certs', id), db.getSetting('owner', '')]);
  if (!c) return (location.hash = '#/certs');
  const photos = [c.front && { blob: c.front, type: 'image' }, c.back && { blob: c.back, type: 'image' }].filter(Boolean);
  const row = (k, v) => (v ? `<dt>${k}</dt><dd>${v}</dd>` : '');
  $app.innerHTML = `
    ${header('', { back: ['#/certs', 'Brevets'], action: `<a class="btn small" href="#/cert/${id}/edit">Bearbeiten</a>` })}
    ${await certCard(c, owner, true)}
    ${photos.length ? `<p class="label">Fotos der Karte</p><div class="cert-photos">${photos.map((p, i) => `<button data-i="${i}"><img src="${blobUrl(p.blob)}" alt=""><span>${i === 0 && c.front ? 'Vorderseite' : 'Rückseite'}</span></button>`).join('')}</div>` : ''}
    <p class="label">Details</p>
    <dl class="kv card">
      ${row('Organisation', esc(c.agency))}
      ${row('Stufe', esc(c.level))}
      ${row('Brevet-Nr.', esc(c.number))}
      ${row('Datum', c.date ? fmtDate(c.date) : '')}
      ${row('Tauchlehrer', esc(c.instructor))}
      ${row('Tauchbasis', esc(c.center))}
      ${row('Notizen', esc(c.notes))}
    </dl>
    <p class="danger-zone"><button class="btn ghost danger" id="del">Brevet löschen</button></p>`;
  qs('.cert-photos')?.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) openViewer(photos, +b.dataset.i, () => {}, { readonly: true });
  });
  qs('#del').addEventListener('click', async () => {
    if (!confirm('Dieses Brevet löschen?')) return;
    await db.del('certs', id);
    location.hash = '#/certs';
  });
}

async function certForm(id) {
  const owner = await db.getSetting('owner', '');
  const c = id ? await db.get('certs', id) : { agency: 'PADI', holder: owner };
  if (!c) return (location.hash = '#/certs');
  const photos = { front: c.front || null, back: c.back || null };
  const photoSlot = (k, label) => `<label class="photo-slot" id="slot-${k}">
      <input type="file" accept="image/*" data-k="${k}" hidden>
      ${photos[k] ? `<img src="${blobUrl(photos[k])}" alt="">` : `${icon('plus')}`}<span>${label}</span></label>`;
  $app.innerHTML = `
    ${header(id ? 'Brevet bearbeiten' : 'Neues Brevet', { back: [id ? `#/cert/${id}` : '#/certs', 'Abbrechen'] })}
    <form id="f" class="form" autocomplete="off">
      <div class="group">
        <div class="row2">
          <label><span>Organisation</span><select name="agency">${AGENCIES.map((a) => `<option ${a === c.agency ? 'selected' : ''}>${a}</option>`).join('')}</select></label>
          ${field('date', 'Datum', c.date, 'type="date"')}
        </div>
        ${field('level', 'Stufe', c.level, 'list="levels" required placeholder="z. B. Advanced Open Water Diver"')}
        <datalist id="levels">${LEVELS.map((l) => `<option value="${esc(l)}">`).join('')}</datalist>
        <div class="row2">${field('number', 'Brevet-Nr.', c.number)}${field('holder', 'Name auf der Karte', c.holder)}</div>
      </div>
      <p class="label">Optional</p>
      <div class="group">
        <div class="row2">${field('instructor', 'Tauchlehrer', c.instructor)}${field('center', 'Tauchbasis', c.center)}</div>
        <label><span>Notizen</span><textarea name="notes" rows="2">${esc(c.notes)}</textarea></label>
      </div>
      <p class="label">Fotos der Karte</p>
      <div class="cert-photos">${photoSlot('front', 'Vorderseite')}${photoSlot('back', 'Rückseite')}</div>
      <button class="btn primary block" type="submit">Speichern</button>
    </form>`;
  $app.querySelectorAll('.photo-slot input').forEach((inp) =>
    inp.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const k = e.target.dataset.k;
      photos[k] = await imageThumb(file, 1600, 0.85);
      const slot = qs(`#slot-${k}`);
      slot.querySelector('img, svg')?.remove();
      slot.insertAdjacentHTML('afterbegin', `<img src="${blobUrl(photos[k])}" alt="">`);
    })
  );
  qs('#f').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(e.target));
    const out = { ...c, id: c.id || db.uid(), ...Object.fromEntries(Object.entries(fd).map(([k, v]) => [k, v.trim()])), front: photos.front, back: photos.back, updatedAt: Date.now() };
    await db.put('certs', out);
    askPersist();
    toast('Gespeichert');
    location.hash = `#/cert/${out.id}`;
  });
}

// ---------- stats ----------
// ---------- basic diver knowledge ----------
const rich = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const CHECK_KEY = 'buddyCheck';
const CHECK_TTL = 3 * 3600 * 1000; // ticks reset themselves after 3 hours
const loadCheck = () => {
  try {
    const c = JSON.parse(localStorage.getItem(CHECK_KEY) || '{}');
    return c.t && Date.now() - c.t < CHECK_TTL ? new Set(c.ids) : new Set();
  } catch { return new Set(); }
};
const saveCheck = (set) => localStorage.setItem(CHECK_KEY, JSON.stringify({ ids: [...set], t: Date.now() }));

const svgIc = (paths) => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
const SHORT = { equalize: 'Druck&shy;ausgleich', after: 'Nach dem Tauchen' };

function learnView() {
  const all = BUDDY_CHECK.flatMap((g) => g.items.map((i) => i[0]));
  const n = loadCheck().size;
  const tile = (href, ic, title, sub = '') => `<a class="ltile" href="${href}">${svgIc(ic)}<b>${title}</b>${sub ? `<span>${sub}</span>` : ''}</a>`;
  $app.innerHTML = `
    ${header('Wissen')}
    <div class="ltiles">
      ${tile('#/learn/buddy', BUDDY_IC, 'Buddy-Check', `${n} / ${all.length}`)}
      ${tile('#/learn/gear', GEAR_IC, 'Ausrüstung', 'DE · EN')}
      ${TOPICS.map((t) => tile(`#/learn/${t.id}`, t.ic, SHORT[t.id] || esc(t.title))).join('')}
    </div>
    <p class="muted small learn-foot">${esc(DISCLAIMER)}</p>`;
}

function learnTopic(id) {
  if (id === 'buddy') return buddyCheckView();
  if (id === 'gear') return gearInfoView();
  const t = TOPICS.find((x) => x.id === id);
  if (!t) return (location.hash = '#/learn');
  $app.innerHTML = `
    ${header(esc(t.title), { back: ['#/learn', 'Wissen'] })}
    <p class="sub">${esc(t.teaser)}</p>
    <div class="card"><dl class="facts">${t.body.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${rich(v)}</dd>`).join('')}</dl></div>
    ${t.note ? `<p class="muted small">${esc(t.note)}</p>` : ''}`;
}

function gearInfoView() {
  const list = (rows) => `<ol class="gear-list">${rows.map(([n, de, en, txt]) => `<li><i>${n}</i><div><b>${esc(de)}</b><span class="en">${esc(en)}</span><p>${esc(txt)}</p></div></li>`).join('')}</ol>`;
  $app.innerHTML = `
    ${header('Ausrüstung', { back: ['#/learn', 'Wissen'] })}
    <p class="sub">Die Klassiker auf Deutsch und Englisch.</p>
    <p class="label">Tauchgerät · Scuba Unit</p>
    <div class="card gear-pic">${GEAR_UNIT_SVG}</div>
    ${list(GEAR_UNIT)}
    <p class="label">Grundausrüstung · Basic Gear</p>
    <div class="card gear-pic">${GEAR_BASIC_SVG}</div>
    ${list(GEAR_BASIC)}`;
}

function buddyCheckView() {
  const all = BUDDY_CHECK.flatMap((g) => g.items.map((i) => i[0]));
  const done = loadCheck();
  $app.innerHTML = `
    ${header('Buddy-Check', { back: ['#/learn', 'Wissen'] })}
    <section class="card check">
      <div class="check-head"><div><b>B-W-R-A-F</b><span id="ckcount"></span></div>
        <button class="btn small" id="ckreset">Zurücksetzen</button></div>
      <div class="quiz-prog"><i id="ckbar"></i></div>
      ${BUDDY_CHECK.map((g) => `
        <div class="check-group"><p><i>${g.k}</i>${esc(g.title)}</p>
        ${g.items.map(([id, t]) => `<label class="tick"><input type="checkbox" data-id="${id}" ${done.has(id) ? 'checked' : ''}><span></span>${esc(t)}</label>`).join('')}
        </div>`).join('')}
      <p class="muted small check-foot" id="ckfoot"></p>
    </section>`;

  const boxes = [...$app.querySelectorAll('.check input')];
  const paint = () => {
    const n = boxes.filter((b) => b.checked).length;
    $app.querySelector('#ckcount').textContent = `${n} von ${all.length}`;
    $app.querySelector('#ckbar').style.width = `${(n / all.length) * 100}%`;
    $app.querySelector('#ckfoot').textContent = n === all.length ? 'Alles geprüft. Schönen Tauchgang!' : 'Setzt sich nach 3 Stunden von selbst zurück.';
  };
  boxes.forEach((b) => b.addEventListener('change', () => {
    saveCheck(new Set(boxes.filter((x) => x.checked).map((x) => x.dataset.id)));
    paint();
  }));
  $app.querySelector('#ckreset').onclick = () => {
    boxes.forEach((b) => (b.checked = false));
    localStorage.removeItem(CHECK_KEY);
    paint();
  };
  paint();
}

async function statsView() {
  const [dives, sites] = await Promise.all([db.all('dives'), db.all('sites')]);
  const siteMap = new Map(sites.map((s) => [s.id, s]));
  const vals = (k) => dives.map((d) => d[k]).filter((v) => v !== null && v !== undefined);
  const maxBy = (k) => dives.reduce((a, b) => ((b[k] ?? -Infinity) > (a?.[k] ?? -Infinity) ? b : a), null);
  const minBy = (k) => dives.reduce((a, b) => (b[k] != null && (a?.[k] == null || b[k] < a[k]) ? b : a), null);
  const sum = (a) => a.reduce((s, x) => s + x, 0);
  const avg = (a) => (a.length ? sum(a) / a.length : null);
  const link = (d, v) => (d ? `<a class="link" href="#/dive/${d.id}">${v}</a> <span class="muted">#${d.no ?? ''}</span>` : '–');
  const bars = (entries) => {
    const max = Math.max(1, ...entries.map((e) => e[1]));
    return `<div class="card bars">${entries.map(([k, v]) => `<div class="barrow"><span class="k">${esc(k)}</span><span class="b"><i style="width:${(v / max) * 100}%"></i></span><span class="v">${v}</span></div>`).join('')}</div>`;
  };
  const top = (arr, n = 6) => Object.entries(arr.reduce((m, k) => ((m[k] = (m[k] || 0) + 1), m), {})).sort((a, b) => b[1] - a[1]).slice(0, n);
  const cap = (s) => s[0].toUpperCase() + s.slice(1);

  const deep = maxBy('maxDepth'), long = maxBy('duration'), cold = minBy('waterTemp'), warm = maxBy('waterTemp');
  const time = sum(vals('duration'));
  $app.innerHTML = `
    ${header('Statistik', { back: ['#/', 'Basis'] })}
    ${!dives.length ? '<p class="muted">Noch keine Daten. Logge deinen ersten Tauchgang.</p>' : `
    <div class="stats4 three">
      <div><b>${dives.length}</b><span>Tauchgänge</span></div>
      <div><b>${hours(time)}</b><span>Stunden</span></div>
      <div><b>${new Set(dives.map((d) => d.siteId).filter(Boolean)).size}</b><span>Plätze</span></div>
    </div>
    <p class="label">Rekorde</p>
    <dl class="kv card">
      <dt>Tiefster</dt><dd>${link(deep, fmt(deep?.maxDepth, 'm'))}</dd>
      <dt>Längster</dt><dd>${link(long, fmt(long?.duration, 'min', 0))}</dd>
      <dt>Kältester</dt><dd>${link(cold, fmt(cold?.waterTemp, '°C', 0))}</dd>
      <dt>Wärmster</dt><dd>${link(warm, fmt(warm?.waterTemp, '°C', 0))}</dd>
      <dt>Ø Tiefe</dt><dd>${fmt(avg(vals('maxDepth')), 'm')}</dd>
      <dt>Ø Dauer</dt><dd>${fmt(avg(vals('duration')), 'min', 0)}</dd>
    </dl>
    <p class="label">Pro Jahr</p>${bars(top(dives.map((d) => (d.date || '').slice(0, 4)), 20).sort((a, b) => b[0].localeCompare(a[0])))}
    <p class="label">Top-Plätze</p>${bars(top(dives.filter((d) => d.siteId).map((d) => siteMap.get(d.siteId)?.name || '?')))}
    ${dives.some((d) => d.sightings?.length) ? `<p class="label">Sichtungen</p>${bars(top(dives.flatMap((d) => (d.sightings || []).map((s) => cap(s.toLowerCase()))), 10))}` : ''}
    ${dives.some((d) => d.buddy) ? `<p class="label">Buddies</p>${bars(top(dives.filter((d) => d.buddy).map((d) => d.buddy)))}` : ''}
    `}`;
}

// ---------- field settings ----------
async function fieldsView() {
  const hidden = new Set(await db.getSetting('hiddenFields', []));
  $app.innerHTML = `
    ${header('Felder im Logbuch', { back: ['#/setup', 'Einstellungen'] })}
    <p class="sub">Schalte aus, was ihr nicht braucht. Ausgeblendete Felder verschwinden aus dem Formular und der Ansicht, die Daten bleiben gespeichert.</p>
    <div class="card toggles">${FIELDS.map(([k, label]) => `<label class="toggle"><span>${label}</span><input type="checkbox" data-k="${k}" ${hidden.has(k) ? '' : 'checked'}><i></i></label>`).join('')}</div>`;
  $app.querySelector('.toggles').addEventListener('change', async (e) => {
    const k = e.target.dataset.k;
    if (e.target.checked) hidden.delete(k);
    else hidden.add(k);
    await db.setSetting('hiddenFields', [...hidden]);
  });
}

// ---------- gear profiles ----------
async function gearListView() {
  const gear = await gearProfiles();
  const sum = (g) => esc([g.suit, g.weight != null && g.weight !== '' ? g.weight + ' kg Blei' : '', g.tank ? g.tank + ' l' : '', g.gas, g.extra].filter(Boolean).join(' · '));
  $app.innerHTML = `
    ${header('Ausrüstungsprofile', { back: ['#/setup', 'Einstellungen'], action: `<a class="btn small" href="#/gear/new">${icon('plus')} Neu</a>` })}
    <p class="sub">Lege eure typischen Ausrüstungen an, zum Beispiel „Ägypten Shorty“ oder „See 7 mm“. Beim Loggen wählst du sie mit einem Tipp aus, das Standardprofil ist schon vorausgefüllt.</p>
    ${gear.list.length ? `<div class="card menu">${gear.list.map((g) => `<a href="#/gear/${g.id}">${icon('gear')}<span><b>${esc(g.name)}${g.id === gear.defaultId ? ' <em class="badge-std">Standard</em>' : ''}</b><small>${sum(g) || 'Keine Angaben'}</small></span>${icon('chev', 'chev')}</a>`).join('')}</div>`
      : `<div class="empty">${icon('gear', 'big-ic')}<p>Noch keine Profile.</p><a class="btn primary" href="#/gear/new">Erstes Profil anlegen</a></div>`}`;
}

async function gearForm(id) {
  const gear = await gearProfiles();
  const g = id === 'new' ? { name: '', suit: '', weight: null, tank: 12, gas: 'Luft', extra: '' } : gear.list.find((x) => x.id === id);
  if (!g) return (location.hash = '#/gear');
  const isDefault = g.id && g.id === gear.defaultId;
  $app.innerHTML = `
    ${header(id === 'new' ? 'Neues Profil' : 'Profil bearbeiten', { back: ['#/gear', 'Abbrechen'] })}
    <form id="f" class="form" autocomplete="off">
      <div class="group">
        ${field('name', 'Name', g.name, 'required placeholder="z. B. Ägypten Shorty"')}
        <div class="row2">${field('suit', 'Anzug', g.suit, 'placeholder="Shorty / 5 mm lang"')}${numField('weight', 'Blei (kg)', g.weight)}</div>
        <div class="row2">${numField('tank', 'Flasche (l)', g.tank)}${field('gas', 'Gas', g.gas, 'placeholder="Luft / Nitrox 32"')}</div>
        ${field('extra', 'Zusatz', g.extra, 'placeholder="z. B. Füßlinge, Lampe, Computer"')}
      </div>
      <div class="card toggles"><label class="toggle"><span>Als Standard verwenden</span><input type="checkbox" name="isDefault" ${isDefault || !gear.list.length ? 'checked' : ''}><i></i></label></div>
      <button class="btn primary block" type="submit">Speichern</button>
    </form>
    ${id !== 'new' ? '<p class="danger-zone"><button class="btn ghost danger" id="del">Profil löschen</button></p>' : ''}`;
  qs('#f').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(e.target));
    const out = { id: g.id || db.uid(), name: fd.name.trim(), suit: fd.suit.trim(), weight: num(fd.weight), tank: num(fd.tank), gas: fd.gas.trim(), extra: fd.extra.trim() };
    const list = g.id ? gear.list.map((x) => (x.id === g.id ? out : x)) : [...gear.list, out];
    await db.setSetting('gearProfiles', list);
    if (fd.isDefault) await db.setSetting('defaultGear', out.id);
    else if (isDefault) await db.setSetting('defaultGear', null);
    toast('Gespeichert');
    location.hash = '#/gear';
  });
  qs('#del')?.addEventListener('click', async () => {
    if (!confirm(`Profil „${g.name}“ löschen? Bereits geloggte Tauchgänge behalten ihre Angaben.`)) return;
    await db.setSetting('gearProfiles', gear.list.filter((x) => x.id !== g.id));
    if (isDefault) await db.setSetting('defaultGear', null);
    location.hash = '#/gear';
  });
}

// ---------- setup ----------
async function setupView() {
  const settings = Object.fromEntries((await db.all('settings')).map((s) => [s.key, s.value]));
  const est = await navigator.storage?.estimate?.().catch(() => null);
  const persisted = await navigator.storage?.persisted?.().catch(() => false);
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const mb = (b) => (b / 1024 / 1024).toLocaleString('de-DE', { maximumFractionDigits: 0 }) + ' MB';
  const f = (k, label, ph = '', attrs = '') =>
    `<label><span>${label}</span><input name="${k}" value="${esc(settings[k] ?? '')}" placeholder="${ph}" ${attrs}></label>`;
  const gear = await gearProfiles();
  const hiddenCount = (settings.hiddenFields || []).length;
  const allDives = await db.all('dives');
  const noBuddy = allDives.filter((d) => !d.buddy).length;
  const lastBackup = +localStorage.getItem('lastBackup') || 0;
  const days = lastBackup ? Math.floor((Date.now() - lastBackup) / 864e5) : null;
  const buddyName = settings.buddy || 'Buddy';
  $app.innerHTML = `
    ${header('Einstellungen', { back: ['#/', 'Basis'] })}
    ${standalone ? '' : `<div class="callout">In Safari auf <b>Teilen</b> und dann <b>Zum Home-Bildschirm</b> tippen. Dann läuft Schildi als App im Vollbild, und eure Daten bleiben dauerhaft gespeichert.</div>`}
    <form id="f" class="form" autocomplete="off">
      <p class="label">Profil</p>
      <div class="group">
        <div class="row2">${f('owner', 'Dein Name', 'Oli')}${f('buddy', 'Standard-Buddy', '')}</div>
        <p class="small muted">Der Standard-Buddy wird bei jedem neuen Tauchgang automatisch eingetragen.${noBuddy && settings.buddy ? ` <button type="button" class="link" id="fillBuddy">Auch bei ${plural(noBuddy, 'älterem Tauchgang', 'älteren Tauchgängen')} ohne Buddy eintragen</button>` : ''}</p>
        ${f('startNo', 'Nummer des ersten Tauchgangs', '1', 'inputmode="numeric"')}
        <p class="small muted">Falls ihr schon Tauchgänge im alten Logbuch habt, tragt hier die nächste Nummer ein.</p>
      </div>
      <button class="btn primary block" type="submit">Speichern</button>
    </form>
    <p class="label">Logbuch anpassen</p>
    <div class="card menu">
      <a href="#/fields">${icon('log')}<span><b>Felder im Logbuch</b><small>${hiddenCount ? `${hiddenCount} ausgeblendet` : 'Alle sichtbar'}</small></span>${icon('chev', 'chev')}</a>
      <a href="#/gear">${icon('gear')}<span><b>Ausrüstungsprofile</b><small>${gear.list.length ? plural(gear.list.length, 'Profil', 'Profile') : 'Noch keins'}</small></span>${icon('chev', 'chev')}</a>
    </div>
    <p class="label">Backup</p>
    <dl class="kv card">
      <dt>Letztes Backup</dt><dd>${days === null ? 'Noch keins' : days === 0 ? 'Heute' : days === 1 ? 'Gestern' : `vor ${days} Tagen`}</dd>
      <dt>Belegt</dt><dd>${est ? mb(est.usage || 0) : '–'}</dd>
    </dl>
    <p class="small muted">Eine Datei mit allen Tauchgängen, Plätzen, Brevets und Einstellungen. Wo du sie speicherst, wählst du selbst, zum Beispiel „In Dateien sichern“ und dann iCloud Drive.</p>
    <div class="btnrow">
      <button class="btn small primary" id="exp" disabled>Backup speichern</button>
      <label class="btn small">Backup laden<input type="file" id="imp" accept=".json,.txt,.zip,application/json,text/plain,application/zip" hidden></label>
    </div>
    <p class="label">Mit ${esc(buddyName)} teilen</p>
    <p class="small muted">Schickt eure Tauchgänge an ${esc(buddyName)}, zum Beispiel per AirDrop oder WhatsApp. ${esc(buddyName)} tippt in Schildi auf „Backup laden“. Dann kommen nur Tauchgänge dazu, die noch fehlen, mit dir als Buddy. Einstellungen und Brevets bleiben unberührt.</p>
    <div class="btnrow">
      <button class="btn small" id="expBuddy" disabled>Tauchgänge an ${esc(buddyName)} schicken</button>
    </div>
    <p class="small" id="bstatus"></p>
    <p class="small muted center">Schildi v${VERSION} · Open Source · Daten bleiben lokal</p>`;

  qs('#f').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(e.target));
    for (const [k, v] of Object.entries(fd)) {
      const val = k === 'startNo' ? num(v) : v.trim();
      if (val === null || val === '') await db.del('settings', k);
      else await db.setSetting(k, val);
    }
    await db.del('settings', 'buddyAuto');
    toast('Gespeichert');
  });
  const status = qs('#bstatus');
  // Build both files right away, so a single tap can open the share sheet (iOS needs a direct tap).
  const files = {};
  const ready = (key, btn) => buildBackup(key === 'buddy').then((f) => { files[key] = f; qs(btn).disabled = false; })
    .catch((err) => (status.textContent = err.message));
  ready('full', '#exp');
  ready('buddy', '#expBuddy');
  qs('#exp').addEventListener('click', () => shareFile(files.full, true));
  qs('#expBuddy').addEventListener('click', () => shareFile(files.buddy, false));
  qs('#fillBuddy')?.addEventListener('click', async () => {
    if (!confirm(`Bei ${noBuddy} Tauchgängen ohne Buddy „${settings.buddy}“ eintragen?`)) return;
    for (const d of allDives.filter((x) => !x.buddy)) await db.put('dives', { ...d, buddy: settings.buddy });
    toast('Eingetragen');
    setupView();
  });
  qs('#imp').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!confirm('Datei einlesen? Vorhandene Einträge bleiben erhalten.')) return;
    try {
      await importBackup(file, status);
      toast('Backup geladen');
      setTimeout(() => (location.hash = '#/'), 600);
    } catch (err) {
      status.innerHTML = `<span class="red">${esc(err.message)}</span>`;
    }
  });
}

// ---------- backup ----------
// Format 3: one JSON file. Brevet photos are embedded as data URLs; dive photos and videos are not part of the app.
const blobToDataUrl = (blob) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(blob); });
const dataUrlToBlob = async (u) => (u ? (await fetch(u)).blob() : null);

async function buildBackup(forBuddy) {
  let [dives, sites, settings, certs] = await Promise.all(['dives', 'sites', 'settings', 'certs'].map(db.all));
  const owner = settings.find((x) => x.key === 'owner')?.value || '';
  if (forBuddy && !owner) throw new Error('Trag oben zuerst deinen Namen ein und speichere, dann weiß dein Buddy, von wem die Tauchgänge kommen.');
  dives = dives.map(({ cover, ...d }) => (forBuddy ? { ...d, buddy: owner } : d));
  const certData = forBuddy ? [] : await Promise.all(certs.map(async ({ front, back, ...c }) => ({
    ...c, front: front ? await blobToDataUrl(front) : null, back: back ? await blobToDataUrl(back) : null,
  })));
  const data = { app: 'divelog', format: 3, kind: forBuddy ? 'buddy' : 'backup', from: owner, version: VERSION,
    exportedAt: new Date().toISOString(), dives, sites, settings: forBuddy ? [] : settings, certs: certData };
  const slug = (owner || 'buddy').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const name = forBuddy ? `schildi-tauchgaenge-von-${slug}-${today()}.json` : `schildi-backup-${today()}.json`;
  const text = JSON.stringify(data);
  let file = new File([text], name, { type: 'application/json' });
  if (navigator.canShare && !navigator.canShare({ files: [file] })) file = new File([text], name, { type: 'text/plain' });
  return file;
}

async function shareFile(file, isBackup) {
  if (!file) return;
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
    } catch (e) {
      if (e.name === 'AbortError') return;
      toast('Teilen hat nicht geklappt');
      return;
    }
  } else {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }
  if (isBackup) {
    localStorage.setItem('lastBackup', Date.now());
    toast('Backup gespeichert');
  }
}

async function readBackupFile(file) {
  const head = new Uint8Array(await file.slice(0, 2).arrayBuffer());
  if (head[0] === 0x50 && head[1] === 0x4b) {
    // Older ZIP backups (v0.1 to v0.12): read the JSON and brevet photos, skip dive media.
    const entries = await readZip(file);
    const jsonBlob = entries.get('divelog.json');
    if (!jsonBlob) throw new Error('divelog.json fehlt im Backup');
    const data = JSON.parse(await jsonBlob.text());
    const img = async (n) => (n && entries.get(n) ? blobToDataUrl(new Blob([entries.get(n)], { type: 'image/jpeg' })) : null);
    data.certs = await Promise.all((data.certs || []).map(async ({ frontFile, backFile, ...c }) => ({ ...c, front: await img(frontFile), back: await img(backFile) })));
    return data;
  }
  try {
    return JSON.parse(await file.text());
  } catch {
    throw new Error('Diese Datei ist kein Schildi-Backup');
  }
}

async function importBackup(file, status) {
  status.textContent = 'Lese Datei …';
  const data = await readBackupFile(file);
  if (data.app !== 'divelog') throw new Error('Diese Datei ist kein Schildi-Backup');
  if (data.kind === 'buddy') return importFromBuddy(data, status);
  for (const x of data.sites || []) await db.put('sites', x);
  for (const x of data.settings || []) await db.put('settings', x);
  for (const c of data.certs || []) await db.put('certs', { ...c, front: await dataUrlToBlob(c.front), back: await dataUrlToBlob(c.back) });
  for (const d of data.dives || []) await db.put('dives', d);
  await askPersist();
  status.textContent = `${(data.dives || []).length} Tauchgänge und ${(data.certs || []).length} Brevets geladen`;
}

// Buddy share: add only what is missing, never touch settings or certs.
async function importFromBuddy(data, status) {
  const have = new Set((await db.all('dives')).map((d) => d.id));
  const haveSites = new Set((await db.all('sites')).map((x) => x.id));
  const fresh = (data.dives || []).filter((d) => !have.has(d.id));
  for (const site of data.sites || []) if (!haveSites.has(site.id)) await db.put('sites', site);
  for (const d of fresh) await db.put('dives', d);
  // The sender becomes the default buddy here, unless one was chosen by hand.
  if (data.from && (await db.getSetting('buddyAuto', false))) {
    await db.setSetting('buddy', data.from);
    await db.del('settings', 'buddyAuto');
  }
  await askPersist();
  const skipped = (data.dives || []).length - fresh.length;
  status.textContent = `${plural(fresh.length, 'neuer Tauchgang', 'neue Tauchgänge')} von ${data.from || 'deinem Buddy'}${skipped ? `, ${skipped} schon vorhanden` : ''}`;
}

// ---------- boot ----------
if ('serviceWorker' in navigator) {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('./sw.js').then((reg) => {
    // Look for a new version whenever the app comes back to the foreground.
    document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && reg.update().catch(() => {}));
  }).catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController) return;
    const bar = document.getElementById('update');
    bar.hidden = false;
    bar.onclick = () => location.reload();
  });
}
// One-time defaults: Oli and Franzi always dive together.
async function initDefaults() {
  if (await db.getSetting('buddyInit', false)) return;
  if (!(await db.getSetting('buddy', ''))) {
    await db.setSetting('buddy', 'Franzi');
    await db.setSetting('buddyAuto', true);
  }
  await db.setSetting('buddyInit', true);
}
await initDefaults().catch(() => {});
route();
startSchildi(LOGO, VERSION, !!navigator.serviceWorker?.controller);
