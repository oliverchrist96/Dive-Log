// Guided dive logging: Schildi asks one question at a time.
// Every answer has a fitting control (depth gauge, dial, knob, sliders, chips) and can be skipped.

const SPECIES = ['Schildkröte', 'Napoleon', 'Delfine', 'Rotfeuerfisch', 'Muräne', 'Anemonenfisch', 'Rochen', 'Barrakudas',
  'Oktopus', 'Sepia', 'Drückerfisch', 'Steinfisch', 'Riffhai', 'Dugong', 'Nacktschnecke', 'Kugelfisch'];

const CURRENT = [['keine', 'Keine'], ['leicht', 'Leicht'], ['mittel', 'Mittel'], ['stark', 'Stark']];

const fmt1 = (v) => (v == null ? '–' : (Math.round(v * 10) / 10).toLocaleString('de-DE'));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const round = (v, step) => Math.round(v / step) * step;

export async function diveWizard({ db, esc, LOGO, toast, app, on, gear, dives, sites, S, askPersist }) {
  const last = dives[0];
  const maxNo = dives.reduce((m, x) => Math.max(m, x.no || 0), 0);
  const defGear = gear.list.find((g) => g.id === gear.defaultId) || gear.list[0];
  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  const d = {
    no: maxNo ? maxNo + 1 : Number(S.startNo) || 1,
    date: today,
    time: new Date().toTimeString().slice(0, 5),
    siteId: last?.siteId || '',
    buddy: S.buddy ?? last?.buddy ?? '',
    center: last?.center || '',
    entry: last?.entry || 'boot',
    current: last?.current || 'keine',
    airTemp: last?.airTemp ?? null,
    maxDepth: last?.maxDepth ?? 18,
    duration: last?.duration ?? 50,
    waterTemp: last?.waterTemp ?? 26,
    visibility: last?.visibility ?? 20,
    startBar: 200,
    endBar: last?.endBar ?? 60,
    sightings: [],
    rating: 0,
    notes: '',
    ...(defGear ? { suit: defGear.suit, weight: defGear.weight, tank: defGear.tank, gas: defGear.gas, extra: defGear.extra, gearName: defGear.name }
      : { suit: last?.suit ?? '', weight: last?.weight ?? null, tank: last?.tank ?? 12, gas: last?.gas ?? 'Luft' }),
  };
  let newSite = null;
  const touched = { water: false, air: false };
  let weather = null; // { key, state, water, air }

  // Weather for the site, day and time of the dive. Only when online; the app works fine without it.
  async function loadWeather() {
    const site = newSite ? null : sites.find((s) => s.id === d.siteId);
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
    if (w.water != null && on('waterTemp')) { parts.push(`Wasser ${fmt1(w.water)} °C`); if (!touched.water) d.waterTemp = round(w.water, 0.5); }
    if (w.air != null && on('airTemp')) { parts.push(`Luft ${fmt1(w.air)} °C`); if (!touched.air) d.airTemp = Math.round(w.air); }
    box.innerHTML = `Laut Wetterdaten: <b>${parts.join(', ')}</b>. Ich hab's schon eingestellt, du kannst es noch ändern.<small>Daten: Open-Meteo.com</small>`;
    repaint();
  }

  // Recently used sites first.
  const lastUse = {};
  dives.forEach((x) => { if (x.siteId && !lastUse[x.siteId]) lastUse[x.siteId] = x.date; });
  const siteList = [...sites].sort((a, b) => (lastUse[b.id] || '').localeCompare(lastUse[a.id] || '') || a.name.localeCompare(b.name));
  const seen = [...new Set(dives.flatMap((x) => x.sightings || []))];
  const speciesList = [...new Set([...SPECIES, ...seen])];

  // ---------- steps ----------
  const steps = [
    {
      key: 'date', q: 'Hey! Wann warst du tauchen?', noSkip: true,
      render: () => `
        <div class="wz-chips" data-chips="date">
          <button data-v="${today}" class="${d.date === today ? 'on' : ''}">Heute</button>
          <button data-v="${yesterday}" class="${d.date === yesterday ? 'on' : ''}">Gestern</button>
        </div>
        <div class="wz-row"><label><span>Datum</span><input type="date" id="wDate" value="${d.date}"></label>
        ${on('time') ? `<label><span>Uhrzeit</span><input type="time" id="wTime" value="${esc(d.time)}"></label>` : ''}</div>`,
      bind: (el) => {
        chips(el, 'date', (v) => { d.date = v; el.querySelector('#wDate').value = v; });
        el.querySelector('#wDate').onchange = (e) => { d.date = e.target.value; el.querySelectorAll('[data-chips=date] button').forEach((b) => b.classList.toggle('on', b.dataset.v === d.date)); };
        el.querySelector('#wTime')?.addEventListener('change', (e) => (d.time = e.target.value));
      },
      skip: () => {},
    },
    {
      key: 'site', q: 'Wo warst du unten?',
      render: () => `
        <input type="search" id="wSiteQ" placeholder="Platz suchen …" autocomplete="off">
        <div class="wz-list" id="wSites">${siteList.map((s) => `<button data-id="${s.id}" class="${s.id === d.siteId && !newSite ? 'on' : ''}"><b>${esc(s.name)}</b>${s.area ? `<span>${esc(s.area)}</span>` : ''}</button>`).join('')}</div>
        <button class="btn small" id="wNew">+ Neuer Platz</button>
        <div id="wNewBox" ${newSite ? '' : 'hidden'} class="wz-row">
          <label><span>Name</span><input id="wNewName" value="${esc(newSite?.name || '')}" placeholder="z. B. Elphinstone"></label>
          <label><span>Gebiet</span><input id="wNewArea" value="${esc(newSite?.area || '')}" placeholder="z. B. Marsa Alam"></label>
        </div>`,
      bind: (el) => {
        const list = el.querySelector('#wSites');
        list.onclick = (e) => {
          const b = e.target.closest('button');
          if (!b) return;
          d.siteId = b.dataset.id; newSite = null;
          el.querySelector('#wNewBox').hidden = true;
          list.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
          next();
        };
        el.querySelector('#wSiteQ').oninput = (e) => {
          const q = e.target.value.toLowerCase();
          list.querySelectorAll('button').forEach((b) => (b.hidden = !b.textContent.toLowerCase().includes(q)));
        };
        el.querySelector('#wNew').onclick = () => {
          newSite = newSite || { name: el.querySelector('#wSiteQ').value.trim(), area: '' };
          el.querySelector('#wNewBox').hidden = false;
          el.querySelector('#wNewName').value = newSite.name;
          list.querySelectorAll('button').forEach((x) => x.classList.remove('on'));
          el.querySelector('#wNewName').focus();
        };
        el.querySelector('#wNewName').oninput = (e) => (newSite.name = e.target.value);
        el.querySelector('#wNewArea').oninput = (e) => (newSite.area = e.target.value);
      },
      done: () => (newSite && !newSite.name.trim() ? 'Wie heißt der neue Platz?' : null),
      skip: () => { d.siteId = ''; newSite = null; },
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
    },
    on('duration') && {
      key: 'duration', q: 'Und wie lange warst du unten?', hint: 'Fahr mit dem Finger um den Ring. Eine Runde sind 90 Minuten.',
      render: () => `<div class="wz-dial" id="wDial">${ringSvg()}<div class="center"><b id="wDurVal"></b><span>Minuten</span></div></div>
        <div class="wz-value"><button class="step" data-d="-1">−</button><span class="muted">1 min</span><button class="step" data-d="1">+</button></div>`,
      bind: (el) => {
        const dial = el.querySelector('#wDial');
        const paint = () => {
          setRing(dial, Math.min(d.duration, 90) / 90);
          el.querySelector('#wDurVal').textContent = d.duration;
        };
        drag(dial, (x, y, r) => {
          const a = angle(x, y, r);
          // Don't jump across 12 o'clock: clamp at 0 or 90.
          if (d.duration > 75 && a < 0.15) d.duration = 90;
          else if (d.duration < 15 && a > 0.85) d.duration = 0;
          else d.duration = Math.round(a * 90);
          paint();
        });
        steppers(el, (s) => { d.duration = clamp(d.duration + s, 0, 240); paint(); });
        paint();
      },
      skip: () => (d.duration = null),
    },
    (on('waterTemp') || on('airTemp')) && {
      key: 'temps', q: on('waterTemp') ? 'Wie warm war das Wasser?' : 'Wie warm war es draußen?', hint: on('waterTemp') ? 'Dreh den Regler.' : '',
      render: () => `<div class="wz-weather" id="wWx"></div>
        ${on('waterTemp') ? `<div class="wz-knob" id="wKnob">
          <svg viewBox="0 0 200 200"><path d="${arcPath(100, 100, 86, -135, 135)}" class="track"/><path id="wKArc" class="arc"/>
          ${[16, 20, 24, 28, 32].map((t) => { const a = ((t - 14) / 20) * 270 - 135; const [x, y] = polar(100, 100, 70, a); return `<text x="${x}" y="${y + 4}">${t}</text>`; }).join('')}</svg>
          <div class="cap" id="wKCap"><i></i></div>
        </div>
        <div class="wz-value"><button class="step" data-d="-0.5">−</button><b id="wTVal"></b><button class="step" data-d="0.5">+</button></div>` : ''}
        ${on('airTemp') ? `<label class="wz-air"><span>Luft <b id="wAVal"></b></span><input type="range" class="wz-range" id="wAir" min="5" max="45" step="1" value="${d.airTemp ?? 28}"></label>` : ''}`,
      bind: (el) => {
        const paint = () => {
          if (on('waterTemp')) {
            const a = ((clamp(d.waterTemp, 14, 34) - 14) / 20) * 270 - 135;
            el.querySelector('#wKCap').style.transform = `rotate(${a}deg)`;
            el.querySelector('#wKArc').setAttribute('d', arcPath(100, 100, 86, -135, a));
            el.querySelector('#wTVal').textContent = `${fmt1(d.waterTemp)} °C`;
          }
          if (on('airTemp')) {
            el.querySelector('#wAir').value = d.airTemp ?? 28;
            el.querySelector('#wAVal').textContent = d.airTemp == null ? '–' : `${fmt1(d.airTemp)} °C`;
          }
        };
        const knob = el.querySelector('#wKnob');
        if (knob) {
          drag(knob, (x, y, r) => {
            let deg = angle(x, y, r) * 360;
            if (deg > 180) deg -= 360;
            deg = clamp(deg, -135, 135);
            d.waterTemp = round(14 + ((deg + 135) / 270) * 20, 0.5);
            touched.water = true;
            paint();
          });
          steppers(el, (s) => { d.waterTemp = clamp(d.waterTemp + s, 0, 40); touched.water = true; paint(); });
        }
        el.querySelector('#wAir')?.addEventListener('input', (e) => { d.airTemp = +e.target.value; touched.air = true; paint(); });
        paint();
        weatherInto(el.querySelector('#wWx'), paint);
      },
      skip: () => { d.waterTemp = null; d.airTemp = null; },
    },
    on('visibility') && {
      key: 'visibility', q: 'Wie weit konntest du sehen?',
      render: () => `<div class="wz-vis" id="wVis"><div class="fog" id="wFog"></div>${LOGO}</div>
        <input type="range" class="wz-range" id="wVisR" min="0" max="40" step="1" value="${d.visibility}">
        <div class="wz-value"><b id="wVVal"></b></div>`,
      bind: (el) => {
        const paint = () => {
          el.querySelector('#wVVal').textContent = `${d.visibility}${d.visibility >= 40 ? '+' : ''} m`;
          el.querySelector('#wFog').style.opacity = 1 - d.visibility / 45;
        };
        el.querySelector('#wVisR').oninput = (e) => { d.visibility = +e.target.value; paint(); };
        paint();
      },
      skip: () => (d.visibility = null),
    },
    on('pressure') && {
      key: 'pressure', q: 'Wie viel Luft hattest du am Anfang und am Ende?',
      render: () => `<div class="wz-tank"><div class="tank"><i id="wTankEnd"></i><i id="wTankUsed"></i></div>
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
    },
    on('entry') && {
      key: 'entry', q: 'Wie bist du ins Wasser gekommen?',
      render: () => `<div class="wz-chips big" data-chips="entry">${[['boot', 'Vom Boot'], ['ufer', 'Vom Ufer']].map(([v, l]) => `<button data-v="${v}" class="${d.entry === v ? 'on' : ''}">${l}</button>`).join('')}</div>`,
      bind: (el) => chips(el, 'entry', (v) => { d.entry = v; setTimeout(next, 250); }),
      skip: () => (d.entry = ''),
    },
    on('current') && {
      key: 'current', q: 'Gab es Strömung?', hint: 'Schieb mich nach rechts, je stärker sie war.',
      render: () => `<div class="wz-flow" id="wFlow">${Array.from({ length: 14 }, (_, i) => `<i style="top:${6 + ((i * 37) % 88)}%;animation-delay:-${(i * 0.37) % 1.6}s;width:${30 + ((i * 23) % 50)}px"></i>`).join('')}<div class="wz-flow-turtle">${LOGO}</div></div>
        <div class="wz-track" id="wTrack"><div class="rail"></div><div class="knob" id="wCurKnob">${LOGO}</div></div>
        <div class="wz-stops">${CURRENT.map(([v, l], i) => `<button data-i="${i}">${l}</button>`).join('')}</div>`,
      bind: (el) => {
        let pos = Math.max(0, CURRENT.findIndex((c) => c[0] === d.current));
        const paint = (p = pos, snap = true) => {
          const x = snap ? pos / 3 : p;
          el.querySelector('#wCurKnob').style.left = `${x * 100}%`;
          const flow = el.querySelector('#wFlow');
          flow.dataset.level = pos;
          el.querySelectorAll('.wz-stops button').forEach((b) => b.classList.toggle('on', +b.dataset.i === pos));
          d.current = CURRENT[pos][0];
        };
        drag(el.querySelector('#wTrack'), (x, y, r) => {
          const p = clamp((x - r.left) / r.width, 0, 1);
          pos = Math.round(p * 3);
          paint(p, false);
        });
        el.querySelector('#wTrack').addEventListener('pointerup', () => paint());
        el.querySelector('.wz-stops').onclick = (e) => { const b = e.target.closest('button'); if (b) { pos = +b.dataset.i; paint(); } };
        paint();
      },
      skip: () => (d.current = ''),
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
    },
    on('gear') && gear.list.length > 1 && {
      key: 'gear', q: 'Welche Ausrüstung hattest du an?',
      render: () => `<div class="wz-chips col" data-chips="gear">${gear.list.map((g) => `<button data-v="${g.id}" class="${g.name === d.gearName ? 'on' : ''}">${esc(g.name)}</button>`).join('')}</div>`,
      bind: (el) => chips(el, 'gear', (v) => {
        const g = gear.list.find((x) => x.id === v);
        Object.assign(d, { suit: g.suit, weight: g.weight, tank: g.tank, gas: g.gas, extra: g.extra, gearName: g.name });
      }),
      skip: () => {},
    },
    on('sightings') && {
      key: 'sightings', q: 'Was hast du gesehen?', hint: 'Tipp alles an, was dabei war.',
      render: () => `<div class="wz-chips multi" id="wSpecies">${speciesList.map((s) => `<button data-v="${esc(s)}" class="${d.sightings.includes(s) ? 'on' : ''}">${esc(s)}</button>`).join('')}</div>
        <div class="wz-add"><input id="wSpAdd" placeholder="Noch was anderes …"><button class="btn small" id="wSpBtn">Dazu</button></div>`,
      bind: (el) => {
        const box = el.querySelector('#wSpecies');
        box.onclick = (e) => {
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
    },
    on('rating') && {
      key: 'rating', q: 'Und? Wie war der Tauchgang?',
      render: () => `<div class="wz-stars" id="wStars">${[1, 2, 3, 4, 5].map((r) => `<button data-r="${r}" class="${r <= d.rating ? 'on' : ''}">★</button>`).join('')}</div>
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
    },
    on('notes') && {
      key: 'notes', q: 'Magst du noch was dazu aufschreiben?',
      render: () => `<textarea id="wNotes" rows="5" placeholder="Was war besonders?">${esc(d.notes)}</textarea>`,
      bind: (el) => (el.querySelector('#wNotes').oninput = (e) => (d.notes = e.target.value)),
      skip: () => (d.notes = ''),
    },
    {
      key: 'summary', q: 'Super, das war’s! Passt alles so?', noSkip: true, final: true,
      render: () => {
        const site = newSite ? newSite.name : sites.find((s) => s.id === d.siteId)?.name;
        const row = (k, v) => (v == null || v === '' ? '' : `<dt>${k}</dt><dd>${v}</dd>`);
        const cur = { keine: 'Keine', leicht: 'Leicht', mittel: 'Mittel', stark: 'Stark' };
        return `<dl class="kv card wz-sum">
          ${row('Nr.', d.no)}${row('Datum', new Date(d.date).toLocaleDateString('de-DE'))}${row('Platz', esc(site || ''))}
          ${row('Tiefe', d.maxDepth != null ? fmt1(d.maxDepth) + ' m' : '')}${row('Dauer', d.duration != null ? d.duration + ' min' : '')}
          ${row('Wasser', d.waterTemp != null ? fmt1(d.waterTemp) + ' °C' : '')}${row('Luft', d.airTemp != null && on('airTemp') ? fmt1(d.airTemp) + ' °C' : '')}${row('Sicht', d.visibility != null ? d.visibility + ' m' : '')}
          ${row('Flasche', d.startBar != null ? `${d.startBar} → ${d.endBar} bar` : '')}${row('Einstieg', d.entry === 'boot' ? 'Boot' : d.entry === 'ufer' ? 'Ufer' : '')}
          ${row('Strömung', cur[d.current] || '')}${row('Buddy', esc(d.buddy))}${row('Basis', esc(d.center))}
          ${row('Gesehen', esc(d.sightings.join(', ')))}${row('Bewertung', d.rating ? '★'.repeat(d.rating) : '')}
        </dl>`;
      },
      bind: () => {},
    },
  ].filter(Boolean);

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
    el.querySelectorAll('.step').forEach((b) => (b.onclick = () => onStep(+b.dataset.d)));
  }
  function drag(target, onMove) {
    const move = (e) => { const r = target.getBoundingClientRect(); onMove(e.clientX, e.clientY, r); };
    target.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      target.setPointerCapture(e.pointerId);
      move(e);
      target.onpointermove = move;
    });
    target.addEventListener('pointerup', () => (target.onpointermove = null));
    target.addEventListener('pointercancel', () => (target.onpointermove = null));
  }

  // ---------- flow ----------
  let index = 0;
  app.innerHTML = `
    <div class="wz">
      <header class="bar"><button class="back" id="wBack"></button><a class="btn small ghost" href="#/dive/new/form">Formular</a></header>
      <div class="wz-prog"><i id="wProg"></i></div>
      <div class="wz-talk"><div class="wz-turtle">${LOGO}</div><div class="wz-bubble"><p id="wQ"></p><span id="wHint"></span></div></div>
      <div class="wz-body" id="wBody"></div>
      <div class="wz-nav">
        <button class="btn" id="wSkip">Überspringen</button>
        <button class="btn primary" id="wNext">Weiter</button>
      </div>
    </div>`;
  const $ = (s) => app.querySelector(s);

  function show(i) {
    index = i;
    const s = steps[i];
    $('#wQ').textContent = s.q;
    $('#wHint').textContent = s.hint || '';
    $('#wProg').style.width = `${((i + 1) / steps.length) * 100}%`;
    $('#wBack').innerHTML = i === 0 ? 'Abbrechen' : '‹ Zurück';
    $('#wSkip').style.visibility = s.noSkip ? 'hidden' : 'visible';
    $('#wNext').textContent = s.final ? 'Speichern' : 'Weiter';
    const body = $('#wBody');
    body.innerHTML = s.render();
    body.classList.remove('in');
    void body.offsetWidth;
    body.classList.add('in');
    s.bind(body);
  }
  function next() {
    const s = steps[index];
    const problem = s.done?.();
    if (problem) return toast(problem);
    if (s.final) return save();
    show(index + 1);
  }
  $('#wNext').onclick = next;
  $('#wSkip').onclick = () => { steps[index].skip?.(); show(index + 1); };
  $('#wBack').onclick = () => (index === 0 ? (location.hash = '#/') : show(index - 1));

  async function save() {
    if (newSite) {
      const site = { id: db.uid(), name: newSite.name.trim(), area: newSite.area.trim(), lat: null, lng: null, notes: '' };
      await db.put('sites', site);
      d.siteId = site.id;
    }
    const out = { ...d, id: db.uid(), siteId: d.siteId || null, buddy: d.buddy.trim(), center: d.center.trim(), notes: d.notes.trim(), createdAt: Date.now(), updatedAt: Date.now() };
    if (!on('pressure')) { delete out.startBar; delete out.endBar; }
    if (!on('airTemp')) delete out.airTemp;
    if (!on('current')) delete out.current;
    await db.put('dives', out);
    askPersist();
    toast('Gespeichert. Danke für’s Erzählen!');
    location.hash = `#/dive/${out.id}`;
  }

  show(0);
}

