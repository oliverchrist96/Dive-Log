// Guided dive logging: Schildi asks one question at a time.
// Every answer has a fitting, thumb-friendly control and can be skipped.

const SPECIES = ['Schildkröte', 'Napoleon', 'Delfine', 'Rotfeuerfisch', 'Muräne', 'Anemonenfisch', 'Rochen', 'Barrakudas',
  'Oktopus', 'Sepia', 'Drückerfisch', 'Steinfisch', 'Riffhai', 'Dugong', 'Nacktschnecke', 'Kugelfisch'];
const CURRENT = [['keine', 'Keine'], ['leicht', 'Leicht'], ['mittel', 'Mittel'], ['stark', 'Stark']];
const SUITS = [['ohne', 'Ohne'], ['shorty', 'Shorty'], ['nass', 'Nassanzug'], ['halbtrocken', 'Halbtrocken'], ['trocken', 'Trockenanzug']];
const MM = [3, 5, 7];
const EXTRAS = ['Kopfhaube', 'Handschuhe', 'Füßlinge', 'Eisweste', 'Lampe', 'Computer'];
export const WCHECK = [['wenig', 'Zu wenig'], ['ok', 'Genau richtig'], ['viel', 'Zu viel']];
export const TANK_MAT = [['alu', 'Alu'], ['stahl', 'Stahl']];
const TANK_L = [10, 11, 12, 15, 18];
// Turtle shell seen from above, used instead of stars for the rating.
export const SHELL = '<svg class="shell" viewBox="0 0 40 44" aria-hidden="true"><path fill="currentColor" d="M20 2c10 0 17 8 17 20s-7 20-17 20S3 34 3 22 10 2 20 2z"/><path fill="none" stroke="#000" stroke-opacity=".35" stroke-width="1.8" stroke-linejoin="round" d="M20 12l7 5v9l-7 5-7-5v-9zM20 12V3M27 17l9-4M27 26l9 4M20 31v10M13 26l-9 4M13 17l-9-4"/></svg>';
export const shells = (n) => (n ? `<span class="shells">${[1, 2, 3, 4, 5].map((r) => `<i class="${r <= n ? 'on' : ''}">${SHELL}</i>`).join('')}</span>` : '');
export const ENTRY_TYPES = [['boot', 'Tauchboot'], ['zodiac', 'Schlauchboot'], ['ufer', 'Ufer / Strand'], ['steg', 'Steg']];
const ENTRY_ART = {
  boot: '<path d="M8 40h64l-8 14H18z"/><path d="M24 40V28h22l8 12"/><path d="M30 28v-6h8"/><path d="M4 60c6 0 6-3 12-3s6 3 12 3 6-3 12-3 6 3 12-3 6 3 12 3 6-3 12-3"/>',
  zodiac: '<path d="M10 44h54a8 8 0 0 1 0 12H18a8 8 0 0 1-8-8z"/><path d="M64 44l6-6"/><path d="M56 44v-6h6"/><path d="M4 62c6 0 6-3 12-3s6 3 12 3 6-3 12-3 6 3 12-3 6 3 12 3 6-3 12-3"/>',
  ufer: '<path d="M4 50c14 0 18-10 34-10s22 6 38 6"/><path d="M4 60c6 0 6-3 12-3s6 3 12 3 6-3 12-3"/><circle cx="62" cy="18" r="7"/><path d="M20 40V26m0 0c-6 0-9 3-10 6m10-6c6 0 9 3 10 6m-10-6c-2-5-6-7-9-7m9 7c2-5 6-7 9-7"/>',
  steg: '<path d="M4 34h52"/><path d="M12 34v26M28 34v26M44 34v26"/><path d="M56 34l6-8"/><path d="M4 56c6 0 6-3 12-3s6 3 12 3 6-3 12-3 6 3 12 3 6-3 12-3 6 3 12 3"/>',
};

