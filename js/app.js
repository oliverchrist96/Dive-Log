import * as db from './db.js';
import { createZip, readZip } from './zip.js';

const VERSION = '0.1.0';
const $app = document.getElementById('app');
const RED_SEA = [26.5, 34.5];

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
  n === null || n === undefined ? '–' : `${Number(n).toLocaleString('de-DE', { maximumFractionDigits: digits })}${unit ? ' ' + unit : ''}`;
const pad = (n, l = 3) => String(n ?? '').padStart(l, '0');
const today = () => new Date().toISOString().slice(0, 10);
const nowTime = () => new Date().toTimeString().slice(0, 5);
const fmtDate = (d) => (d ? new Date(d + 'T00:00').toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '–');
const hm = (min) => `${Math.floor(min / 60)}:${pad(Math.round(min % 60), 2)} h`;
const sortDives = (a, b) => (b.date + (b.time || '')).localeCompare(a.date + (a.time || '')) || (b.no || 0) - (a.no || 0);
const qs = (sel, root = $app) => root.querySelector(sel);
const params = () => new URLSearchParams((location.hash.split('?')[1]) || '');

function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove('show'), 2200);
}

function makeMap(el, center = RED_SEA, zoom = 6) {
  const map = L.map(el, { zoomControl: false }).setView(center, zoom);
  const dark = L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    subdomains: 'abcd', maxZoom: 19, attribution: '© OpenStreetMap © CARTO',
  });
  const sat = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 18, attribution: '© Esri',
  });
  dark.addTo(map);
  L.control.layers({ dunkel: dark, satellit: sat }, null, { position: 'topright' }).addTo(map);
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

