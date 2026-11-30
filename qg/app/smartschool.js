// QG · synchro Smartschool.
// Ton agenda Smartschool (lien iCal du Planner) arrive dans le QG :
//   cours datés → Horaire · interros, devoirs, matériel → École · congés et journées spéciales → bandeau du jour.
// Smartschool reste la source : si un prof déplace ou retire quelque chose, le QG suit à la synchro suivante.
// Ce que tu ajoutes toi-même n'est jamais touché.
import { S, sb, today, addDays, monday, hm, toast, emit, errMsg, saveSettings } from './core.js';

export const SS = { busy: false, at: 0, err: '', info: null, text: '' };
const AT = 'qg_ss_at';
try { SS.at = Number(localStorage.getItem(AT)) || 0; } catch { /* navigateur sans stockage */ }
export const ssReady = () => !!S.settings && 'smartschool_ics' in S.settings;   // la mise à jour SQL est faite
export const ssOn = () => !!S.settings?.smartschool_ics;
export const ICS_OK = /^https:\/\/[a-z0-9-]+\.smartschool\.be\/planner\/sync\/ics\/[0-9a-f-]{20,}\/[0-9a-f-]{20,}\/?$/i;

// ---------- lecture du fichier iCal ----------
const unesc = s => s.replace(/\\(.)/g, (_, c) => (c === 'n' || c === 'N' ? '\n' : c));
const TZF = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Brussels', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
function when(p) {
  if (!p) return null;
  const v = p.v.trim(), d = `${v.slice(0, 4)}-${v.slice(4, 6)}-${v.slice(6, 8)}`;
  if (/VALUE=DATE(?!-)/i.test(p.p) || /^\d{8}$/.test(v)) return { d, t: null };
  if (!v.endsWith('Z')) return { d, t: `${v.slice(9, 11)}:${v.slice(11, 13)}` };
  const x = Object.fromEntries(TZF.formatToParts(new Date(Date.UTC(+v.slice(0, 4), +v.slice(4, 6) - 1, +v.slice(6, 8), +v.slice(9, 11), +v.slice(11, 13), +v.slice(13, 15) || 0))).map(o => [o.type, o.value]));
  return { d: `${x.year}-${x.month}-${x.day}`, t: `${x.hour}:${x.minute}` };
}
export function parseICS(text) {
  const out = []; let ev = null;
  for (const l of String(text).replace(/\r\n?/g, '\n').replace(/\n[ \t]/g, '').split('\n')) {
    if (l === 'BEGIN:VEVENT') ev = {};
    else if (l === 'END:VEVENT') { if (ev) out.push(ev); ev = null; }
    else if (ev) { const i = l.indexOf(':'); if (i > 0) { const [k, ...p] = l.slice(0, i).split(';'); ev[k.toUpperCase()] = { v: l.slice(i + 1), p: p.join(';') }; } }
  }
  return out.filter(e => e.UID && e.DTSTART).map(e => {
    const s = when(e.DTSTART), en = when(e.DTEND) || s;
    return { uid: e.UID.v.trim(), title: unesc(e.SUMMARY?.v || '').trim(), desc: unesc(e.DESCRIPTION?.v || ''), loc: unesc(e.LOCATION?.v || '').trim(), s, e: en };
  });
}

// ---------- tri : cours, tâches, annonces, événements ----------
const field = (d, k) => ((d.match(new RegExp(`^${k}\\s*:[ \\t]*(.*)$`, 'mi')) || [])[1] || '').trim();
const after = (d, k) => { const m = d.match(new RegExp(`^${k}\\s*:[ \\t]*\\n?([\\s\\S]*)$`, 'mi')); return m ? m[1].trim().replace(/\s*\n+\s*/g, ' · ').slice(0, 240) : ''; };
const clean = s => s.replace(/[☀-➿️‍]|[\u{1F300}-\u{1FAFF}]/gu, '').replace(/\s{2,}/g, ' ').trim();
const KINDS = [[/^(é|e)valuation|^interro|^test|^contr[ôo]le|^bilan|^toets/i, 'interro'], [/^examen/i, 'examen'], [/^lecture/i, 'lecture'],
  [/^mat[ée]riel|^[àa] (apporter|prendre)/i, 'rappel'], [/^devoir|^t[âa]che|^taak|^exercice|^pr[ée]paration|^travail|^projet/i, 'devoir']];