const fmt1 = (v) => (v == null ? '–' : (Math.round(v * 10) / 10).toLocaleString('de-DE'));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const round = (v, step) => Math.round(v / step) * step;
const iso = (t) => new Date(t - new Date(t).getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const pad = (n) => String(n).padStart(2, '0');

export async function diveWizard({ db, esc, LOGO, toast, app, on, gear, dives, sites, S, askPersist, makeMap, pin, L }) {
  const last = dives[0];
  const maxNo = dives.reduce((m, x) => Math.max(m, x.no || 0), 0);
  const defGear = gear.list.find((g) => g.id === gear.defaultId) || gear.list[0];
  const now = new Date();
  const d = {
    no: maxNo ? maxNo + 1 : Number(S.startNo) || 1,
    date: iso(now),
    time: `${pad(now.getHours())}:${pad(Math.floor(now.getMinutes() / 5) * 5)}`,
    siteId: last?.siteId || '',
    buddy: S.buddy ?? last?.buddy ?? '',
    center: last?.center || '',
    entry: last?.entry || 'boot',
    current: last?.current || 'keine',
    maxDepth: last?.maxDepth ?? 18,
    duration: last?.duration ?? 50,
    waterTemp: last?.waterTemp ?? 26,
    airTemp: last?.airTemp ?? 28,
    visibility: last?.visibility ?? 20,
    startBar: 200,
    endBar: last?.endBar ?? 60,
    sightings: [],
    rating: 0,
    notes: '',
    ...(defGear ? { suit: defGear.suit, weight: defGear.weight, tank: defGear.tank, gas: defGear.gas, extra: defGear.extra, gearName: defGear.name }
      : { suit: last?.suit ?? '', weight: last?.weight ?? null, tank: last?.tank ?? 12, gas: last?.gas ?? 'Luft' }),
  };
  if (d.tankMat === undefined) d.tankMat = defGear?.tankMat || last?.tankMat || '';
  if (d.weightCheck === undefined) d.weightCheck = '';
  // Suit, extras and gas are stored as plain text (like the form); kit holds the picked parts.
  const kit = { suit: '', mm: null, extras: [], gas: 'Luft', o2: 32 };
  function readKit() {
    const sl = (d.suit || '').toLowerCase();
    kit.suit = (SUITS.find(([v, l]) => sl.includes(l.toLowerCase())) || (sl.includes('trocken') ? ['trocken'] : sl.includes('neopren') ? ['nass'] : ['']))[0];
    const m = sl.match(/(\d+)\s*mm/);
    kit.mm = m ? +m[1] : null;
    kit.extras = (d.extra || '').split(',').map((x) => x.trim()).filter(Boolean);
    const g = (d.gas || 'Luft').match(/(?:nitrox|ean)\s*(\d+)/i);
    kit.gas = g || /nitrox|ean/i.test(d.gas || '') ? 'Nitrox' : 'Luft';
    kit.o2 = g ? +g[1] : 32;
  }
  function writeKit() {
    const l = SUITS.find((x) => x[0] === kit.suit)?.[1];
    if (l) d.suit = l + (kit.mm && ['shorty', 'nass', 'halbtrocken'].includes(kit.suit) ? ` ${kit.mm} mm` : '');
    d.extra = kit.extras.join(', ');
    d.gearName = '';
  }
  function writeGas() { d.gas = kit.gas === 'Nitrox' ? `Nitrox ${kit.o2}` : 'Luft'; }
  readKit();
  let newSite = null; // { name, area, lat, lng }
  const touched = { water: false, air: false };
  let weather = null;
  let review = false; // came from the summary: "Weiter" goes straight back there

  // Weather for the site, day and time of the dive. Only when online; the app works fine without it.
  async function loadWeather() {
    const site = newSite ? (newSite.lat != null ? { id: `new${newSite.lat},${newSite.lng}`, lat: newSite.lat, lng: newSite.lng } : null) : sites.find((s) => s.id === d.siteId);
    const key = `${site?.id}|${d.date}|${d.time}`;
    if (weather?.key === key && weather.state !== 'loading') return weather;
    if (!site || site.lat == null) return (weather = { key, state: 'nopos' });
    if (!navigator.onLine) return (weather = { key, state: 'offline' });
    weather = { key, state: 'loading' };
    const hour = parseInt(d.time || '10', 10) || 10;
    const q = `latitude=${site.lat.toFixed(3)}&longitude=${site.lng.toFixed(3)}&start_date=${d.date}&end_date=${d.date}&timezone=auto`;
    const old = Date.now() - new Date(d.date).getTime() > 80 * 864e5;
    const airUrl = `https://${old ? 'archive-api' : 'api'}.open-meteo.com/v1/${old ? 'archive' : 'forecast'}?${q}&hourly=temperature_2m`;
    const seaUrl = `https://marine-api.open-meteo.com/v1/marine?${q}&hourly=sea_surface_temperature`;
    const get = async (url, k) => {
      try {
        const ctl = new AbortController();
        const t = setTimeout(() => ctl.abort(), 8000);
        const r = await fetch(url, { signal: ctl.signal });
        clearTimeout(t);
        if (!r.ok) return null;
        const vals = (await r.json()).hourly?.[k] || [];
        // Nearest available value to the dive hour (sea temperature comes every few hours).
        for (let off = 0; off < 24; off++) for (const h of [hour - off, hour + off]) if (vals[h] != null) return Math.round(vals[h] * 10) / 10;
        return null;
      } catch { return null; }
    };
    const [air, water] = await Promise.all([get(airUrl, 'temperature_2m'), get(seaUrl, 'sea_surface_temperature')]);
    weather = { key, state: air == null && water == null ? (navigator.onLine ? 'none' : 'offline') : 'ok', air, water };
    return weather;
  }
  async function weatherInto(box, repaint) {
    if (!box) return;
    const msg = {
      loading: 'Ich schau kurz nach dem Wetter an deinem Platz …',
      offline: 'Gerade bin ich offline und komme nicht an die Wetterdaten. Stell die Temperatur einfach selbst ein.',
      nopos: 'Für diesen Platz kenne ich keine Position, deshalb kann ich kein Wetter nachschauen.',
      none: 'Für diesen Tag habe ich leider keine Wetterdaten gefunden.',
    };
    box.className = 'wz-weather loading';
    box.textContent = msg.loading;
    const w = await loadWeather();
    if (!box.isConnected) return;
    box.className = `wz-weather ${w.state}`;
    if (w.state !== 'ok') { box.textContent = msg[w.state]; return; }
    const parts = [];
    const useW = w.water != null && on('waterTemp');
    const useA = w.air != null && on('airTemp');
    if (useW) parts.push(`Wasser ${fmt1(w.water)} °C`);
    if (useA) parts.push(`Luft ${fmt1(w.air)} °C`);
    if (!parts.length) { box.textContent = msg.none; return; }
    box.innerHTML = `<span>Laut Wetterdaten: <b>${parts.join(', ')}</b></span><button class="btn small primary" type="button">Übernehmen</button><small>Daten: Open-Meteo.com</small>`;
    box.querySelector('button').onclick = (e) => {
      if (useW) d.waterTemp = round(w.water, 0.5);
      if (useA) d.airTemp = Math.round(w.air);
      e.target.textContent = 'Übernommen ✓';
      e.target.disabled = true;
      repaint();
    };
  }

  // Recently used sites first.
  const lastUse = {};
  dives.forEach((x) => { if (x.siteId && !lastUse[x.siteId]) lastUse[x.siteId] = x.date; });
  const siteList = [...sites].sort((a, b) => (lastUse[b.id] || '').localeCompare(lastUse[a.id] || '') || a.name.localeCompare(b.name));
  const seen = [...new Set(dives.flatMap((x) => x.sightings || []))];
  const speciesList = [...new Set([...SPECIES, ...seen])];
  const siteName = () => (newSite ? newSite.name : sites.find((s) => s.id === d.siteId)?.name || '');

  // ---------- steps ----------
  const steps = [
    {
      key: 'date', q: 'Hey! Wann warst du tauchen?', hint: 'Wisch die Räder nach links oder rechts.', noSkip: true,
      render: () => `
        <p class="wz-sub">Tag</p>${wheelHtml('wDay', dayItems())}
        ${on('time') ? `<p class="wz-sub">Uhrzeit</p>${wheelHtml('wTime', Array.from({ length: 288 }, (_, k) => { const t = `${pad(Math.floor(k / 12))}:${pad((k % 12) * 5)}`; return [t, t]; }))}` : ''}
        <p class="wz-pick-date">Länger her? <label class="link">Datum wählen<input type="date" id="wDate" value="${d.date}"></label></p>`,
      bind: (el) => {
        wheel(el.querySelector('#wDay'), d.date, (v) => (d.date = v));
        if (on('time')) {
          const [h, m] = (d.time || '10:00').split(':');
          wheel(el.querySelector('#wTime'), `${pad(+h)}:${pad(Math.floor(+m / 5) * 5)}`, (v) => (d.time = v));
        }
        el.querySelector('#wDate').onchange = (e) => { if (e.target.value) { d.date = e.target.value; show(index); } };
      },
    },
    {
      key: 'site', q: 'Wo warst du unten?', hint: 'Tipp auf einen Pin oder auf die Karte für einen neuen Platz.',
      render: () => `
        <div class="wz-map" id="wMap"></div>
        <div id="wNewBox" class="wz-row" ${newSite ? '' : 'hidden'}>
          <label><span>Name des neuen Platzes</span><input id="wNewName" value="${esc(newSite?.name || '')}" placeholder="z. B. Elphinstone"></label>
          <label><span>Gebiet</span><input id="wNewArea" value="${esc(newSite?.area || '')}" placeholder="z. B. Marsa Alam"></label>
        </div>
        <input type="search" id="wSiteQ" placeholder="Oder in der Liste suchen …" autocomplete="off">
        <div class="wz-list" id="wSites">${siteList.map((s) => `<button data-id="${s.id}" class="${s.id === d.siteId && !newSite ? 'on' : ''}"><b>${esc(s.name)}</b>${s.area ? `<span>${esc(s.area)}</span>` : ''}</button>`).join('')}</div>`,
      bind: (el) => {
        const list = el.querySelector('#wSites');
        const box = el.querySelector('#wNewBox');
        const pick = (id) => {
          d.siteId = id; newSite = null; box.hidden = true;
          if (marker) { marker.remove(); marker = null; }
          list.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x.dataset.id === id));
          setName(siteName());
        };
        list.onclick = (e) => { const b = e.target.closest('button'); if (b) { pick(b.dataset.id); next(); } };
        el.querySelector('#wSiteQ').oninput = (e) => {
          const q = e.target.value.toLowerCase();
          list.querySelectorAll('button').forEach((b) => (b.hidden = !b.textContent.toLowerCase().includes(q)));
        };
        el.querySelector('#wNewName').oninput = (e) => { newSite.name = e.target.value; setName(newSite.name); };
        el.querySelector('#wNewArea').oninput = (e) => (newSite.area = e.target.value);
        // Map: existing sites as pins, tap anywhere for a new site.
        let marker = null;
        const placed = sites.filter((s) => s.lat != null);
        const cur = newSite?.lat != null ? [newSite.lat, newSite.lng] : (() => { const s = sites.find((x) => x.id === d.siteId); return s?.lat != null ? [s.lat, s.lng] : null; })();
        const map = makeMap(el.querySelector('#wMap'), cur || [27.2, 33.9], cur ? 11 : 7);
        placed.forEach((s) => L.marker([s.lat, s.lng], { icon: pin(s.name, s.id === d.siteId && !newSite) }).addTo(map).on('click', () => { pick(s.id); toast(s.name); }));
        const setNew = (ll) => {
          newSite = { name: newSite?.name || '', area: newSite?.area || '', lat: ll.lat, lng: ll.lng };
          d.siteId = '';
          if (marker) marker.setLatLng(ll); else marker = L.marker(ll, { icon: pin(null, true), draggable: true }).addTo(map).on('dragend', (e) => setNew(e.target.getLatLng()));
          box.hidden = false;
          list.querySelectorAll('button').forEach((x) => x.classList.remove('on'));
          el.querySelector('#wNewName').focus({ preventScroll: true });
        };
        if (newSite?.lat != null) setNew({ lat: newSite.lat, lng: newSite.lng });
        map.on('click', (e) => setNew(e.latlng));
        setTimeout(() => map.invalidateSize(), 60);
      },
      done: () => (newSite && !newSite.name.trim() ? 'Wie heißt der neue Platz?' : null),
      skip: () => { d.siteId = ''; newSite = null; },
      sum: () => esc(siteName()),
      label: 'Platz',
    },
    on('entry') && {
      key: 'entry', q: 'Wie bist du ins Wasser gekommen?',
      render: () => `<div class="wz-entry" data-chips="entry">${ENTRY_TYPES.map(([v, l]) => `<button data-v="${v}" class="${d.entry === v ? 'on' : ''}"><svg viewBox="0 0 80 66">${ENTRY_ART[v]}</svg><span>${l}</span></button>`).join('')}</div>`,
      bind: (el) => chips(el, 'entry', (v) => { d.entry = v; setTimeout(next, 250); }),
      skip: () => (d.entry = ''),
      sum: () => ENTRY_TYPES.find((e) => e[0] === d.entry)?.[1] || '',
      label: 'Einstieg',
    },
    on('maxDepth') && {
      key: 'maxDepth', q: 'Wie tief bist du gekommen?', hint: 'Zieh die Schildkröte nach oben oder unten.',
      render: () => `<div class="wz-depth" id="wDepth">
          <div class="scale">${[0, 5, 10, 15, 20, 25, 30, 35, 40].map((m) => `<span style="top:${(m / 40) * 100}%">${m} m</span>`).join('')}</div>
          <div class="water"><div class="line" id="wDLine"></div><div class="diver" id="wDiver">${LOGO}</div></div>
        </div>
        <div class="wz-value"><button class="step" data-d="-0.5">−</button><b id="wDVal"></b><button class="step" data-d="0.5">+</button></div>`,
      bind: (el) => {
        const box = el.querySelector('.water');
        const paint = () => {
          const p = clamp(d.maxDepth, 0, 40) / 40;
          el.querySelector('#wDiver').style.top = `${p * 100}%`;
          el.querySelector('#wDLine').style.height = `${p * 100}%`;
          el.querySelector('#wDVal').textContent = `${fmt1(d.maxDepth)} m`;
        };
        drag(box, (x, y, r) => { d.maxDepth = round(clamp((y - r.top) / r.height, 0, 1) * 40, 0.1); paint(); });
        steppers(el, (s) => { d.maxDepth = clamp(round(d.maxDepth + s, 0.1), 0, 60); paint(); });
        paint();
      },
      skip: () => (d.maxDepth = null),
      sum: () => (d.maxDepth != null ? `${fmt1(d.maxDepth)} m` : ''),
      label: 'Tiefe',
    },
    on('duration') && {
      key: 'duration', q: 'Und wie lange warst du unten?', hint: 'Schieb den Punkt mit dem Daumen auf dem Bogen hoch oder runter.',
      render: () => `<div class="wz-quarter" id="wQuarter">
          <div class="val"><b id="wDurVal"></b><span>Minuten</span></div>
          ${quarterSvg()}
        </div>
        <div class="wz-value small"><button class="step" data-d="-1">−</button><span class="muted">1 min</span><button class="step" data-d="1">+</button></div>`,
      bind: (el) => {
        const q = el.querySelector('#wQuarter');
        const paint = () => {
          setQuarter(q, clamp(d.duration, 0, QMAX) / QMAX);
          el.querySelector('#wDurVal').textContent = d.duration;
        };
        drag(q, (x, y, r) => {
          // Angle around the bottom-right corner: 0 = pointing left, 1 = pointing up.
          const a = Math.atan2(r.bottom - y, r.right - x) / (Math.PI / 2);
          d.duration = Math.round(clamp(a, 0, 1) * QMAX);
          paint();
        });
        steppers(el, (s) => { d.duration = clamp(d.duration + s, 0, 240); paint(); });
        paint();
      },
      skip: () => (d.duration = null),
      sum: () => (d.duration != null ? `${d.duration} min` : ''),
      label: 'Dauer',
    },
    (on('waterTemp') || on('airTemp')) && {
      key: 'temps', q: on('waterTemp') && on('airTemp') ? 'Wie warm war das Wasser, und wie warm die Luft?' : on('waterTemp') ? 'Wie warm war das Wasser?' : 'Wie warm war die Luft?',
      hint: 'Schieb die Regler hoch oder runter.',
      render: () => `<div class="wz-weather" id="wWx"></div>
        <div class="wz-thermos">
          ${on('waterTemp') ? thermoHtml('water', 'Wasser', '<path d="M2 15c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/><path d="M2 19c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/><path d="M12 3c-2 3-4 5-4 7a4 4 0 0 0 8 0c0-2-2-4-4-7z"/>', TW) : ''}
          ${on('airTemp') ? thermoHtml('air', 'Luft', '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>', TA) : ''}
        </div>`,
      bind: (el) => {
        const paint = () => {
          if (on('waterTemp')) setThermo(el, 'water', d.waterTemp, TW);
          if (on('airTemp')) setThermo(el, 'air', d.airTemp, TA);
        };
        const bindT = (k, R, field, flag, step) => {
          const t = el.querySelector(`[data-thermo=${k}] .track`);
          if (!t) return;
          drag(t, (x, y, r) => { d[field] = round(R[0] + clamp((r.bottom - y) / r.height, 0, 1) * (R[1] - R[0]), step); touched[flag] = true; paint(); });
          el.querySelectorAll(`[data-thermo=${k}] .step`).forEach((b) => (b.onclick = () => { d[field] = clamp(round((d[field] ?? R[0]) + +b.dataset.d, step), R[0], R[1]); touched[flag] = true; paint(); }));
        };
        bindT('water', TW, 'waterTemp', 'water', 0.5);
        bindT('air', TA, 'airTemp', 'air', 1);
        paint();
        weatherInto(el.querySelector('#wWx'), paint);
      },
      skip: () => { d.waterTemp = null; d.airTemp = null; },
      sum: () => [d.waterTemp != null && on('waterTemp') ? `Wasser ${fmt1(d.waterTemp)} °C` : '', d.airTemp != null && on('airTemp') ? `Luft ${fmt1(d.airTemp)} °C` : ''].filter(Boolean).join(' · '),
      label: 'Temperatur',
    },
    on('current') && {
      key: 'current', q: 'Gab es Strömung?', hint: 'Schieb mich nach rechts, je stärker sie war.',
      render: () => `<div class="wz-flow" id="wFlow">${Array.from({ length: 14 }, (_, i) => `<i style="top:${6 + ((i * 37) % 88)}%;animation-delay:-${(i * 0.37) % 1.6}s;width:${30 + ((i * 23) % 50)}px"></i>`).join('')}<div class="wz-flow-turtle">${LOGO}</div></div>
        <div class="wz-track" id="wTrack"><div class="rail"></div><div class="knob" id="wCurKnob">${LOGO}</div></div>
        <div class="wz-stops">${CURRENT.map(([, l], i) => `<button data-i="${i}">${l}</button>`).join('')}</div>`,
      bind: (el) => {
        let pos = Math.max(0, CURRENT.findIndex((c) => c[0] === d.current));
        const paint = (p, snap = true) => {
          el.querySelector('#wCurKnob').style.left = `${(snap ? pos / 3 : p) * 100}%`;
          el.querySelector('#wFlow').dataset.level = pos;
          el.querySelectorAll('.wz-stops button').forEach((b) => b.classList.toggle('on', +b.dataset.i === pos));
          d.current = CURRENT[pos][0];
        };
        drag(el.querySelector('#wTrack'), (x, y, r) => { const p = clamp((x - r.left) / r.width, 0, 1); pos = Math.round(p * 3); paint(p, false); });
        el.querySelector('#wTrack').addEventListener('pointerup', () => paint());
        el.querySelector('.wz-stops').onclick = (e) => { const b = e.target.closest('button'); if (b) { pos = +b.dataset.i; paint(); } };
        paint();
      },
      skip: () => (d.current = ''),
      sum: () => CURRENT.find((c) => c[0] === d.current)?.[1] || '',
      label: 'Strömung',
    },
    on('visibility') && {
      key: 'visibility', q: 'Wie weit konntest du sehen?', hint: 'Schieb den Regler, bis es so aussieht wie unter Wasser.',
      render: () => `${maskSvg()}
        <input type="range" class="wz-range" id="wVisR" min="0" max="40" step="1" value="${d.visibility}">
        <div class="wz-value"><b id="wVVal"></b></div>`,
      bind: (el) => {
        const paint = () => {
          const v = d.visibility;
          el.querySelector('#wVVal').textContent = `${v}${v >= 40 ? '+' : ''} m`;
          el.querySelector('#vFog').setAttribute('opacity', (0.92 - (v / 40) * 0.85).toFixed(2));
          el.querySelector('#vFar').setAttribute('opacity', clamp((v - 8) / 14, 0, 1).toFixed(2));
          el.querySelector('#vMid').setAttribute('opacity', clamp((v - 5) / 10, 0, 1).toFixed(2));
        };
        el.querySelector('#wVisR').oninput = (e) => { d.visibility = +e.target.value; paint(); };
        paint();
      },
      skip: () => (d.visibility = null),
      sum: () => (d.visibility != null ? `${d.visibility} m` : ''),
      label: 'Sicht',
    },
    on('gear') && {
      key: 'suit', q: 'Was hattest du an?', hint: gear.list.length ? 'Tipp auf ein Profil, dann ist alles auf einmal ausgefüllt.' : 'Anzug, Dicke und was noch dazu kam.',
      render: () => `<div class="wz-col">
        ${gear.list.length ? `<div><p class="wz-sub">Wie immer?</p><div class="wz-chips" data-chips="gear">${gear.list.map((g) => `<button data-v="${g.id}" class="${g.name === d.gearName ? 'on' : ''}">${esc(g.name)}</button>`).join('')}</div></div>` : ''}
        <div><p class="wz-sub">Anzug</p><div class="wz-chips" data-chips="suit">${SUITS.map(([v, l]) => `<button data-v="${v}" class="${kit.suit === v ? 'on' : ''}">${l}</button>`).join('')}</div></div>
        <div id="wMmBox"><p class="wz-sub">Dicke</p><div class="wz-chips" data-chips="mm">${MM.map((v) => `<button data-v="${v}" class="${kit.mm === v ? 'on' : ''}">${v} mm</button>`).join('')}</div></div>
        <div><p class="wz-sub">Dazu</p><div class="wz-chips multi" id="wExtras">${EXTRAS.map((v) => `<button data-v="${v}" class="${kit.extras.includes(v) ? 'on' : ''}">${v}</button>`).join('')}</div></div>
      </div>`,
      bind: (el) => {
        const mmBox = el.querySelector('#wMmBox');
        const showMm = () => (mmBox.hidden = !['shorty', 'nass', 'halbtrocken'].includes(kit.suit));
        showMm();
        chips(el, 'gear', (v) => {
          const g = gear.list.find((x) => x.id === v);
          Object.assign(d, { suit: g.suit, weight: g.weight, tank: g.tank, gas: g.gas, extra: g.extra, gearName: g.name });
          readKit();
          show(index);
        });
        chips(el, 'suit', (v) => { kit.suit = v; showMm(); writeKit(); });
        chips(el, 'mm', (v) => { kit.mm = v; writeKit(); });
        el.querySelector('#wExtras').onclick = (e) => {
          const b = e.target.closest('button');
          if (!b) return;
          kit.extras = kit.extras.includes(b.dataset.v) ? kit.extras.filter((x) => x !== b.dataset.v) : [...kit.extras, b.dataset.v];
          b.classList.toggle('on');
          writeKit();
        };
      },
      skip: () => {},
      sum: () => esc([d.suit, d.extra].filter(Boolean).join(' · ')),
      label: 'Anzug',
    },
    on('gear') && {
      key: 'weight', q: 'Wie viel Blei hattest du dabei?', hint: 'Wisch das Rad, und sag mir, ob es gepasst hat.',
      render: () => `<div class="wz-col">
        <div class="wz-big" id="wKg"></div>
        ${wheelHtml('wWeight', Array.from({ length: 61 }, (_, k) => [String(k / 2), fmt1(k / 2)]))}
        <div><p class="wz-sub">Hat es gepasst?</p><div class="wz-chips" data-chips="wcheck">${WCHECK.map(([v, l]) => `<button data-v="${v}" class="${d.weightCheck === v ? 'on' : ''}">${l}</button>`).join('')}</div></div>
      </div>`,
      bind: (el) => {
        const paint = () => (el.querySelector('#wKg').innerHTML = d.weight != null ? `${fmt1(d.weight)} <small>kg</small>` : '– <small>kg</small>');
        paint();
        wheel(el.querySelector('#wWeight'), String(d.weight ?? 6), (v) => { d.weight = +v; paint(); });
        if (d.weight == null) { d.weight = 6; paint(); }
        chips(el, 'wcheck', (v) => (d.weightCheck = v));
      },
      skip: () => {},
      sum: () => [d.weight != null ? `${fmt1(d.weight)} kg` : '', WCHECK.find((w) => w[0] === d.weightCheck)?.[1] || ''].filter(Boolean).join(' · '),
      label: 'Blei',
    },
    on('gear') && {
      key: 'tank', q: 'Welche Flasche und welches Gas?',
      render: () => `<div class="wz-col">
        <div><p class="wz-sub">Material</p><div class="wz-chips" data-chips="mat">${TANK_MAT.map(([v, l]) => `<button data-v="${v}" class="${d.tankMat === v ? 'on' : ''}">${l}</button>`).join('')}</div></div>
        <div><p class="wz-sub">Größe</p><div class="wz-chips" data-chips="size">${TANK_L.map((v) => `<button data-v="${v}" class="${+d.tank === v ? 'on' : ''}">${fmt1(v)} l</button>`).join('')}</div></div>
        <div><p class="wz-sub">Gas</p><div class="wz-chips" data-chips="gas">${['Luft', 'Nitrox'].map((v) => `<button data-v="${v}" class="${kit.gas === v ? 'on' : ''}">${v}</button>`).join('')}</div></div>
        <div id="wO2Box"><p class="wz-sub">Sauerstoff</p>${wheelHtml('wO2', Array.from({ length: 19 }, (_, k) => [String(22 + k), `${22 + k} %`]))}</div>
      </div>`,
      bind: (el) => {
        const o2 = el.querySelector('#wO2Box');
        const showO2 = () => (o2.hidden = kit.gas !== 'Nitrox');
        showO2();
        chips(el, 'mat', (v) => (d.tankMat = v));
        chips(el, 'size', (v) => (d.tank = +v));
        let o2Ready = false;
        const initO2 = () => { if (o2Ready || o2.hidden) return; o2Ready = true; wheel(el.querySelector('#wO2'), String(kit.o2), (x) => { kit.o2 = +x; writeGas(); }); };
        chips(el, 'gas', (v) => { kit.gas = v; showO2(); writeGas(); initO2(); });
        initO2();
      },
      skip: () => {},
      sum: () => esc([TANK_MAT.find((t) => t[0] === d.tankMat)?.[1], d.tank ? `${fmt1(d.tank)} l` : '', d.gas].filter(Boolean).join(' · ')),
      label: 'Flasche & Gas',
    },
    on('pressure') && {
      key: 'pressure', q: 'Wie viel Luft hattest du am Anfang und am Ende?',
      render: () => `<div class="wz-tank"><div class="tankwrap"><svg class="valve" viewBox="0 0 70 44"><rect x="27" y="14" width="16" height="30" rx="2"/><rect x="19" y="4" width="32" height="10" rx="5"/><rect x="43" y="22" width="16" height="10" rx="3"/></svg><div class="tank"><i id="wTankEnd"></i><i id="wTankUsed"></i></div></div>
        <div class="wz-sliders">
          <label><span>Start <b id="wSB"></b></span><input type="range" class="wz-range" id="wStart" min="100" max="300" step="5" value="${d.startBar}"></label>
          <label><span>Ende <b id="wEB"></b></span><input type="range" class="wz-range" id="wEnd" min="0" max="300" step="5" value="${d.endBar}"></label>
          <p class="muted small" id="wUsed"></p>
        </div></div>`,
      bind: (el) => {
        const paint = () => {
          if (d.endBar > d.startBar) d.endBar = d.startBar;
          el.querySelector('#wEnd').value = d.endBar;
          el.querySelector('#wSB').textContent = `${d.startBar} bar`;
          el.querySelector('#wEB').textContent = `${d.endBar} bar`;
          el.querySelector('#wTankEnd').style.height = `${(d.endBar / 300) * 100}%`;
          el.querySelector('#wTankUsed').style.height = `${((d.startBar - d.endBar) / 300) * 100}%`;
          el.querySelector('#wTankUsed').style.bottom = `${(d.endBar / 300) * 100}%`;
          el.querySelector('#wUsed').textContent = `Verbraucht: ${d.startBar - d.endBar} bar`;
        };
        el.querySelector('#wStart').oninput = (e) => { d.startBar = +e.target.value; paint(); };
        el.querySelector('#wEnd').oninput = (e) => { d.endBar = +e.target.value; paint(); };
        paint();
      },
      skip: () => { d.startBar = null; d.endBar = null; },
      sum: () => (d.startBar != null ? `${d.startBar} → ${d.endBar} bar` : ''),
      label: 'Druck',
    },
    (on('buddy') || on('center')) && {
      key: 'people', q: 'Mit wem warst du unterwegs?',
      render: () => `<div class="wz-col">
        ${on('buddy') ? `<label><span>Buddy</span><input id="wBuddy" value="${esc(d.buddy)}"></label>` : ''}
        ${on('center') ? `<label><span>Tauchbasis</span><input id="wCenter" value="${esc(d.center)}" placeholder="z. B. Orca Dive Club"></label>` : ''}</div>`,
      bind: (el) => {
        el.querySelector('#wBuddy')?.addEventListener('input', (e) => (d.buddy = e.target.value));
        el.querySelector('#wCenter')?.addEventListener('input', (e) => (d.center = e.target.value));
      },
      skip: () => { d.buddy = ''; d.center = ''; },
      sum: () => esc([d.buddy, d.center].filter(Boolean).join(' · ')),
      label: 'Buddy & Basis',
    },
    on('sightings') && {
      key: 'sightings', q: 'Was hast du gesehen?', hint: 'Tipp alles an, was dabei war.',
      render: () => `<div class="wz-chips multi" id="wSpecies">${speciesList.map((s) => `<button data-v="${esc(s)}" class="${d.sightings.includes(s) ? 'on' : ''}">${esc(s)}</button>`).join('')}</div>
        <div class="wz-add"><input id="wSpAdd" placeholder="Noch was anderes …"><button class="btn small" id="wSpBtn">Dazu</button></div>`,
      bind: (el) => {
        el.querySelector('#wSpecies').onclick = (e) => {
          const b = e.target.closest('button');
          if (!b) return;
          const v = b.dataset.v;
          d.sightings = d.sightings.includes(v) ? d.sightings.filter((x) => x !== v) : [...d.sightings, v];
          b.classList.toggle('on');
        };
        const add = () => {
          const v = el.querySelector('#wSpAdd').value.trim();
          if (!v) return;
          if (!d.sightings.includes(v)) d.sightings.push(v);
          if (!speciesList.includes(v)) speciesList.unshift(v);
          show(index);
        };
        el.querySelector('#wSpBtn').onclick = add;
        el.querySelector('#wSpAdd').onkeydown = (e) => e.key === 'Enter' && add();
      },
      skip: () => (d.sightings = []),
      sum: () => esc(d.sightings.join(', ')),
      label: 'Gesehen',
    },
    on('rating') && {
      key: 'rating', q: 'Und? Wie war der Tauchgang?',
      render: () => `<div class="wz-stars" id="wStars">${[1, 2, 3, 4, 5].map((r) => `<button data-r="${r}" class="${r <= d.rating ? 'on' : ''}" aria-label="${r}">${SHELL}</button>`).join('')}</div>
        <p class="wz-mood" id="wMood"></p>`,
      bind: (el) => {
        const moods = ['', 'Naja, kommt vor.', 'Ganz okay.', 'Schöner Tauchgang!', 'Richtig gut!', 'Wow, Traumtauchgang!'];
        const paint = () => {
          el.querySelectorAll('#wStars button').forEach((b) => b.classList.toggle('on', +b.dataset.r <= d.rating));
          el.querySelector('#wMood').textContent = moods[d.rating];
        };
        el.querySelector('#wStars').onclick = (e) => { const b = e.target.closest('button'); if (b) { d.rating = +b.dataset.r; paint(); } };
        paint();
      },
      skip: () => (d.rating = 0),
      sum: () => shells(d.rating),
      label: 'Bewertung',
    },
    on('notes') && {
      key: 'notes', q: 'Magst du noch was dazu aufschreiben?',
      render: () => `<textarea id="wNotes" rows="5" placeholder="Was war besonders?">${esc(d.notes)}</textarea>`,
      bind: (el) => (el.querySelector('#wNotes').oninput = (e) => (d.notes = e.target.value)),
      skip: () => (d.notes = ''),
      sum: () => esc(d.notes.length > 40 ? d.notes.slice(0, 40) + ' …' : d.notes),
      label: 'Notizen',
    },
    {
      key: 'summary', q: 'Super, das war’s! Passt alles so?', hint: 'Tipp auf eine Zeile, um sie zu ändern.', noSkip: true, final: true,
      render: () => `<div class="card wz-sum">
          <button data-k="date"><span>Datum</span><b>${new Date(d.date).toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}${on('time') && d.time ? `, ${esc(d.time)}` : ''}</b><i>›</i></button>
          ${steps.filter((s) => s.sum).map((s) => `<button data-k="${s.key}"><span>${s.label}</span><b>${s.sum() || '<em>–</em>'}</b><i>›</i></button>`).join('')}
        </div>`,
      bind: (el) => {
        el.querySelector('.wz-sum').onclick = (e) => {
          const b = e.target.closest('button');
          if (!b) return;
          review = true;
          show(steps.findIndex((s) => s.key === b.dataset.k));
        };
      },
    },
  ].filter(Boolean);
  const SUMMARY = steps.length - 1;

  // ---------- helpers ----------
  function chips(el, name, onPick) {
    const box = el.querySelector(`[data-chips=${name}]`);
    if (!box) return;
    box.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      box.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
      onPick(b.dataset.v);
    };
  }
  function steppers(el, onStep) {
    el.querySelectorAll('.wz-value .step').forEach((b) => (b.onclick = () => onStep(+b.dataset.d)));
  }
  function drag(target, onMove) {
    const move = (e) => onMove(e.clientX, e.clientY, target.getBoundingClientRect());
    target.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      target.setPointerCapture(e.pointerId);
      move(e);
      target.onpointermove = move;
    });
    target.addEventListener('pointerup', () => (target.onpointermove = null));
    target.addEventListener('pointercancel', () => (target.onpointermove = null));
  }
  function dayItems() {
    const days = [];
    const wd = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
    for (let i = -120; i <= 1; i++) {
      const t = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
      const v = iso(t);
      days.push([v, `<small>${i === 0 ? 'Heute' : i === -1 ? 'Gestern' : wd[t.getDay()]}</small>${t.getDate()}.${t.getMonth() + 1}.`]);
    }
    if (!days.some((x) => x[0] === d.date)) days.unshift([d.date, `<small>${new Date(d.date).getFullYear()}</small>${new Date(d.date).getDate()}.${new Date(d.date).getMonth() + 1}.`]);
    return days;
  }
  function wheelHtml(id, items) {
    return `<div class="wz-wheel" id="${id}"><div class="strip">${items.map(([v, l]) => `<button data-v="${v}">${l}</button>`).join('')}</div></div>`;
  }
  function wheel(el, value, onPick) {
    const strip = el.querySelector('.strip');
    const items = [...strip.children];
    let idx = Math.max(0, items.findIndex((b) => b.dataset.v === value));
    const mark = () => items.forEach((b, i) => b.classList.toggle('on', i === idx));
    const centerOn = (i, smooth) => strip.scrollTo({ left: items[i].offsetLeft - strip.clientWidth / 2 + items[i].offsetWidth / 2, behavior: smooth ? 'smooth' : 'auto' });
    requestAnimationFrame(() => centerOn(idx, false));
    mark();
    let t;
    strip.addEventListener('scroll', () => {
      clearTimeout(t);
      t = setTimeout(() => {
        const mid = strip.scrollLeft + strip.clientWidth / 2;
        let best = 0, dist = Infinity;
        items.forEach((b, i) => { const c = b.offsetLeft + b.offsetWidth / 2; if (Math.abs(c - mid) < dist) { dist = Math.abs(c - mid); best = i; } });
        if (best !== idx) { idx = best; mark(); onPick(items[idx].dataset.v); }
      }, 90);
    });
    strip.onclick = (e) => { const b = e.target.closest('button'); if (b) { idx = items.indexOf(b); mark(); onPick(b.dataset.v); centerOn(idx, true); } };
  }

  // ---------- flow ----------
  let index = 0;
  app.innerHTML = `
    <div class="wz">
      <header class="bar"><button class="back" id="wCancel">Abbrechen</button><a class="btn small ghost" href="#/dive/new/form">Formular</a></header>
      <div class="wz-prog"><i id="wProg"></i></div>
      <div class="wz-talk"><div class="wz-turtle">${LOGO}</div><div class="wz-bubble"><p id="wQ"></p><span id="wHint"></span></div></div>
      <div class="wz-body" id="wBody"></div>
      <div class="wz-nav">
        <button class="btn" id="wBack">‹ Zurück</button>
        <button class="btn ghost" id="wSkip">Überspringen</button>
        <button class="btn primary" id="wNext">Weiter ›</button>
      </div>
    </div>`;
  const $ = (s) => app.querySelector(s);
  const setName = () => {};

  function show(i) {
    index = i;
    const s = steps[i];
    $('#wQ').textContent = s.q;
    $('#wHint').textContent = s.hint || '';
    $('#wProg').style.width = `${((i + 1) / steps.length) * 100}%`;
    $('#wBack').disabled = i === 0;
    $('#wBack').style.visibility = review && !s.final ? 'hidden' : 'visible';
    $('#wSkip').style.visibility = s.noSkip ? 'hidden' : 'visible';
    $('#wNext').textContent = s.final ? 'Speichern ✓' : review ? 'Übersicht ›' : 'Weiter ›';
    const body = $('#wBody');
    body.innerHTML = s.render();
    body.classList.remove('in');
    void body.offsetWidth;
    body.classList.add('in');
    s.bind(body);
    document.getElementById('scroller')?.scrollTo(0, 0);
  }
  function next() {
    const s = steps[index];
    const problem = s.done?.();
    if (problem) return toast(problem);
    if (s.final) return save();
    show(review ? SUMMARY : index + 1);
  }
  $('#wNext').onclick = next;
  $('#wSkip').onclick = () => { steps[index].skip?.(); show(review ? SUMMARY : index + 1); };
  $('#wBack').onclick = () => index > 0 && show(index - 1);
  $('#wCancel').onclick = () => (location.hash = '#/');

  async function save() {
    if (newSite) {
      const site = { id: db.uid(), name: newSite.name.trim(), area: (newSite.area || '').trim(), lat: newSite.lat ?? null, lng: newSite.lng ?? null, notes: '' };
      await db.put('sites', site);
      d.siteId = site.id;
    }
    const out = { ...d, id: db.uid(), siteId: d.siteId || null, buddy: d.buddy.trim(), center: d.center.trim(), notes: d.notes.trim(), createdAt: Date.now(), updatedAt: Date.now() };
    if (!on('pressure')) { delete out.startBar; delete out.endBar; }
    if (!on('airTemp')) delete out.airTemp;
    if (!on('current')) delete out.current;
    if (!on('time')) delete out.time;
    await db.put('dives', out);
    askPersist();
    toast('Gespeichert. Danke fürs Erzählen!');
    location.hash = `#/dive/${out.id}`;
  }

  show(0);
}

