// Tiny IndexedDB wrapper. All data stays on the device.
const DB_NAME = 'divelog';
const DB_VERSION = 2;
let dbPromise;

function open() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('dives')) {
        const s = db.createObjectStore('dives', { keyPath: 'id' });
        s.createIndex('siteId', 'siteId');
      }
      if (!db.objectStoreNames.contains('sites')) db.createObjectStore('sites', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('media')) {
        const m = db.createObjectStore('media', { keyPath: 'id' });
        m.createIndex('diveId', 'diveId');
      }
      if (!db.objectStoreNames.contains('settings')) db.createObjectStore('settings', { keyPath: 'key' });
      if (!db.objectStoreNames.contains('certs')) db.createObjectStore('certs', { keyPath: 'id' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

function wrap(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function store(name, mode = 'readonly') {
  const db = await open();
  return db.transaction(name, mode).objectStore(name);
}

export const uid = () =>
  (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));

export async function all(name) { return wrap((await store(name)).getAll()); }
export async function get(name, id) { return wrap((await store(name)).get(id)); }
export async function put(name, obj) { return wrap((await store(name, 'readwrite')).put(obj)); }
export async function del(name, id) { return wrap((await store(name, 'readwrite')).delete(id)); }
export async function clear(name) { return wrap((await store(name, 'readwrite')).clear()); }

export async function byIndex(name, index, value) {
  return wrap((await store(name)).index(index).getAll(value));
}

// Media without the heavy blob, for lists.
export async function mediaForDive(diveId) {
  return byIndex('media', 'diveId', diveId);
}

export async function deleteDive(id) {
  const media = await mediaForDive(id);
  for (const m of media) await del('media', m.id);
  await del('dives', id);
}

export async function getSetting(key, fallback) {
  const row = await get('settings', key);
  return row ? row.value : fallback;
}
export async function setSetting(key, value) { return put('settings', { key, value }); }