const kindOf = s => (KINDS.find(([r]) => r.test(s || '')) || [])[1];
const room = l => { const r = l.replace(/^\*\s*,?\s*/, '').replace(/\s*-\s*projecteur\s*$/i, '').trim(); return !r || /^(à|a) d[ée]finir$/i.test(r) ? null : r; };

export function classify(e) {
  const d = e.desc, course = field(d, 'Cours'), type = field(d, 'Type de devoir');
  const parts = field(d, 'Participants') || field(d, 'Classes et/ou élèves'), group = field(d, 'Filtre de groupe');
  const m = e.title.match(/^([^:]{2,30}?)\s*:\s*([\s\S]+)$/), pre = m ? m[1].trim() : '', rest = clean(m ? m[2] : e.title);
  let allDay = !e.s.t, endD = e.s.d;
  if (allDay && e.e.d > e.s.d) endD = addDays(e.e.d, -1);                      // fin exclusive en iCal
  if (!allDay && e.e.d > e.s.d) { allDay = true; endD = e.e.d; }              // événement sur plusieurs jours
  const base = { uid: e.uid, s: e.s, e: e.e, allDay, endD, course, parts, group, loc: room(e.loc) };
  if (!e.title || /^permanence num/i.test(e.title) || /biblioth/i.test(field(d, 'Calendrier'))) return { ...base, type: 'skip' };
  const k = type ? (kindOf(type) || kindOf(pre) || 'devoir') : (kindOf(pre) && e.s.t === e.e.t ? kindOf(pre) : null);
  if (k) {
    const kind = k === 'interro' && /examen/i.test(rest) ? 'examen' : k;
    const name = /^pr[ée]paration/i.test(pre) ? `Préparer : ${rest}` : kind === 'rappel' && pre ? `${pre} : ${rest}` : rest;
    const prof = field(d, 'Enseignants'), info = after(d, 'Infos pour l[’\']élève');
    return { ...base, type: 'task', kind, name, notes: [info, prof && `Prof : ${prof}`].filter(Boolean).join('\n') };
  }
  const info = after(d, 'Infos pour l[’\']élève');
  if (/^\(CH\b[^)]*\)\s*/i.test(e.title)) return { ...base, type: 'notice', name: clean(e.title.replace(/^\([^)]*\)\s*/, '')) + (info ? ` · ${info}` : '') };
  if (course && !allDay) return { ...base, type: 'lesson', topic: /^moment vierge/i.test(e.title) ? '' : clean(e.title) };
  return { ...base, type: 'event', name: clean(e.title) };
}

// Cours de ta classe ou de tes groupes = sûrs. Un cours « pour toutes les classes » sans groupe,
// qui tombe à la même heure qu'un cours sûr, est celui d'une autre option : masqué d'office (réversible).
export function courseInfo(xs) {
  const cls = new Map();
  xs.forEach(x => { const p = x.parts.split(',').map(s => s.trim()).filter(Boolean); if (p.length === 1) cls.set(p[0], (cls.get(p[0]) || 0) + 1); });
  const myClass = [...cls].sort((a, b) => b[1] - a[1])[0]?.[0] || '';
  const C = new Map();
  for (const x of xs) if (x.course) {
    const c = C.get(x.course) || { name: x.course, n: 0, sure: false, auto: false, lessons: [] };
    c.n++; if (x.group || (myClass && x.parts.trim() === myClass)) c.sure = true;
    if (x.type === 'lesson') c.lessons.push(x);
    C.set(x.course, c);
  }
  const sure = [...C.values()].filter(c => c.sure);
  for (const c of C.values()) if (!c.sure) c.auto = c.lessons.some(a => sure.some(o => o.lessons.some(b => b.s.d === a.s.d && b.s.t < a.e.t && a.s.t < b.e.t)));
  return { myClass, courses: [...C.values()].sort((a, b) => a.name.localeCompare(b.name, 'fr')) };
}