// ---------- drawing helpers ----------
const TW = [10, 35]; // water °C
const TA = [-10, 45]; // air °C
const QMAX = 90; // minutes on the quarter wheel

function thermoHtml(k, label, ic, R) {
  const ticks = [];
  for (let t = Math.ceil(R[0] / 10) * 10; t <= R[1]; t += 10) ticks.push(`<span style="bottom:${((t - R[0]) / (R[1] - R[0])) * 100}%">${t}°</span>`);
  return `<div class="wz-thermo ${k}" data-thermo="${k}">
    <div class="head"><svg viewBox="0 0 24 24" class="ic">${ic}</svg><span>${label}</span></div>
    <div class="steps"><button class="step" data-d="-${k === 'air' ? 1 : 0.5}">−</button><b class="tval"></b><button class="step" data-d="${k === 'air' ? 1 : 0.5}">+</button></div>
    <div class="body"><div class="ticks">${ticks.join('')}</div><div class="track"><i class="fill"></i><i class="thumb"></i></div></div>
  </div>`;
}
function setThermo(el, k, v, R) {
  const box = el.querySelector(`[data-thermo=${k}]`);
  const p = v == null ? 0 : clamp((v - R[0]) / (R[1] - R[0]), 0, 1);
  box.querySelector('.fill').style.height = `${p * 100}%`;
  box.querySelector('.thumb').style.bottom = `${p * 100}%`;
  box.querySelector('.tval').textContent = v == null ? '–' : `${fmt1(v)} °C`;
}

