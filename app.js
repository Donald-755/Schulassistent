import { store, device, uid } from './store.js';
import { sync } from './sync.js';
import { SUBJECTS, TEACHERS, PERIODS, PALETTE, LINKS, EXAM_TYPES } from './data.js';
import { PLANS, PLAN_STAND } from './plans.js';

const VERSION = '1.2.0';

/* =====================================================================
   Icons (inline SVG)
   ===================================================================== */
const I = {
  home: '<path d="M3 11 12 3l9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
  grid: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M9 9v12M15 9v12M8 2v4M16 2v4"/>',
  check: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m7.5 12 3 3 6-6"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  dots: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  tick: '<path d="m5 12 5 5L20 7"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  book: '<path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-4a3 3 0 0 0-3 3"/><path d="M20 4v14h-6"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
  note: '<path d="M5 3h10l4 4v14H5z"/><path d="M14 3v5h5M8 13h8M8 17h5"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7L11.5 6.8"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.5-1.5"/>',
  sync: '<path d="M20 11a8 8 0 0 0-14.3-4.3L4 8.5"/><path d="M4 4v4.5h4.5M4 13a8 8 0 0 0 14.3 4.3l1.7-1.8"/><path d="M20 20v-4.5h-4.5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m14 6 4 4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v6H4V6h6"/>',
  download: '<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>',
  upload: '<path d="M12 20V8M7 13l5-5 5 5M4 4h16"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  door: '<path d="M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17M3 21h18"/><circle cx="15" cy="12" r="1.3"/>',
  import: '<path d="M12 3v12M7 10l5 5 5-5"/><rect x="3" y="17" width="18" height="4" rx="1"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
};
const icon = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n] || ''}</svg>`;

/* =====================================================================
   Helfer
   ===================================================================== */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const DAY = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const DAYL = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
const MON = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

// Für Tests/Demo: ?now=2026-12-01T10:00
const NOW_OVERRIDE = (() => { const p = new URLSearchParams(location.search).get('now'); const d = p ? new Date(p) : null; return d && !isNaN(d) ? d : null; })();
const OFFSET = NOW_OVERRIDE ? NOW_OVERRIDE - Date.now() : 0;
const now = () => new Date(Date.now() + OFFSET);

const sod = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const today = () => sod(now());
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const wd = d => ((d.getDay() + 6) % 7) + 1; // 1 = Mo … 7 = So
const monday = d => addDays(sod(d), 1 - wd(d));
const diffDays = (a, b) => Math.round((sod(b) - sod(a)) / 86400000);
const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const nowMin = () => { const n = now(); return n.getHours() * 60 + n.getMinutes(); };
const fmtShort = d => `${DAY[wd(d) - 1]}, ${d.getDate()}.${d.getMonth() + 1}.`;
const fmtLong = d => `${DAYL[wd(d) - 1]}, ${d.getDate()}. ${MON[d.getMonth()]}`;

function relDay(isoStr) {
  if (!isoStr) return 'ohne Datum';
  const d = parse(isoStr);
  const n = diffDays(today(), d);
  if (n === 0) return 'heute';
  if (n === 1) return 'morgen';
  if (n === 2) return 'übermorgen';
  if (n === -1) return 'gestern';
  if (n > 2 && n < 7) return DAYL[wd(d) - 1];
  if (n < 0) return `vor ${-n} Tagen`;
  return fmtShort(d);
}
function countdown(isoStr) {
  const n = diffDays(today(), parse(isoStr));
  if (n === 0) return 'HEUTE';
  if (n === 1) return 'MORGEN';
  if (n < 0) return `vor ${-n} T.`;
  return `in ${n} T.`;
}
const pluralize = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/* =====================================================================
   Domäne
   ===================================================================== */
const S = () => store.settings;
const GONE = { id: null, name: 'Ohne Fach', code: '–', color: '#E5E5E5' };
const subj = id => (id && store.get('subjects', id)) || GONE;
const mySubjects = () => store.list('subjects').sort((a, b) => a.name.localeCompare(b.name, 'de'));

function isoWeek(d) {
  const x = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = x.getUTCDay() || 7;
  x.setUTCDate(x.getUTCDate() + 4 - day);
  const y0 = new Date(Date.UTC(x.getUTCFullYear(), 0, 1));
  return Math.ceil(((x - y0) / 86400000 + 1) / 7);
}
const kwType = date => (isoWeek(date) % 2 === 1 ? 'A' : 'B');
function weekType(date) {
  if (!S().abWeeks) return 'A';
  if (S().abMode !== 'ref' || !S().abRef) return kwType(date);
  const w = Math.round(diffDays(parse(S().abRef), monday(date)) / 7);
  return ((w % 2) + 2) % 2 === 0 ? 'A' : 'B';
}
const weekLabel = w => `${w}-Woche` + (S().abMode !== 'ref' ? (w === 'A' ? ' · ungerade KW' : ' · gerade KW') : '');
const slotId = (w, d, p) => `${w}-${d}-${p}`;
const slotAt = (w, d, p) => { const s = store.get('timetable', slotId(w, d, p)); return s && s.subjectId && store.get('subjects', s.subjectId) ? s : null; };

function lessonsOn(date) {
  const d = wd(date);
  if (d > 5) return [];
  const w = weekType(date);
  const out = [];
  for (const P of PERIODS) {
    const s = slotAt(w, d, P.n);
    if (s) {
      const sub = subj(s.subjectId);
      out.push({ p: P.n, start: P.start, end: P.end, subject: sub, room: s.room || sub.room || '', teacher: s.teacher || sub.teacher || '', course: s.course || '' });
    }
  }
  return out;
}
function nextLessonDate(subjectId, from = today()) {
  for (let i = 1; i <= 28; i++) {
    const d = addDays(from, i);
    if (lessonsOn(d).some(l => l.subject.id === subjectId)) return d;
  }
  return null;
}
function nextSchoolDay(from = today()) {
  for (let i = 1; i <= 14; i++) {
    const d = addDays(from, i);
    const l = lessonsOn(d);
    if (l.length) return { date: d, lessons: l };
  }
  return null;
}
// Fasst aufeinanderfolgende gleiche Fächer zu Blöcken zusammen (Doppelstunden)
function blocks(lessons) {
  const out = [];
  for (const l of lessons) {
    const last = out[out.length - 1];
    if (last && last.subject.id === l.subject.id && last.room === l.room && last.pEnd === l.p - 1) {
      last.end = l.end; last.pEnd = l.p;
    } else out.push({ ...l, pEnd: l.p });
  }
  return out;
}

/* ----- Noten ----- */
const NOTEN = [];
for (let n = 1; n <= 5; n++) NOTEN.push([`${n}+`, n - 0.3], [`${n}`, n], [`${n}-`, n + 0.3]);
NOTEN.push(['6', 6]);
const PUNKTE = Array.from({ length: 16 }, (_, i) => [String(15 - i), 15 - i]);
const sysGrades = () => (S().gradeSystem === 'punkte' ? PUNKTE : NOTEN);
const fmtNum = (v, d) => v.toFixed(d).replace('.', ',');
const fmtAvg = v => (v == null ? '–' : S().gradeSystem === 'punkte' ? fmtNum(v, 1) : fmtNum(v, 2));
function gradeClass(v) {
  if (v == null) return 'g-none';
  if (S().gradeSystem === 'punkte') return v >= 10 ? 'g-good' : v >= 5 ? 'g-mid' : 'g-bad';
  return v <= 2.5 ? 'g-good' : v <= 3.5 ? 'g-mid' : 'g-bad';
}
const wmean = arr => {
  const w = arr.reduce((s, g) => s + (g.weight || 1), 0);
  return w ? arr.reduce((s, g) => s + g.value * (g.weight || 1), 0) / w : null;
};
const gradesOf = subjectId => store.list('grades').filter(g => g.subjectId === subjectId && (g.sys || 'noten') === S().gradeSystem)
  .sort((a, b) => (a.date || '').localeCompare(b.date || ''));
function subjectAverage(subjectId) {
  const gs = gradesOf(subjectId);
  const w = gs.filter(g => g.kind === 'schriftlich');
  const s = gs.filter(g => g.kind !== 'schriftlich');
  const aw = wmean(w), as = wmean(s);
  const sub = subj(subjectId);
  const pct = (sub.weightWritten ?? 50) / 100;
  let avg = null;
  if (aw != null && as != null) avg = pct * aw + (1 - pct) * as;
  else avg = aw ?? as;
  return { avg, aw, as, nw: w.length, ns: s.length, grades: gs };
}
function overallAverage() {
  const avgs = mySubjects().map(s => subjectAverage(s.id).avg).filter(v => v != null);
  return avgs.length ? { avg: avgs.reduce((a, b) => a + b, 0) / avgs.length, n: avgs.length } : { avg: null, n: 0 };
}

/* ----- Lehrkräfte ----- */
function allTeachers() {
  const over = Object.fromEntries(store.list('teachers').map(t => [t.id, t]));
  const base = TEACHERS.map(t => ({ ...t, ...(over[t.id] || {}), subjects: t.subjects, builtin: true }));
  const custom = store.list('teachers').filter(t => t.custom).map(t => ({ ...t, subjects: t.subjects || [] }));
  return [...base, ...custom].sort((a, b) => a.id.localeCompare(b.id, 'de'));
}
const teacherLabel = id => {
  if (!id) return '';
  const t = allTeachers().find(x => x.id === id);
  return t && t.name ? `${id} (${t.name})` : id;
};
const subjectName = code => (SUBJECTS[code] ? SUBJECTS[code].name : code);

/* ----- Räume ----- */
function roomHint(r) {
  if (!r) return '';
  const m = r.match(/^([ABC])(\d+)$/);
  if (m) return `Gebäudeteil ${m[1]}`;
  if (r === 'THAL') return 'Sporthalle';
  if (r === 'SP-Königstr') return 'Sportstätte Königstraße';
  if (r === 'SP-Minoriten') return 'Sportstätte Minoritenstraße';
  if (/^SP-/.test(r) || /halle/i.test(r)) return 'Sport';
  if (/StLeo/.test(r)) return 'St. Leonhard (Kooperation)';
  return '';
}
const roomTag = (r, big = false) => r ? `<span class="room-tag ${big ? 'big' : ''}">${icon('door')}${esc(r)}</span>` : '';

// Raumbelegung aus allen KKG-Plänen (ohne Lehrkräfte)
let ROOMS = null;
function roomIndex() {
  if (ROOMS) return ROOMS;
  ROOMS = {};
  for (const [key, plan] of Object.entries(PLANS)) {
    for (const [d, p, , course, room, , w] of plan.e) {
      if (!room) continue;
      (ROOMS[room] = ROOMS[room] || []).push({ d, p, w, plan: key.replace(/^0/, ''), course });
    }
  }
  return ROOMS;
}
const classRooms = () => Object.keys(roomIndex()).filter(r => /^[ABC]\d+$/.test(r)).sort((a, b) => a.localeCompare(b, 'de', { numeric: true }));
function roomBusy(room, d, p, wk) {
  return (roomIndex()[room] || []).filter(o => o.d === d && o.p === p && (o.w === 0 || (o.w === 1 ? 'A' : 'B') === wk));
}
function periodNow() {
  const m = nowMin();
  return PERIODS.find(P => m < toMin(P.end)) || null;
}

/* ----- Import aus KKG-Plänen ----- */
function guessPlan() {
  const k = (S().klasse || '').trim().toUpperCase().replace(/^0/, '');
  const key = Object.keys(PLANS).find(x => x.replace(/^0/, '').toUpperCase() === k);
  return key ? { plan: key, sel: new Set(planModel(key).defaults) } : null;
}
const normCourse = c => c.replace(/(-LK)\d+$/, '$1');
const optKey = e => `${normCourse(e[3])}|${e[5]}`;
const CUSTOM_SUBJECTS = {
  MINT: { name: 'MINT', color: '#B8F35D' },
  SOL: { name: 'Soziales Lernen', color: '#F9A8D4' },
  LI: { name: 'Literatur', color: '#FDE047' },
  PHIF: { name: 'Physik-Informatik', color: '#7DD3FC' },
  MVTF: { name: 'Vertiefung Mathematik', color: '#FFE680' },
};
function courseSubject(course) {
  const lk = /-LK/.test(course);
  let code = null;
  if (/^MINT/.test(course)) code = 'MINT';
  else if (/^soL/i.test(course)) code = 'SOL';
  else if (/^LI\d/.test(course)) code = 'LI';
  else if (/^PH-IF/.test(course)) code = 'PHIF';
  else if (/^M-VTF/.test(course)) code = 'MVTF';
  else if (/^SCHWIM/.test(course)) code = 'SP';
  else if (/^EREL/.test(course)) code = 'ER';
  else if (/^HI\d/.test(course)) code = 'GE';
  else if (/^BY\d/.test(course)) code = 'BI';
  else if (/^WP[A-C]$/.test(course)) code = 'WP';
  else if (/_PX/.test(course)) {
    const base = (course.match(/^[A-Z]+/) || [''])[0];
    return { code: 'PX' + base, name: `Projektkurs ${subjectName(base)}`, color: SUBJECTS[base]?.color || '#FFD23F' };
  } else {
    const letters = (course.match(/^[A-Z]+/) || [course])[0];
    code = SUBJECTS[letters] ? letters : SUBJECTS[letters.slice(0, 2)] ? letters.slice(0, 2) : SUBJECTS[letters[0]] ? letters[0] : letters;
  }
  const base = SUBJECTS[code] || CUSTOM_SUBJECTS[code] || { name: course, color: '#E5E5E5' };
  return { code, name: base.name + (lk ? ' (LK)' : ''), color: base.color };
}
function groupLabel(g) {
  let m;
  if (g === '__single') return 'Einzelkurse';
  if (/Rel$/.test(g)) return 'Religion / Praktische Philosophie';
  if (/WiPo/.test(g)) return 'Wirtschaft-Politik';
  if (/WP2_4/.test(g)) return 'Wahlpflicht II · Zusatzstunden';
  if (/WP1$/.test(g)) return 'Wahlpflicht I';
  if (/WP2$/.test(g)) return 'Wahlpflicht II';
  if (/-Sp$/.test(g)) return 'Sport';
  if (/-Mu$/.test(g)) return 'Musik';
  if (/^MINT/.test(g)) return 'MINT';
  if (/LK1-2-14/.test(g)) return 'LK-Stunden (14-tägig)';
  if ((m = g.match(/LK(\d)-/))) return `Leistungskurs-Schiene ${m[1]}`;
  if (/Koop-GK\d-\d-14/.test(g)) return 'Kooperationskurse (14-tägig)';
  if ((m = g.match(/Koop-GK(\d)/))) return `Kooperations-Schiene ${m[1]}`;
  if ((m = g.match(/GK(\d+)/))) return `Grundkurs-Schiene ${m[1]}`;
  if (/ZK$/.test(g)) return 'Zusatzkurse';
  return g;
}
function whenText(entries) {
  const byDay = {};
  entries.forEach(e => { (byDay[e[0]] = byDay[e[0]] || new Set()).add(e[1]); });
  return Object.keys(byDay).sort().map(d => {
    const ps = [...byDay[d]].sort((a, b) => a - b);
    const parts = []; let a = ps[0], b = ps[0];
    for (const p of ps.slice(1).concat(null)) { if (p === b + 1) b = p; else { parts.push(a === b ? `${a}` : `${a}–${b}`); a = b = p; } }
    return `${DAY[d - 1]} ${parts.join(', ')}`;
  }).join(' · ');
}
function planModel(key) {
  const plan = PLANS[key];
  const fixed = plan.ober ? [] : plan.e.filter(e => e[2] === -1);
  const gmap = new Map();
  for (const e of plan.e) {
    if (!plan.ober && e[2] === -1) continue;
    const gname = e[2] === -1 ? '__single' : plan.groups[e[2]];
    if (!gmap.has(gname)) gmap.set(gname, { name: gname, entries: [], opts: new Map() });
    const g = gmap.get(gname);
    g.entries.push(e);
    const k = optKey(e);
    if (!g.opts.has(k)) g.opts.set(k, { key: k, course: e[3], teacher: e[5], weeks: new Set(), subj: courseSubject(e[3]) });
    g.opts.get(k).weeks.add(e[6]);
  }
  const groups = [...gmap.values()];
  // Kurse, die (auch) in anderen Gruppen vorkommen
  const count = {};
  groups.forEach(g => g.opts.forEach((_, k) => { count[k] = (count[k] || 0) + 1; }));
  const defaults = new Set();
  groups.forEach(g => { if (g.opts.size === 1 && !/^MINT/.test(g.name) && g.name !== '__single') { const k = [...g.opts.keys()][0]; if (count[k] === 1) defaults.add(k); } });
  return { plan, fixed, groups, defaults };
}
function importPreview(key, sel) {
  const { plan, fixed } = planModel(key);
  const chosen = plan.ober ? plan.e.filter(e => sel.has(optKey(e))) : fixed.concat(plan.e.filter(e => e[2] !== -1 && sel.has(optKey(e))));
  const slots = new Set(chosen.map(e => `${e[0]}-${e[1]}-${e[6]}`));
  const subs = new Set(chosen.map(e => courseSubject(e[3]).code));
  return { chosen, nSlots: slots.size, nSubjects: subs.size };
}
function applyImport(key, sel) {
  const { plan } = PLANS[key] ? { plan: PLANS[key] } : {};
  if (!plan) return;
  const { chosen } = importPreview(key, sel);
  const weekly = chosen.some(e => e[6] !== 0);
  const existing = Object.fromEntries(mySubjects().map(s => [s.code, s]));
  const teachers = {};
  chosen.forEach(e => { const c = courseSubject(e[3]).code; (teachers[c] = teachers[c] || {}); teachers[c][e[5]] = (teachers[c][e[5]] || 0) + 1; });
  let conflicts = 0, maxP = 0;
  store.batch(tx => {
    store.list('timetable').forEach(t => tx.remove('timetable', t.id));
    const ids = {};
    for (const e of chosen) {
      const cs = courseSubject(e[3]);
      if (!ids[cs.code]) {
        const top = Object.entries(teachers[cs.code]).sort((a, b) => b[1] - a[1])[0][0];
        if (existing[cs.code]) {
          ids[cs.code] = existing[cs.code].id;
          tx.put('subjects', { id: existing[cs.code].id, teacher: top, name: existing[cs.code].custom ? existing[cs.code].name : cs.name });
        } else {
          ids[cs.code] = uid();
          tx.put('subjects', { id: ids[cs.code], code: cs.code, name: cs.name, color: cs.color, teacher: top, room: '', weightWritten: 50, notes: '' });
        }
      }
    }
    const taken = new Set();
    for (const e of chosen) {
      const [d, p, , course, room, teacher, w] = e;
      const weeks = !weekly ? ['A'] : w === 0 ? ['A', 'B'] : [w === 1 ? 'A' : 'B'];
      for (const wk of weeks) {
        const sid = slotId(wk, d, p);
        if (taken.has(sid)) { conflicts++; continue; }
        taken.add(sid);
        tx.put('timetable', { id: sid, week: wk, day: d, period: p, subjectId: ids[courseSubject(course).code], room, teacher, course });
        maxP = Math.max(maxP, p);
      }
    }
  });
  store.setSetting('klasse', plan.label);
  store.setSetting('abWeeks', weekly);
  if (weekly) store.setSetting('abMode', 'kw');
  if (maxP > (S().periods || 8)) store.setSetting('periods', maxP);
  store.setSetting('importSel', { plan: key, keys: [...sel], stand: PLAN_STAND });
  return { conflicts, weekly };
}

/* =====================================================================
   UI-Zustand & Rendering
   ===================================================================== */
const ui = {
  tab: device.get('tab') || 'today',
  sub: null,
  planMode: null,
  planDay: null,
  planWeek: null,
  taskSeg: 'hw',
  showDone: false,
  tq: '',
  tf: null,
  imp: null, // { plan, sel:Set }
  room: null,
  rd: null,
  rp: null,
};
const TABS = [
  { id: 'today', label: 'Heute', icon: 'home' },
  { id: 'plan', label: 'Plan', icon: 'grid' },
  { id: 'tasks', label: 'Aufgaben', icon: 'check' },
  { id: 'grades', label: 'Noten', icon: 'chart' },
  { id: 'more', label: 'Mehr', icon: 'dots' },
];

const $view = document.getElementById('view');
const $nav = document.getElementById('nav');
const $modal = document.getElementById('modal-root');

function renderNav() {
  $nav.innerHTML = `<div class="brand">KKG<br>Planer<small>Kaiser-Karls-Gymnasium</small></div>` +
    TABS.map(t => `<button data-a="tab" data-tab="${t.id}" class="${ui.tab === t.id ? 'active' : ''}" aria-label="${t.label}">${icon(t.icon)}<span>${t.label}</span></button>`).join('');
}

let pendingRender = false;
function render() {
  renderNav();
  const view = ui.sub ? SUBVIEWS[ui.sub] : VIEWS[ui.tab];
  $view.innerHTML = (view || VIEWS.today)();
  pendingRender = false;
}

function topbar(title, sub = '', right = '', back = false) {
  return `<div class="topbar">
    ${back ? `<button class="btn white icon" data-a="back" aria-label="Zurück">${icon('back')}</button>` : ''}
    <div style="flex:1;min-width:0"><h1>${title}</h1>${sub ? `<div class="sub">${sub}</div>` : ''}</div>${right}</div>`;
}
const fab = (action, label = 'Neu') => `<button class="fab" data-a="${action}" aria-label="${label}">${icon('plus')}</button>`;

function syncPill() {
  if (!sync.configured) return '';
  const st = sync.state.status;
  const txt = st === 'syncing' ? 'Sync…' : st === 'error' ? 'Fehler' : st === 'offline' ? 'Offline' : 'Sync';
  return `<button class="sync-pill" data-a="goto-settings"><span class="sync-dot ${st}"></span>${txt}</button>`;
}
const swatch = c => `<span class="swatch" style="background:${esc(c)}"></span>`;
const subjOptions = (sel, allowNone = true) =>
  (allowNone ? `<option value="">– ohne Fach –</option>` : '') +
  mySubjects().map(s => `<option value="${s.id}" ${s.id === sel ? 'selected' : ''}>${esc(s.name)}</option>`).join('');

/* =====================================================================
   Ansichten
   ===================================================================== */
const VIEWS = {};
const SUBVIEWS = {};

/* ---------- HEUTE ---------- */
VIEWS.today = () => {
  const t = today();
  const name = S().name ? `, ${esc(S().name)}` : '';
  const abChip = S().abWeeks ? ` · <span class="chip">${weekLabel(weekType(t))}</span>` : '';
  let html = topbar(`Hallo${name}!`, `${fmtLong(t)}${abChip}`, syncPill());

  const subjects = mySubjects();
  if (!subjects.length) {
    html += `<div class="card hero">
      <div class="label">Willkommen beim KKG Planer</div>
      <div class="big">Los geht's in 3 Schritten</div>
      <ol class="bold" style="padding-left:20px;margin:10px 0 14px">
        <li>Klasse/Stufe wählen – Stundenplan, Räume &amp; Lehrkräfte kommen automatisch</li><li>Hausaufgaben, Klausuren &amp; Noten eintragen</li><li>Optional: Sync mit dem iPad einrichten</li>
      </ol>
      <div class="btn-row"><button class="btn" data-a="goto-import">${icon('import')} Stundenplan importieren</button>
      <button class="btn white" data-a="subject-add">${icon('book')} Fächer selbst wählen</button>
      <button class="btn white" data-a="goto-settings">${icon('sync')} Sync einrichten</button></div></div>`;
    return html + fab('quick-add');
  }

  // Hero: jetzt / gleich / frei
  const lessons = lessonsOn(t);
  const bl = blocks(lessons);
  const m = nowMin();
  let hero = '';
  if (!lessons.length) {
    const nx = nextSchoolDay(t);
    const weekend = wd(t) > 5;
    hero = `<div class="card hero" style="background:var(--green)">
      <div class="label">${weekend ? 'Wochenende' : 'Kein Unterricht'}</div>
      <div class="big">${weekend ? 'Frei!' : 'Heute frei'}</div>
      <div class="info">${nx ? `${DAYL[wd(nx.date) - 1]}: ${pluralize(nx.lessons.length, 'Stunde', 'Stunden')} ab ${nx.lessons[0].start} · zuerst ${esc(nx.lessons[0].subject.name)}${nx.lessons[0].room ? ` in ${esc(nx.lessons[0].room)}` : ''}` : 'Noch kein Stundenplan eingetragen.'}</div>
      ${nx ? '' : `<button class="btn white" style="margin-top:12px" data-a="goto-import">${icon('import')} Stundenplan importieren</button>`}</div>`;
  } else {
    const cur = bl.find(b => toMin(b.start) <= m && m < toMin(b.end));
    const next = bl.find(b => toMin(b.start) > m);
    if (cur) {
      const total = toMin(cur.end) - toMin(cur.start);
      const done = m - toMin(cur.start);
      hero = `<div class="card hero" style="background:${esc(cur.subject.color)}" data-a="lesson" data-subject="${cur.subject.id}" data-room="${esc(cur.room)}" data-teacher="${esc(cur.teacher)}" data-course="${esc(cur.course)}">
        <div class="label">Jetzt · ${cur.p}${cur.pEnd > cur.p ? `./${cur.pEnd}` : ''}. Stunde</div>
        <div class="big">${esc(cur.subject.name)}</div>
        <div class="hero-row">${roomTag(cur.room, true)}<div class="info">${cur.teacher ? `${esc(cur.teacher)} · ` : ''}noch ${toMin(cur.end) - m} Min · bis ${cur.end}</div></div>
        <div class="progress"><div style="width:${Math.round((done / total) * 100)}%"></div></div>
        ${next ? `<div class="info small" style="margin-top:10px">Danach: ${esc(next.subject.name)} um ${next.start}${next.room && next.room !== cur.room ? ` · <b>Raumwechsel → ${esc(next.room)}</b>` : next.room ? ' · gleicher Raum' : ''}</div>` : ''}</div>`;
    } else if (next) {
      const first = next === bl[0];
      hero = `<div class="card hero" style="background:${esc(next.subject.color)}" data-a="lesson" data-subject="${next.subject.id}" data-room="${esc(next.room)}" data-teacher="${esc(next.teacher)}" data-course="${esc(next.course)}">
        <div class="label">${first ? 'Erste Stunde' : 'Pause · gleich'} · ${next.p}. Stunde</div>
        <div class="big">${esc(next.subject.name)}</div>
        <div class="hero-row">${roomTag(next.room, true)}<div class="info">um ${next.start} · in ${toMin(next.start) - m} Min${next.room && roomHint(next.room) ? `<br>${esc(roomHint(next.room))}` : ''}</div></div></div>`;
    } else {
      const open = store.list('homework').filter(h => !h.done).length;
      hero = `<div class="card hero" style="background:var(--green)">
        <div class="label">Schulschluss</div><div class="big">Feierabend!</div>
        <div class="info">${open ? `${pluralize(open, 'offene Aufgabe', 'offene Aufgaben')} warten.` : 'Keine offenen Aufgaben.'}</div></div>`;
    }
  }
  html += hero;

  if (lessons.length) {
    html += `<div class="section-title">Heute</div><div class="strip">` + bl.map(b => {
      const past = toMin(b.end) <= m, isNow = toMin(b.start) <= m && m < toMin(b.end);
      return `<button class="lesson-pill ${past ? 'past' : ''} ${isNow ? 'now' : ''}" style="background:${esc(b.subject.color)}" data-a="lesson" data-subject="${b.subject.id}" data-room="${esc(b.room)}" data-teacher="${esc(b.teacher)}" data-course="${esc(b.course)}">
        <div class="p">${b.p}${b.pEnd > b.p ? `–${b.pEnd}` : ''} · ${b.start}</div><div class="n">${esc(b.subject.name)}</div>
        ${b.room ? `<div class="p">${esc(b.room)}</div>` : ''}</button>`;
    }).join('') + `</div>`;
  }

  // Statistiken
  const open = store.list('homework').filter(h => !h.done);
  const soonExams = store.list('exams').filter(e => { const n = diffDays(t, parse(e.date)); return n >= 0 && n <= 14; });
  const oa = overallAverage();
  html += `<div class="stat-row" style="margin-top:8px">
    <button class="stat" style="background:var(--blue)" data-a="tab" data-tab="tasks"><div class="v">${open.length}</div><div class="k">Offen</div></button>
    <button class="stat" style="background:var(--pink)" data-a="goto-exams"><div class="v">${soonExams.length}</div><div class="k">Tests 14 T.</div></button>
    <button class="stat ${gradeClass(oa.avg)}" data-a="tab" data-tab="grades"><div class="v">${fmtAvg(oa.avg)}</div><div class="k">Schnitt</div></button></div>`;

  // Fällige Aufgaben
  const due = open.filter(h => h.due && diffDays(t, parse(h.due)) <= 1).sort((a, b) => a.due.localeCompare(b.due));
  const upcoming = store.list('exams').filter(e => diffDays(t, parse(e.date)) >= 0).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4);
  html += `<div class="grid2">
    <div class="card"><h2>${icon('check')} Bis morgen fällig<span class="spacer"></span><span class="badge">${due.length}</span></h2>
      ${due.length ? `<div class="list">${due.map(hwItem).join('')}</div>` : `<div class="empty"><strong>Alles erledigt!</strong>Nichts fällig bis morgen.</div>`}
      <button class="btn white small block" style="margin-top:12px" data-a="hw-add">${icon('plus')} Hausaufgabe</button></div>
    <div class="card"><h2>${icon('star')} Nächste Klausuren & Tests</h2>
      ${upcoming.length ? `<div class="list">${upcoming.map(examItem).join('')}</div>` : `<div class="empty"><strong>Keine Termine</strong>Gerade steht nichts an.</div>`}
      <button class="btn white small block" style="margin-top:12px" data-a="exam-add">${icon('plus')} Klausur / Test</button></div></div>`;

  return html + fab('quick-add');
};

function hwItem(h) {
  const s = subj(h.subjectId);
  const overdue = !h.done && h.due && diffDays(today(), parse(h.due)) < 0;
  return `<div class="item ${h.done ? 'done' : ''}" data-a="hw-edit" data-id="${h.id}">
    <button class="check ${h.done ? 'on' : ''}" data-a="hw-toggle" data-id="${h.id}" aria-label="Erledigt">${icon('tick')}</button>
    ${swatch(s.color)}
    <div class="body"><div class="title">${esc(h.title)}</div>
    <div class="meta">${esc(s.name)} · <span style="${overdue ? 'color:#D00;font-weight:900' : ''}">${overdue ? 'überfällig – ' : ''}${relDay(h.due)}</span></div></div></div>`;
}
function examItem(e) {
  const s = subj(e.subjectId);
  const n = diffDays(today(), parse(e.date));
  const hot = n >= 0 && n <= 3;
  return `<div class="item" data-a="exam-edit" data-id="${e.id}">
    ${swatch(s.color)}
    <div class="body"><div class="title">${esc(e.type)} ${esc(s.name)}</div>
    <div class="meta">${fmtShort(parse(e.date))}${e.period ? ` · ${e.period}. Std.` : ''}${e.topic ? ` · ${esc(e.topic)}` : ''}</div></div>
    <div class="end"><span class="badge" style="${hot ? 'background:var(--red)' : n < 0 ? 'background:#EEE' : ''}">${countdown(e.date)}</span></div></div>`;
}

/* ---------- STUNDENPLAN ---------- */
VIEWS.plan = () => {
  const t = today();
  const mode = ui.planMode || (innerWidth >= 700 ? 'week' : 'day');
  const week = S().abWeeks ? (ui.planWeek || weekType(t)) : 'A';
  if (ui.planDay == null) ui.planDay = wd(t) > 5 ? 1 : wd(t);
  const sub = S().abWeeks ? `${weekLabel(week)}${week === weekType(t) ? ' (diese Woche)' : ''}` : (S().klasse ? `Klasse/Stufe ${esc(S().klasse)}` : 'Tippe auf eine Stunde zum Bearbeiten');
  let html = topbar('Stundenplan', sub, `<button class="btn white small" data-a="goto-import">${icon('import')} Import</button>`);

  html += `<div class="btn-row" style="margin-bottom:16px">
    <div class="seg"><button class="${mode === 'day' ? 'active' : ''}" data-a="plan-mode" data-v="day">Tag</button><button class="${mode === 'week' ? 'active' : ''}" data-a="plan-mode" data-v="week">Woche</button></div>
    ${S().abWeeks ? `<div class="seg"><button class="${week === 'A' ? 'active' : ''}" data-a="plan-week" data-v="A">A</button><button class="${week === 'B' ? 'active' : ''}" data-a="plan-week" data-v="B">B</button></div>` : ''}
  </div>`;

  if (!mySubjects().length) {
    return html + `<div class="card"><div class="empty"><strong>Noch kein Stundenplan</strong>Importiere den Plan deiner Klasse/Stufe – mit Räumen und Lehrkräften – oder wähle deine Fächer selbst.</div>
      <div class="btn-row"><button class="btn block" data-a="goto-import">${icon('import')} KKG-Stundenplan importieren</button>
      <button class="btn white block" data-a="subject-add">${icon('book')} Fächer selbst wählen</button></div></div>`;
  }

  // Wie viele Stunden anzeigen?
  let maxUsed = 0;
  store.list('timetable').forEach(s => { if (s.subjectId && s.id.startsWith(week + '-')) maxUsed = Math.max(maxUsed, s.period || 0); });
  const N = Math.min(11, Math.max(S().periods || 8, maxUsed));
  const periods = PERIODS.slice(0, N);
  const isThisWeek = week === weekType(t);
  const m = nowMin();

  if (mode === 'day') {
    const mon = monday(t);
    html += `<div class="daychips">` + [1, 2, 3, 4, 5].map(d => {
      const date = addDays(mon, d - 1);
      return `<button class="${ui.planDay === d ? 'active' : ''} ${isThisWeek && d === wd(t) ? 'today' : ''}" data-a="plan-day" data-v="${d}">${DAY[d - 1]}<small>${date.getDate()}.${date.getMonth() + 1}.</small></button>`;
    }).join('') + `</div><div class="tt-day">`;
    for (const P of periods) {
      if (P.breakBefore && P.n > 1) html += `<div class="break-line">${P.breakBefore}</div>`;
      const s = slotAt(week, ui.planDay, P.n);
      const isNow = isThisWeek && ui.planDay === wd(t) && toMin(P.start) <= m && m < toMin(P.end);
      if (s) {
        const sb = subj(s.subjectId);
        const room = s.room || sb.room;
        const prev = P.n > 1 ? slotAt(week, ui.planDay, P.n - 1) : null;
        const prevRoom = prev ? (prev.room || subj(prev.subjectId).room) : null;
        const change = prev && room && prevRoom && prevRoom !== room;
        html += `<button class="slot ${isNow ? 'now' : ''}" style="background:${esc(sb.color)}" data-a="slot" data-w="${week}" data-d="${ui.planDay}" data-p="${P.n}">
          <div class="time"><b>${P.n}</b>${P.start}<br>${P.end}</div>
          <div class="content"><div class="n">${esc(sb.name)}</div><div class="m">${[s.teacher || sb.teacher, s.course !== sb.code && s.course].filter(Boolean).map(esc).join(' · ')}${change ? ' · <b>Raumwechsel</b>' : ''}</div></div>
          ${room ? `<div class="slot-room">${esc(room)}</div>` : ''}</button>`;
      } else {
        html += `<button class="slot empty-slot ${isNow ? 'now' : ''}" data-a="slot" data-w="${week}" data-d="${ui.planDay}" data-p="${P.n}">
          <div class="time"><b>${P.n}</b>${P.start}<br>${P.end}</div><div class="content">+ frei</div></button>`;
      }
    }
    html += `</div>`;
  } else {
    html += `<div class="card tight"><div class="tt-week-wrap"><div class="tt-week"><div></div>` +
      [1, 2, 3, 4, 5].map(d => `<div class="h ${isThisWeek && d === wd(t) ? 'today' : ''}">${DAY[d - 1]}</div>`).join('');
    for (const P of periods) {
      if (P.breakBefore && P.n > 1) html += `<div class="brk"></div>`;
      html += `<div class="pn"><b>${P.n}</b>${P.start}</div>`;
      for (let d = 1; d <= 5; d++) {
        const s = slotAt(week, d, P.n);
        if (s) {
          const sb = subj(s.subjectId);
          const room = s.room || sb.room;
          html += `<button class="c" style="background:${esc(sb.color)}" data-a="slot" data-w="${week}" data-d="${d}" data-p="${P.n}">
            <span class="short">${esc(sb.code || sb.name.slice(0, 3))}</span><span class="full">${esc(sb.name)}</span>${room ? `<small>${esc(room)}</small>` : ''}</button>`;
        } else {
          html += `<button class="c e" data-a="slot" data-w="${week}" data-d="${d}" data-p="${P.n}" aria-label="Stunde eintragen"></button>`;
        }
      }
    }
    html += `</div></div></div>`;
  }
  html += `<p class="small muted bold" style="margin-top:14px">Stundenraster des KKG · ${N} Stunden sichtbar (änderbar unter Mehr → Einstellungen)${S().importSel ? ` · importiert aus KKG-Plan (Stand ${esc(S().importSel.stand || PLAN_STAND)})` : ''}</p>`;
  return html;
};

/* ---------- AUFGABEN ---------- */
VIEWS.tasks = () => {
  const t = today();
  let html = topbar('Aufgaben', '', '');
  html += `<div style="margin-bottom:16px"><div class="seg">
    <button class="${ui.taskSeg === 'hw' ? 'active' : ''}" data-a="task-seg" data-v="hw">Hausaufgaben</button>
    <button class="${ui.taskSeg === 'exams' ? 'active' : ''}" data-a="task-seg" data-v="exams">Klausuren & Tests</button></div></div>`;

  if (ui.taskSeg === 'hw') {
    const all = store.list('homework');
    const open = all.filter(h => !h.done).sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999'));
    const done = all.filter(h => h.done).sort((a, b) => (b.due || '').localeCompare(a.due || ''));
    const groups = [
      ['Überfällig', h => h.due && diffDays(t, parse(h.due)) < 0],
      ['Heute', h => h.due && diffDays(t, parse(h.due)) === 0],
      ['Morgen', h => h.due && diffDays(t, parse(h.due)) === 1],
      ['Diese Woche', h => h.due && diffDays(t, parse(h.due)) > 1 && diffDays(t, parse(h.due)) < 7],
      ['Später', h => !h.due || diffDays(t, parse(h.due)) >= 7],
    ];
    if (!open.length) html += `<div class="card"><div class="empty"><strong>Keine offenen Hausaufgaben</strong>Genieß die freie Zeit – oder trag neue ein.</div></div>`;
    for (const [label, fn] of groups) {
      const items = open.filter(fn);
      if (items.length) html += `<div class="section-title">${label}<span class="spacer"></span><span class="badge">${items.length}</span></div><div class="list">${items.map(hwItem).join('')}</div>`;
    }
    if (done.length) {
      html += `<div style="margin-top:22px"><button class="btn white small" data-a="toggle-done">${ui.showDone ? 'Erledigte ausblenden' : `Erledigte anzeigen (${done.length})`}</button></div>`;
      if (ui.showDone) html += `<div class="list" style="margin-top:12px">${done.slice(0, 40).map(hwItem).join('')}</div>`;
    }
    return html + fab('hw-add', 'Hausaufgabe hinzufügen');
  }

  const exams = store.list('exams');
  const up = exams.filter(e => diffDays(t, parse(e.date)) >= 0).sort((a, b) => a.date.localeCompare(b.date));
  const past = exams.filter(e => diffDays(t, parse(e.date)) < 0).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 30);
  const graded = new Set(store.list('grades').map(g => g.examId).filter(Boolean));
  html += `<div class="section-title">Anstehend<span class="spacer"></span><span class="badge">${up.length}</span></div>`;
  html += up.length ? `<div class="list">${up.map(examItem).join('')}</div>` : `<div class="card"><div class="empty"><strong>Nichts geplant</strong>Trage Klausuren und Tests ein, um den Countdown zu sehen.</div></div>`;
  if (past.length) {
    html += `<div class="section-title">Vergangen</div><div class="list">` + past.map(e => {
      const s = subj(e.subjectId);
      return `<div class="item" data-a="exam-edit" data-id="${e.id}">${swatch(s.color)}
        <div class="body"><div class="title">${esc(e.type)} ${esc(s.name)}</div><div class="meta">${fmtShort(parse(e.date))}${e.topic ? ` · ${esc(e.topic)}` : ''}</div></div>
        <div class="end">${graded.has(e.id) ? `<span class="chip">${icon('tick').replace('<svg', '<svg width="14" height="14"')} Note</span>` : `<button class="btn small" data-a="exam-grade" data-id="${e.id}">+ Note</button>`}</div></div>`;
    }).join('') + `</div>`;
  }
  return html + fab('exam-add', 'Klausur hinzufügen');
};

/* ---------- NOTEN ---------- */
VIEWS.grades = () => {
  const sys = S().gradeSystem;
  let html = topbar('Noten', sys === 'punkte' ? 'Punkte 0–15 (Oberstufe)' : 'Noten 1–6');
  const subjects = mySubjects();
  if (!subjects.length) {
    return html + `<div class="card"><div class="empty"><strong>Noch keine Fächer</strong>Füge Fächer hinzu, um Noten einzutragen.</div><button class="btn block" data-a="subject-add">${icon('book')} Fächer wählen</button></div>`;
  }
  const oa = overallAverage();
  const total = store.list('grades').filter(g => (g.sys || 'noten') === sys).length;
  html += `<div class="card ${gradeClass(oa.avg)}" style="display:flex;align-items:center;gap:16px">
    <div><div class="lbl" style="margin:0">Gesamtschnitt</div><div class="avg-big">${fmtAvg(oa.avg)}</div></div>
    <div class="bold small" style="flex:1">${oa.n ? `aus ${pluralize(oa.n, 'Fach', 'Fächern')} · ${pluralize(total, 'Note', 'Noten')}` : 'Noch keine Noten eingetragen.'}
    ${sys === 'punkte' && oa.avg != null ? `<br>≈ Note ${fmtNum(Math.min(6, Math.max(0.67, (17 - oa.avg) / 3)), 1)}` : ''}</div></div>`;

  const rows = subjects.map(s => ({ s, a: subjectAverage(s.id) }))
    .sort((x, y) => (y.a.grades.length > 0) - (x.a.grades.length > 0) || x.s.name.localeCompare(y.s.name, 'de'));
  html += `<div class="grid2">` + rows.map(({ s, a }) => {
    const ww = s.weightWritten ?? 50;
    return `<div class="card tight">
      <div style="display:flex;align-items:center;gap:10px">
        <span class="swatch" style="width:14px;height:44px;border:2px solid var(--ink);border-radius:4px;background:${esc(s.color)}"></span>
        <div style="flex:1;min-width:0"><div class="bold" style="font-size:17px">${esc(s.name)}</div>
          <div class="small muted bold">${a.grades.length ? `Schriftl. ${fmtAvg(a.aw)} (${a.nw}) · Sonst. ${fmtAvg(a.as)} (${a.ns}) · ${ww}/${100 - ww}` : 'Keine Noten'}</div></div>
        <div class="grade-box ${gradeClass(a.avg)}">${fmtAvg(a.avg)}</div></div>
      <div class="grade-list">${a.grades.map(g => `<button class="${g.kind === 'schriftlich' ? '' : 'w'}" data-a="grade-edit" data-id="${g.id}" title="${esc(g.label || '')}">${esc(g.display)}</button>`).join('')}
        <button data-a="grade-add" data-subject="${s.id}" style="background:var(--yellow)">+</button></div></div>`;
  }).join('') + `</div>
  <p class="small muted bold">Weiß = schriftlich · Grau = sonstige Mitarbeit. Gewichtung pro Fach unter Mehr → Fächer.</p>`;
  return html + fab('grade-add', 'Note hinzufügen');
};

/* ---------- MEHR ---------- */
VIEWS.more = () => {
  let html = topbar('Mehr');
  const tiles = [
    ['subjects', 'Fächer', `${mySubjects().length} gewählt`, 'book', 'var(--blue)'],
    ['teachers', 'Lehrkräfte', `${TEACHERS.length} Kürzel`, 'users', 'var(--green)'],
    ['rooms', 'Räume', 'Freie Räume & Belegung', 'door', 'var(--pink)'],
    ['import', 'Plan-Import', S().klasse ? `Aktuell: ${esc(S().klasse)}` : 'Klasse / Stufe', 'import', 'var(--yellow)'],
    ['notes', 'Notizen', `${store.list('notes').length} Notizen`, 'note', 'var(--orange)'],
    ['settings', 'Einstellungen', sync.configured ? 'Sync aktiv' : 'inkl. Sync', 'gear', 'var(--purple)'],
  ];
  html += `<div class="menu-grid">` + tiles.map(([id, t, d, ic, c]) =>
    `<button class="menu-tile" style="background:${c}" data-a="sub" data-v="${id}">${icon(ic)}<div><div class="t">${t}</div><div class="d">${d}</div></div></button>`).join('') + `</div>`;
  html += `<div class="section-title">KKG Links</div><div class="list">` + LINKS.map(l =>
    `<a class="item" href="${l.url}" target="_blank" rel="noopener"><div class="body"><div class="title">${esc(l.title)}</div></div>${icon('ext').replace('<svg', '<svg width="20" height="20"')}</a>`).join('') + `</div>`;
  html += `<p class="small muted bold" style="margin-top:22px">KKG Planer v${VERSION} · Deine Daten bleiben auf deinen Geräten${sync.configured ? ' und in deinem privaten Gist' : ''}.</p>`;
  return html;
};

SUBVIEWS.subjects = () => {
  let html = topbar('Fächer', 'Farbe, Lehrkraft, Raum & Gewichtung', '', true);
  const list = mySubjects();
  html += list.length ? `<div class="list">` + list.map(s => `<button class="item" data-a="subject-edit" data-id="${s.id}">${swatch(s.color)}
      <div class="body"><div class="title">${esc(s.name)} <span class="code-tag">${esc(s.code || '')}</span></div>
      <div class="meta">Lehrkraft: ${esc(teacherLabel(s.teacher)) || '–'} · Raum: ${esc(s.room) || '–'} · schriftl. ${s.weightWritten ?? 50}%</div></div></button>`).join('') + `</div>`
    : `<div class="card"><div class="empty"><strong>Noch keine Fächer</strong>Tippe auf „Fächer hinzufügen“.</div></div>`;
  html += `<div style="margin-top:18px"><button class="btn block" data-a="subject-add">${icon('plus')} Fächer hinzufügen</button></div>`;
  return html;
};

SUBVIEWS.teachers = () => {
  let html = topbar('Lehrkräfte', 'Kürzel & Fächer am KKG', '', true);
  const mine = mySubjects().filter(s => s.teacher);
  if (mine.length) {
    html += `<div class="section-title">Meine Lehrkräfte</div><div class="list" style="margin-bottom:8px">` +
      mine.map(s => `<button class="item" data-a="teacher-edit" data-id="${esc(s.teacher)}">${swatch(s.color)}<div class="body"><div class="title">${esc(teacherLabel(s.teacher))}</div><div class="meta">${esc(s.name)}</div></div></button>`).join('') + `</div>`;
  }
  const codes = [...new Set(TEACHERS.flatMap(t => t.subjects))].sort((a, b) => subjectName(a).localeCompare(subjectName(b), 'de'));
  html += `<div class="section-title">Alle Lehrkräfte<span class="spacer"></span><button class="btn small white" data-a="teacher-add">${icon('plus')} Eigene</button></div>
    <div class="search">${icon('search')}<input class="input" type="search" placeholder="Kürzel, Name oder Fach suchen" value="${esc(ui.tq)}" data-on="tq"></div>
    <div class="daychips" style="margin-bottom:12px"><div class="chips" style="flex-wrap:nowrap">
      <button class="chip" style="${!ui.tf ? 'background:var(--ink);color:#fff' : ''}" data-a="tf" data-v="">Alle</button>
      ${codes.map(c => `<button class="chip" style="${ui.tf === c ? 'background:var(--ink);color:#fff' : ''}" data-a="tf" data-v="${c}">${esc(subjectName(c))}</button>`).join('')}</div></div>
    <div class="list" id="tlist">${teacherList()}</div>`;
  return html;
};
function teacherList() {
  const q = ui.tq.trim().toLowerCase();
  const items = allTeachers().filter(t =>
    (!ui.tf || t.subjects.includes(ui.tf)) &&
    (!q || t.id.toLowerCase().includes(q) || (t.name || '').toLowerCase().includes(q) || t.subjects.some(c => c.toLowerCase() === q || subjectName(c).toLowerCase().includes(q))));
  if (!items.length) return `<div class="empty"><strong>Keine Treffer</strong></div>`;
  return items.map(t => `<button class="item" data-a="teacher-edit" data-id="${esc(t.id)}">
    <span class="code-tag" style="min-width:52px;text-align:center;font-size:15px;background:var(--yellow)">${esc(t.id)}</span>
    <div class="body"><div class="title">${esc(t.name || t.subjects.map(subjectName).join(', ') || '–')}</div>
    <div class="meta">${t.name ? esc(t.subjects.map(subjectName).join(', ')) : t.notes ? esc(t.notes.split('\n')[0]) : ''}${t.custom ? ' · eigene' : ''}</div></div></button>`).join('');
}

SUBVIEWS.import = () => {
  let html = topbar('Stundenplan importieren', `Offizielle KKG-Pläne · Stand ${PLAN_STAND}`, '', true);
  const keys = Object.keys(PLANS);
  const cur = ui.imp?.plan || '';
  html += `<div class="card"><div class="field" style="margin:0"><label>Deine Klasse / Stufe</label>
    <select class="input" data-on="imp-plan"><option value="">– bitte wählen –</option>
    <optgroup label="Klassen 5–10">${keys.filter(k => !PLANS[k].ober).map(k => `<option value="${k}" ${k === cur ? 'selected' : ''}>${esc(PLANS[k].label)}</option>`).join('')}</optgroup>
    <optgroup label="Oberstufe">${keys.filter(k => PLANS[k].ober).map(k => `<option value="${k}" ${k === cur ? 'selected' : ''}>${esc(PLANS[k].label)}</option>`).join('')}</optgroup></select></div>
    <p class="small bold muted" style="margin:10px 0 0">Räume, Kurse und Lehrkraft-Kürzel werden übernommen. Dein bisheriger Stundenplan wird ersetzt, Fächer, Noten und Aufgaben bleiben erhalten.</p></div>`;
  if (!cur) return html;

  const { plan, fixed, groups } = planModel(cur);
  const sel = ui.imp.sel;
  if (fixed.length) {
    const subs = [...new Map(fixed.map(e => { const c = courseSubject(e[3]); return [c.code, c]; })).values()];
    html += `<div class="section-title">Feste Stunden<span class="spacer"></span><span class="badge">${new Set(fixed.map(e => e[0] + '-' + e[1])).size}</span></div>
      <div class="card tight"><div class="chips">${subs.map(c => `<span class="chip" style="background:${esc(c.color)}">${esc(c.name)}</span>`).join('')}</div></div>`;
  }
  if (groups.length) {
    html += `<div class="section-title">${plan.ober ? 'Deine Kurse' : 'Wahl- & Gruppenfächer'}</div>
      <p class="small bold muted" style="margin:-4px 2px 12px">${plan.ober ? 'Tippe in jeder Schiene deinen Kurs an (falls du dort einen hast). LK-Stunden der 14-tägigen Schiene werden automatisch mit übernommen.' : 'Tippe an, was du belegst. Nichts gewählt = keine Stunde.'}</p><div class="grid2">`;
    for (const g of groups) {
      const opts = [...g.opts.values()].sort((a, b) => a.subj.name.localeCompare(b.subj.name, 'de') || a.course.localeCompare(b.course));
      const any = opts.some(o => sel.has(o.key));
      html += `<div class="card tight ${any ? 'imp-on' : ''}"><h2 style="margin-bottom:4px">${esc(groupLabel(g.name))}</h2>
        <div class="small bold muted" style="margin-bottom:10px">${whenText(g.entries)}${g.name !== '__single' ? ` · <span class="mono">${esc(g.name)}</span>` : ''}</div>
        <div class="opt-grid">${opts.map(o => {
          const wk = o.weeks.has(0) ? '' : [...o.weeks].map(w => (w === 1 ? 'A' : 'B')).join('/');
          return `<button class="opt ${sel.has(o.key) ? 'active' : ''}" data-a="imp-toggle" data-k="${esc(o.key)}">
            <span class="sw" style="background:${esc(o.subj.color)}"></span><span class="ot"><b>${esc(o.subj.name)}</b><small>${esc(o.course)} · ${esc(o.teacher)}${wk ? ` · nur ${wk}-Woche` : ''}</small></span></button>`;
        }).join('')}</div></div>`;
    }
    html += `</div>`;
  }
  const pv = importPreview(cur, sel);
  html += `<div class="import-bar"><div class="bold"><div style="font-size:18px">${pluralize(pv.nSlots, 'Stunde', 'Stunden')}</div><div class="small">${pluralize(pv.nSubjects, 'Fach', 'Fächer')}</div></div>
    <button class="btn green" data-a="imp-apply" ${pv.nSlots ? '' : 'disabled'}>${icon('import')} Übernehmen</button></div>`;
  return html;
};

SUBVIEWS.rooms = () => {
  let html = topbar('Räume', `Belegung laut KKG-Stundenplan · Stand ${PLAN_STAND}`, '', true);
  const t = today();
  const pn = periodNow();
  const d = ui.rd || (wd(t) <= 5 ? wd(t) : 1);
  const p = ui.rp || (pn ? pn.n : 1);
  const wk = kwType(wd(t) <= 5 ? t : addDays(t, 8 - wd(t)));
  const rooms = classRooms();
  const free = rooms.filter(r => !roomBusy(r, d, p, wk).length);
  html += `<div class="card"><h2>${icon('door')} Freie Räume<span class="spacer"></span><span class="badge" style="background:var(--green)">${free.length}</span></h2>
    <div class="row"><div class="field"><label>Tag</label><select class="input" data-on="room-d">${[1, 2, 3, 4, 5].map(x => `<option value="${x}" ${x === d ? 'selected' : ''}>${DAYL[x - 1]}</option>`).join('')}</select></div>
    <div class="field"><label>Stunde</label><select class="input" data-on="room-p">${PERIODS.map(P => `<option value="${P.n}" ${P.n === p ? 'selected' : ''}>${P.n}. (${P.start})</option>`).join('')}</select></div></div>
    ${['A', 'B', 'C'].map(b => { const fr = free.filter(r => r[0] === b); return fr.length ? `<div class="lbl" style="margin-top:6px">Gebäudeteil ${b}</div><div class="chips" style="margin-bottom:8px">${fr.map(r => `<button class="chip room-chip" data-a="room" data-v="${r}">${r}</button>`).join('')}</div>` : ''; }).join('')}
    <p class="small bold muted" style="margin:8px 0 0">${weekLabel(wk)} · Vertretungen, Klausuren und AGs sind nicht berücksichtigt.</p></div>`;

  html += `<div class="card"><h2>${icon('search')} Raum nachschlagen</h2><div class="chips">${rooms.map(r => `<button class="chip room-chip ${ui.room === r ? 'sel' : ''}" data-a="room" data-v="${r}">${r}</button>`).join('')}</div></div>`;
  if (ui.room) html += roomWeek(ui.room);
  return html;
};
function roomWeek(room) {
  const occ = roomIndex()[room] || [];
  const maxP = Math.max(6, ...occ.map(o => o.p));
  let html = `<div class="card tight" id="room-detail"><h2>${roomTag(room, true)}<span class="spacer"></span><span class="small muted">${esc(roomHint(room))}</span></h2>
    <div class="tt-week">${'<div></div>' + [1, 2, 3, 4, 5].map(d => `<div class="h">${DAY[d - 1]}</div>`).join('')}`;
  for (const P of PERIODS.slice(0, maxP)) {
    if (P.breakBefore && P.n > 1) html += `<div class="brk"></div>`;
    html += `<div class="pn"><b>${P.n}</b>${P.start}</div>`;
    for (let d = 1; d <= 5; d++) {
      const os = occ.filter(o => o.d === d && o.p === P.n);
      const m = new Map();
      os.forEach(o => { const k = o.course + '|' + o.w; if (!m.has(k)) m.set(k, { ...o, plans: [] }); if (!m.get(k).plans.includes(o.plan)) m.get(k).plans.push(o.plan); });
      const uniq = [...m.values()].map(o => ({ ...o, plan: o.plans.length > 1 && o.plans.every(x => /^\d+[a-d]$/.test(x)) ? o.plans[0].replace(/[a-d]$/, '') + o.plans.map(x => x.slice(-1)).join('') : o.plans.join('/') }));
      html += uniq.length ? `<div class="c" style="background:var(--pink);cursor:default">${uniq.slice(0, 3).map(o => `<small>${o.w ? (o.w === 1 ? 'A: ' : 'B: ') : ''}${esc(o.plan)} ${esc(o.course)}</small>`).join('')}</div>`
        : `<div class="c e" style="cursor:default;background:#DFFFE9;border-style:solid;box-shadow:none"><small>frei</small></div>`;
    }
  }
  return html + `</div></div>`;
}

SUBVIEWS.notes = () => {
  let html = topbar('Notizen', '', '', true);
  const notes = store.list('notes').sort((a, b) => b.updatedAt - a.updatedAt);
  html += notes.length ? `<div class="list">` + notes.map(n => {
    const s = n.subjectId ? subj(n.subjectId) : null;
    return `<button class="item" data-a="note-edit" data-id="${n.id}">${s ? swatch(s.color) : ''}<div class="body"><div class="title">${esc(n.title || 'Ohne Titel')}</div>
      <div class="meta">${s ? esc(s.name) + ' · ' : ''}${esc((n.body || '').slice(0, 80))}</div></div></button>`;
  }).join('') + `</div>` : `<div class="card"><div class="empty"><strong>Noch keine Notizen</strong>Für Vokabeln, Ideen, Termine – alles was nicht in Aufgaben passt.</div></div>`;
  return html + fab('note-add', 'Notiz hinzufügen');
};

SUBVIEWS.settings = () => {
  const s = S();
  let html = topbar('Einstellungen', '', '', true);
  html += `<div class="grid2"><div>`;
  html += `<div class="card"><h2>Profil</h2>
    <div class="field"><label>Vorname (optional)</label><input class="input" data-setting="name" value="${esc(s.name)}" placeholder="für die Begrüßung"></div>
    <div class="field" style="margin:0"><label>Klasse / Stufe</label><input class="input" data-setting="klasse" value="${esc(s.klasse)}" placeholder="z. B. 8b oder Q1"></div></div>`;
  html += `<div class="card"><h2>Noten & Stundenplan</h2>
    <div class="field"><label>Notensystem</label><select class="input" data-setting="gradeSystem">
      <option value="noten" ${s.gradeSystem === 'noten' ? 'selected' : ''}>Noten 1–6 (Sek. I)</option>
      <option value="punkte" ${s.gradeSystem === 'punkte' ? 'selected' : ''}>Punkte 0–15 (Oberstufe)</option></select>
      <div class="small muted bold" style="margin-top:6px">Noten des jeweils anderen Systems werden ausgeblendet, nicht gelöscht.</div></div>
    <div class="field"><label>Stunden pro Tag anzeigen</label><select class="input" data-setting="periods" data-num>
      ${[5, 6, 7, 8, 9, 10, 11].map(n => `<option ${s.periods === n ? 'selected' : ''} value="${n}">${n} (bis ${PERIODS[n - 1].end})</option>`).join('')}</select></div>
    <div class="toggle-row"><span>A/B-Wochen</span><label class="switch"><input type="checkbox" data-on="ab" ${s.abWeeks ? 'checked' : ''}><span></span></label></div>
    ${s.abWeeks ? `<div class="toggle-row"><span>A = ungerade, B = gerade KW<br><small class="muted">wie im KKG-Stundenplan [1]/[2]</small></span><label class="switch"><input type="checkbox" data-on="abkw" ${s.abMode !== 'ref' ? 'checked' : ''}><span></span></label></div>
      ${s.abMode === 'ref' ? `<div class="toggle-row"><span>Diese Woche ist</span><div class="seg"><button class="${weekType(today()) === 'A' ? 'active' : ''}" data-a="ab-set" data-v="A">A</button><button class="${weekType(today()) === 'B' ? 'active' : ''}" data-a="ab-set" data-v="B">B</button></div></div>` : `<div class="small bold muted" style="padding:8px 0">Diese Woche: KW ${isoWeek(today())} → ${weekType(today())}-Woche</div>`}` : ''}
    </div>`;
  html += `</div><div>`;

  // Sync
  const st = sync.state;
  html += `<div class="card"><h2>${icon('sync')} iPhone ⇄ iPad Sync</h2>`;
  if (sync.configured) {
    const last = sync.lastSync ? new Date(sync.lastSync) : null;
    html += `<div class="toggle-row"><span><span class="sync-dot ${st.status}"></span>&nbsp; Verbunden als <b>@${esc(sync.login || '?')}</b></span></div>
      <div class="small bold muted" style="margin:8px 0 12px">${last ? `Zuletzt synchronisiert: ${fmtShort(last)} ${pad(last.getHours())}:${pad(last.getMinutes())}` : 'Noch nicht synchronisiert'}
      ${st.error ? `<br><span style="color:#C00">${esc(st.error)}</span>` : ''}</div>
      <div class="btn-row"><button class="btn green" data-a="sync-now">${icon('sync')} Jetzt synchronisieren</button><button class="btn white" data-a="sync-off">Trennen</button></div>`;
  } else {
    html += `<div class="note-box">Deine Daten werden in einem <b>privaten (geheimen) Gist</b> in deinem GitHub-Konto gespeichert, ohne fremden Server. So einrichten:
      <ol><li>Auf github.com: <b>Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token</b></li>
      <li>Unter <b>Account permissions</b> bei <b>Gists</b> „Read and write“ wählen (sonst nichts). Ablaufdatum z. B. 1 Jahr.</li>
      <li>Token hier einfügen und verbinden – auf iPhone <i>und</i> iPad mit demselben Token.</li></ol></div>
      <div class="field" style="margin-top:14px"><label>GitHub-Token</label><input class="input" id="gh-token" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="github_pat_…"></div>
      ${st.error ? `<div class="small bold" style="color:#C00;margin-bottom:10px">${esc(st.error)}</div>` : ''}
      <button class="btn block green" data-a="sync-connect">${st.status === 'syncing' ? 'Verbinde…' : 'Verbinden'}</button>`;
  }
  html += `</div>`;

  html += `<div class="card"><h2>Daten</h2><div class="list">
    <button class="item" data-a="export">${icon('download').replace('<svg', '<svg width="22" height="22"')}<div class="body"><div class="title">Backup exportieren</div><div class="meta">Alle Daten als .json-Datei</div></div></button>
    <label class="item">${icon('upload').replace('<svg', '<svg width="22" height="22"')}<div class="body"><div class="title">Backup importieren</div><div class="meta">Wird mit vorhandenen Daten zusammengeführt</div></div><input type="file" accept=".json,application/json" data-on="import" hidden></label>
    <button class="item" data-a="ics">${icon('cal').replace('<svg', '<svg width="22" height="22"')}<div class="body"><div class="title">Klausuren in Kalender</div><div class="meta">.ics-Datei für die Kalender-App</div></div></button>
    <button class="item" data-a="wipe" style="background:#FFE3E3">${icon('trash').replace('<svg', '<svg width="22" height="22"')}<div class="body"><div class="title">Alle Daten löschen</div><div class="meta">Auch auf verbundenen Geräten</div></div></button>
  </div></div>`;
  html += `</div></div>`;
  return html;
};

/* =====================================================================
   Modals
   ===================================================================== */
let modalSubmit = null;
function openModal(title, body, { submit = null, submitLabel = 'Speichern', extra = '' } = {}) {
  $modal.innerHTML = `<div class="overlay" data-a="modal-bg"><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}">
    <div class="sheet-head"><h3>${esc(title)}</h3><button type="button" class="btn white icon" data-a="modal-close" aria-label="Schließen">${icon('x')}</button></div>
    <form id="mf" autocomplete="off">${body}${submit ? `<div class="actions">${extra}<button class="btn" type="submit">${submitLabel}</button></div>` : extra ? `<div class="actions">${extra}</div>` : ''}</form></div></div>`;
  modalSubmit = submit;
  document.body.style.overflow = 'hidden';
}
function closeModal() {
  $modal.innerHTML = '';
  modalSubmit = null;
  document.body.style.overflow = '';
  if (pendingRender) render();
}
$modal.addEventListener('submit', e => {
  e.preventDefault();
  if (!modalSubmit) return;
  const form = e.target;
  const fd = Object.fromEntries(new FormData(form));
  if (modalSubmit(fd, form) !== false) closeModal();
});
const delBtn = (action, id) => `<button type="button" class="btn red" data-a="${action}" data-id="${id}" style="flex:0 0 auto">${icon('trash')}</button>`;

function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2400);
}

/* ----- Schnell hinzufügen ----- */
function quickAdd() {
  openModal('Hinzufügen', `<div class="menu-grid" style="grid-template-columns:1fr 1fr">
    <button type="button" class="menu-tile" style="background:var(--blue)" data-a="hw-add">${icon('check')}<div class="t">Hausaufgabe</div></button>
    <button type="button" class="menu-tile" style="background:var(--pink)" data-a="exam-add">${icon('star')}<div class="t">Klausur / Test</div></button>
    <button type="button" class="menu-tile" style="background:var(--green)" data-a="grade-add">${icon('chart')}<div class="t">Note</div></button>
    <button type="button" class="menu-tile" style="background:var(--orange)" data-a="note-add">${icon('note')}<div class="t">Notiz</div></button></div>`);
}

/* ----- Hausaufgabe ----- */
function hwEditor(id, preset = {}) {
  const h = id ? store.get('homework', id) : { subjectId: preset.subjectId || '', title: '', details: '', due: preset.due || '' };
  if (!h) return;
  if (!id && !h.due && h.subjectId) { const n = nextLessonDate(h.subjectId); if (n) h.due = iso(n); }
  openModal(id ? 'Hausaufgabe' : 'Neue Hausaufgabe', `
    <div class="field"><label>Fach</label><select class="input" name="subjectId">${subjOptions(h.subjectId)}</select></div>
    <div class="field"><label>Aufgabe</label><input class="input" name="title" required value="${esc(h.title)}" placeholder="z. B. S. 42 Nr. 3a–c"></div>
    <div class="field"><label>Fällig am</label><input class="input" type="date" name="due" value="${esc(h.due || '')}">
      <div class="quick"><button type="button" class="btn small white" data-a="due-next">Nächste Stunde</button>
      <button type="button" class="btn small white" data-a="due-plus" data-v="1">Morgen</button>
      <button type="button" class="btn small white" data-a="due-plus" data-v="7">In 1 Woche</button></div></div>
    <div class="field"><label>Details</label><textarea class="input" name="details" placeholder="Notizen, Material …">${esc(h.details || '')}</textarea></div>`,
  {
    submit: fd => {
      if (!fd.title.trim()) { toast('Bitte eine Aufgabe eintragen'); return false; }
      store.put('homework', { id: id || undefined, subjectId: fd.subjectId, title: fd.title.trim(), details: fd.details, due: fd.due, done: id ? h.done : false });
      toast(id ? 'Gespeichert' : 'Hausaufgabe hinzugefügt');
    },
    extra: id ? delBtn('hw-del', id) : '',
  });
}

/* ----- Klausur ----- */
function examEditor(id, preset = {}) {
  const e = id ? store.get('exams', id) : { subjectId: preset.subjectId || '', type: 'Klausur', date: preset.date || iso(addDays(today(), 7)), period: '', topic: '' };
  if (!e) return;
  openModal(id ? 'Klausur / Test' : 'Neue Klausur / Test', `
    <div class="row"><div class="field"><label>Fach</label><select class="input" name="subjectId">${subjOptions(e.subjectId)}</select></div>
    <div class="field"><label>Art</label><select class="input" name="type">${EXAM_TYPES.map(t => `<option ${t === e.type ? 'selected' : ''}>${t}</option>`).join('')}</select></div></div>
    <div class="row"><div class="field"><label>Datum</label><input class="input" type="date" name="date" required value="${esc(e.date)}"></div>
    <div class="field"><label>Stunde</label><select class="input" name="period"><option value="">–</option>${PERIODS.map(P => `<option value="${P.n}" ${String(e.period) === String(P.n) ? 'selected' : ''}>${P.n}. (${P.start})</option>`).join('')}</select></div></div>
    <div class="field"><label>Thema / Stoff</label><textarea class="input" name="topic" placeholder="z. B. Lineare Funktionen, Kap. 3–4">${esc(e.topic || '')}</textarea></div>`,
  {
    submit: fd => {
      if (!fd.date) { toast('Bitte ein Datum wählen'); return false; }
      store.put('exams', { id: id || undefined, subjectId: fd.subjectId, type: fd.type, date: fd.date, period: fd.period ? Number(fd.period) : '', topic: fd.topic });
      toast('Gespeichert');
    },
    extra: id ? delBtn('exam-del', id) : '',
  });
}

/* ----- Note ----- */
function gradeEditor(id, preset = {}) {
  const sys = S().gradeSystem;
  const g = id ? store.get('grades', id) : { subjectId: preset.subjectId || '', kind: preset.kind || 'schriftlich', value: null, display: '', label: preset.label || '', date: preset.date || iso(today()), weight: 1, examId: preset.examId || '' };
  if (!g) return;
  const opts = sysGrades();
  openModal(id ? 'Note bearbeiten' : 'Neue Note', `
    <div class="field"><label>Fach</label><select class="input" name="subjectId" required>${subjOptions(g.subjectId, false)}</select></div>
    <div class="field"><label>Art</label><input type="hidden" name="kind" value="${g.kind}"><div class="seg">
      <button type="button" class="${g.kind === 'schriftlich' ? 'active' : ''}" data-a="pick" data-name="kind" data-v="schriftlich">Schriftlich</button>
      <button type="button" class="${g.kind !== 'schriftlich' ? 'active' : ''}" data-a="pick" data-name="kind" data-v="sonstig">Sonstige / Mündlich</button></div></div>
    <div class="field"><label>${sys === 'punkte' ? 'Punkte' : 'Note'}</label><input type="hidden" name="display" value="${esc(g.display || '')}">
      <div class="grade-pick" style="grid-template-columns:repeat(${sys === 'punkte' ? 4 : 3},1fr)">
      ${opts.map(([l]) => `<button type="button" class="${g.display === l ? 'active' : ''}" data-a="pick" data-name="display" data-v="${l}">${l}</button>`).join('')}</div></div>
    <div class="row"><div class="field"><label>Bezeichnung</label><input class="input" name="label" value="${esc(g.label || '')}" placeholder="z. B. 1. Klausur"></div>
    <div class="field" style="flex:0 0 110px"><label>Gewicht</label><select class="input" name="weight">${[0.5, 1, 2, 3].map(w => `<option value="${w}" ${Number(g.weight || 1) === w ? 'selected' : ''}>${String(w).replace('.', ',')}×</option>`).join('')}</select></div></div>
    <div class="field"><label>Datum</label><input class="input" type="date" name="date" value="${esc(g.date || '')}"></div>`,
  {
    submit: fd => {
      const o = opts.find(([l]) => l === fd.display);
      if (!o) { toast('Bitte eine Note wählen'); return false; }
      if (!fd.subjectId) { toast('Bitte ein Fach wählen'); return false; }
      store.put('grades', { id: id || undefined, subjectId: fd.subjectId, kind: fd.kind, display: o[0], value: o[1], sys, label: fd.label, weight: Number(fd.weight) || 1, date: fd.date, examId: g.examId || '' });
      toast('Note gespeichert');
    },
    extra: id ? delBtn('grade-del', id) : '',
  });
}

/* ----- Notiz ----- */
function noteEditor(id) {
  const n = id ? store.get('notes', id) : { title: '', body: '', subjectId: '' };
  if (!n) return;
  openModal(id ? 'Notiz' : 'Neue Notiz', `
    <div class="field"><label>Titel</label><input class="input" name="title" value="${esc(n.title)}"></div>
    <div class="field"><label>Fach (optional)</label><select class="input" name="subjectId">${subjOptions(n.subjectId)}</select></div>
    <div class="field"><label>Text</label><textarea class="input" name="body" style="min-height:200px">${esc(n.body)}</textarea></div>`,
  {
    submit: fd => {
      if (!fd.title.trim() && !fd.body.trim()) return;
      store.put('notes', { id: id || undefined, title: fd.title.trim(), body: fd.body, subjectId: fd.subjectId });
    },
    extra: id ? delBtn('note-del', id) : '',
  });
}

/* ----- Fächer ----- */
function subjectPicker() {
  const have = new Set(mySubjects().map(s => s.code));
  const avail = Object.entries(SUBJECTS).filter(([c]) => !have.has(c)).sort((a, b) => a[1].name.localeCompare(b[1].name, 'de'));
  openModal('Fächer hinzufügen', `
    <p class="bold small" style="margin-top:0">Tippe alle Fächer an, die du hast:</p>
    <input type="hidden" name="codes" value="">
    <div class="pick-grid">${avail.map(([c, s]) => `<button type="button" data-a="mpick" data-name="codes" data-v="${c}" style="background:${s.color}">${esc(s.name)}</button>`).join('')}</div>
    <div class="field" style="margin-top:18px"><label>Eigenes Fach (z. B. AG, Förderkurs)</label><input class="input" name="custom" placeholder="Name"></div>`,
  {
    submitLabel: 'Hinzufügen',
    submit: fd => {
      const codes = fd.codes ? fd.codes.split(',').filter(Boolean) : [];
      if (!codes.length && !fd.custom.trim()) { toast('Bitte mindestens ein Fach wählen'); return false; }
      store.batch(tx => {
        codes.forEach(c => tx.put('subjects', { id: uid(), code: c, name: SUBJECTS[c].name, color: SUBJECTS[c].color, teacher: '', room: '', weightWritten: 50, notes: '' }));
        if (fd.custom.trim()) {
          const used = new Set(mySubjects().map(s => s.color));
          tx.put('subjects', { id: uid(), code: fd.custom.trim().slice(0, 3).toUpperCase(), name: fd.custom.trim(), color: PALETTE.find(c => !used.has(c)) || PALETTE[0], teacher: '', room: '', weightWritten: 50, notes: '', custom: true });
        }
      });
      { const n = codes.length + (fd.custom.trim() ? 1 : 0); toast(`${pluralize(n, 'Fach', 'Fächer')} hinzugefügt`); }
    },
  });
}
function subjectEditor(id) {
  const s = store.get('subjects', id);
  if (!s) return;
  const all = allTeachers();
  const fit = all.filter(t => t.subjects.includes(s.code));
  const rest = all.filter(t => !t.subjects.includes(s.code));
  const tOpt = t => `<option value="${esc(t.id)}" ${s.teacher === t.id ? 'selected' : ''}>${esc(t.id)}${t.name ? ` – ${esc(t.name)}` : ''}${t.subjects.length ? ` (${t.subjects.join(', ')})` : ''}</option>`;
  const cat = SUBJECTS[s.code];
  const colors = [...new Set([s.color, ...(cat ? [cat.color] : []), ...PALETTE])];
  openModal(s.name, `
    <div class="row"><div class="field"><label>Name</label><input class="input" name="name" required value="${esc(s.name)}"></div>
    <div class="field" style="flex:0 0 90px"><label>Kürzel</label><input class="input" name="code" value="${esc(s.code || '')}" maxlength="4"></div></div>
    <div class="field"><label>Farbe</label><input type="hidden" name="color" value="${esc(s.color)}"><div class="swatches">
      ${colors.map(c => `<button type="button" class="${c === s.color ? 'active' : ''}" style="background:${c}" data-a="pick" data-name="color" data-v="${c}" aria-label="Farbe ${c}"></button>`).join('')}</div></div>
    <div class="row"><div class="field"><label>Lehrkraft</label><select class="input" name="teacher"><option value="">–</option>
      ${fit.length ? `<optgroup label="Unterrichtet ${esc(s.name)}">${fit.map(tOpt).join('')}</optgroup>` : ''}
      <optgroup label="Alle">${rest.map(tOpt).join('')}</optgroup></select></div>
    <div class="field" style="flex:0 0 110px"><label>Raum</label><input class="input" name="room" value="${esc(s.room || '')}" placeholder="z. B. 204"></div></div>
    <div class="field"><label>Gewichtung schriftlich: <output id="ww">${s.weightWritten ?? 50}</output>%</label>
      <input type="range" name="weightWritten" min="0" max="100" step="5" value="${s.weightWritten ?? 50}" data-on="range" data-out="ww"></div>
    <div class="field"><label>Notizen</label><textarea class="input" name="notes" placeholder="Material, Lehrbuch, Absprachen …">${esc(s.notes || '')}</textarea></div>
    ${cat && cat.url ? `<a class="btn white small" href="${cat.url}" target="_blank" rel="noopener">${icon('ext')} Fachseite auf der KKG-Website</a>` : ''}`,
  {
    submit: fd => {
      if (!fd.name.trim()) return false;
      store.put('subjects', { id, name: fd.name.trim(), code: fd.code.trim().toUpperCase(), color: fd.color, teacher: fd.teacher, room: fd.room.trim(), weightWritten: Number(fd.weightWritten), notes: fd.notes });
    },
    extra: delBtn('subject-del', id),
  });
}

/* ----- Lehrkräfte ----- */
function teacherEditor(id) {
  const t = id ? allTeachers().find(x => x.id === id) : { id: '', name: '', notes: '', subjects: [], custom: true };
  if (!t) return;
  const taught = mySubjects().filter(s => s.teacher === t.id);
  openModal(id ? t.id : 'Eigene Lehrkraft', `
    ${t.builtin ? `<div class="field"><label>Fächer</label><div class="chips">${t.subjects.length ? t.subjects.map(c => `<span class="chip" style="background:${SUBJECTS[c]?.color || '#fff'}">${esc(subjectName(c))}</span>`).join('') : '<span class="muted bold">keine Angabe</span>'}</div></div>`
      : `<div class="row"><div class="field" style="flex:0 0 110px"><label>Kürzel</label><input class="input" name="kid" required value="${esc(t.id)}" ${id ? 'readonly' : ''}></div>
         <div class="field"><label>Fächer (Kürzel)</label><input class="input" name="subjects" value="${esc(t.subjects.join(' '))}" placeholder="z. B. M PH"></div></div>`}
    ${taught.length ? `<p class="bold small">Unterrichtet dich in: ${taught.map(s => esc(s.name)).join(', ')}</p>` : ''}
    <div class="field"><label>Name (optional, nur für dich)</label><input class="input" name="name" value="${esc(t.name || '')}" placeholder="z. B. Frau/Herr …"></div>
    <div class="field"><label>Notizen</label><textarea class="input" name="notes" placeholder="Sprechstunde, Raum, Absprachen …">${esc(t.notes || '')}</textarea></div>
    <p class="small muted bold">Diese Angaben werden nur auf deinen Geräten und ggf. in deinem privaten Sync-Gist gespeichert.</p>`,
  {
    submit: fd => {
      if (t.builtin) {
        store.put('teachers', { id: t.id, name: fd.name.trim(), notes: fd.notes });
      } else {
        const kid = (fd.kid || '').trim().toUpperCase();
        if (!kid) { toast('Bitte ein Kürzel eingeben'); return false; }
        if (!id && allTeachers().some(x => x.id === kid)) { toast('Kürzel existiert bereits'); return false; }
        store.put('teachers', { id: kid, custom: true, name: fd.name.trim(), notes: fd.notes, subjects: fd.subjects.toUpperCase().split(/[\s,]+/).filter(Boolean) });
      }
      if (ui.sub === 'teachers') refreshTeacherList();
    },
    extra: id && (t.custom || t.name || t.notes) ? delBtn('teacher-del', t.id) : '',
  });
}
function refreshTeacherList() { const el = document.getElementById('tlist'); if (el) el.innerHTML = teacherList(); }

/* ----- Stundenplan-Slot ----- */
function lessonSheet(subjectId, slot) {
  const s = store.get('subjects', subjectId);
  if (!s) return;
  const hw = store.list('homework').filter(h => h.subjectId === subjectId && !h.done).sort((a, b) => (a.due || '9').localeCompare(b.due || '9'));
  const ex = store.list('exams').filter(e => e.subjectId === subjectId && diffDays(today(), parse(e.date)) >= 0).sort((a, b) => a.date.localeCompare(b.date));
  const a = subjectAverage(subjectId);
  const nx = nextLessonDate(subjectId, sod(addDays(today(), -1)));
  openModal(s.name, `
    <div class="chips" style="margin-bottom:14px">
      ${(slot?.teacher || s.teacher) ? `<span class="chip">${icon('users')} ${esc(teacherLabel(slot?.teacher || s.teacher))}</span>` : ''}
      ${slot && slot.course && slot.course !== s.code ? `<span class="chip">Kurs ${esc(slot.course)}</span>` : ''}
      <span class="chip ${gradeClass(a.avg)}">Ø ${fmtAvg(a.avg)}</span>
      ${nx ? `<span class="chip">Nächste Stunde: ${relDay(iso(nx))}</span>` : ''}</div>
    ${(() => { const r = (slot && slot.room) || s.room; return r ? `<div class="hero-row" style="margin-bottom:14px">${roomTag(r, true)}<div class="bold small">${esc(roomHint(r))}${slot && slot.d ? `<br>${DAYL[slot.d - 1]}, ${slot.p}. Stunde · ${PERIODS[slot.p - 1].start}–${PERIODS[slot.p - 1].end}` : ''}</div></div>` : ''; })()}
    <div class="lbl">Offene Hausaufgaben</div>
    ${hw.length ? `<div class="list" style="margin-bottom:14px">${hw.slice(0, 5).map(hwItem).join('')}</div>` : `<p class="muted bold small">Keine.</p>`}
    ${ex.length ? `<div class="lbl">Nächste Klausur</div><div class="list" style="margin-bottom:14px">${examItem(ex[0])}</div>` : ''}
    ${s.notes ? `<div class="lbl">Notizen</div><p class="bold small" style="white-space:pre-wrap">${esc(s.notes)}</p>` : ''}
    <div class="btn-row" style="margin-top:16px">
      <button type="button" class="btn blue" data-a="hw-add" data-subject="${s.id}">${icon('plus')} Hausaufgabe</button>
      <button type="button" class="btn pink" data-a="exam-add" data-subject="${s.id}">${icon('plus')} Klausur</button>
      ${slot && slot.d ? `<button type="button" class="btn white" data-a="slot-edit" data-w="${slot.w}" data-d="${slot.d}" data-p="${slot.p}">${icon('pen')} Stunde ändern</button>` : `<button type="button" class="btn white" data-a="subject-edit" data-id="${s.id}">${icon('pen')} Fach</button>`}
    </div>`);
}

function slotEditor(w, d, p) {
  const cur = slotAt(w, d, p);
  const next = p < 11 ? slotAt(w, d, p + 1) : null;
  const isDouble = cur && next && next.subjectId === cur.subjectId;
  const P = PERIODS[p - 1];
  openModal(`${DAYL[d - 1]}, ${p}. Stunde`, `
    <p class="bold small mono" style="margin-top:-8px">${P.start}–${P.end}${S().abWeeks ? ` · ${weekLabel(w)}` : ''}</p>
    <div class="field"><label>Fach</label><input type="hidden" name="subjectId" value="${cur ? cur.subjectId : ''}">
      <div class="pick-grid">${mySubjects().map(s => `<button type="button" class="${cur && cur.subjectId === s.id ? 'active' : ''}" style="background:${esc(s.color)}" data-a="pick" data-name="subjectId" data-v="${s.id}">${esc(s.name)}</button>`).join('')}
      <button type="button" class="${!cur ? 'active' : ''}" data-a="pick" data-name="subjectId" data-v="">frei</button></div></div>
    <div class="field"><label>Raum</label><input class="input" name="room" value="${esc(cur?.room || '')}" placeholder="z. B. A109"></div>
    ${p < 11 ? `<div class="toggle-row"><span>Doppelstunde (auch ${p + 1}. Stunde)</span><label class="switch"><input type="checkbox" name="double" ${isDouble ? 'checked' : ''}><span></span></label></div>` : ''}
    ${S().abWeeks ? `<div class="toggle-row"><span>In A- und B-Woche gleich</span><label class="switch"><input type="checkbox" name="both" ${cur ? '' : 'checked'}><span></span></label></div>` : ''}`,
  {
    submit: fd => {
      const weeks = S().abWeeks && fd.both ? ['A', 'B'] : [w];
      const ps = fd.double && p < 11 ? [p, p + 1] : [p];
      store.batch(tx => {
        for (const wk of weeks) for (const pp of ps) {
          const sid = slotId(wk, d, pp);
          const old = store.get('timetable', sid);
          const keep = old && old.subjectId === fd.subjectId;
          if (fd.subjectId) tx.put('timetable', { id: sid, week: wk, day: d, period: pp, subjectId: fd.subjectId, room: fd.room.trim() || (keep ? old.room : ''), teacher: keep ? old.teacher || '' : '', course: keep ? old.course || '' : '' });
          else tx.remove('timetable', sid);
        }
        // Doppelstunde abgewählt → Folgestunde (falls gleiches Fach) freigeben
        if (!fd.double && isDouble) for (const wk of weeks) tx.remove('timetable', slotId(wk, d, p + 1));
      });
    },
  });
}

/* =====================================================================
   Export / Import
   ===================================================================== */
async function download(filename, text, mime) {
  const blob = new Blob([text], { type: mime });
  const file = new File([blob], filename, { type: mime });
  if (navigator.canShare && navigator.canShare({ files: [file] }) && /iPhone|iPad|Macintosh/.test(navigator.userAgent) && 'ontouchend' in document) {
    try { await navigator.share({ files: [file], title: filename }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
function icsExport() {
  const exams = store.list('exams');
  if (!exams.length) { toast('Keine Klausuren eingetragen'); return; }
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const escI = s => String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//KKG Planer//DE', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:KKG Klausuren'];
  for (const e of exams) {
    const s = subj(e.subjectId);
    const d = e.date.replace(/-/g, '');
    lines.push('BEGIN:VEVENT', `UID:${e.id}@kkg-planer`, `DTSTAMP:${stamp}`);
    if (e.period) {
      const P = PERIODS[e.period - 1];
      lines.push(`DTSTART:${d}T${P.start.replace(':', '')}00`, `DTEND:${d}T${P.end.replace(':', '')}00`);
    } else {
      const next = iso(addDays(parse(e.date), 1)).replace(/-/g, '');
      lines.push(`DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${next}`);
    }
    lines.push(`SUMMARY:${escI(`${e.type} ${s.name}`)}`);
    if (e.topic) lines.push(`DESCRIPTION:${escI(e.topic)}`);
    lines.push('BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', `DESCRIPTION:${escI(`Morgen: ${e.type} ${s.name}`)}`, 'END:VALARM', 'END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  download('kkg-klausuren.ics', lines.join('\r\n'), 'text/calendar');
}

/* =====================================================================
   Aktionen (Event-Delegation)
   ===================================================================== */
const A = {
  tab: el => { ui.tab = el.dataset.tab; ui.sub = null; device.set('tab', ui.tab); closeModal(); render(); scrollTo(0, 0); },
  sub: el => { if (el.dataset.v === 'import') return A['goto-import'](); ui.sub = el.dataset.v; render(); scrollTo(0, 0); },
  back: () => { ui.sub = null; render(); scrollTo(0, 0); },
  'goto-settings': () => { closeModal(); ui.tab = 'more'; ui.sub = 'settings'; render(); scrollTo(0, 0); },
  'goto-import': () => {
    closeModal();
    const sel = S().importSel;
    ui.imp = sel && PLANS[sel.plan] ? { plan: sel.plan, sel: new Set(sel.keys) } : guessPlan();
    ui.tab = ui.tab === 'today' ? 'plan' : ui.tab; ui.sub = 'import'; render(); scrollTo(0, 0);
  },
  'imp-toggle': el => {
    const k = el.dataset.k;
    ui.imp.sel.has(k) ? ui.imp.sel.delete(k) : ui.imp.sel.add(k);
    render();
  },
  'imp-apply': () => {
    if (!ui.imp) return;
    if (store.list('timetable').length && !confirm('Deinen bisherigen Stundenplan durch den KKG-Plan ersetzen?')) return;
    const r = applyImport(ui.imp.plan, ui.imp.sel);
    ui.sub = null; ui.tab = 'plan'; ui.planWeek = null;
    render(); scrollTo(0, 0);
    toast(r.conflicts ? `Importiert – ${r.conflicts} Überschneidung(en) übersprungen` : `Stundenplan ${PLANS[ui.imp.plan].label} importiert`);
  },
  room: el => { ui.room = el.dataset.v; render(); document.getElementById('room-detail')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
  'goto-exams': () => { ui.tab = 'tasks'; ui.taskSeg = 'exams'; render(); scrollTo(0, 0); },
  'modal-bg': (el, e) => { if (e.target === el) closeModal(); },
  'modal-close': () => closeModal(),
  'quick-add': () => quickAdd(),

  'plan-mode': el => { ui.planMode = el.dataset.v; render(); },
  'plan-week': el => { ui.planWeek = el.dataset.v; render(); },
  'plan-day': el => { ui.planDay = Number(el.dataset.v); render(); },
  slot: el => {
    const w = el.dataset.w, d = Number(el.dataset.d), p = Number(el.dataset.p);
    const s = slotAt(w, d, p);
    if (s) lessonSheet(s.subjectId, { w, d, p, room: s.room, course: s.course, teacher: s.teacher }); else slotEditor(w, d, p);
  },
  'slot-edit': el => slotEditor(el.dataset.w, Number(el.dataset.d), Number(el.dataset.p)),
  lesson: el => lessonSheet(el.dataset.subject, { room: el.dataset.room, teacher: el.dataset.teacher, course: el.dataset.course, info: true }),

  'task-seg': el => { ui.taskSeg = el.dataset.v; render(); },
  'toggle-done': () => { ui.showDone = !ui.showDone; render(); },
  'hw-add': el => hwEditor(null, { subjectId: el.dataset.subject }),
  'hw-edit': el => hwEditor(el.dataset.id),
  'hw-toggle': (el, e) => {
    e.stopPropagation();
    const h = store.get('homework', el.dataset.id);
    if (!h) return;
    store.put('homework', { id: h.id, done: !h.done });
    if (!h.done) toast('Erledigt!');
    if ($modal.innerHTML) { el.classList.toggle('on'); el.closest('.item')?.classList.toggle('done'); }
  },
  'hw-del': el => { if (confirm('Hausaufgabe löschen?')) { store.remove('homework', el.dataset.id); closeModal(); } },
  'due-next': () => {
    const f = document.getElementById('mf');
    if (!f.subjectId.value) { toast('Erst ein Fach wählen'); return; }
    const n = nextLessonDate(f.subjectId.value);
    if (n) { f.due.value = iso(n); toast(`Nächste Stunde: ${fmtShort(n)}`); } else toast('Fach nicht im Stundenplan');
  },
  'due-plus': el => { const f = document.getElementById('mf'); f.due.value = iso(addDays(today(), Number(el.dataset.v))); },

  'exam-add': el => examEditor(null, { subjectId: el.dataset.subject }),
  'exam-edit': el => examEditor(el.dataset.id),
  'exam-del': el => { if (confirm('Termin löschen?')) { store.remove('exams', el.dataset.id); closeModal(); } },
  'exam-grade': (el, e) => {
    e.stopPropagation();
    const x = store.get('exams', el.dataset.id);
    if (x) gradeEditor(null, { subjectId: x.subjectId, kind: 'schriftlich', label: x.type, date: x.date, examId: x.id });
  },

  'grade-add': el => gradeEditor(null, { subjectId: el.dataset.subject }),
  'grade-edit': el => gradeEditor(el.dataset.id),
  'grade-del': el => { if (confirm('Note löschen?')) { store.remove('grades', el.dataset.id); closeModal(); } },

  'note-add': () => noteEditor(null),
  'note-edit': el => noteEditor(el.dataset.id),
  'note-del': el => { if (confirm('Notiz löschen?')) { store.remove('notes', el.dataset.id); closeModal(); } },

  'subject-add': () => subjectPicker(),
  'subject-edit': el => subjectEditor(el.dataset.id),
  'subject-del': el => {
    const s = store.get('subjects', el.dataset.id);
    if (!s || !confirm(`${s.name} löschen? Einträge im Stundenplan werden entfernt.`)) return;
    store.batch(tx => {
      tx.remove('subjects', s.id);
      store.list('timetable').filter(t => t.subjectId === s.id).forEach(t => tx.remove('timetable', t.id));
    });
    closeModal();
  },

  'teacher-edit': el => teacherEditor(el.dataset.id),
  'teacher-add': () => teacherEditor(null),
  'teacher-del': el => {
    if (!confirm('Eigene Angaben zu dieser Lehrkraft löschen?')) return;
    store.remove('teachers', el.dataset.id);
    closeModal();
  },
  tf: el => { ui.tf = el.dataset.v || null; render(); },

  pick: el => {
    const f = document.getElementById('mf');
    f.elements[el.dataset.name].value = el.dataset.v;
    el.parentElement.querySelectorAll(`[data-name="${el.dataset.name}"]`).forEach(b => b.classList.toggle('active', b === el));
  },
  mpick: el => {
    const f = document.getElementById('mf');
    const inp = f.elements[el.dataset.name];
    const set = new Set(inp.value ? inp.value.split(',') : []);
    set.has(el.dataset.v) ? set.delete(el.dataset.v) : set.add(el.dataset.v);
    inp.value = [...set].join(',');
    el.classList.toggle('active', set.has(el.dataset.v));
  },

  'ab-set': el => {
    const mon = monday(today());
    store.setSetting('abMode', 'ref');
    store.setSetting('abRef', iso(el.dataset.v === 'A' ? mon : addDays(mon, -7)));
  },
  'sync-connect': async () => {
    const t = document.getElementById('gh-token')?.value || '';
    if (!t.trim()) { toast('Bitte Token einfügen'); return; }
    try {
      const r = await sync.connect(t);
      toast(r.created ? 'Sync eingerichtet – neuer Gist angelegt' : 'Verbunden – Daten zusammengeführt');
    } catch { /* Status zeigt Fehler */ }
    render();
  },
  'sync-now': async () => { await sync.syncNow(); toast(sync.state.status === 'ok' ? 'Synchronisiert' : (sync.state.error || 'Sync fehlgeschlagen')); },
  'sync-off': () => { if (confirm('Sync auf diesem Gerät trennen? Deine Daten bleiben erhalten.')) { sync.disconnect(); render(); } },
  export: () => download(`kkg-planer-backup-${iso(today())}.json`, JSON.stringify({ app: 'kkg-schulplaner', version: VERSION, exportedAt: new Date().toISOString(), data: store.snapshot() }, null, 1), 'application/json'),
  ics: () => icsExport(),
  wipe: () => {
    if (!confirm('Wirklich ALLE Daten löschen? Das betrifft auch verbundene Geräte.')) return;
    if (!confirm('Sicher? Das kann nicht rückgängig gemacht werden (außer mit einem Backup).')) return;
    store.batch(tx => { for (const c of ['subjects', 'timetable', 'homework', 'exams', 'grades', 'teachers', 'notes']) store.list(c).forEach(r => tx.remove(c, r.id)); });
    toast('Alle Daten gelöscht');
  },
};

document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]');
  if (!el) return;
  const fn = A[el.dataset.a];
  if (fn) fn(el, e);
});

document.addEventListener('input', e => {
  const el = e.target;
  if (el.dataset.on === 'tq') { ui.tq = el.value; refreshTeacherList(); }
  if (el.dataset.on === 'range') { const o = document.getElementById(el.dataset.out); if (o) o.textContent = el.value; }
});
document.addEventListener('change', e => {
  const el = e.target;
  if (el.dataset.setting) {
    store.setSetting(el.dataset.setting, 'num' in el.dataset ? Number(el.value) : el.value);
  }
  if (el.dataset.on === 'ab') store.setSetting('abWeeks', el.checked);
  if (el.dataset.on === 'abkw') {
    if (el.checked) store.setSetting('abMode', 'kw');
    else { store.setSetting('abMode', 'ref'); store.setSetting('abRef', iso(monday(today()))); }
  }
  if (el.dataset.on === 'imp-plan') {
    const key = el.value;
    const prev = S().importSel && S().importSel.plan === key ? new Set(S().importSel.keys) : null;
    ui.imp = key ? { plan: key, sel: prev || new Set(planModel(key).defaults) } : null;
    render();
  }
  if (el.dataset.on === 'room-d') { ui.rd = Number(el.value); render(); }
  if (el.dataset.on === 'room-p') { ui.rp = Number(el.value); render(); }
  if (el.dataset.on === 'import' && el.files[0]) {
    el.files[0].text().then(txt => {
      const j = JSON.parse(txt);
      store.merge(j.data || j);
      toast('Backup importiert');
      sync.schedule(500);
    }).catch(() => toast('Datei konnte nicht gelesen werden'));
  }
});

/* =====================================================================
   Start
   ===================================================================== */
store.onChange(() => {
  const ae = document.activeElement;
  const typing = ae && $view.contains(ae) && /INPUT|TEXTAREA|SELECT/.test(ae.tagName);
  if (typing || $modal.innerHTML) { pendingRender = true; return; }
  render();
});
$view.addEventListener('focusout', () => { setTimeout(() => { if (pendingRender && !$modal.innerHTML) render(); }, 50); });
sync.onStatus(() => {
  if (ui.tab === 'today' || ui.sub === 'settings') {
    const ae = document.activeElement;
    if (ae && ae.id === 'gh-token') return;
    if (!$modal.innerHTML) render();
  }
});

// Heute-Ansicht jede halbe Minute aktualisieren
setInterval(() => { if (ui.tab === 'today' && !$modal.innerHTML && document.visibilityState === 'visible') render(); }, 30000);

render();
sync.syncNow();

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  navigator.serviceWorker.register('sw.js').catch(err => console.warn('SW', err));
}