// ---------- matières ----------
const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9+]/g, '');
const ALIAS = { mathematiques: 'maths', mathematique: 'maths', math: 'maths', mathematics: 'maths', educationphysique: 'eps', education: 'eps', sport: 'eps', gym: 'eps', geo: 'geographie', bio: 'biologie', nl: 'neerlandais' };
const skey = s => { const n = norm(s); return ALIAS[n] || n; };
export const baseName = c => { const b = c.replace(/\s+\d+[a-z]?$/i, '').replace(/\s+(gar[çc]ons|filles|mixte)$/i, '').trim() || c; return b[0].toUpperCase() + b.slice(1).toLowerCase(); };
const PAL = ['#3FA35B', '#3A9BD5', '#D99A22', '#A96BD6', '#E4573D', '#C2783F', '#1E9E8B', '#5B6CF0', '#6B6660'];

// ---------- plan de synchro ----------
export function plan(evs, skipList = [], d0 = today()) {
  const from = monday(d0), skip = new Set(skipList || []);
  const xs = evs.map(classify), info = courseInfo(xs);
  info.courses.forEach(c => { c.hidden = skip.has('-' + c.name) || (!skip.has('+' + c.name) && c.auto); });
  const H = new Set(info.courses.filter(c => c.hidden).map(c => c.name)), blocks = [], tasks = [];
  for (const x of xs) {
    if (x.type === 'skip' || (x.course && H.has(x.course)) || skip.has('#' + x.uid)) continue;
    if (x.type === 'task') { if (x.s.d >= d0) tasks.push(x); }
    else if ((x.allDay ? x.endD : x.s.d) >= from) blocks.push(x);
  }
  return { info, blocks, tasks, from, d0 };
}
const plus30 = t => { const [h, m] = t.split(':').map(Number), x = Math.min(23 * 60 + 59, h * 60 + m + 30); return `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`; };
const HOLI = /cong[ée]|vacance|f[êe]te|comm[ée]mor|p[âa]ques|ascension|pentec/i;
function blockRow(x, sub, uid) {
  const lesson = x.type === 'lesson', sname = lesson ? (sub?.name || baseName(x.course)) : '';
  const et = x.allDay ? '23:59' : (x.e.t && x.e.d === x.s.d && x.e.t > x.s.t ? x.e.t : plus30(x.s.t));
  return { user_id: uid, ext_id: x.uid, source: 'smartschool', kind: 'cours', weekday: null,
    title: (lesson ? [sname, x.topic].filter(Boolean).join(' · ') : x.name).slice(0, 140), subject_id: lesson ? sub?.id || null : null,
    date: x.s.d, end_date: x.allDay ? x.endD : null, all_day: x.allDay, start_time: x.allDay ? '00:00' : x.s.t, end_time: et, location: x.loc,
    color: x.type === 'notice' ? '#D99A22' : x.allDay && HOLI.test(x.name) ? '#3FA35B' : null };
}
const taskRow = (x, sub, uid) => ({ user_id: uid, ext_id: x.uid, source: 'smartschool', title: x.name.slice(0, 200) || 'Sans titre', kind: x.kind, subject_id: sub?.id || null, due_date: x.s.d, due_time: x.s.t || null, notes: x.notes || null });
const OWN = { blocks: ['title', 'subject_id', 'date', 'end_date', 'all_day', 'start_time', 'end_time', 'location', 'color'], tasks: ['title', 'subject_id', 'due_date', 'due_time'] };
const same = (a, b) => String(a ?? '') === String(b ?? '');
function patchOf(cur, row, keys) {
  const p = {};
  for (const k of keys) { const a = /_time$/.test(k) ? hm(cur[k]) : cur[k], b = /_time$/.test(k) ? hm(row[k]) : row[k]; if (!same(a, b)) p[k] = row[k]; }
  return Object.keys(p).length ? p : null;
}
const put = (k, row) => { const a = S[k], i = a.findIndex(r => r.id === row.id); if (i >= 0) a[i] = row; else a.push(row); };
const chunks = (a, n) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));