// Quarter wheel in the bottom-right corner, sized for a right thumb.
function quarterSvg() {
  const R = 230, cx = 280, cy = 280;
  const pt = (f, r = R) => [cx - r * Math.cos(f * Math.PI / 2), cy - r * Math.sin(f * Math.PI / 2)];
  const ticks = [];
  for (let m = 0; m <= QMAX; m += 5) {
    const [x1, y1] = pt(m / QMAX, R + 18);
    const [x2, y2] = pt(m / QMAX, R + (m % 15 ? 26 : 32));
    ticks.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`);
    if (m % 15 === 0) { const [tx, ty] = pt(m / QMAX, R - 30); ticks.push(`<text x="${tx}" y="${ty + 4}">${m}</text>`); }
  }
  const [sx, sy] = pt(0), [ex, ey] = pt(1);
  return `<svg viewBox="0 0 280 280" preserveAspectRatio="xMaxYMax meet">
    <path class="track" d="M${sx} ${sy} A${R} ${R} 0 0 1 ${ex} ${ey}"/>
    <path class="arc" id="qArc"/>
    <g class="ticks">${ticks.join('')}</g>
    <circle class="thumb" id="qThumb" r="20"/>
  </svg>`;
}
function setQuarter(el, f) {
  const R = 230, cx = 280, cy = 280;
  const pt = (g) => [cx - R * Math.cos(g * Math.PI / 2), cy - R * Math.sin(g * Math.PI / 2)];
  const [sx, sy] = pt(0), [x, y] = pt(f);
  el.querySelector('#qArc').setAttribute('d', f < 0.003 ? '' : `M${sx} ${sy} A${R} ${R} 0 0 1 ${x} ${y}`);
  const t = el.querySelector('#qThumb');
  t.setAttribute('cx', x);
  t.setAttribute('cy', y);
}

// The view through a dive mask: reef, corals and fish fade with visibility.
function maskSvg() {
  const fish = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" fill="${c}" d="M0 0c8-8 22-8 30 0-8 8-22 8-30 0zM30 0l10-7v14z"/>`;
  const fishL = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${-s} ${s})" fill="${c}" d="M0 0c8-8 22-8 30 0-8 8-22 8-30 0zM30 0l10-7v14z"/>`;
  // Symmetric frame around x = 160, with a nose pocket in the middle.
  const frame = 'M30 30h260a22 22 0 0 1 22 22v62a34 34 0 0 1-34 34h-80c-8-24-18-38-38-38s-30 14-38 38h-80a34 34 0 0 1-34-34v-62a22 22 0 0 1 22-22z';
  const branch = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="${c}" stroke-width="5" stroke-linecap="round" fill="none"><path d="M0 0v-30M0-14l-12-14M0-20l11-13M-12-28l-4-8M11-33l5-7"/></g>`;
  const fan = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" fill="${c}" d="M0 0c-3-10-22-14-24-30 6-10 18-14 24-14s18 4 24 14c-2 16-21 20-24 30z"/>`;
  return `<svg class="wz-mask" viewBox="0 0 320 190">
    <defs>
      <clipPath id="mClip"><path d="${frame}"/></clipPath>
      <linearGradient id="mSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2aa3a4"/><stop offset="1" stop-color="#0b4a5a"/></linearGradient>
    </defs>
    <g clip-path="url(#mClip)">
      <rect width="320" height="190" fill="url(#mSea)"/>
      <g id="vFar" fill="#13646f">
        <g transform="rotate(-8 205 100)">
          <path d="M150 104h120l-14 22h-96z"/>
          <path d="M176 104v-14h40v14M222 104v-26M226 80l-10-4M196 90v-20"/>
          <path d="M176 104v-14h40v14z"/><rect x="220" y="70" width="4" height="34"/><rect x="194" y="74" width="3" height="16"/>
          <circle cx="186" cy="97" r="2.5" fill="#2aa3a4"/><circle cx="198" cy="97" r="2.5" fill="#2aa3a4"/>
        </g>
        ${fish(250, 56, 0.4, '#13646f')}${fishL(90, 60, 0.45, '#13646f')}${fish(64, 74, 0.35, '#13646f')}
        <path d="M0 122c30-12 50-8 70-16s40-2 60 4 60-12 90-6 70 6 100-4v90H0z" fill="#0f5a66"/>
        ${branch(40, 118, 0.8, '#0f5a66')}${fan(285, 118, 0.7, '#0f5a66')}${branch(128, 116, 0.6, '#0f5a66')}
      </g>
      <g id="vMid">${fish(150, 90, 0.75, '#ffd166')}${fishL(130, 104, 0.6, '#f4a259')}
        <path d="M0 150c20-10 40-6 60-14s30 4 50 0 40-16 70-10 50 12 80 4 40-6 60-2v60H0z" fill="#0b4652"/>
        ${fan(78, 146, 0.9, '#c0577a')}${branch(250, 146, 0.9, '#d98c4a')}${branch(200, 150, 0.7, '#c0577a')}
      </g>
      ${fish(40, 126, 1, '#ffd166')}${fishL(268, 118, 0.9, '#8be0c5')}
      <g fill="#3b7a57"><path d="M18 190c0-30 6-44 14-56 4 14 2 26 8 34 2-18 10-26 16-30-2 20 2 36 0 52z"/><path d="M302 190c0-30-6-44-14-56-4 14-2 26-8 34-2-18-10-26-16-30 2 20-2 36 0 52z"/></g>
      <g fill="#e07a5f" opacity=".85"><circle cx="92" cy="178" r="10"/><circle cx="106" cy="182" r="8"/><circle cx="214" cy="180" r="10"/><circle cx="228" cy="183" r="8"/></g>
      ${branch(150, 190, 0.8, '#e9a06b')}
      <rect id="vFog" width="320" height="190" fill="#6d9a98"/>
    </g>
    <path d="${frame}" fill="none" stroke="#1c1c1e" stroke-width="10"/>
    <path d="${frame}" fill="none" stroke="#4cc38a" stroke-width="2.5" opacity=".7"/>
    <path d="M58 44c24-5 48-5 66-2M196 42c18-3 42-3 66 2" stroke="#fff" stroke-opacity=".25" stroke-width="5" fill="none" stroke-linecap="round"/>
  </svg>`;
}