// ---------- router ----------
const routes = [
  [/^#\/?$/, logView],
  [/^#\/dive\/new$/, () => diveForm(null)],
  [/^#\/dive\/([\w-]+)\/edit$/, (m) => diveForm(m[1])],
  [/^#\/dive\/([\w-]+)$/, (m) => diveView(m[1])],
  [/^#\/map$/, mapView],
  [/^#\/site\/new(\?.*)?$/, () => siteForm(null)],
  [/^#\/site\/([\w-]+)\/edit$/, (m) => siteForm(m[1])],
  [/^#\/site\/([\w-]+)$/, (m) => siteView(m[1])],
  [/^#\/stats$/, statsView],
  [/^#\/setup$/, setupView],
];

function setTab(hash) {
  const tab = hash.startsWith('#/map') || hash.startsWith('#/site') ? 'map'
    : hash.startsWith('#/stats') ? 'stats'
    : hash.startsWith('#/setup') ? 'setup' : 'log';
  document.querySelectorAll('nav.tabs a').forEach((a) => a.classList.toggle('on', a.dataset.tab === tab));
  document.body.dataset.view = hash.startsWith('#/map') ? 'map' : '';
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
        $app.innerHTML = `<p class="err">fehler: ${esc(e.message)}</p>`;
      }
      window.scrollTo(0, 0);
      return;
    }
  }
  location.hash = '#/';
}
window.addEventListener('hashchange', route);

// ---------- log ----------
async function logView() {
  const [dives, sites, owner] = await Promise.all([db.all('dives'), db.all('sites'), db.getSetting('owner', '')]);
  const siteMap = new Map(sites.map((s) => [s.id, s]));
  dives.sort(sortDives);
  let html = `<header class="bar"><h1>~/divelog${owner ? ` <span class="dim">@${esc(owner.toLowerCase())}</span>` : ''}</h1>
    <a class="btn primary" href="#/dive/new">+ neu</a></header>`;
  if (!dives.length) {
    html += `<div class="empty"><pre>      ><(((º>\n  ~~~~~~~~~~~~~~~~</pre>
      <p>Noch keine Tauchgänge geloggt.</p>
      <a class="btn primary" href="#/dive/new">ersten tauchgang loggen</a></div>`;
  } else {
    html += `<input type="search" id="q" class="search" placeholder="suchen: platz, buddy, sichtung …" autocomplete="off">
      <ul class="list" id="list">${dives
        .map((d) => {
          const s = siteMap.get(d.siteId);
          const text = [s?.name, s?.area, d.buddy, d.notes, ...(d.sightings || [])].join(' ').toLowerCase();
          return `<li data-text="${esc(text)}"><a href="#/dive/${d.id}">
            <span class="no">#${pad(d.no)}</span>
            <span class="main"><span class="t">${esc(s?.name || 'unbekannter platz')}</span>
            <span class="s">${fmtDate(d.date)} · ${fmt(d.maxDepth, 'm')} · ${fmt(d.duration, 'min', 0)}</span></span>
            ${d.cover ? `<img class="cover" src="${blobUrl(d.cover)}" alt="">` : ''}
          </a></li>`;
        })
        .join('')}</ul>`;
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
  if (!dive) return (location.hash = '#/');
  const [site, media] = await Promise.all([dive.siteId ? db.get('sites', dive.siteId) : null, db.mediaForDive(id)]);
  media.sort((a, b) => a.createdAt - b.createdAt);
  const used = dive.startBar && dive.endBar ? dive.startBar - dive.endBar : null;
  const row = (k, v) => (v === null || v === undefined || v === '' || v === '–' ? '' : `<dt>${k}</dt><dd>${v}</dd>`);
  const stars = dive.rating ? '★'.repeat(dive.rating) + '☆'.repeat(5 - dive.rating) : '';

  $app.innerHTML = `
    <header class="bar"><a class="back" href="#/">‹ log</a><a class="btn" href="#/dive/${id}/edit">bearbeiten</a></header>
    <h2 class="title"><span class="dim">#${pad(dive.no)}</span> ${esc(site?.name || 'unbekannter platz')}</h2>
    <p class="sub">${fmtDate(dive.date)}${dive.time ? ' · ' + esc(dive.time) : ''}${site?.area ? ' · ' + esc(site.area) : ''}${stars ? ` · <span class="stars">${stars}</span>` : ''}</p>

    <div class="big">
      <div><b>${fmt(dive.maxDepth, '')}</b><span>m max</span></div>
      <div><b>${fmt(dive.duration, '', 0)}</b><span>min</span></div>
      <div><b>${fmt(dive.waterTemp, '', 0)}</b><span>°C</span></div>
      <div><b>${fmt(dive.visibility, '', 0)}</b><span>m sicht</span></div>
    </div>

    <section><h3>// medien <span class="dim">${media.length || ''}</span></h3>
      <div class="grid" id="grid">${media
        .map(
          (m, i) => `<button class="tile" data-i="${i}">${m.thumb ? `<img src="${blobUrl(m.thumb)}" alt="">` : `<span class="ph">${m.type === 'video' ? '▶' : '▣'}</span>`}
          ${m.type === 'video' ? `<span class="badge">▶ ${m.duration ? Math.round(m.duration) + 's' : 'video'}</span>` : ''}</button>`
        )
        .join('')}
        <label class="tile add"><input type="file" id="file" accept="image/*,video/*" multiple hidden><span>+<small>foto / video</small></span></label>
      </div>
      <p class="dim small" id="mstatus"></p>
    </section>

    <section><h3>// details</h3><dl class="kv">
      ${row('buddy', esc(dive.buddy))}
      ${row('einstieg', esc(dive.entry))}
      ${row('strömung', esc(dive.current))}
      ${row('flasche', [dive.startBar && dive.startBar + ' bar', dive.endBar && dive.endBar + ' bar'].filter(Boolean).join(' → ') + (used ? ` <span class="dim">(${used} bar)</span>` : ''))}
      ${row('gas', esc(dive.gas))}
      ${row('anzug', esc(dive.suit))}
      ${row('blei', dive.weight != null ? fmt(dive.weight, 'kg') : '')}
      ${row('tank', dive.tank != null ? fmt(dive.tank, 'l', 0) : '')}
    </dl></section>

    ${dive.sightings?.length ? `<section><h3>// sichtungen</h3><p class="chips">${dive.sightings.map((s) => `<span>${esc(s)}</span>`).join('')}</p></section>` : ''}
    ${dive.notes ? `<section><h3>// notizen</h3><p class="notes">${esc(dive.notes)}</p></section>` : ''}
    ${site?.lat != null ? `<section><h3>// platz</h3><div class="minimap" id="mini"></div><a class="link" href="#/site/${site.id}">alle tauchgänge an diesem platz ›</a></section>` : ''}
    <p class="danger-zone"><button class="btn danger" id="del">tauchgang löschen</button></p>
  `;

  if (site?.lat != null) {
    const map = makeMap('mini', [site.lat, site.lng], 12);
    L.marker([site.lat, site.lng], { icon: pin(null, true) }).addTo(map);
    map.dragging.disable();
  }

  qs('#grid').addEventListener('click', (e) => {
    const b = e.target.closest('button.tile');
    if (b) openViewer(media, +b.dataset.i, () => route());
  });
  qs('#file').addEventListener('change', async (e) => {
    const files = [...e.target.files];
    if (!files.length) return;
    const big = files.filter((f) => f.size > 1024 ** 3);
    if (big.length && !confirm(`${big.length} Datei(en) sind größer als 1 GB und belegen viel Speicher. Trotzdem importieren?`)) return;
    await addMedia(id, files, qs('#mstatus'));
    route();
  });
  qs('#del').addEventListener('click', async () => {
    if (!confirm(`Tauchgang #${dive.no} inklusive ${media.length} Medien löschen?`)) return;
    await db.deleteDive(id);
    toast('gelöscht');
    location.hash = '#/';
  });
}

// ---------- media ----------
function drawThumb(src, w, h) {
  const max = 480;
  const s = Math.min(1, max / Math.max(w, h));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * s));
  c.height = Math.max(1, Math.round(h * s));
  c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  return new Promise((r) => c.toBlob(r, 'image/jpeg', 0.75));
}
async function imageThumb(file) {
  try {
    const bmp = await createImageBitmap(file);
    return await drawThumb(bmp, bmp.width, bmp.height);
  } catch {
    const img = new Image();
    const u = URL.createObjectURL(file);
    try {
      img.src = u;
      await img.decode();
      return await drawThumb(img, img.naturalWidth, img.naturalHeight);
    } finally {
      URL.revokeObjectURL(u);
    }
  }
}
function videoThumb(file) {
  return new Promise((resolve) => {
    const v = document.createElement('video');
    v.muted = true;
    v.playsInline = true;
    v.preload = 'auto';
    const u = URL.createObjectURL(file);
    let duration = null;
    const done = (thumb) => {
      clearTimeout(timer);
      URL.revokeObjectURL(u);
      resolve({ thumb, duration });
    };
    const timer = setTimeout(() => done(null), 10000);
    v.onloadedmetadata = () => {
      duration = Number.isFinite(v.duration) ? v.duration : null;
      v.currentTime = Math.min(1.5, (duration || 2) / 2);
    };
    v.onseeked = async () => {
      try { done(await drawThumb(v, v.videoWidth, v.videoHeight)); } catch { done(null); }
    };
    v.onerror = () => done(null);
    v.src = u;
    v.load();
  });
}

async function addMedia(diveId, files, statusEl) {
  await askPersist();
  const dive = await db.get('dives', diveId);
  let n = 0;
  for (const f of files) {
    n++;
    statusEl.textContent = `importiere ${n}/${files.length} …`;
    const type = f.type.startsWith('video') ? 'video' : 'image';
    let thumb = null, duration = null;
    try {
      if (type === 'video') ({ thumb, duration } = await videoThumb(f));
      else thumb = await imageThumb(f);
    } catch {}
    const blob = new Blob([f], { type: f.type });
    await db.put('media', { id: db.uid(), diveId, type, mime: f.type, name: f.name, size: f.size, duration, blob, thumb, createdAt: Date.now() + n });
    if (!dive.cover && thumb) {
      dive.cover = thumb;
      await db.put('dives', dive);
    }
  }
  statusEl.textContent = '';
  toast(`${files.length} datei(en) hinzugefügt`);
}

function openViewer(list, start, onChange) {
  let i = start;
  const ov = document.createElement('div');
  ov.className = 'viewer';
  ov.innerHTML = `<div class="vbar"><button data-a="close">✕</button><span class="cnt"></span>
    <span><button data-a="share">teilen</button><button data-a="cover">cover</button><button data-a="del" class="red">löschen</button></span></div>
    <div class="stage"></div>
    <button class="nav prev" data-a="prev">‹</button><button class="nav next" data-a="next">›</button>`;
  document.body.appendChild(ov);
  document.body.classList.add('noscroll');
  let url;
  const stage = ov.querySelector('.stage');
  const show = () => {
    if (url) URL.revokeObjectURL(url);
    const m = list[i];
    url = URL.createObjectURL(m.blob);
    stage.innerHTML = m.type === 'video'
      ? `<video src="${url}" controls playsinline autoplay></video>`
      : `<img src="${url}" alt="">`;
    ov.querySelector('.cnt').textContent = `${i + 1}/${list.length}`;
    ov.querySelector('.prev').hidden = i === 0;
    ov.querySelector('.next').hidden = i === list.length - 1;
  };
  let dirty = false;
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
      else toast('teilen wird hier nicht unterstützt');
    }
    if (a === 'cover' && m.thumb) {
      const d = await db.get('dives', m.diveId);
      d.cover = m.thumb;
      await db.put('dives', d);
      dirty = true;
      toast('als cover gesetzt');
    }
    if (a === 'del') {
      if (!confirm('Dieses Medium löschen?')) return;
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
const CURRENTS = ['', 'keine', 'leicht', 'mittel', 'stark'];
const ENTRIES = ['', 'boot', 'ufer'];

async function diveForm(id) {
  const [dives, sites, settings] = await Promise.all([db.all('dives'), db.all('sites'), db.all('settings')]);
  const S = Object.fromEntries(settings.map((s) => [s.key, s.value]));
  dives.sort(sortDives);
  const last = dives[0];
  let d;
  if (id) {
    d = await db.get('dives', id);
    if (!d) return (location.hash = '#/');
  } else {
    const maxNo = dives.reduce((m, x) => Math.max(m, x.no || 0), 0);
    d = {
      no: maxNo ? maxNo + 1 : num(S.startNo) || 1,
      date: today(),
      time: nowTime(),
      siteId: last?.siteId || '',
      buddy: S.buddy ?? last?.buddy ?? '',
      entry: last?.entry || 'boot',
      suit: S.suit ?? last?.suit ?? '',
      weight: S.weight ?? last?.weight ?? null,
      tank: S.tank ?? last?.tank ?? 12,
      gas: S.gas ?? last?.gas ?? 'luft',
      startBar: 200,
    };
  }
  sites.sort((a, b) => a.name.localeCompare(b.name));
  const opt = (arr, v) => arr.map((o) => `<option ${o === (v || '') ? 'selected' : ''}>${esc(o)}</option>`).join('');
  const f = (name, label, val, attrs = '') =>
    `<label><span>${label}</span><input name="${name}" value="${esc(val ?? '')}" ${attrs}></label>`;
  const n = (name, label, val, step = '0.1') => f(name, label, val, `inputmode="decimal" type="text" pattern="[0-9]*[.,]?[0-9]*" data-step="${step}"`);

  $app.innerHTML = `
    <header class="bar"><a class="back" href="${id ? `#/dive/${id}` : '#/'}">‹ abbrechen</a><h1>${id ? 'bearbeiten' : 'neuer tauchgang'}</h1></header>
    <form id="f" class="form" autocomplete="off">
      <div class="row3">${f('no', 'nr.', d.no, 'inputmode="numeric"')}${f('date', 'datum', d.date, 'type="date" required')}${f('time', 'zeit', d.time, 'type="time"')}</div>

      <label><span>tauchplatz</span><select name="siteId" id="siteSel">
        <option value="">– wählen –</option>
        ${sites.map((s) => `<option value="${s.id}" ${s.id === d.siteId ? 'selected' : ''}>${esc(s.name)}${s.area ? ' · ' + esc(s.area) : ''}</option>`).join('')}
        <option value="__new">+ neuer platz …</option></select></label>
      <div id="newSite" class="sub-block" hidden>
        <div class="row2">${f('newName', 'name', '', 'placeholder="z. B. Elphinstone"')}${f('newArea', 'gebiet', '', 'placeholder="z. B. Marsa Alam"')}</div>
        <div class="minimap pick" id="pickMap"></div>
        <p class="small dim"><button type="button" class="btn tiny" id="gps">⌖ mein standort</button> oder auf die karte tippen <span id="pickInfo"></span></p>
      </div>

      <div class="row2">${n('maxDepth', 'max. tiefe (m)', d.maxDepth)}${n('duration', 'dauer (min)', d.duration, '1')}</div>
      <div class="row2">${n('waterTemp', 'wasser (°C)', d.waterTemp)}${n('visibility', 'sicht (m)', d.visibility, '1')}</div>
      <div class="row2">${n('startBar', 'start (bar)', d.startBar, '1')}${n('endBar', 'ende (bar)', d.endBar, '1')}</div>
      <div class="row2">
        <label><span>einstieg</span><select name="entry">${opt(ENTRIES, d.entry)}</select></label>
        <label><span>strömung</span><select name="current">${opt(CURRENTS, d.current)}</select></label>
      </div>
      ${f('buddy', 'buddy', d.buddy)}
      ${f('sightings', 'sichtungen (mit komma trennen)', (d.sightings || []).join(', '), 'placeholder="napoleon, schildkröte, delfine"')}
      <label><span>bewertung</span><div class="rating" id="rating">${[1, 2, 3, 4, 5].map((r) => `<button type="button" data-r="${r}" class="${r <= (d.rating || 0) ? 'on' : ''}">★</button>`).join('')}</div></label>
      <label><span>notizen</span><textarea name="notes" rows="4">${esc(d.notes)}</textarea></label>

      <details><summary>ausrüstung <span class="dim">${esc([d.suit, d.weight != null && d.weight !== '' ? d.weight + ' kg' : '', d.tank ? d.tank + ' l' : '', d.gas].filter(Boolean).join(' · '))}</span></summary>
        <div class="row2">${f('suit', 'anzug', d.suit)}${n('weight', 'blei (kg)', d.weight)}</div>
        <div class="row2">${n('tank', 'flasche (l)', d.tank, '1')}${f('gas', 'gas', d.gas, 'placeholder="luft / nitrox 32"')}</div>
      </details>

      <button class="btn primary block" type="submit">speichern</button>
    </form>`;

  let rating = d.rating || 0;
  qs('#rating').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    rating = +b.dataset.r === rating ? 0 : +b.dataset.r;
    qs('#rating').querySelectorAll('button').forEach((x) => x.classList.toggle('on', +x.dataset.r <= rating));
  });

  // inline new site
  let pick = null, pickMap = null, pickMarker = null;
  const setPick = (ll) => {
    pick = ll;
    if (pickMarker) pickMarker.setLatLng(ll);
    else pickMarker = L.marker(ll, { icon: pin(null, true), draggable: true }).addTo(pickMap).on('dragend', (e) => setPick(e.target.getLatLng()));
    const p = L.latLng(ll);
    qs('#pickInfo').textContent = `· ${p.lat.toFixed(5)}, ${p.lng.toFixed(5)}`;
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
      setPick(L.latLng(ll));
    } catch (e) { toast(e.message); }
  });

  qs('#f').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(e.target));
    let siteId = fd.siteId;
    if (siteId === '__new') {
      if (!fd.newName.trim()) return toast('bitte einen namen für den platz eingeben');
      const ll = pick ? L.latLng(pick) : null;
      const site = { id: db.uid(), name: fd.newName.trim(), area: fd.newArea.trim(), lat: ll?.lat ?? null, lng: ll?.lng ?? null, notes: '' };
      await db.put('sites', site);
      siteId = site.id;
    }
    const out = {
      ...d,
      id: d.id || db.uid(),
      no: num(fd.no),
      date: fd.date,
      time: fd.time,
      siteId: siteId || null,
      maxDepth: num(fd.maxDepth),
      duration: num(fd.duration),
      waterTemp: num(fd.waterTemp),
      visibility: num(fd.visibility),
      startBar: num(fd.startBar),
      endBar: num(fd.endBar),
      entry: fd.entry,
      current: fd.current,
      buddy: fd.buddy.trim(),
      sightings: fd.sightings.split(',').map((s) => s.trim()).filter(Boolean),
      rating,
      notes: fd.notes.trim(),
      suit: fd.suit.trim(),
      weight: num(fd.weight),
      tank: num(fd.tank),
      gas: fd.gas.trim(),
      updatedAt: Date.now(),
    };
    out.createdAt = out.createdAt || Date.now();
    await db.put('dives', out);
    askPersist();
    toast('gespeichert');
    location.hash = `#/dive/${out.id}`;
  });
}

// ---------- map ----------
async function mapView() {
  const [sites, dives] = await Promise.all([db.all('sites'), db.all('dives')]);
  const count = {};
  dives.forEach((d) => d.siteId && (count[d.siteId] = (count[d.siteId] || 0) + 1));
  const placed = sites.filter((s) => s.lat != null);
  $app.innerHTML = `<div class="mapwrap"><div id="map"></div>
    <div class="maptools"><span class="mapcount">${placed.length} ${placed.length === 1 ? "platz" : "plätze"}</span><button class="btn primary" id="add">+ platz</button></div>
    <div class="hint" id="hint" hidden>auf die karte tippen, um den platz zu setzen · <a href="#/map" id="cancel">abbrechen</a></div></div>`;
  const map = makeMap('map');
  const markers = placed.map((s) =>
    L.marker([s.lat, s.lng], { icon: pin(s.name) })
      .addTo(map)
      .bindPopup(`<b>${esc(s.name)}</b><br><span class="dim">${esc(s.area || '')}</span><br>${count[s.id] || 0} tauchgänge<br><a href="#/site/${s.id}">öffnen ›</a>`)
  );
  if (markers.length) map.fitBounds(L.featureGroup(markers).getBounds().pad(0.3), { maxZoom: 12 });
  let adding = false;
  qs('#add').addEventListener('click', () => {
    adding = true;
    qs('#hint').hidden = false;
    document.getElementById('map').classList.add('crosshair');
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

// ---------- site ----------
async function siteView(id) {
  const site = await db.get('sites', id);
  if (!site) return (location.hash = '#/map');
  const dives = (await db.byIndex('dives', 'siteId', id)).sort(sortDives);
  const deepest = Math.max(0, ...dives.map((d) => d.maxDepth || 0));
  $app.innerHTML = `
    <header class="bar"><a class="back" href="#/map">‹ karte</a><a class="btn" href="#/site/${id}/edit">bearbeiten</a></header>
    <h2 class="title">${esc(site.name)}</h2>
    <p class="sub">${esc(site.area || '')}${site.lat != null ? ` · <a class="link" href="https://maps.apple.com/?ll=${site.lat},${site.lng}&q=${encodeURIComponent(site.name)}">${site.lat.toFixed(4)}, ${site.lng.toFixed(4)}</a>` : ''}</p>
    ${site.lat != null ? '<div class="minimap" id="mini"></div>' : '<p class="dim small">Noch keine Position gesetzt.</p>'}
    <div class="big"><div><b>${dives.length}</b><span>tauchgänge</span></div><div><b>${deepest ? fmt(deepest, '') : '–'}</b><span>m max</span></div></div>
    ${site.notes ? `<section><h3>// notizen</h3><p class="notes">${esc(site.notes)}</p></section>` : ''}
    <section><h3>// tauchgänge</h3><ul class="list">${dives
      .map((d) => `<li><a href="#/dive/${d.id}"><span class="no">#${pad(d.no)}</span><span class="main"><span class="t">${fmtDate(d.date)}</span><span class="s">${fmt(d.maxDepth, 'm')} · ${fmt(d.duration, 'min', 0)}${d.buddy ? ' · ' + esc(d.buddy) : ''}</span></span>${d.cover ? `<img class="cover" src="${blobUrl(d.cover)}" alt="">` : ''}</a></li>`)
      .join('') || '<li class="dim small">keine</li>'}</ul></section>
    ${dives.length ? '' : '<p class="danger-zone"><button class="btn danger" id="del">platz löschen</button></p>'}`;
  if (site.lat != null) {
    const map = makeMap('mini', [site.lat, site.lng], 12);
    L.marker([site.lat, site.lng], { icon: pin(null, true) }).addTo(map);
  }
  qs('#del')?.addEventListener('click', async () => {
    if (!confirm(`Platz „${site.name}“ löschen?`)) return;
    await db.del('sites', id);
    location.hash = '#/map';
  });
}

async function siteForm(id) {
  const p = params();
  const site = id ? await db.get('sites', id) : { name: '', area: '', notes: '', lat: num(p.get('lat')), lng: num(p.get('lng')) };
  if (!site) return (location.hash = '#/map');
  const others = (await db.all('sites')).filter((s) => s.id !== id && s.lat != null);
  $app.innerHTML = `
    <header class="bar"><a class="back" href="${id ? `#/site/${id}` : '#/map'}">‹ abbrechen</a><h1>${id ? 'platz bearbeiten' : 'neuer platz'}</h1></header>
    <form id="f" class="form" autocomplete="off">
      <label><span>name</span><input name="name" required value="${esc(site.name)}" placeholder="z. B. Abu Dabbab"></label>
      <label><span>gebiet</span><input name="area" value="${esc(site.area)}" placeholder="z. B. Marsa Alam"></label>
      <div class="minimap pick" id="pickMap"></div>
      <p class="small dim"><button type="button" class="btn tiny" id="gps">⌖ mein standort</button> auf die karte tippen oder pin ziehen <span id="info"></span></p>
      <label><span>notizen</span><textarea name="notes" rows="3" placeholder="einstieg, riff, besonderheiten">${esc(site.notes)}</textarea></label>
      <button class="btn primary block" type="submit">speichern</button>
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
  };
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
    const out = { ...site, id: site.id || db.uid(), name: fd.name.trim(), area: fd.area.trim(), notes: fd.notes.trim(), lat: ll?.lat ?? null, lng: ll?.lng ?? null };
    await db.put('sites', out);
    toast('gespeichert');
    location.hash = `#/site/${out.id}`;
  });
}

// ---------- stats ----------
async function statsView() {
  const [dives, sites] = await Promise.all([db.all('dives'), db.all('sites')]);
  const siteMap = new Map(sites.map((s) => [s.id, s]));
  const vals = (k) => dives.map((d) => d[k]).filter((v) => v !== null && v !== undefined);
  const maxBy = (k) => dives.reduce((a, b) => ((b[k] ?? -Infinity) > (a?.[k] ?? -Infinity) ? b : a), null);
  const minBy = (k) => dives.reduce((a, b) => (b[k] != null && (a?.[k] == null || b[k] < a[k]) ? b : a), null);
  const sum = (a) => a.reduce((s, x) => s + x, 0);
  const avg = (a) => (a.length ? sum(a) / a.length : null);
  const link = (d, v) => (d ? `<a class="link" href="#/dive/${d.id}">${v}</a> <span class="dim">#${pad(d.no)}</span>` : '–');
  const bars = (entries) => {
    const max = Math.max(1, ...entries.map((e) => e[1]));
    return entries.map(([k, v]) => `<div class="barrow"><span class="k">${esc(k)}</span><span class="b">${'█'.repeat(Math.max(1, Math.round((v / max) * 16)))}</span><span class="v">${v}</span></div>`).join('');
  };
  const top = (arr, n = 6) => Object.entries(arr.reduce((m, k) => ((m[k] = (m[k] || 0) + 1), m), {})).sort((a, b) => b[1] - a[1]).slice(0, n);

  const deep = maxBy('maxDepth'), long = maxBy('duration'), cold = minBy('waterTemp'), warm = maxBy('waterTemp');
  const time = sum(vals('duration'));
  $app.innerHTML = `
    <header class="bar"><h1>~/stats</h1></header>
    ${!dives.length ? '<p class="dim">Noch keine Daten. Logge deinen ersten Tauchgang.</p>' : `
    <div class="big">
      <div><b>${dives.length}</b><span>tauchgänge</span></div>
      <div><b>${hm(time).replace(' h', '')}</b><span>h unter wasser</span></div>
      <div><b>${new Set(dives.map((d) => d.siteId).filter(Boolean)).size}</b><span>plätze</span></div>
    </div>
    <section><h3>// rekorde</h3><dl class="kv">
      <dt>tiefster</dt><dd>${link(deep, fmt(deep?.maxDepth, 'm'))}</dd>
      <dt>längster</dt><dd>${link(long, fmt(long?.duration, 'min', 0))}</dd>
      <dt>kältester</dt><dd>${link(cold, fmt(cold?.waterTemp, '°C', 0))}</dd>
      <dt>wärmster</dt><dd>${link(warm, fmt(warm?.waterTemp, '°C', 0))}</dd>
      <dt>ø tiefe</dt><dd>${fmt(avg(vals('maxDepth')), 'm')}</dd>
      <dt>ø dauer</dt><dd>${fmt(avg(vals('duration')), 'min', 0)}</dd>
    </dl></section>
    <section><h3>// pro jahr</h3>${bars(top(dives.map((d) => (d.date || '').slice(0, 4)), 20).sort((a, b) => b[0].localeCompare(a[0])))}</section>
    <section><h3>// top plätze</h3>${bars(top(dives.filter((d) => d.siteId).map((d) => siteMap.get(d.siteId)?.name || '?')))}</section>
    ${dives.some((d) => d.sightings?.length) ? `<section><h3>// sichtungen</h3>${bars(top(dives.flatMap((d) => (d.sightings || []).map((s) => s.toLowerCase())), 10))}</section>` : ''}
    ${dives.some((d) => d.buddy) ? `<section><h3>// buddies</h3>${bars(top(dives.filter((d) => d.buddy).map((d) => d.buddy)))}</section>` : ''}
    `}`;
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
  $app.innerHTML = `
    <header class="bar"><h1>~/setup</h1></header>
    ${standalone ? '' : `<div class="callout"><b>tipp:</b> In Safari auf <b>Teilen</b> → <b>Zum Home-Bildschirm</b> tippen. Dann läuft divelog als App im Vollbild, und eure Daten sind dauerhaft gesichert.</div>`}
    <form id="f" class="form" autocomplete="off">
      <h3>// profil</h3>
      <div class="row2">${f('owner', 'dein name', 'oli')}${f('buddy', 'standard-buddy', '')}</div>
      ${f('startNo', 'erste tauchgang-nr.', '1', 'inputmode="numeric"')}
      <p class="small dim">Falls ihr schon Tauchgänge im alten Logbuch habt: hier die nächste Nummer eintragen.</p>
      <h3>// standard-ausrüstung</h3>
      <div class="row2">${f('suit', 'anzug', '5 mm lang')}${f('weight', 'blei (kg)', '6', 'inputmode="decimal"')}</div>
      <div class="row2">${f('tank', 'flasche (l)', '12', 'inputmode="numeric"')}${f('gas', 'gas', 'luft')}</div>
      <button class="btn primary block" type="submit">speichern</button>
    </form>
    <section><h3>// daten</h3>
      <dl class="kv">
        <dt>belegt</dt><dd>${est ? mb(est.usage || 0) : '–'}${est?.quota ? ` <span class="dim">von ${mb(est.quota)}</span>` : ''}</dd>
        <dt>dauerhaft</dt><dd>${persisted ? 'ja' : standalone ? 'ja (home-bildschirm)' : '<span class="red">nein</span>'}</dd>
      </dl>
      <p class="small dim">Alle Daten liegen nur auf diesem iPhone. Macht regelmäßig ein Backup, z. B. nach jedem Urlaub, und speichert es in iCloud Drive.</p>
      <div class="btnrow">
        <button class="btn" id="exp">backup ohne videos</button>
        <button class="btn" id="expAll">backup komplett</button>
        <label class="btn">backup laden<input type="file" id="imp" accept=".zip,application/zip" hidden></label>
      </div>
      <p class="small" id="bstatus"></p>
    </section>
    <p class="small dim center">divelog v${VERSION} · open source · daten bleiben lokal</p>`;

  qs('#f').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(e.target));
    for (const [k, v] of Object.entries(fd)) {
      const val = ['weight', 'tank', 'startNo'].includes(k) ? num(v) : v.trim();
      if (val === null || val === '') await db.del('settings', k);
      else await db.setSetting(k, val);
    }
    toast('gespeichert');
  });
  const status = qs('#bstatus');
  qs('#exp').addEventListener('click', () => exportBackup(false, status));
  qs('#expAll').addEventListener('click', () => exportBackup(true, status));
  qs('#imp').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!confirm('Backup einlesen? Vorhandene Einträge bleiben erhalten, gleiche Einträge werden überschrieben.')) return;
    try {
      await importBackup(file, status);
      toast('backup geladen');
      setTimeout(() => (location.hash = '#/'), 600);
    } catch (err) {
      status.innerHTML = `<span class="red">${esc(err.message)}</span>`;
    }
  });
}