async function apply(p) {
  const uid = S.user.id, out = { first: !S.blocks.some(b => b.source === 'smartschool') && !S.tasks.some(t => t.source === 'smartschool'), newTasks: [], nBlocks: 0, removed: 0, guarded: false };
  // 1) matières : on réutilise les tiennes (Maths = Mathématiques 41…), on crée seulement celles qui manquent.
  const subFor = new Map(), need = new Map();
  for (const c of new Set([...p.blocks, ...p.tasks].map(x => x.course).filter(Boolean))) {
    const s = S.subjects.find(s => skey(s.name) === skey(baseName(c)));
    if (s) subFor.set(c, s); else if (!need.has(skey(baseName(c)))) need.set(skey(baseName(c)), baseName(c));
  }
  if (need.size) {
    const taken = new Set(S.subjects.map(s => s.color));
    const rows = [...need.values()].map((name, i) => { const color = PAL.find(c => !taken.has(c)) || PAL[i % PAL.length]; taken.add(color); return { user_id: uid, name, color, position: S.subjects.length + i }; });
    const { data, error } = await sb.from('subjects').insert(rows).select(); if (error) throw error;
    (data || []).forEach(r => put('subjects', r));
  }
  for (const c of new Set([...p.blocks, ...p.tasks].map(x => x.course).filter(Boolean))) if (!subFor.has(c)) subFor.set(c, S.subjects.find(s => skey(s.name) === skey(baseName(c))));
  // 2) cours et tâches : on n'écrit que ce qui a changé.
  const want = { blocks: new Map(p.blocks.map(x => [x.uid, blockRow(x, subFor.get(x.course), uid)])), tasks: new Map(p.tasks.map(x => [x.uid, taskRow(x, subFor.get(x.course), uid)])) };
  const inWin = { blocks: b => (b.all_day ? b.end_date || b.date : b.date) >= p.from, tasks: t => !!t.due_date && t.due_date >= p.d0 && t.status !== 'done' };
  for (const [k, table] of [['blocks', 'schedule_blocks'], ['tasks', 'tasks']]) {
    const mine = S[k].filter(r => r.source === 'smartschool' && r.ext_id), byExt = new Map(mine.map(r => [r.ext_id, r]));
    const add = [], ups = [], dels = [];
    for (const [ext, row] of want[k]) { const cur = byExt.get(ext); if (!cur) add.push(row); else { const pt = patchOf(cur, row, OWN[k]); if (pt) ups.push([cur.id, pt]); } }
    for (const r of mine) if (!want[k].has(r.ext_id) && inWin[k](r)) dels.push(r.id);
    // garde-fou : un agenda Smartschool à moitié vide ne doit pas effacer ton horaire
    const live = mine.filter(inWin[k]).length;
    if (dels.length > 25 && dels.length > live * 0.6) { out.guarded = true; dels.length = 0; }
    for (const ch of chunks(add, 150)) {
      const { data, error } = await sb.from(table).upsert(ch, { onConflict: 'user_id,ext_id', ignoreDuplicates: true }).select(); if (error) throw error;
      (data || []).forEach(r => { put(k, r); if (k === 'tasks') out.newTasks.push(r); });
    }
    for (const ch of chunks(ups, 8)) await Promise.all(ch.map(async ([id, pt]) => { const { data, error } = await sb.from(table).update(pt).eq('id', id).select().single(); if (error) throw error; put(k, data); }));
    for (const ch of chunks(dels, 80)) { const { error } = await sb.from(table).delete().in('id', ch); if (error) throw error; S[k] = S[k].filter(r => !ch.includes(r.id)); out.removed += ch.length; }
  }
  out.nBlocks = want.blocks.size;
  return out;
}