// ---------- drawing helpers ----------
function polar(cx, cy, r, deg) {
  const a = ((deg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}
function arcPath(cx, cy, r, from, to) {
  const [x1, y1] = polar(cx, cy, r, from);
  const [x2, y2] = polar(cx, cy, r, to);
  const large = Math.abs(to - from) > 180 ? 1 : 0;
  return `M${x1} ${y1} A${r} ${r} 0 ${large} 1 ${x2} ${y2}`;
}
// Clockwise angle from 12 o'clock, 0..1
function angle(x, y, r) {
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const a = Math.atan2(x - cx, -(y - cy));
  return (a < 0 ? a + 2 * Math.PI : a) / (2 * Math.PI);
}
function ringSvg() {
  const ticks = Array.from({ length: 18 }, (_, i) => {
    const [x1, y1] = polar(100, 100, 94, i * 20);
    const [x2, y2] = polar(100, 100, i % 3 ? 90 : 86, i * 20);
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  }).join('');
  const labels = [0, 15, 30, 45, 60, 75].map((m, i) => { const [x, y] = polar(100, 100, 66, i * 60); return `<text x="${x}" y="${y + 4}">${m}</text>`; }).join('');
  return `<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="80" class="track"/><path class="arc" id="wRing"/><circle r="9" class="thumb" id="wThumb"/><g class="ticks">${ticks}</g>${labels}</svg>`;
}
function setRing(dial, frac) {
  const deg = frac * 360;
  const ring = dial.querySelector('#wRing');
  ring.setAttribute('d', deg < 0.5 ? '' : arcPath(100, 100, 80, 0, Math.min(deg, 359.9)));
  const [x, y] = polar(100, 100, 80, deg);
  const t = dial.querySelector('#wThumb');
  t.setAttribute('cx', x);
  t.setAttribute('cy', y);
}