const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/heic': 'heic', 'video/mp4': 'mp4', 'video/quicktime': 'mov' };
const extFor = (m) => EXT[m.mime] || (m.name?.split('.').pop() || 'bin').toLowerCase();

async function exportBackup(withVideos, status) {
  status.textContent = 'sammle daten …';
  const [dives, sites, media, settings] = await Promise.all(['dives', 'sites', 'media', 'settings'].map(db.all));
  const included = media.filter((m) => withVideos || m.type !== 'video');
  const meta = included.map(({ blob, thumb, ...m }) => ({ ...m, file: `media/${m.id}.${extFor(m)}`, thumbFile: thumb ? `thumbs/${m.id}.jpg` : null }));
  const data = { app: 'divelog', format: 1, version: VERSION, exportedAt: new Date().toISOString(), dives: dives.map(({ cover, ...d }) => d), sites, settings, media: meta };
  const files = [{ name: 'divelog.json', data: JSON.stringify(data, null, 1) }];
  included.forEach((m, i) => {
    files.push({ name: meta[i].file, data: m.blob });
    if (m.thumb) files.push({ name: meta[i].thumbFile, data: m.thumb });
  });
  const zip = await createZip(files, (i, n) => (status.textContent = `packe ${i}/${n} …`));
  const name = `divelog-${today()}${withVideos ? '-komplett' : ''}.zip`;
  const file = new File([zip], name, { type: 'application/zip' });
  status.innerHTML = `fertig: ${(zip.size / 1024 / 1024).toFixed(1)} MB · <button class="btn tiny primary" id="save">speichern</button>`;
  // Sharing needs a fresh tap on iOS, so the user taps "speichern".
  qs('#save').addEventListener('click', async () => {
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], title: name }); } catch {}
    } else {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(file);
      a.download = name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    }
  });
}