// ---------- synchro ----------
// Ta base Supabase va chercher l'agenda (fonction smartschool_ics de la mise à jour 2) : elle lit TON lien, et seulement le tien.
async function fetchICS() {
  const { data, error } = await sb.rpc('smartschool_ics');
  if (error) throw new Error(/smartschool_ics|schema cache|does not exist/i.test(error.message || '') ? 'ta base n’a pas encore la mise à jour Smartschool' : error.message);
  return String(data || '');
}
const plural = (n, a, b) => `${n} ${n > 1 ? b : a}`;
export function summary(tasks) {
  const c = k => tasks.filter(t => t.kind === k).length, parts = [];
  if (c('examen')) parts.push(plural(c('examen'), 'examen', 'examens'));
  if (c('interro')) parts.push(plural(c('interro'), 'interro', 'interros'));
  if (c('devoir') + c('lecture')) parts.push(plural(c('devoir') + c('lecture'), 'devoir', 'devoirs'));
  if (c('rappel')) parts.push(plural(c('rappel'), 'rappel', 'rappels'));
  return parts.join(', ');
}
export async function syncSmartschool({ manual = false, reuse = false } = {}) {
  if (SS.busy || !S.user || !ssOn()) return;
  SS.busy = true; SS.err = ''; emit();
  try {
    if (!reuse || !SS.text) SS.text = await fetchICS();
    const evs = parseICS(SS.text);
    if (!evs.length) throw new Error('ton agenda Smartschool est vide');
    const p = plan(evs, S.settings?.smartschool_skip);
    SS.info = p.info;
    if (p.info.myClass && !S.settings?.school_label) await saveSettings({ school_label: p.info.myClass });
    const r = await apply(p);
    SS.at = Date.now(); try { localStorage.setItem(AT, String(SS.at)); } catch { /* rien */ }
    const nt = summary(r.newTasks);
    if (r.first) toast(`Smartschool branché : ${plural(p.blocks.filter(x => x.type === 'lesson' && x.s.d >= p.d0).length, 'cours à venir', 'cours à venir')}${nt ? ', ' + nt : ''}`);
    else if (nt) toast(`Smartschool : ${nt} en plus`);
    else if (manual) toast(r.guarded ? 'Smartschool a renvoyé un agenda presque vide : rien n’a été effacé' : 'Smartschool : tout est à jour');
  } catch (e) {
    SS.err = errMsg(e); console.warn('Smartschool', e);
    if (manual) toast('Smartschool : ' + SS.err);
  } finally { SS.busy = false; emit(); }
}
// À l'ouverture, toutes les 15 min tant que l'appli est ouverte, et au retour sur l'appli.
export function autoSync() {
  if (autoSync.on) return; autoSync.on = true;
  const go = min => { if (ssOn() && document.visibilityState === 'visible' && Date.now() - SS.at > min * 60000) syncSmartschool(); };
  go(2);
  setInterval(() => go(15), 60000);
  document.addEventListener('visibilitychange', () => go(10));
}

// ---------- réglages ----------
export async function saveLink(url) {
  url = String(url || '').trim();
  if (!ICS_OK.test(url)) { toast('Colle le lien iCal de ton Planner Smartschool (il commence par https://…smartschool.be/planner/sync/ics/)'); return false; }
  await saveSettings({ smartschool_ics: url });
  SS.text = ''; SS.at = 0;
  await syncSmartschool({ manual: true });
  return true;
}
export async function toggleCourse(name) {
  const c = SS.info?.courses.find(x => x.name === name); if (!c) return;
  const sk = (S.settings?.smartschool_skip || []).filter(s => s !== '-' + name && s !== '+' + name);
  if (c.hidden) { if (c.auto) sk.push('+' + name); } else sk.push('-' + name);
  await saveSettings({ smartschool_skip: sk });
  await syncSmartschool({ manual: false, reuse: true });
}
// Supprimer un élément importé : il ne revient plus aux synchros suivantes.
export async function forget(row) {
  if (row?.source !== 'smartschool' || !row.ext_id) return;
  const sk = new Set(S.settings?.smartschool_skip || []); sk.add('#' + row.ext_id);
  await saveSettings({ smartschool_skip: [...sk] });
}
// Débrancher : on retire le lien, les cours importés et les tâches importées pas encore faites.
export async function unplug() {
  const a = await sb.from('schedule_blocks').delete().eq('source', 'smartschool'); if (a.error) throw a.error;
  const b = await sb.from('tasks').delete().eq('source', 'smartschool').neq('status', 'done'); if (b.error) throw b.error;
  S.blocks = S.blocks.filter(x => x.source !== 'smartschool');
  S.tasks = S.tasks.filter(x => x.source !== 'smartschool' || x.status === 'done');
  await saveSettings({ smartschool_ics: null, smartschool_skip: [] });
  SS.info = null; SS.text = ''; SS.at = 0; SS.err = '';
  toast('Smartschool débranché');
}
