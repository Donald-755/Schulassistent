// Lokaler Datenspeicher mit Last-Write-Wins-Merge pro Datensatz (für den Sync)

const KEY = 'kkg-planer-data-v1';
const LOCAL_KEY = 'kkg-planer-device-v1';
export const COLLECTIONS = ['subjects', 'timetable', 'homework', 'exams', 'grades', 'teachers', 'notes'];
const TOMBSTONE_TTL = 1000 * 60 * 60 * 24 * 120; // 120 Tage

const DEFAULT_SETTINGS = {
  name: '',
  klasse: '',
  gradeSystem: 'noten', // 'noten' (1–6) | 'punkte' (0–15)
  periods: 8,
  abWeeks: false,
  abRef: null, // ISO-Datum eines Montags in einer A-Woche (nur bei abMode 'ref')
  abMode: 'kw', // 'kw' = A in ungeraden, B in geraden Kalenderwochen (wie am KKG) | 'ref'
  importSel: null, // zuletzt importierter Plan + gewählte Kurse
};

function blank() {
  const d = { version: 1, settings: { ...DEFAULT_SETTINGS }, settingsT: {} };
  COLLECTIONS.forEach(c => (d[c] = {}));
  return d;
}

export function uid() {
  if (crypto.randomUUID) return crypto.randomUUID();
  return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}

let data = load();
const listeners = new Set();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return blank();
    return normalize(JSON.parse(raw));
  } catch (e) {
    console.warn('Daten konnten nicht geladen werden', e);
    return blank();
  }
}

function normalize(d) {
  const b = blank();
  if (!d || typeof d !== 'object') return b;
  b.settings = { ...DEFAULT_SETTINGS, ...(d.settings || {}) };
  b.settingsT = { ...(d.settingsT || {}) };
  COLLECTIONS.forEach(c => (b[c] = d[c] && typeof d[c] === 'object' ? { ...d[c] } : {}));
  return b;
}

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch (e) {
    console.error(e);
  }
}

function emit(source) {
  listeners.forEach(fn => fn(source));
}

export const store = {
  onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },

  get settings() { return data.settings; },

  setSetting(key, value) {
    data.settings[key] = value;
    data.settingsT[key] = Date.now();
    persist();
    emit('local');
  },

  get(coll, id) {
    const r = data[coll][id];
    return r && !r.deleted ? r : null;
  },

  list(coll) {
    return Object.values(data[coll]).filter(r => !r.deleted);
  },

  put(coll, rec) {
    if (!rec.id) rec.id = uid();
    const prev = data[coll][rec.id];
    data[coll][rec.id] = { ...(prev && !prev.deleted ? prev : {}), ...rec, deleted: false, updatedAt: Date.now() };
    persist();
    emit('local');
    return data[coll][rec.id];
  },

  remove(coll, id) {
    if (!data[coll][id]) return;
    data[coll][id] = { id, deleted: true, updatedAt: Date.now() };
    persist();
    emit('local');
  },

  // Mehrere Änderungen gebündelt (ein Emit)
  batch(fn) {
    let changed = false;
    fn({
      put: (coll, rec) => {
        if (!rec.id) rec.id = uid();
        const prev = data[coll][rec.id];
        data[coll][rec.id] = { ...(prev && !prev.deleted ? prev : {}), ...rec, deleted: false, updatedAt: Date.now() };
        changed = true;
      },
      remove: (coll, id) => {
        if (!data[coll][id]) return;
        data[coll][id] = { id, deleted: true, updatedAt: Date.now() };
        changed = true;
      },
    });
    if (changed) { persist(); emit('local'); }
  },

  // Für Sync/Backup: kompletter Datenstand inkl. Löschmarkierungen
  snapshot() {
    return JSON.parse(JSON.stringify(data));
  },

  // Merge eines entfernten Standes. Gibt true zurück, wenn sich lokal etwas geändert hat.
  merge(remote) {
    if (!remote || typeof remote !== 'object') return false;
    const r = normalize(remote);
    let changed = false;

    // Einstellungen pro Schlüssel
    for (const k of Object.keys(r.settingsT)) {
      const rt = r.settingsT[k] || 0;
      const lt = data.settingsT[k] || 0;
      if (rt > lt) {
        data.settings[k] = r.settings[k];
        data.settingsT[k] = rt;
        changed = true;
      }
    }

    // Datensätze pro ID
    for (const c of COLLECTIONS) {
      for (const [id, rec] of Object.entries(r[c])) {
        const loc = data[c][id];
        if (!loc || (rec.updatedAt || 0) > (loc.updatedAt || 0)) {
          data[c][id] = rec;
          changed = true;
        }
      }
    }

    // Alte Löschmarkierungen aufräumen
    const now = Date.now();
    for (const c of COLLECTIONS) {
      for (const [id, rec] of Object.entries(data[c])) {
        if (rec.deleted && now - (rec.updatedAt || 0) > TOMBSTONE_TTL) delete data[c][id];
      }
    }

    if (changed) { persist(); emit('remote'); }
    return changed;
  },

  replaceAll(newData) {
    data = normalize(newData);
    persist();
    emit('local');
  },

  reset() {
    data = blank();
    persist();
    emit('local');
  },
};

// Geräte-lokale Einstellungen (werden NICHT synchronisiert, z. B. Token)
export const device = {
  _d: (() => { try { return JSON.parse(localStorage.getItem(LOCAL_KEY)) || {}; } catch { return {}; } })(),
  get(k) { return this._d[k]; },
  set(k, v) {
    if (v === undefined || v === null) delete this._d[k]; else this._d[k] = v;
    try { localStorage.setItem(LOCAL_KEY, JSON.stringify(this._d)); } catch {}
  },
};