async function importBackup(file, status) {
  status.textContent = 'lese backup …';
  const entries = await readZip(file);
  const jsonBlob = entries.get('divelog.json');
  if (!jsonBlob) throw new Error('divelog.json fehlt im Backup');
  const data = JSON.parse(await jsonBlob.text());
  if (data.app !== 'divelog') throw new Error('Kein divelog-Backup');
  for (const s of data.sites || []) await db.put('sites', s);
  for (const s of data.settings || []) await db.put('settings', s);
  const covers = {};
  let i = 0;
  for (const m of data.media || []) {
    status.textContent = `medien ${++i}/${data.media.length} …`;
    const blob = entries.get(m.file);
    if (!blob) continue;
    const thumb = m.thumbFile && entries.get(m.thumbFile) ? new Blob([entries.get(m.thumbFile)], { type: 'image/jpeg' }) : null;
    const { file: _f, thumbFile: _t, ...rest } = m;
    await db.put('media', { ...rest, blob: new Blob([blob], { type: m.mime }), thumb });
    if (thumb && !covers[m.diveId]) covers[m.diveId] = thumb;
  }
  for (const d of data.dives || []) {
    const existing = await db.get('dives', d.id);
    await db.put('dives', { ...d, cover: existing?.cover || covers[d.id] || null });
  }
  await askPersist();
  status.textContent = `${(data.dives || []).length} tauchgänge, ${(data.media || []).length} medien geladen`;
}

// ---------- boot ----------
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
route();
