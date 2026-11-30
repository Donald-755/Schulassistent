// Synchronisation über einen privaten GitHub Gist
import { store, device } from './store.js';

const API = 'https://api.github.com';
const DESCRIPTION = 'KKG Schulplaner – Sync-Daten (bitte nicht löschen)';
const FILE = 'kkg-schulplaner.json';

const statusListeners = new Set();
let state = { status: 'idle', error: null }; // idle | syncing | ok | error | offline
let running = null;
let again = false;
let debounceTimer = null;
let suppressNextLocal = false;

function setStatus(status, error = null) {
  state = { status, error };
  statusListeners.forEach(fn => fn(state));
}

function headers(token) {
  return {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };
}

async function gh(path, { token, method = 'GET', body } = {}) {
  const res = await fetch(API + path, {
    method,
    cache: 'no-store',
    headers: { ...headers(token), ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = new Error(`GitHub ${res.status}`);
    err.status = res.status;
    try { err.detail = (await res.json()).message; } catch {}
    throw err;
  }
  return res.status === 204 ? null : res.json();
}

function payload() {
  return JSON.stringify({ app: 'kkg-schulplaner', savedAt: new Date().toISOString(), data: store.snapshot() });
}

async function readGist(token, id) {
  const g = await gh(`/gists/${id}`, { token });
  const f = g.files && g.files[FILE];
  if (!f) return null;
  let content = f.content;
  if (f.truncated && f.raw_url) {
    const r = await fetch(f.raw_url, { cache: 'no-store' });
    content = await r.text();
  }
  try { return JSON.parse(content); } catch { return null; }
}

export const sync = {
  get state() { return state; },
  onStatus(fn) { statusListeners.add(fn); return () => statusListeners.delete(fn); },
  get configured() { return !!(device.get('ghToken') && device.get('gistId')); },
  get login() { return device.get('ghLogin'); },
  get lastSync() { return device.get('lastSync'); },

  // Token prüfen, vorhandenen Sync-Gist finden oder neu anlegen
  async connect(token) {
    token = token.trim();
    setStatus('syncing');
    try {
      const user = await gh('/user', { token });
      let gistId = null;
      for (let page = 1; page <= 5 && !gistId; page++) {
        const list = await gh(`/gists?per_page=100&page=${page}`, { token });
        const hit = list.find(g => g.files && g.files[FILE]);
        if (hit) gistId = hit.id;
        if (list.length < 100) break;
      }
      let created = false;
      if (!gistId) {
        const g = await gh('/gists', {
          token, method: 'POST',
          body: { description: DESCRIPTION, public: false, files: { [FILE]: { content: payload() } } },
        });
        gistId = g.id;
        created = true;
      }
      device.set('ghToken', token);
      device.set('ghLogin', user.login);
      device.set('gistId', gistId);
      if (!created) await this.syncNow();
      else { device.set('lastSync', Date.now()); setStatus('ok'); }
      return { created, login: user.login };
    } catch (e) {
      setStatus('error', explain(e));
      throw e;
    }
  },

  disconnect() {
    device.set('ghToken', null);
    device.set('gistId', null);
    device.set('ghLogin', null);
    device.set('lastSync', null);
    setStatus('idle');
  },

  async syncNow() {
    if (!this.configured) return;
    if (!navigator.onLine) { setStatus('offline'); return; }
    if (running) { again = true; return running; }
    running = (async () => {
      setStatus('syncing');
      const token = device.get('ghToken');
      const id = device.get('gistId');
      try {
        const remote = await readGist(token, id);
        if (remote && remote.data) {
          suppressNextLocal = true;
          store.merge(remote.data);
          suppressNextLocal = false;
        }
        const local = store.snapshot();
        const same = remote && remote.data && JSON.stringify(remote.data) === JSON.stringify(local);
        if (!same) {
          await gh(`/gists/${id}`, { token, method: 'PATCH', body: { files: { [FILE]: { content: payload() } } } });
        }
        device.set('lastSync', Date.now());
        setStatus('ok');
      } catch (e) {
        suppressNextLocal = false;
        if (e.status === 404) {
          // Gist wurde gelöscht → beim nächsten Verbinden neu anlegen
          device.set('gistId', null);
        }
        setStatus('error', explain(e));
      }
    })();
    try { await running; } finally {
      running = null;
      if (again) { again = false; this.syncNow(); }
    }
  },

  schedule(delay = 2500) {
    if (!this.configured || suppressNextLocal) return;
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => this.syncNow(), delay);
  },
};

function explain(e) {
  if (!navigator.onLine) return 'Offline – Sync folgt automatisch.';
  if (e.status === 401) return 'Token ungültig oder abgelaufen.';
  if (e.status === 403) return 'Keine Berechtigung – Token braucht Zugriff auf Gists (Lesen & Schreiben).';
  if (e.status === 404) return 'Sync-Gist nicht gefunden. Bitte neu verbinden.';
  return (e.detail || e.message || 'Unbekannter Fehler');
}

// Automatik: bei lokalen Änderungen, beim Öffnen, beim Zurückkehren in die App
store.onChange(src => { if (src === 'local') sync.schedule(); });
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') sync.syncNow();
  else if (sync.configured) { clearTimeout(debounceTimer); sync.syncNow(); }
});
window.addEventListener('online', () => sync.syncNow());
setInterval(() => { if (document.visibilityState === 'visible') sync.syncNow(); }, 120000);
