// QG : pages et formulaires.
import { S, esc, ic, today, addDays, diffDays, weekday, monday, fmtDay, fmtShort, fmtLong, cap, hm, toH, fromH, nowH, weekNo, relDay, dur, iso, parseD, fmtN,
  ins, upd, del, setValue, saveSettings, openForm, gauge, spark, bars, line, ring, toast } from './core.js';
import { SS, ssOn, ssReady, forget, summary as ssSummary } from './smartschool.js';

// ---------- référentiels ----------
export const KINDS = [['tache', 'Tâche'], ['devoir', 'Devoir'], ['interro', 'Interro'], ['examen', 'Examen'], ['lecture', 'Lecture'], ['rappel', 'Rappel']];
export const KL = Object.fromEntries(KINDS);
export const SCHOOL = new Set(['devoir', 'interro', 'examen', 'lecture']);
const BKINDS = [['cours', 'Cours', '#5B6CF0'], ['job', 'Job', '#E4573D'], ['projet', 'Projet', '#8A4524'], ['contenu', 'Contenu', '#1E9E8B'], ['revision', 'Révision', '#7C8BFF'], ['sport', 'Sport', '#3FA35B'], ['perso', 'Perso', '#A96BD6']];
const BK = Object.fromEntries(BKINDS.map(([k, l, c]) => [k, { l, c }]));
const PKINDS = [['projet', 'Projet'], ['contenu', 'Contenu'], ['job', 'Job'], ['perso', 'Perso'], ['ecole', 'École']];
const COLORS = [['#8A4524', 'Brun'], ['#1E9E8B', 'Vert d’eau'], ['#E4573D', 'Rouge'], ['#5B6CF0', 'Indigo'], ['#A96BD6', 'Violet'], ['#D99A22', 'Ambre'], ['#3A9BD5', 'Bleu'], ['#3FA35B', 'Vert'], ['#C2783F', 'Caramel'], ['#6B6660', 'Gris']];
const STAGES = [['idee', 'Idées'], ['analyse', 'En analyse'], ['test', 'En test'], ['valide', 'Validés'], ['abandonne', 'Abandonnés']];
const DAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
export const proj = id => S.projects.find(p => p.id === id);
export const subj = id => S.subjects.find(s => s.id === id);
const colorOptions = () => COLORS.map(([c, l]) => [c, l, c]);
const projOptions = () => [['', 'Aucun'], ...S.projects.filter(p => p.status !== 'fini').sort(byPos).map(p => [p.id, p.name, p.color])];
const subjOptions = () => S.subjects.slice().sort(byPos).map(s => [s.id, s.name, s.color]);
const byPos = (a, b) => (a.position ?? 0) - (b.position ?? 0) || String(a.created_at).localeCompare(String(b.created_at));
const byDue = (a, b) => (a.due_date || '9999').localeCompare(b.due_date || '9999') || (a.due_time || '99').localeCompare(b.due_time || '99') || (b.priority - a.priority);
const isMine = t => t.assignee !== 'claude';
const pastTest = t => (t.kind === 'interro' || t.kind === 'examen') && !!t.due_date && t.due_date < today();
const open = t => t.status !== 'done' && !pastTest(t);
const ssNote = r => r.source === 'smartschool' ? `<p class="mono mute" style="font-size:10.5px;margin-top:2px">Importé de Smartschool · se met à jour tout seul.</p>` : '';
const doneOn = (t, d) => t.status === 'done' && t.done_at && iso(new Date(t.done_at)) === d;
const blockColor = b => b.color || ((b.kind === 'cours' || b.kind === 'revision') && subj(b.subject_id)?.color) || proj(b.project_id)?.color || BK[b.kind]?.c || '#8A4524';
const empty = (t, s = '') => `<div class="empty"><b>${t}</b>${s}</div>`;

// ---------- formulaires ----------
export function taskForm(row = {}, defaults = {}) {
  const v = { kind: 'tache', priority: 0, assignee: 'moi', ...defaults, ...row };
  v.priority = String(v.priority ?? 0);
  openForm({
    title: row.id ? 'Modifier' : v.assignee === 'claude' ? 'Une tâche pour Claude' : SCHOOL.has(v.kind) ? `Nouveau : ${KL[v.kind].toLowerCase()}` : v.kind === 'rappel' ? 'Nouveau rappel' : 'Nouvelle tâche',
    values: v,
    fields: [
      { k: 'title', label: 'Quoi', req: 1, placeholder: v.assignee === 'claude' ? 'Ex. : Prépare-moi le plan de révision de chimie' : 'Ex. : Exercices p. 84 à 86' },
      { k: 'kind', label: 'Type', type: 'chips', options: KINDS },
      { k: 'subject_id', label: 'Matière', type: 'chips', options: subjOptions, show: x => SCHOOL.has(x.kind) },
      { k: 'project_id', label: 'Projet', type: 'chips', options: projOptions, show: x => !SCHOOL.has(x.kind) },
      { k: 'due_date', label: 'Pour quand', type: 'date', half: 1 },
      { k: 'due_time', label: 'Heure', type: 'time', half: 1 },
      { k: 'priority', label: 'Priorité', type: 'chips', options: [['0', 'Normale'], ['1', 'Important'], ['2', 'Urgent']], show: x => x.kind !== 'rappel' },
      { k: 'chapters_total', label: 'Chapitres à réviser', type: 'number', half: 1, show: x => x.kind === 'examen' || x.kind === 'interro' },
      { k: 'chapters_done', label: 'Déjà révisés', type: 'number', half: 1, show: x => x.kind === 'examen' || x.kind === 'interro' },
      { k: 'exam_mode', label: 'Écrit ou oral', type: 'chips', options: [['écrit', 'Écrit'], ['oral', 'Oral']], show: x => x.kind === 'examen' },
      { k: 'assignee', label: 'Qui s’en occupe', type: 'chips', options: [['moi', 'Moi'], ['claude', 'Claude']] },
      { k: 'notes', label: 'Notes', type: 'textarea' },
    ],
    onSave: async o => { o.priority = Number(o.priority || 0); if (row.id) await upd('tasks', row.id, o); else await ins('tasks', o); },
    onDelete: row.id ? async () => { await forget(row); await del('tasks', row.id); } : null, extra: ssNote(row),
  });
}
export async function toggleTask(id) {
  const t = S.tasks.find(x => x.id === id); if (!t) return;
  const done = t.status !== 'done';
  await upd('tasks', id, { status: done ? 'done' : 'todo', done_at: done ? new Date().toISOString() : null });
}
export function projectForm(row = {}) {
  openForm({
    title: row.id ? 'Modifier le projet' : 'Nouveau projet', values: { kind: 'projet', status: 'actif', color: '#8A4524', ...row },
    fields: [{ k: 'name', label: 'Nom', req: 1, placeholder: 'Ex. : Plush' }, { k: 'kind', label: 'Catégorie', type: 'chips', options: PKINDS },
      { k: 'status', label: 'Statut', type: 'chips', options: [['idee', 'Idée'], ['actif', 'Actif'], ['pause', 'En pause'], ['fini', 'Fini']] },
      { k: 'color', label: 'Couleur', type: 'chips', options: colorOptions }, { k: 'goal', label: 'Objectif du projet', type: 'textarea', placeholder: 'Ex. : 32 commandes pendant le test 1' },
      { k: 'deadline', label: 'Échéance', type: 'date' }],
    onSave: o => row.id ? upd('projects', row.id, o) : ins('projects', o), onDelete: row.id ? () => del('projects', row.id) : null,
  });
}
export function subjectForm(row = {}) {
  openForm({
    title: row.id ? 'Modifier la matière' : 'Nouvelle matière', values: { color: '#5B6CF0', ...row },
    fields: [{ k: 'name', label: 'Matière', req: 1, placeholder: 'Ex. : Chimie' }, { k: 'color', label: 'Couleur', type: 'chips', options: colorOptions }, { k: 'teacher', label: 'Prof (facultatif)' }],
    onSave: o => row.id ? upd('subjects', row.id, o) : ins('subjects', o), onDelete: row.id ? () => del('subjects', row.id) : null,
  });
}
export function gradeForm(row = {}, defaults = {}) {
  openForm({
    title: row.id ? 'Modifier la note' : 'Ajouter une note', values: { out_of: 20, weight: 1, date: today(), ...defaults, ...row },
    fields: [{ k: 'subject_id', label: 'Matière', type: 'chips', options: subjOptions, req: 1 }, { k: 'value', label: 'Note', type: 'number', req: 1, half: 1 }, { k: 'out_of', label: 'Sur', type: 'number', half: 1 },
      { k: 'label', label: 'Pour quoi', placeholder: 'Ex. : Interro chap. 3' }, { k: 'date', label: 'Date', type: 'date', half: 1 }, { k: 'weight', label: 'Poids', type: 'number', half: 1 }],
    onSave: o => row.id ? upd('grades', row.id, o) : ins('grades', o), onDelete: row.id ? () => del('grades', row.id) : null,
  });
}
export function blockForm(row = {}, defaults = {}) {
  const v = { kind: 'cours', rep: row.id ? (row.weekday ? 'hebdo' : 'once') : 'hebdo', ...defaults, ...row };
  if (v.weekday) v.weekday = String(v.weekday);
  if (!v.date && v.rep === 'once') v.date = today();
  openForm({
    title: row.id ? 'Modifier le bloc' : 'Nouveau bloc', values: v,
    fields: [{ k: 'title', label: 'Quoi', req: 1, placeholder: 'Ex. : Maths, Pizza Hut, Révision chimie' }, { k: 'kind', label: 'Type', type: 'chips', options: BKINDS.map(([k, l, c]) => [k, l, c]) },
      { k: 'subject_id', label: 'Matière', type: 'chips', options: subjOptions, show: x => x.kind === 'cours' || x.kind === 'revision' },
      { k: 'project_id', label: 'Projet', type: 'chips', options: projOptions, show: x => ['projet', 'contenu', 'job'].includes(x.kind) },
      { k: 'rep', label: 'Quand', type: 'chips', options: [['hebdo', 'Chaque semaine'], ['once', 'Une seule fois']] },
      { k: 'weekday', label: 'Jour', type: 'chips', options: DAYS.map((d, i) => [String(i + 1), d]), show: x => x.rep === 'hebdo' },
      { k: 'date', label: 'Date', type: 'date', show: x => x.rep === 'once' },
      { k: 'start_time', label: 'Début', type: 'time', req: 1, half: 1 }, { k: 'end_time', label: 'Fin', type: 'time', req: 1, half: 1 }, { k: 'location', label: 'Lieu (facultatif)' }],
    onSave: async o => {
      const rep = o.rep; delete o.rep;
      if (rep === 'hebdo') { if (!o.weekday) { toast('Choisis un jour'); throw new Error('jour'); } o.weekday = Number(o.weekday); o.date = null; } else { o.weekday = null; if (!o.date) o.date = today(); }
      if (o.end_time <= o.start_time) { toast('La fin doit être après le début'); throw new Error('heures'); }
      return row.id ? upd('blocks', row.id, o) : ins('blocks', o);
    },
    onDelete: row.id ? async () => { await forget(row); await del('blocks', row.id); } : null, extra: ssNote(row),
  });
}
export function metricForm(row = {}) {
  openForm({
    title: row.id ? 'Modifier le chiffre' : 'Nouveau chiffre à suivre', values: { agg: 'sum', direction: 'up', pinned: false, unit: '', ...row },
    fields: [{ k: 'label', label: 'Nom', req: 1, placeholder: 'Ex. : Commandes Plush' }, { k: 'unit', label: 'Unité', half: 1, placeholder: '€, $, vues…' }, { k: 'goal', label: 'Objectif sur 7 jours', type: 'number', half: 1 },
      { k: 'agg', label: 'Sur 7 jours, on regarde', type: 'chips', options: [['sum', 'Le total'], ['avg', 'La moyenne'], ['last', 'La dernière valeur']] },
      { k: 'direction', label: 'C’est mieux quand ça…', type: 'chips', options: [['up', 'Monte'], ['down', 'Baisse']] },
      { k: 'pinned', label: 'Afficher sur l’accueil', type: 'toggle' }, { k: 'project_id', label: 'Projet', type: 'chips', options: projOptions }],
    onSave: o => row.id ? upd('mdefs', row.id, o) : ins('mdefs', { ...o, position: S.mdefs.length }), onDelete: row.id ? () => del('mdefs', row.id) : null,
  });
}
export function entryForm(date = today()) {
  const defs = S.mdefs.filter(m => !m.archived).sort(byPos);
  if (!defs.length) { metricForm(); return; }
  const vals = { date }; defs.forEach(m => { const v = S.mvals.find(x => x.metric_id === m.id && x.date === date); vals[m.id] = v ? v.value : ''; });
  openForm({
    title: 'Chiffres du jour', values: vals, submit: 'Enregistrer les chiffres',
    fields: [{ k: 'date', label: 'Jour', type: 'date', req: 1 }, ...defs.map(m => ({ k: m.id, label: m.label + (m.unit ? ` (${m.unit})` : ''), type: 'number', half: 1 }))],
    onSave: async o => { for (const m of defs) if (o[m.id] !== null && o[m.id] !== undefined) await setValue(m.id, o.date, o[m.id]); toast('Chiffres enregistrés'); },
  });
}
export function goalForm(row = {}) {
  openForm({
    title: row.id ? 'Modifier l’objectif' : 'Nouvel objectif', values: { current: 0, target: 100, unit: '', status: 'actif', ...row },
    fields: [{ k: 'title', label: 'Objectif', req: 1, placeholder: 'Ex. : Moyenne de 14/20' }, { k: 'detail', label: 'Détail', placeholder: 'Ex. : au bulletin de juin' },
      { k: 'current', label: 'Où j’en suis', type: 'number', half: 1 }, { k: 'target', label: 'Cible', type: 'number', half: 1 }, { k: 'unit', label: 'Unité', half: 1, placeholder: 'commandes, €, /20…' }, { k: 'due_date', label: 'Échéance', type: 'date', half: 1 },
      { k: 'project_id', label: 'Projet', type: 'chips', options: projOptions }, { k: 'status', label: 'Statut', type: 'chips', options: [['actif', 'En cours'], ['atteint', 'Atteint'], ['abandonne', 'Abandonné']] }],
    onSave: o => row.id ? upd('goals', row.id, o) : ins('goals', o), onDelete: row.id ? () => del('goals', row.id) : null,
  });
}
export function thoughtForm(row = {}) {
  openForm({ title: row.id ? 'Modifier la pensée' : 'Noter une pensée', values: row, fields: [{ k: 'body', label: 'Ta pensée', type: 'textarea', req: 1, placeholder: 'Ce qui te passe par la tête…' }],
    onSave: o => row.id ? upd('thoughts', row.id, o) : ins('thoughts', o), onDelete: row.id ? () => del('thoughts', row.id) : null });
}
export function productForm(row = {}) {
  openForm({
    title: row.id ? 'Modifier le produit' : 'Nouveau produit', values: { stage: 'idee', ...row },
    fields: [{ k: 'name', label: 'Produit', req: 1 }, { k: 'link', label: 'Lien', type: 'url', placeholder: 'https://…' }, { k: 'stage', label: 'Étape', type: 'chips', options: STAGES },
      { k: 'cost', label: 'Coût (€)', type: 'number', half: 1 }, { k: 'price', label: 'Prix de vente', type: 'number', half: 1 }, { k: 'score', label: 'Note sur 10', type: 'number', half: 1 }, { k: 'notes', label: 'Notes', type: 'textarea' }],
    onSave: o => row.id ? upd('products', row.id, o) : ins('products', o), onDelete: row.id ? () => del('products', row.id) : null,
  });
}
export function focusForm() {
  openForm({ title: 'Ajouter du focus', values: { minutes: 25, date: today() },
    fields: [{ k: 'minutes', label: 'Minutes', type: 'number', req: 1, half: 1 }, { k: 'date', label: 'Jour', type: 'date', half: 1 }, { k: 'project_id', label: 'Sur quoi', type: 'chips', options: projOptions }, { k: 'note', label: 'Note' }],
    onSave: o => ins('focus', { minutes: Math.round(o.minutes), started_at: new Date(`${o.date || today()}T12:00:00`).toISOString(), project_id: o.project_id, note: o.note }) });
}

// ---------- focus (chrono propre à l'appareil) ----------
export function focusState() {
  let f = null; try { f = JSON.parse(localStorage.getItem('qg_focus') || 'null'); } catch { f = null; }
  if (!f || !f.start) return { on: false };
  const s = Math.max(0, Math.floor((Date.now() - f.start) / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
  return { on: true, start: f.start, label: h ? `${h}:${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}` : `${m}:${String(s % 60).padStart(2, '0')}` };
}

// ---------- calculs ----------
export function dayStats(d = today()) {
  const done = S.tasks.filter(t => doneOn(t, d) && t.kind !== 'rappel');
  const left = d === today() ? S.tasks.filter(t => open(t) && isMine(t) && t.kind !== 'rappel' && t.due_date && t.due_date <= d) : S.tasks.filter(t => open(t) && isMine(t) && t.kind !== 'rappel' && t.due_date === d);
  const focusMin = S.focus.filter(f => iso(new Date(f.started_at)) === d).reduce((a, f) => a + f.minutes, 0);
  const goal = S.settings?.focus_goal_min || 180;
  const n = done.length + left.length, tr = n ? done.length / n : 0, fr = Math.min(1, focusMin / goal);
  return { done, left, focusMin, goal, score: Math.round(100 * (.7 * tr + .3 * fr)), any: n > 0 || focusMin > 0 };
}
export function streak() {
  let d = today(), n = 0;
  if (!S.tasks.some(t => doneOn(t, d))) d = addDays(d, -1);
  while (S.tasks.some(t => doneOn(t, d))) { n++; d = addDays(d, -1); }
  return n;
}
const verdict = s => s >= 80 ? ['Excellente journée', 'g'] : s >= 60 ? ['Bonne lancée', 'g'] : s >= 35 ? ['Ça avance', 'h'] : ['À relancer', 'u'];
export function blocksOn(d) {
  const wd = weekday(d);
  return S.blocks.filter(b => !b.all_day && (b.date ? b.date === d : b.weekday === wd)).sort((a, b) => a.start_time.localeCompare(b.start_time) || a.end_time.localeCompare(b.end_time));
}
export const alldayOn = d => S.blocks.filter(b => b.all_day && b.date <= d && (b.end_date || b.date) >= d).sort((a, b) => a.date.localeCompare(b.date));
function lanes(bl) {
  const pos = new Map(); let grp = [], cols = [], end = -1;
  const flush = () => { grp.forEach(([b, i]) => pos.set(b.id, [i, cols.length])); grp = []; cols = []; end = -1; };
  for (const b of bl) {
    const a = toH(b.start_time), e = Math.max(toH(b.end_time), a + .25);
    if (grp.length && a >= end) flush();
    let i = cols.findIndex(x => x <= a + 1e-6); if (i < 0) { i = cols.length; cols.push(e); } else cols[i] = e;
    grp.push([b, i]); end = Math.max(end, e);
  }
  flush(); return pos;
}
const laneCss = (L, b, pad) => { const [i, n] = L.get(b.id) || [0, 1]; return n > 1 ? `left:calc(${pad}px + (100% - ${2 * pad}px) * ${i} / ${n});right:auto;width:calc((100% - ${2 * pad}px) / ${n} - 3px);` : ''; };
const allday = (b, sm) => `<button class="allday${sm ? ' sm' : ''}" data-act="edit-block" data-id="${b.id}" style="--c:${esc(blockColor(b))}" title="${esc(b.title)}">${ic(b.color === '#3FA35B' ? 'sun' : 'flag', sm ? 11 : 13, 2.2)}<span>${esc(b.title)}</span>${!sm && b.end_date && b.end_date !== b.date ? `<span class="mono" style="margin-left:auto;font-size:10.5px;opacity:.8">jusqu’au ${fmtShort(b.end_date)}</span>` : ''}</button>`;
function metricStat(m, end = today(), days = 7) {
  const vals = S.mvals.filter(v => v.metric_id === m.id);
  const span = (e, n) => { const s = addDays(e, -(n - 1)); return vals.filter(v => v.date >= s && v.date <= e).sort((a, b) => a.date.localeCompare(b.date)); };
  const agg = list => { if (!list.length) return null; const xs = list.map(v => Number(v.value)); return m.agg === 'last' ? xs[xs.length - 1] : m.agg === 'avg' ? xs.reduce((a, b) => a + b, 0) / xs.length : xs.reduce((a, b) => a + b, 0); };
  const cur = agg(span(end, days)), prev = agg(span(addDays(end, -days), days));
  const series = Array.from({ length: days * 2 }, (_, i) => { const d = addDays(end, -(days * 2 - 1) + i), v = vals.find(x => x.date === d); return v ? Number(v.value) : (m.agg === 'sum' ? 0 : null); });
  const delta = cur !== null && prev ? (cur - prev) / Math.abs(prev) * 100 : null;
  return { cur, prev, delta, series };
}
function subjectAvg(sid, until = '9999') {
  const g = S.grades.filter(x => x.subject_id === sid && x.date <= until); if (!g.length) return null;
  const w = g.reduce((a, x) => a + Number(x.weight || 1), 0);
  return g.reduce((a, x) => a + Number(x.value) / Number(x.out_of || 20) * 20 * Number(x.weight || 1), 0) / w;
}
function overallAvg(until) { const xs = S.subjects.map(s => subjectAvg(s.id, until)).filter(v => v !== null); return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null; }
const upcomingExams = () => S.tasks.filter(t => (t.kind === 'examen' || t.kind === 'interro') && open(t) && t.due_date && t.due_date >= today()).sort(byDue);
const fmtAvg = v => v === null ? '—' : fmtN(v, 1);

// ---------- éléments communs ----------
export function taskRow(t, o = {}) {
  const p = proj(t.project_id), s = subj(t.subject_id), done = t.status === 'done';
  const col = s ? s.color : p ? p.color : null, name = s ? s.name : p ? p.name : '';
  const late = !done && t.due_date && t.due_date < today();
  const when = t.due_date ? `<span class="mono" style="font-size:10.5px${late ? ';color:var(--bad)' : ''}">${late ? 'en retard · ' : ''}${relDay(t.due_date)}${t.due_time ? ' ' + hm(t.due_time) : ''}</span>` : '';
  const kindTag = (SCHOOL.has(t.kind) || t.kind === 'rappel') && !o.noKind ? `<span class="tag ${t.kind === 'examen' ? 'u' : t.kind === 'interro' ? 'h' : 'c'}">${KL[t.kind]}</span>` : '';
  const who = t.assignee === 'claude' ? `<span class="tag c">${ic('spark', 10, 2.4)} pour Claude</span>` : t.created_by === 'claude' ? `<span class="tag c">${ic('spark', 10, 2.4)} par Claude</span>` : '';
  const pr = !done && t.priority === 2 ? '<span class="tag u">Urgent</span>' : !done && t.priority === 1 ? '<span class="tag h">Important</span>' : '';
  return `<div class="task${done ? ' done' : ''}"><button class="cb${done ? ' on' : ''}" data-act="toggle" data-id="${t.id}" aria-label="${done ? 'Remettre à faire' : 'Marquer comme fait'}">${done ? ic('check', 12, 3) : ''}</button><div class="grow"><div class="tt" data-act="edit-task" data-id="${t.id}">${esc(t.title)}</div><div class="meta">${name ? `<span class="pd" style="background:${esc(col)}"></span>${esc(name)}` : ''}${kindTag}${when}${who}${pr}</div></div></div>`;
}
const card = (cls, head, body, style = '') => `<section class="card ${cls}"${style ? ` style="${style}"` : ''}>${head ? `<div class="ch">${head}</div>` : ''}${body}</section>`;
export function topbar(title, sub, extra = '') {
  return `<header class="top"><div><h1>${title}</h1><div class="sub">${sub}</div></div>${extra}<div class="tools"><button class="ib hide-m" data-act="theme" aria-label="Changer de thème">${ic('moon', 16)}</button><button class="pb" data-act="quick">${ic('plus', 15, 2.4)}Ajouter</button></div></header>`;
}
function timeline(d, h0) {
  const bl = blocksOn(d), n = nowH(), isT = d === today(), L = lanes(bl), top = alldayOn(d).map(b => allday(b)).join('');
  if (!bl.length) return top + empty('Pas de cours ni de bloc', '');
  let H0 = Math.min(...bl.map(b => Math.floor(toH(b.start_time))), isT ? Math.floor(n) - 1 : 24, 8), H1 = Math.max(...bl.map(b => Math.ceil(toH(b.end_time))), isT ? Math.ceil(n) + 1 : 0, 18);
  H0 = Math.max(0, H0); H1 = Math.min(24, Math.max(H1, H0 + 4)); const h = h0 || Math.max(300, Math.min(520, (H1 - H0) * 26)), PX = h / (H1 - H0);
  let s = `${top}<div class="tl" style="height:${h}px">`;
  for (let x = H0; x <= H1; x++) s += `<div class="h" style="top:${(x - H0) * PX}px">${x}h</div><div class="gl" style="top:${(x - H0) * PX}px"></div>`;
  for (const b of bl) {
    const a = toH(b.start_time), e = toH(b.end_time), c = blockColor(b), past = isT && e < n, short = (e - a) * PX < 34, light = b.kind === 'contenu' || b.kind === 'perso' || b.kind === 'sport';
    s += `<button class="blk${light ? ' light' : ''}" data-act="edit-block" data-id="${b.id}" style="${laneCss(L, b, 4)}top:${(a - H0) * PX + 2}px;height:${Math.max(16, (e - a) * PX - 4)}px;${light ? '' : `background:linear-gradient(135deg,${esc(c)},color-mix(in srgb,${esc(c)} 72%,#000));`}${past ? 'opacity:.45;' : ''}${short ? 'padding:2px 10px;align-items:center;' : ''}">${short ? `<b style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:11.5px">${light ? `<span style="color:${esc(c)}">●</span> ` : ''}${esc(b.title)} · ${hm(b.start_time)}</b>` : `<div class="bi"${light ? ` style="color:${esc(c)}"` : ''}>${ic(b.kind === 'job' ? 'pizza' : b.kind === 'cours' || b.kind === 'revision' ? 'book' : b.kind === 'contenu' ? 'video' : b.kind === 'perso' || b.kind === 'sport' ? 'heart' : 'bag', 13, 2.2)}</div><div style="min-width:0"><b>${esc(b.title)}</b><small>${hm(b.start_time)} – ${hm(b.end_time)}${b.location ? ' · ' + esc(b.location) : ''}${isT && a <= n && e > n ? ' · en cours' : ''}</small></div>`}</button>`;
  }
  if (isT && n >= H0 && n <= H1) s += `<div class="now" style="top:${(n - H0) * PX}px"><span>${fromH(n)}</span></div>`;
  return s + '</div>';
}

// ---------- AUJOURD'HUI ----------
export function pageToday() {
  const d = today(), st = dayStats(d), sk = streak(), [vt, vc] = verdict(st.score), name = S.settings?.display_name || 'toi';
  const ex = upcomingExams().find(t => t.kind === 'examen'), exD = ex ? diffDays(d, ex.due_date) : null;
  const chip = ex && exD <= 21 ? `<span class="chip bad">${ic('flag', 13, 2.2)}${esc(subj(ex.subject_id)?.name || 'Examen')} · J-${exD}</span>` : '';
  const list = [...st.done, ...st.left].sort((a, b) => (a.status === 'done') - (b.status === 'done') || byDue(a, b));
  const claudeOpen = S.tasks.filter(t => open(t) && t.assignee === 'claude');
  const lastC = S.messages.filter(m => m.author === 'claude').sort((a, b) => b.created_at.localeCompare(a.created_at))[0];
  const lastMe = S.messages.filter(m => m.author === 'moi').sort((a, b) => b.created_at.localeCompare(a.created_at))[0];
  const pins = S.mdefs.filter(m => m.pinned && !m.archived).sort(byPos).slice(0, 2);
  const goals = S.goals.filter(g => g.status === 'actif').sort(byPos).slice(0, 4);
  const th = S.thoughts.slice().sort((a, b) => (b.pinned - a.pinned) || b.created_at.localeCompare(a.created_at))[0];
  const projs = S.projects.filter(p => p.status === 'actif' && p.kind !== 'ecole').sort(byPos).slice(0, 3);
  const f = focusState();
  const kpi = m => { const s = metricStat(m); if (s.cur === null && m.agg === 'sum') s.cur = 0; return card('', `<span class="lbl">${esc(m.label)} · 7 j</span><span class="r mute">${ic('chart', 15)}</span>`,
    `<div class="row gap8" style="flex-wrap:wrap"><div class="big">${fmtN(s.cur, m.agg === 'avg' ? 1 : 0)}${m.unit ? `<span class="mono mute" style="font-size:13px"> ${esc(m.unit)}</span>` : ''}</div>${s.delta !== null ? `<span class="delta${(s.delta < 0) !== (m.direction === 'down') ? ' neg' : ''}">${s.delta >= 0 ? '+' : ''}${fmtN(s.delta)} %</span>` : ''}</div>
     <div class="mute" style="font-size:11.5px;font-weight:700;margin:6px 0 4px">${m.goal ? `objectif ${fmtN(m.goal)} ${esc(m.unit)}` : 'vs 7 jours d’avant'}</div>${spark(s.series.slice(-7), 160, 40)}`, 'cursor:pointer" data-act="go" data-to="chiffres'); };
  return `${topbar(`Bonjour ${esc(name)}`, `${cap(fmtLong(d))} · semaine ${weekNo(d)}`, chip)}
  <div class="grid">
    ${card('s3', `<h3>Score du jour</h3><div class="r"><span class="chip flat" style="padding:3px 9px;font-size:11px"><span style="color:var(--warn)">${ic('flame', 12, 2.2)}</span>Série ${sk} j</span></div>`,
      `<div style="display:flex;justify-content:center;position:relative">${gauge(st.score)}<div class="ab" style="bottom:2px;text-align:center"><div class="big" style="font-size:38px">${st.score}</div><div class="mono mute" style="font-size:10.5px">sur 100</div></div></div>
       <div style="text-align:center;font-size:12px;font-weight:700;margin-top:6px">${st.any ? `<span style="color:var(--${vc === 'g' ? 'good' : vc === 'h' ? 'warn' : 'bad'})">${vt}</span><span class="mute"> · ${st.left.length} tâche${st.left.length > 1 ? 's' : ''} restante${st.left.length > 1 ? 's' : ''}</span>` : '<span class="mute">Ajoute tes tâches du jour</span>'}</div>`)}
    <div class="s6" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:16px">
      ${pins.map(kpi).join('') || card('', `<span class="lbl">Tes chiffres</span>`, `<div class="empty"><b>Aucun chiffre épinglé</b><button class="lk" data-act="go" data-to="chiffres">Choisir mes chiffres</button></div>`)}
      ${card('', `<span class="lbl">Focus</span><span class="r mute">${ic('clock', 15)}</span>`,
        `<div class="big" ${f.on ? 'data-timer' : ''}>${f.on ? f.label : dur(st.focusMin)}</div><div class="mute" style="font-size:11.5px;font-weight:700;margin:6px 0 10px">${f.on ? 'session en cours' : `objectif ${dur(st.goal)}`}</div>
         <div class="bar"><i style="width:${Math.min(100, st.focusMin / st.goal * 100)}%"></i></div>
         <div class="row gap8" style="margin-top:10px"><button class="gb" data-act="${f.on ? 'focus-stop' : 'focus-start'}" style="padding:6px 12px">${ic(f.on ? 'stop' : 'play', 12, 2.4)}${f.on ? 'Terminer' : 'Lancer'}</button><button class="lk" data-act="focus-add">${ic('plus', 12, 2.4)}Ajouter</button></div>`)}
    </div>
    <section class="card s3" style="grid-row:span 2;display:flex;flex-direction:column;align-items:center;text-align:center;background:radial-gradient(260px 200px at 50% 12%,var(--soft),transparent 70%),var(--card)">
      <div class="ch" style="width:100%;margin-bottom:4px"><span class="lbl">Claude</span><a class="r mute" href="https://claude.ai/new" target="_blank" rel="noopener" aria-label="Ouvrir Claude">${ic('arrow', 15)}</a></div>
      <div class="orb" style="width:96px;height:96px;margin:10px 0 18px"></div>
      <div style="font:600 20px/1.15 LS;letter-spacing:-.015em">${lastC ? 'Le mot de Claude' : `Salut ${esc(name)}.`}</div>
      <p class="mute" style="font-size:12.5px;font-weight:600;margin:10px 0 14px;line-height:1.5;white-space:pre-line">${lastC ? esc(lastC.body) : 'Je lis ton QG dès que tu me parles dans l’appli Claude. Laisse-moi un message ou donne-moi une tâche ici.'}</p>
      <div style="width:100%;display:flex;flex-direction:column;gap:8px">
        <button class="qa" data-act="claude-task">${ic('spark', 15)}Donner une tâche à Claude${claudeOpen.length ? `<span class="tag c" style="margin-left:auto">${claudeOpen.length} en attente</span>` : ''}</button>
        <a class="qa" href="https://claude.ai/new" target="_blank" rel="noopener">${ic('arrow', 15)}Parler à Claude</a>
      </div>
      <div style="width:100%;margin-top:auto;padding-top:14px">${lastMe ? `<div class="mono mute" style="font-size:10.5px;text-align:left;margin-bottom:6px">Ton dernier message : ${esc(lastMe.body.slice(0, 60))}${lastMe.body.length > 60 ? '…' : ''}</div>` : ''}
        <form class="ask" data-form="msg"><textarea id="msg" rows="1" placeholder="Écris à Claude…" aria-label="Message pour Claude"></textarea><button class="send" type="submit" aria-label="Envoyer">${ic('send', 14, 2.4)}</button></form></div>
    </section>
    ${card('s5', `<h3>Tâches du jour</h3><span class="mono mute" style="font-size:11px">${st.done.length} / ${list.length}</span><div class="r"><button class="ib sm" data-act="add-task" data-due="${d}" aria-label="Ajouter une tâche">${ic('plus', 14, 2.2)}</button></div>`,
      list.length ? list.map(t => taskRow(t)).join('') : empty('Rien pour aujourd’hui', 'Ajoute une tâche avec le bouton +.'))}
    ${card('s4', `<h3>Ton horaire</h3><span class="mono mute" style="font-size:11px">${fmtDay(d)}</span><div class="r"><button class="ib sm" data-act="add-block" data-date="${d}" aria-label="Ajouter un bloc">${ic('plus', 14, 2.2)}</button></div>`,
      blocksOn(d).length || alldayOn(d).length ? timeline(d) : empty('Pas de bloc aujourd’hui', '<button class="lk" data-act="go" data-to="horaire">Remplir mon horaire</button>'))}
    ${card('s6', `<h3>Objectifs</h3><div class="r"><button class="ib sm" data-act="add-goal" aria-label="Ajouter un objectif">${ic('plus', 14, 2.2)}</button></div>`,
      goals.length ? `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px 22px">${goals.map(goalLine).join('')}</div>` : empty('Aucun objectif', 'Ajoute ce que tu vises ce mois-ci.'))}
    ${card('s3', `<h3>Pensée</h3>${th ? `<span class="mono mute" style="font-size:10.5px">${fmtShort(th.created_at.slice(0, 10))}</span>` : ''}<div class="r mute">${ic('bulb', 16)}</div>`,
      `${th ? `<div class="quote" data-act="edit-thought" data-id="${th.id}" style="cursor:pointer">« ${esc(th.body)} »</div>` : '<div class="mute" style="font-weight:650">Une idée, une leçon, une phrase à garder.</div>'}<button class="lk" style="margin-top:14px" data-act="add-thought">${ic('plus', 14, 2.4)}Noter une pensée</button>`)}
    ${card('s3', `<h3>Projets</h3><div class="r"><button class="mute" data-act="go" data-to="projets" aria-label="Voir les projets">${ic('arrow', 15)}</button></div>`,
      projs.map(p => { const t = S.tasks.filter(x => x.project_id === p.id), v = t.length ? t.filter(x => x.status === 'done').length / t.length * 100 : 0;
        return `<button class="row gap12" style="padding:3px 0;width:100%;text-align:left" data-act="edit-project" data-id="${p.id}">${ring(v, esc(p.color))}<div class="grow"><b style="font-size:13px">${esc(p.name)}</b><div class="mute" style="font-size:11.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(p.goal || `${t.filter(open).length} tâche(s) ouverte(s)`)}</div></div></button>`; }).join('') +
      `<button class="row gap12 lk" style="padding:3px 0" data-act="add-project"><span style="width:40px;height:40px;border-radius:50%;border:2px dashed var(--line2);display:grid;place-items:center">${ic('plus', 16, 2.4)}</span>Nouveau projet</button>`)}
  </div>`;
}
function goalLine(g) {
  const p = proj(g.project_id), c = p?.color || 'var(--brand)', v = g.target ? Math.max(0, Math.min(100, g.current / g.target * 100)) : 0;
  return `<div class="goal"><div class="gi" style="background:color-mix(in srgb,${esc(c)} 14%,transparent);color:${esc(c)}">${ic('target', 17)}</div><div class="grow"><div class="row" style="justify-content:space-between;gap:8px"><b style="font-size:13px;cursor:pointer" data-act="edit-goal" data-id="${g.id}">${esc(g.title)}</b><span class="mono" style="font-size:11px;white-space:nowrap">${fmtN(g.current, 1).replace(',0', '')} / ${fmtN(g.target, 1).replace(',0', '')} ${esc(g.unit)}</span></div>
   ${g.detail ? `<div class="mute" style="font-size:11.5px;font-weight:600;margin:1px 0 6px">${esc(g.detail)}</div>` : '<div style="height:6px"></div>'}<div class="bar"><i style="width:${Math.max(2, v)}%;background:${esc(c)}"></i></div></div></div>`;
}

// ---------- TÂCHES ----------
export const ui = { tf: 'today', tp: '', hw: 0, hd: null, ef: 'all', pdOpen: null, ssEdit: false };
export function pageTasks() {
  const d = today(); let L = S.tasks.filter(t => t.kind !== 'rappel' || ui.tf === 'done');
  if (ui.tp === 'claude') L = L.filter(t => t.assignee === 'claude'); else if (ui.tp) L = L.filter(t => t.project_id === ui.tp || t.subject_id === ui.tp || (ui.tp === 'ecole' && SCHOOL.has(t.kind)));
  const groups = [];
  if (ui.tf === 'today') { const l = L.filter(t => open(t) && t.due_date && t.due_date < d).sort(byDue); if (l.length) groups.push(['En retard', l, 'bad']); groups.push(['Aujourd’hui', L.filter(t => open(t) && t.due_date === d).sort(byDue)]); groups.push(['Fait aujourd’hui', L.filter(t => doneOn(t, d))]); }
  else if (ui.tf === 'next') { const by = {}; L.filter(t => open(t) && t.due_date > d).sort(byDue).forEach(t => (by[t.due_date] = by[t.due_date] || []).push(t)); Object.entries(by).forEach(([k, v]) => groups.push([cap(relDay(k)) + (diffDays(d, k) > 6 ? '' : ` · ${fmtShort(k)}`), v])); }
  else if (ui.tf === 'nodate') groups.push(['Sans date', L.filter(t => open(t) && !t.due_date).sort((a, b) => b.priority - a.priority)]);
  else groups.push(['Faites', L.filter(t => t.status === 'done').sort((a, b) => String(b.done_at).localeCompare(String(a.done_at))).slice(0, 60)]);
  const filt = [['', 'Tout'], ...S.projects.filter(p => p.status === 'actif').sort(byPos).map(p => [p.id, p.name, p.color]), ['ecole', 'École', '#5B6CF0'], ['claude', 'Pour Claude']];
  const nOpen = S.tasks.filter(t => open(t) && isMine(t) && t.kind !== 'rappel').length;
  return `${topbar('Tâches', `${nOpen} à faire au total`)}
  <div class="row gap8" style="flex-wrap:wrap"><div class="seg">${[['today', 'Aujourd’hui'], ['next', 'À venir'], ['nodate', 'Sans date'], ['done', 'Faites']].map(([k, l]) => `<button class="${ui.tf === k ? 'on' : ''}" data-act="tf" data-v="${k}">${l}</button>`).join('')}</div>
  <div class="row gap6" style="flex-wrap:wrap">${filt.map(([k, l, c]) => `<button class="chip flat${ui.tp === k ? ' on' : ''}" style="padding:4px 11px" data-act="tp" data-v="${k}">${c ? `<span class="pd" style="background:${esc(c)}"></span>` : ''}${esc(l)}</button>`).join('')}</div></div>
  ${groups.filter(g => g[1].length || g[0] === 'Aujourd’hui').map(([g, l, c]) => card('', `<h3${c ? ` style="color:var(--${c})"` : ''}>${g}</h3><span class="mono mute" style="font-size:11px">${l.length}</span>${g === 'Aujourd’hui' ? `<div class="r"><button class="ib sm" data-act="add-task" data-due="${d}" aria-label="Ajouter">${ic('plus', 14, 2.2)}</button></div>` : ''}`, l.length ? l.map(t => taskRow(t)).join('') : empty('Rien ici', ''))).join('') || card('', '', empty('Rien ici', 'Change de filtre ou ajoute une tâche.'))}`;
}

// ---------- HORAIRE ----------
export function pageSchedule() {
  const d = today(), m0 = addDays(monday(d), ui.hw * 7), days = Array.from({ length: 7 }, (_, i) => addDays(m0, i));
  const tot = {}; let all = 0;
  days.forEach(x => blocksOn(x).forEach(b => { const h = toH(b.end_time) - toH(b.start_time); tot[b.kind] = (tot[b.kind] || 0) + h; all += h; }));
  const H0 = 6, H1 = 24, n = H1 - H0, PX = 40, sel = ui.hd || d;
  const AD = days.map(alldayOn), grid = `<div class="days"><div></div>${days.map((x, i) => `<div class="day${x === d ? ' on' : ''}${i > 4 ? ' we' : ''}">${DAYS[i]}<small>${parseD(x).getDate()}</small></div>`).join('')}</div>
  ${AD.some(a => a.length) ? `<div class="adr"><div></div>${AD.map(a => `<div>${a.map(b => allday(b, 1)).join('')}</div>`).join('')}</div>` : ''}
  <div class="cols" style="height:${n * PX}px"><div style="position:relative">${Array.from({ length: n + 1 }, (_, i) => `<div class="ab mono mute" style="top:${i * PX - 7}px;right:8px;font-size:10px">${H0 + i}h</div>`).join('')}</div>
  ${days.map((x, i) => `<div class="colz${i > 4 ? ' we' : ''}${x === d ? ' tod' : ''}" data-act="grid-add" data-date="${x}" data-h0="${H0}" data-px="${PX}">${((L, bl) => bl.map(b => { const a = Math.max(H0, toH(b.start_time)), e = toH(b.end_time), c = blockColor(b), light = b.kind === 'contenu' || b.kind === 'perso' || b.kind === 'sport';
    return `<button class="wb${light ? ' light' : ''}" data-act="edit-block" data-id="${b.id}" style="${laneCss(L, b, 3)}top:${(a - H0) * PX + 2}px;height:${Math.max(18, (e - a) * PX - 4)}px;${light ? '' : `background:linear-gradient(135deg,${esc(c)},color-mix(in srgb,${esc(c)} 70%,#000))`}">${light ? `<span style="color:${esc(c)}">●</span> ` : ''}${e - a < 1.05 ? `<b style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(b.title)}</b>` : `<b>${esc(b.title)}</b><small>${hm(b.start_time)}–${hm(b.end_time)}</small>`}</button>`; }).join(''))(lanes(blocksOn(x)), blocksOn(x))}${x === d && nowH() >= H0 ? `<div class="now" style="top:${(nowH() - H0) * PX}px;left:-3px;right:-3px"><span>${fromH(nowH())}</span></div>` : ''}</div>`).join('')}</div>`;
  const mobileDay = `<div class="row gap6" style="flex-wrap:wrap">${days.map((x, i) => `<button class="chip flat${x === sel ? ' on' : ''}" style="padding:5px 11px" data-act="hd" data-v="${x}">${DAYS[i]} ${parseD(x).getDate()}</button>`).join('')}</div>
  ${card('', `<h3>${cap(fmtLong(sel))}</h3><div class="r"><button class="ib sm" data-act="add-block" data-date="${sel}" aria-label="Ajouter un bloc">${ic('plus', 14, 2.2)}</button></div>`, blocksOn(sel).length || alldayOn(sel).length ? timeline(sel, 420) : empty('Rien de prévu', 'Ajoute un cours, un shift ou un bloc de travail.'))}`;
  const nextB = []; for (let i = 0; i < 7 && nextB.length < 4; i++) { const x = addDays(d, i); blocksOn(x).forEach(b => { if (i > 0 || toH(b.end_time) > nowH()) nextB.push([x, b]); }); }
  return `${topbar('Horaire', `${fmtShort(m0)} – ${fmtShort(addDays(m0, 6))} · semaine ${weekNo(m0)}`, `<div class="row gap8"><button class="ib sm" data-act="hw" data-v="-1" aria-label="Semaine précédente">${ic('chevL', 15)}</button><button class="ib sm" data-act="hw" data-v="1" aria-label="Semaine suivante">${ic('chevR', 15)}</button>${ui.hw ? `<button class="gb" data-act="hw" data-v="0">Cette semaine</button>` : ''}</div>`)}
  <div class="row gap8 hide-m" style="flex-wrap:wrap">${BKINDS.map(([k, l, c]) => `<span class="chip flat" style="padding:4px 11px"><span class="pd" style="background:${c}"></span>${l}</span>`).join('')}<span class="mono mute" style="margin-left:auto;font-size:11px">Clique sur une case vide pour ajouter un bloc · clique sur un bloc pour le modifier</span></div>
  <div class="grid"><section class="card s9 hide-m" style="padding:14px 14px 12px 6px">${grid}</section><div class="show-m" style="display:flex;flex-direction:column;gap:12px">${mobileDay}</div>
  <div class="s3" style="display:flex;flex-direction:column;gap:16px">
    ${card('', `<h3>Cette semaine</h3><span class="mono mute" style="font-size:11px">${fmtN(all, 1).replace(',0', '')} h prévues</span>`, all ? `<div style="display:flex;height:12px;border-radius:999px;overflow:hidden;margin-bottom:12px">${Object.entries(tot).map(([k, h]) => `<div style="width:${h / all * 100}%;background:${BK[k]?.c}"></div>`).join('')}</div>${Object.entries(tot).sort((a, b) => b[1] - a[1]).map(([k, h]) => `<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line);font-weight:700;font-size:12.5px"><span class="pd" style="background:${BK[k]?.c};margin-right:10px"></span>${BK[k]?.l}<span class="mono" style="margin-left:auto">${fmtN(h, 1).replace(',0', '')} h</span></div>`).join('')}` : empty('Semaine vide', 'Commence par tes cours et tes shifts.'))}
    ${card('', `<h3>À venir</h3>`, (nextB.length ? nextB.slice(0, 4).map(([x, b]) => `<button class="row gap10" style="padding:8px 0;border-bottom:1px solid var(--line);width:100%;text-align:left" data-act="edit-block" data-id="${b.id}"><span class="gi" style="width:32px;height:32px;border-radius:10px;background:color-mix(in srgb,${esc(blockColor(b))} 15%,transparent);color:${esc(blockColor(b))}">${ic('clock', 15)}</span><div class="grow"><b style="font-size:12.5px">${esc(b.title)}</b><div class="mono mute" style="font-size:10.5px">${relDay(x)} · ${hm(b.start_time)}</div></div></button>`).join('') : empty('Rien à venir', '')) + `<button class="lk" style="margin-top:12px" data-act="add-block" data-date="${d}">${ic('plus', 14, 2.4)}Ajouter un bloc</button>`)}
  </div></div>`;
}

// ---------- PROJETS ----------
export function pageProjects() {
  const P = S.projects.filter(p => p.kind !== 'ecole').sort((a, b) => ['actif', 'idee', 'pause', 'fini'].indexOf(a.status) - ['actif', 'idee', 'pause', 'fini'].indexOf(b.status) || byPos(a, b));
  const stl = { actif: ['Actif', 'g'], idee: ['Idée', 'c'], pause: ['En pause', 'h'], fini: ['Fini', 'x'] };
  return `${topbar('Mes projets', `${P.filter(p => p.status === 'actif').length} actif(s) · ${P.filter(p => p.status === 'idee').length} idée(s)`)}
  <div class="grid">${P.map(p => { const t = S.tasks.filter(x => x.project_id === p.id), op = t.filter(open).sort(byDue), v = t.length ? (t.length - op.length) / t.length * 100 : 0, j = p.deadline ? diffDays(today(), p.deadline) : null;
    return `<section class="card s4" style="border-top:4px solid ${esc(p.color)}"><div class="ch"><h3>${esc(p.name)}</h3><span class="tag ${stl[p.status][1]}">${stl[p.status][0]}</span><div class="r"><button class="ib sm" data-act="edit-project" data-id="${p.id}" aria-label="Modifier">${ic('edit', 13)}</button></div></div>
    <div class="row gap12" style="margin-bottom:10px">${ring(v, esc(p.color), 46)}<div class="grow"><div style="font-weight:650;font-size:12.5px;color:var(--ink2)">${esc(p.goal || 'Pas encore d’objectif')}</div>${j !== null ? `<div class="mono" style="font-size:10.5px;margin-top:3px;color:${j < 0 ? 'var(--bad)' : 'var(--mute)'}">échéance ${fmtShort(p.deadline)} · ${j < 0 ? 'dépassée' : 'J-' + j}</div>` : ''}</div></div>
    ${op.slice(0, 4).map(x => taskRow(x)).join('') || '<div class="mute" style="font-size:12.5px;font-weight:650;padding:6px 0">Aucune tâche ouverte</div>'}${op.length > 4 ? `<div class="mono mute" style="font-size:11px;padding-top:6px">+ ${op.length - 4} autre(s)</div>` : ''}
    <button class="lk" style="margin-top:10px" data-act="add-task" data-project="${p.id}">${ic('plus', 14, 2.4)}Ajouter une tâche</button></section>`; }).join('')}
  <button class="card s4" style="border:2px dashed var(--line2);background:transparent;box-shadow:none;display:grid;place-items:center;min-height:180px" data-act="add-project"><span class="lk" style="font-size:14px">${ic('plus', 18, 2.4)}Nouveau projet</span></button></div>`;
}

// ---------- CHIFFRES ----------
export function pageMetrics() {
  const defs = S.mdefs.filter(m => !m.archived).sort(byPos), days = Array.from({ length: 14 }, (_, i) => addDays(today(), -13 + i));
  return `${topbar('Chiffres', 'Ce que tu suis, sur 7 jours glissants', `<button class="gb" data-act="entry">${ic('edit', 13)}Saisir les chiffres du jour</button>`)}
  <div class="grid">${defs.map(m => { const s = metricStat(m), good = s.delta === null ? null : (s.delta >= 0) === (m.direction === 'up');
    return `<section class="card s4"><div class="ch"><h3>${esc(m.label)}</h3>${m.pinned ? `<span class="tag c">${ic('pin', 10, 2.4)} accueil</span>` : ''}<div class="r"><button class="ib sm" data-act="edit-metric" data-id="${m.id}" aria-label="Réglages">${ic('gear', 13)}</button></div></div>
    <div class="row gap8" style="flex-wrap:wrap"><div class="big">${fmtN(s.cur, m.agg === 'avg' ? 1 : 0)}</div><span class="mono mute">${esc(m.unit)}</span>${s.delta !== null ? `<span class="delta${good ? '' : ' neg'}">${s.delta >= 0 ? '+' : ''}${fmtN(s.delta)} %</span>` : ''}</div>
    <div class="mute" style="font-size:11.5px;font-weight:700;margin:6px 0 8px">${m.agg === 'sum' ? 'total' : m.agg === 'avg' ? 'moyenne' : 'dernière valeur'} sur 7 j${m.goal ? ` · objectif ${fmtN(m.goal)}` : ''}</div>${m.goal && s.cur !== null ? `<div class="bar" style="margin-bottom:10px"><i style="width:${Math.min(100, s.cur / m.goal * 100)}%"></i></div>` : ''}${spark(s.series, 300, 54)}</section>`; }).join('')}
  <button class="card s4" style="border:2px dashed var(--line2);background:transparent;box-shadow:none;display:grid;place-items:center;min-height:170px" data-act="add-metric"><span class="lk" style="font-size:14px">${ic('plus', 18, 2.4)}Suivre un nouveau chiffre</span></button>
  ${defs.length ? card('s12', `<h3>14 derniers jours</h3><div class="r"><button class="lk" data-act="entry">${ic('edit', 13)}Saisir</button></div>`, `<div class="tw"><table><tr><th>Jour</th>${defs.map(m => `<th>${esc(m.label)}</th>`).join('')}</tr>${days.slice().reverse().map(x => `<tr data-act="entry" data-date="${x}" style="cursor:pointer"><td style="font-weight:700;white-space:nowrap">${cap(fmtDay(x))}</td>${defs.map(m => { const v = S.mvals.find(y => y.metric_id === m.id && y.date === x); return `<td class="mono">${v ? fmtN(v.value, Number(v.value) % 1 ? 2 : 0) : '<span class="mute">·</span>'}</td>`; }).join('')}</tr>`).join('')}</table></div>`) : ''}</div>`;
}

// ---------- PRODUITS ----------
export function pageProducts() {
  return `${topbar('Produits', `${S.products.filter(p => p.stage !== 'abandonne').length} en cours · ${S.products.filter(p => p.stage === 'abandonne').length} abandonnés`, `<button class="gb" data-act="add-product">${ic('plus', 13, 2.4)}Nouveau produit</button>`)}
  <div class="grid">${STAGES.map(([k, l], i) => { const L = S.products.filter(p => p.stage === k).sort((a, b) => String(b.updated_at).localeCompare(String(a.updated_at)));
    return `<section class="card" style="grid-column:span ${i < 3 ? 4 : 6}"><div class="ch"><h3>${l}</h3><span class="mono mute" style="font-size:11px">${L.length}</span></div>${L.map(p => { const mg = p.price && p.cost !== null ? p.price - p.cost : null;
      return `<div class="task" style="align-items:center"><div class="grow"><div class="tt" data-act="edit-product" data-id="${p.id}">${esc(p.name)}</div><div class="meta">${mg !== null ? `<span class="tag ${mg > 0 ? 'g' : 'u'}">marge ${fmtN(mg, 2)} (${fmtN(mg / p.price * 100)} %)</span>` : ''}${p.score !== null && p.score !== undefined ? `<span class="mono" style="font-size:10.5px">${p.score}/10</span>` : ''}${p.link && /^https:\/\//.test(p.link) ? `<a class="lk" href="${esc(p.link)}" target="_blank" rel="noopener">${ic('link', 11)}lien</a>` : ''}</div></div>
      <button class="ib sm" data-act="stage" data-id="${p.id}" data-v="-1" aria-label="Étape précédente" ${i === 0 ? 'disabled style="opacity:.3"' : ''}>${ic('chevL', 13)}</button><button class="ib sm" data-act="stage" data-id="${p.id}" data-v="1" aria-label="Étape suivante" ${i === STAGES.length - 1 ? 'disabled style="opacity:.3"' : ''}>${ic('chevR', 13)}</button></div>`; }).join('') || '<div class="mute" style="font-size:12.5px;font-weight:650">Vide</div>'}</section>`; }).join('')}</div>`;
}

// ---------- ÉCOLE ----------
export function pageSchool() {
  const d = today(), sun = addDays(monday(d), 6), ex = upcomingExams(), nx = ex.find(t => t.kind === 'examen') || ex[0];
  const tot = ex.reduce((a, t) => a + (t.chapters_total || 0), 0), dn = ex.reduce((a, t) => a + Math.min(t.chapters_done || 0, t.chapters_total || 0), 0);
  const avg = overallAvg(), goal = S.settings?.average_goal || 14;
  const months = Array.from({ length: 5 }, (_, i) => { const x = parseD(d); x.setMonth(x.getMonth() - 4 + i + 1, 0); return overallAvg(iso(x)); }).filter(v => v !== null);
  const sch = S.tasks.filter(t => SCHOOL.has(t.kind) && open(t));
  const wk = sch.filter(t => t.due_date && t.due_date >= d && t.due_date <= sun);
  const revH = Array.from({ length: diffDays(d, sun) + 1 }, (_, i) => blocksOn(addDays(d, i)).filter(b => b.kind === 'revision').reduce((a, b) => a + toH(b.end_time) - toH(b.start_time), 0)).reduce((a, b) => a + b, 0);
  const F = ui.ef, L = sch.filter(t => F === 'all' || (F === 'dev' ? (t.kind === 'devoir' || t.kind === 'lecture') : F === t.kind)).sort(byDue);
  const grp = [['En retard', L.filter(t => t.due_date && t.due_date < d), 'bad'], ['Aujourd’hui', L.filter(t => t.due_date === d), 'bad'], ['Pour demain', L.filter(t => t.due_date === addDays(d, 1)), 'warn'], ['Cette semaine', L.filter(t => t.due_date > addDays(d, 1) && t.due_date <= sun)], ['Plus tard', L.filter(t => t.due_date > sun)], ['Sans date', L.filter(t => !t.due_date)]].filter(g => g[1].length);
  const plan = Array.from({ length: 7 }, (_, i) => addDays(d, i));
  const rem = S.tasks.filter(t => t.kind === 'rappel' && open(t) && !(t.source === 'smartschool' && t.due_date && t.due_date < d)).sort(byDue);
  const subs = S.subjects.slice().sort(byPos);
  return `${topbar('École', `${esc(S.settings?.school_label || 'Mon école')} · semaine ${weekNo(d)}`, `<div class="row gap8" style="flex-wrap:wrap">${ssChip()}${nx ? `<span class="chip bad">${ic('flag', 13, 2.2)}${esc(subj(nx.subject_id)?.name || KL[nx.kind])} · J-${diffDays(d, nx.due_date)}</span>` : ''}</div>`)}
  <div class="grid">
    ${card('s3', `<span class="lbl">Prochain examen</span><span class="r mute">${ic('flag', 15)}</span>`, nx ? `<div class="row gap12" style="cursor:pointer" data-act="edit-task" data-id="${nx.id}"><div class="big" style="font-size:44px;color:var(--bad)">J-${diffDays(d, nx.due_date)}</div><div class="grow"><b style="font-size:14px">${esc(subj(nx.subject_id)?.name || '')}${nx.title ? ` · ${esc(nx.title)}` : ''}</b><div class="mono mute" style="font-size:11px">${fmtDay(nx.due_date)}${nx.exam_mode ? ' · ' + esc(nx.exam_mode) : ''}</div></div></div>
      ${tot ? `<div class="row" style="justify-content:space-between;font-size:11.5px;font-weight:700;margin:14px 0 6px"><span class="mute">Toute la session révisée</span><span class="mono">${dn} / ${tot} chap.</span></div><div class="bar"><i style="width:${dn / tot * 100}%;background:linear-gradient(90deg,#7C8BFF,#5B6CF0)"></i></div>` : ''}` : empty('Aucun examen prévu', `<button class="lk" data-act="add-task" data-kind="examen">Ajouter un examen</button>`))}
    ${card('s3', `<span class="lbl">Moyenne générale</span><span class="r mute">${ic('capi', 15)}</span>`, `<div class="row gap8" style="flex-wrap:wrap"><div class="big">${fmtAvg(avg)}</div><span class="mono mute">/ 20</span>${months.length > 1 ? `<span class="delta${months[months.length - 1] < months[0] ? ' neg' : ''}" style="margin-left:auto">${months[months.length - 1] >= months[0] ? '+' : ''}${fmtN(months[months.length - 1] - months[0], 1)}</span>` : ''}</div>
      <div class="mute" style="font-size:11.5px;font-weight:700;margin:6px 0 4px">objectif ${fmtN(goal, 1).replace(',0', '')}${avg !== null ? (avg >= goal ? ' · atteint' : ` · il manque ${fmtN(goal - avg, 1)}`) : ' · ajoute tes notes'}</div>${months.length > 1 ? spark(months, 230, 46) : `<button class="lk" data-act="add-grade">${ic('plus', 13, 2.4)}Ajouter une note</button>`}`)}
    ${card('s3', `<span class="lbl">Cette semaine</span><span class="r mute">${ic('cal', 15)}</span>`, [[wk.filter(t => t.kind === 'devoir' || t.kind === 'lecture').length, 'devoirs à rendre', '#5B6CF0'], [wk.filter(t => t.kind === 'interro').length, 'interros', 'var(--warn)'], [wk.filter(t => t.kind === 'examen').length, 'examens', 'var(--bad)'], [fmtN(revH, 1).replace(',0', '') + ' h', 'de révision prévues', 'var(--good)']].map(([v, l, c]) => `<div class="row gap10" style="padding:5px 0;border-bottom:1px solid var(--line)"><span class="pd" style="background:${c}"></span><b style="font:600 19px LS;width:52px">${v}</b><span style="font-weight:700;font-size:12.5px;color:var(--ink2)">${l}</span></div>`).join(''))}
    ${card('s3', '', `<div class="row gap10"><div class="orb" style="width:40px;height:40px"></div><div><b style="font-size:13.5px">Claude</b><div class="mute" style="font-size:11.5px;font-weight:700">ton assistant école</div></div></div>
      <p style="font-size:12.5px;font-weight:650;color:var(--ink2);margin:10px 0 12px;line-height:1.45">Envoie la photo de ton journal de classe à Claude : il remplit tes devoirs ici et cale tes révisions.</p>
      <div class="row gap8" style="flex-wrap:wrap"><a class="pb" style="padding:8px 12px;font-size:12px" href="https://claude.ai/new" target="_blank" rel="noopener">${ic('camera', 14, 2.2)}Envoyer une photo</a><button class="gb" style="font-size:12px" data-act="claude-task" data-title="Fais-moi un plan de révision pour mes examens">${ic('spark', 13)}Plan de révision</button></div>`, 'background:radial-gradient(220px 160px at 15% 0%,var(--soft),transparent 70%),var(--card)')}
    ${card('s5', `<h3>À faire</h3><span class="mono mute" style="font-size:11px">${sch.length} restant(s)</span><div class="r"><div class="seg">${[['all', 'Tout'], ['dev', 'Devoirs'], ['interro', 'Interros'], ['examen', 'Examens']].map(([k, l]) => `<button class="${F === k ? 'on' : ''}" data-act="ef" data-v="${k}">${l}</button>`).join('')}</div><button class="ib sm" data-act="add-task" data-kind="devoir" aria-label="Ajouter un devoir">${ic('plus', 14, 2.2)}</button></div>`,
      grp.length ? grp.map(([g, l, c]) => `<div class="lbl" style="margin:6px 0 0;${c ? `color:var(--${c})` : ''}">${g}</div>${l.map(t => taskRow(t)).join('')}`).join('') : empty('Rien à faire pour l’école', 'Ajoute tes devoirs avec le bouton +.'))}
    ${card('s4', `<h3>Plan de révision</h3><span class="mono mute" style="font-size:11px">7 prochains jours</span>`, `<div style="display:flex;flex-direction:column;gap:8px">${plan.map((x, i) => { const rb = blocksOn(x).filter(b => b.kind === 'revision'), xs = S.tasks.filter(t => (t.kind === 'examen' || t.kind === 'interro') && open(t) && t.due_date === x);
      return `<div class="row gap10"><button class="day${i === 0 ? ' on' : ''}${weekday(x) > 5 ? ' we' : ''}" style="width:50px;flex:none;font-size:11px;padding:3px 0" data-act="add-block" data-date="${x}" data-kind="revision" aria-label="Ajouter une révision">${DAYS[weekday(x) - 1]}<small>${parseD(x).getDate()}</small></button><div class="row gap6" style="flex-wrap:wrap">${xs.map(t => { const c = subj(t.subject_id)?.color || '#C94A36'; return `<button class="tag" data-act="edit-task" data-id="${t.id}" style="padding:5px 10px;font-size:11px;background:color-mix(in srgb,${esc(c)} 13%,transparent);color:${esc(c)};border:1px solid color-mix(in srgb,${esc(c)} 45%,transparent)">${ic('flag', 10, 2.4)} ${KL[t.kind]} de ${esc((subj(t.subject_id)?.name || '').toLowerCase())}</button>`; }).join('')}${rb.map(b => { const c = blockColor(b); return `<button class="tag" data-act="edit-block" data-id="${b.id}" style="padding:5px 10px;font-size:11px;background:linear-gradient(135deg,${esc(c)},color-mix(in srgb,${esc(c)} 72%,#000));color:#fff">${esc(b.title)} <span class="mono" style="font-size:9.5px;opacity:.85">· ${dur((toH(b.end_time) - toH(b.start_time)) * 60)}</span></button>`; }).join('')}${!xs.length && !rb.length ? '<span class="mute" style="font-size:11.5px;font-weight:600">—</span>' : ''}</div></div>`; }).join('')}</div>`)}
    ${card('s3', `<h3>Ne pas oublier</h3><div class="r"><button class="ib sm" data-act="add-task" data-kind="rappel" aria-label="Ajouter un rappel">${ic('plus', 14, 2.2)}</button></div>`, rem.length ? rem.map(t => `<div class="task"><button class="cb" data-act="toggle" data-id="${t.id}" aria-label="Fait"></button><div class="grow"><div class="tt" style="font-size:12.5px" data-act="edit-task" data-id="${t.id}">${esc(t.title)}</div>${t.due_date ? `<div class="meta"><span class="mono" style="font-size:10.5px${t.due_date < d ? ';color:var(--bad)' : ''}">${ic('bell', 10, 2.4)} ${relDay(t.due_date)}</span></div>` : ''}</div></div>`).join('') : empty('Rien à retenir', 'Livre à ramener, papier à signer…'))}
    ${card('s12', `<h3>Mes cours</h3><span class="mono mute" style="font-size:11px">moyennes</span><div class="r"><button class="gb" style="padding:6px 12px" data-act="add-grade">${ic('plus', 12, 2.4)}Ajouter une note</button><button class="ib sm" data-act="add-subject" aria-label="Ajouter une matière">${ic('plus', 14, 2.2)}</button></div>`,
      subs.length ? `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:12px">${subs.map(s => { const v = subjectAvg(s.id), nt = upcomingExams().find(t => t.subject_id === s.id), ng = S.grades.filter(g => g.subject_id === s.id).length;
        return `<button style="padding:11px 12px;border-radius:16px;background:var(--input);border:1px solid var(--line);text-align:left" data-act="subject" data-id="${s.id}"><div class="row gap6"><span class="pd" style="background:${esc(s.color)}"></span><b style="font-size:12.5px">${esc(s.name)}</b></div><div class="row" style="align-items:baseline;gap:4px;margin:6px 0"><span style="font:600 22px LS;color:${v !== null && v < 12 ? 'var(--bad)' : 'var(--ink)'}">${fmtAvg(v)}</span><span class="mono mute" style="font-size:10px">/20 · ${ng} note${ng > 1 ? 's' : ''}</span></div><div class="bar" style="height:5px"><i style="width:${v ? v / 20 * 100 : 0}%;background:${esc(s.color)}"></i></div><div class="mono mute" style="font-size:9.5px;margin-top:6px">${nt ? `${KL[nt.kind].toLowerCase()} ${fmtShort(nt.due_date)}` : 'pas de test prévu'}</div></button>`; }).join('')}</div>` : empty('Aucune matière', '<button class="lk" data-act="add-subject">Ajouter mes matières</button>'))}
  </div>`;
}
export function pageHomework() {
  const d = today(), L = S.tasks.filter(t => (t.kind === 'devoir' || t.kind === 'lecture'));
  const op = L.filter(open).sort(byDue), dn = L.filter(t => !open(t)).sort((a, b) => String(b.done_at).localeCompare(String(a.done_at))).slice(0, 20);
  return `${topbar('Devoirs', `${op.length} à faire`, `<button class="gb" data-act="add-task" data-kind="devoir">${ic('plus', 13, 2.4)}Nouveau devoir</button>`)}
  <div class="grid">${card('s7', `<h3>À faire</h3>`, op.length ? op.map(t => taskRow(t)).join('') : empty('Tous tes devoirs sont faits', ''))}${card('s5', `<h3>Faits récemment</h3>`, dn.length ? dn.map(t => taskRow(t)).join('') : empty('Rien encore', ''))}</div>`;
}
export function pageExams() {
  const d = today(), ex = upcomingExams(), past = S.tasks.filter(t => (t.kind === 'examen' || t.kind === 'interro') && (!open(t) || (t.due_date && t.due_date < d))).sort((a, b) => String(b.due_date).localeCompare(String(a.due_date))).slice(0, 10);
  return `${topbar('Examens', `${ex.length} à venir`, `<button class="gb" data-act="add-task" data-kind="examen">${ic('plus', 13, 2.4)}Ajouter un examen ou une interro</button>`)}
  <div class="grid">${ex.map(t => { const s = subj(t.subject_id), c = s?.color || '#5B6CF0', j = diffDays(d, t.due_date), tot = t.chapters_total || 0, dn = Math.min(t.chapters_done || 0, tot);
    return `<section class="card s4"><div class="row gap10"><span class="gi" style="width:38px;height:38px;border-radius:12px;background:color-mix(in srgb,${esc(c)} 15%,transparent);color:${esc(c)}">${ic('flag', 16)}</span><div class="grow"><b style="font-size:14px;cursor:pointer" data-act="edit-task" data-id="${t.id}">${esc(s?.name || '')} · ${esc(t.title)}</b><div class="mono mute" style="font-size:11px">${KL[t.kind]} · ${fmtDay(t.due_date)}${t.exam_mode ? ' · ' + esc(t.exam_mode) : ''}</div></div><b style="font:600 22px LS;color:${j <= 7 ? 'var(--bad)' : 'var(--ink)'}">J-${j}</b></div>
    ${tot ? `<div class="row gap8" style="margin-top:14px"><button class="ib sm" data-act="chap" data-id="${t.id}" data-v="-1" aria-label="Un chapitre de moins">${ic('minus', 13, 2.4)}</button><div class="grow"><div class="bar"><i style="width:${dn / tot * 100}%;background:${esc(c)}"></i></div></div><span class="mono" style="font-size:11.5px">${dn}/${tot} chap.</span><button class="ib sm" data-act="chap" data-id="${t.id}" data-v="1" aria-label="Un chapitre révisé de plus">${ic('plus', 13, 2.4)}</button></div>` : `<button class="lk" style="margin-top:12px" data-act="edit-task" data-id="${t.id}">${ic('plus', 13, 2.4)}Indiquer les chapitres à réviser</button>`}
    <button class="lk" style="margin-top:12px" data-act="add-block" data-kind="revision" data-subject="${t.subject_id || ''}" data-title="Révision ${esc(s?.name || '')}">${ic('cal', 13)}Caler une révision</button></section>`; }).join('') || card('s12', '', empty('Aucun examen à venir', 'Ajoute ta session et tes interros pour avoir le compte à rebours.'))}
  ${past.length ? card('s12', `<h3>Passés</h3>`, past.map(t => taskRow(t)).join('')) : ''}</div>`;
}

// ---------- OBJECTIFS, PENSÉES ----------
export function pageGoals() {
  const L = S.goals.slice().sort((a, b) => ['actif', 'atteint', 'abandonne'].indexOf(a.status) - ['actif', 'atteint', 'abandonne'].indexOf(b.status) || byPos(a, b));
  return `${topbar('Objectifs', `${L.filter(g => g.status === 'actif').length} en cours · ${L.filter(g => g.status === 'atteint').length} atteints`, `<button class="gb" data-act="add-goal">${ic('plus', 13, 2.4)}Nouvel objectif</button>`)}
  <div class="grid">${L.map(g => `<section class="card s6"${g.status !== 'actif' ? ' style="opacity:.6"' : ''}>${goalLine(g)}<div class="row gap8" style="margin-top:12px"><button class="ib sm" data-act="goal-step" data-id="${g.id}" data-v="-1" aria-label="Moins">${ic('minus', 13, 2.4)}</button><button class="ib sm" data-act="goal-step" data-id="${g.id}" data-v="1" aria-label="Plus">${ic('plus', 13, 2.4)}</button>${g.due_date ? `<span class="mono mute" style="font-size:11px;margin-left:6px">échéance ${fmtShort(g.due_date)}</span>` : ''}<button class="lk" style="margin-left:auto" data-act="edit-goal" data-id="${g.id}">${ic('edit', 12)}Modifier</button></div></section>`).join('') || card('s12', '', empty('Aucun objectif', 'Un objectif = un chiffre à atteindre, avec une date.'))}</div>`;
}
export function pageThoughts() {
  const L = S.thoughts.slice().sort((a, b) => (b.pinned - a.pinned) || b.created_at.localeCompare(a.created_at));
  return `${topbar('Pensées', `${L.length} pensée${L.length > 1 ? 's' : ''}`)}
  <form class="ask" data-form="thought" style="max-width:720px"><textarea id="thought" rows="2" placeholder="Note une idée, une leçon, une phrase à garder…" aria-label="Nouvelle pensée"></textarea><button class="send" type="submit" aria-label="Enregistrer">${ic('check', 14, 2.6)}</button></form>
  <div class="grid">${L.map(t => `<section class="card s4"><div class="ch"><span class="mono mute" style="font-size:10.5px">${cap(fmtDay(t.created_at.slice(0, 10)))}</span><div class="r"><button class="ib sm" data-act="pin" data-id="${t.id}" aria-label="Épingler" style="${t.pinned ? 'color:var(--brand)' : ''}">${ic('pin', 13)}</button><button class="ib sm" data-act="edit-thought" data-id="${t.id}" aria-label="Modifier">${ic('edit', 13)}</button></div></div><div class="quote" style="font-size:18px;white-space:pre-line">${esc(t.body)}</div></section>`).join('')}</div>`;
}

// ---------- STATS ----------
export function pageStats() {
  const d = today(), D14 = Array.from({ length: 14 }, (_, i) => addDays(d, -13 + i));
  const daily = D14.map(x => dayStats(x)), w = daily.slice(-7), score = Math.round(w.reduce((a, s) => a + s.score, 0) / 7), prevScore = Math.round(daily.slice(0, 7).reduce((a, s) => a + s.score, 0) / 7);
  const doneN = D14.map(x => S.tasks.filter(t => doneOn(t, x)).length), focusH = D14.map(x => S.focus.filter(f => iso(new Date(f.started_at)) === x).reduce((a, f) => a + f.minutes, 0) / 60);
  const wDone = doneN.slice(-7).reduce((a, b) => a + b, 0), wFocus = focusH.slice(-7).reduce((a, b) => a + b, 0), late = S.tasks.filter(t => open(t) && isMine(t) && t.kind !== 'rappel' && t.due_date && t.due_date < d).length;
  const [vt, vc] = verdict(score), hi = doneN.indexOf(Math.max(...doneN));
  const m0 = monday(d), tot = {}; let all = 0; for (let i = 0; i < 7; i++) blocksOn(addDays(m0, i)).forEach(b => { const h = toH(b.end_time) - toH(b.start_time); tot[b.kind] = (tot[b.kind] || 0) + h; all += h; });
  const byP = {}; S.tasks.filter(t => t.status === 'done' && t.done_at && iso(new Date(t.done_at)) > addDays(d, -7)).forEach(t => { const k = subj(t.subject_id) ? 'École' : proj(t.project_id)?.name || 'Sans projet', c = subj(t.subject_id) ? '#5B6CF0' : proj(t.project_id)?.color || '#8A8178'; byP[k] = byP[k] || [0, c]; byP[k][0]++; });
  const advice = late ? `${late} tâche${late > 1 ? 's' : ''} en retard : commence par ${late > 1 ? 'elles' : 'elle'} demain matin.` : wDone ? 'Rien en retard. Garde ce rythme.' : 'Coche tes tâches au fil de la journée pour voir ta progression ici.';
  return `${topbar('Stats', `7 derniers jours · ${fmtShort(addDays(d, -6))} – ${fmtShort(d)}`)}
  <div class="grid">
    ${card('s4', `<h3>Productivité</h3><div class="r"><span class="tag ${vc}">${vt}</span></div>`, `<div style="display:flex;justify-content:center;position:relative">${gauge(score, 240, 104, 80, 50)}<div class="ab" style="bottom:0;text-align:center"><div class="big" style="font-size:44px">${score}</div><div class="mono mute" style="font-size:10.5px">${score - prevScore >= 0 ? '+' : ''}${score - prevScore} vs semaine d’avant</div></div></div>
      <p style="font-size:12.5px;font-weight:650;color:var(--ink2);margin:12px 0;line-height:1.5">${advice}</p>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">${[[wDone, 'tâches faites'], [dur(wFocus * 60), 'de focus'], [streak() + ' j', 'de série']].map(([v, l]) => `<div style="padding:10px;border-radius:14px;background:var(--input);border:1px solid var(--line)"><div style="font:600 18px LS">${v}</div><div class="mute" style="font-size:11px;font-weight:700">${l}</div></div>`).join('')}</div>`)}
    ${card('s5', `<h3>Tâches faites par jour</h3><div class="r mono mute" style="font-size:11px">14 jours</div>`, bars(doneN, D14.map(x => DAYS[weekday(x) - 1][0]), 470, 250, Math.max(...doneN) ? hi : -1))}
    ${card('s3', `<h3>Focus</h3><div class="r mute">${ic('clock', 15)}</div>`, `<div class="row gap8"><div class="big">${dur(focusH[13] * 60)}</div></div><div class="mute" style="font-size:11.5px;font-weight:700;margin:4px 0 6px">aujourd’hui · moyenne ${dur(wFocus * 60 / 7)}/jour</div>${line(focusH, 240, 200)}`)}
    ${card('s4', `<h3>Où va ton temps</h3><div class="r mono mute" style="font-size:11px">${fmtN(all, 1).replace(',0', '')} h prévues</div>`, all ? `<div style="display:flex;height:14px;border-radius:999px;overflow:hidden;margin:4px 0 14px">${Object.entries(tot).map(([k, h]) => `<div style="width:${h / all * 100}%;background:${BK[k]?.c}"></div>`).join('')}</div>${Object.entries(tot).sort((a, b) => b[1] - a[1]).map(([k, h]) => `<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line);font-weight:700"><span class="pd" style="background:${BK[k]?.c};margin-right:10px"></span>${BK[k]?.l}<span class="mono mute" style="margin-left:auto;font-size:11.5px;margin-right:14px">${Math.round(h / all * 100)} %</span><span class="mono" style="font-size:12px;width:50px;text-align:right">${fmtN(h, 1).replace(',0', '')} h</span></div>`).join('')}` : empty('Ton horaire est vide', ''))}
    ${card('s4', `<h3>Tâches faites, par projet</h3><div class="r mono mute" style="font-size:11px">7 jours</div>`, Object.keys(byP).length ? Object.entries(byP).sort((a, b) => b[1][0] - a[1][0]).map(([k, [n, c]]) => `<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line);font-weight:700"><span class="pd" style="background:${esc(c)};margin-right:10px"></span>${esc(k)}<span class="mono" style="margin-left:auto">${n}</span></div>`).join('') : empty('Aucune tâche faite cette semaine', ''))}
    ${card('s4', `<h3>École</h3><div class="r mute">${ic('capi', 15)}</div>`, `<div class="row gap8" style="margin-bottom:10px"><div class="big">${fmtAvg(overallAvg())}</div><span class="mono mute">/ 20 de moyenne</span></div>${upcomingExams().slice(0, 4).map(t => `<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line);font-weight:700;font-size:12.5px"><span class="pd" style="background:${esc(subj(t.subject_id)?.color || '#5B6CF0')};margin-right:10px"></span>${esc(subj(t.subject_id)?.name || t.title)} · ${KL[t.kind].toLowerCase()}<span class="mono" style="margin-left:auto;color:${diffDays(d, t.due_date) <= 7 ? 'var(--bad)' : 'var(--ink)'}">J-${diffDays(d, t.due_date)}</span></div>`).join('') || '<div class="mute" style="font-weight:650;font-size:12.5px">Aucun examen à venir</div>'}`)}
  </div>`;
}

// ---------- RÉGLAGES ----------
export function pageSettings() {
  const s = S.settings || {};
  return `${topbar('Réglages', esc(S.user?.email || ''))}
  <div class="grid">${card('s6', `<h3>Toi</h3>`, `<div style="display:flex;flex-direction:column;gap:10px"><div class="fld"><label>Prénom affiché</label><input class="inp" id="set_name" value="${esc(s.display_name || '')}"></div><div class="fld"><label>Ta classe</label><input class="inp" id="set_school" value="${esc(s.school_label || '')}" placeholder="Ex. : 6e secondaire"></div>
    <div class="two"><div class="fld"><label>Objectif de moyenne (/20)</label><input class="inp" id="set_avg" type="number" step="0.5" value="${esc(s.average_goal ?? 14)}"></div><div class="fld"><label>Focus visé par jour (min)</label><input class="inp" id="set_focus" type="number" step="15" value="${esc(s.focus_goal_min ?? 180)}"></div></div>
    <div class="fld"><label>Thème</label><div class="seg">${[['auto', 'Automatique'], ['light', 'Clair'], ['dark', 'Sombre']].map(([k, l]) => `<button class="${(s.theme || 'auto') === k ? 'on' : ''}" data-act="set-theme" data-v="${k}">${l}</button>`).join('')}</div></div>
    <button class="pb" style="align-self:flex-start" data-act="save-settings">${ic('check', 15, 2.4)}Enregistrer</button></div>`)}
  ${card('s6', `<h3>Matières</h3><div class="r"><button class="ib sm" data-act="add-subject" aria-label="Ajouter">${ic('plus', 14, 2.2)}</button></div>`, S.subjects.slice().sort(byPos).map(x => `<button class="row gap10" style="padding:8px 0;border-bottom:1px solid var(--line);width:100%;text-align:left" data-act="edit-subject" data-id="${x.id}"><span class="pd" style="background:${esc(x.color)}"></span><b class="grow" style="font-size:13px">${esc(x.name)}</b>${ic('edit', 13)}</button>`).join('') || empty('Aucune matière', ''))}
  ${ssCard()}
  ${card('s6', `<h3>Brancher Claude sur ton QG</h3>`, `<ol style="padding-left:18px;font-size:13px;font-weight:600;line-height:1.7;color:var(--ink2)"><li>Ouvre claude.ai, puis <b>Réglages → Connecteurs</b>.</li><li>Ajoute <b>Supabase</b> et connecte ton compte.</li><li>Dans un chat, demande : « Lis mon QG et prépare ma journée ».</li></ol>`)}
  ${card('s6', `<h3>Compte</h3>`, `<p class="mute" style="font-size:12.5px;font-weight:650;margin-bottom:12px">Tes données sont dans ta base Supabase. Ton QG marche sans Claude.</p><div class="row gap8" style="flex-wrap:wrap"><button class="gb" data-act="onb-start">${ic('rocket', 14)}Refaire la mise en route</button><button class="gb" data-act="logout">${ic('logout', 14)}Se déconnecter</button></div>`)}</div>`;
}

// ---------- SMARTSCHOOL ----------
function ssWhen() { if (!SS.at) return 'jamais'; const x = new Date(SS.at); return iso(x) === today() ? x.toLocaleTimeString('fr-BE', { hour: '2-digit', minute: '2-digit' }) : fmtShort(iso(x)); }
function ssChip() {
  if (!ssReady()) return '';
  if (!ssOn()) return `<a class="chip flat" href="#reglages">${ic('link', 13, 2.2)}Brancher Smartschool</a>`;
  return `<button class="chip flat${SS.err ? ' bad' : ''}" data-act="ss-sync" title="Synchroniser maintenant">${ic(SS.busy ? 'clock' : SS.err ? 'bell' : 'check', 13, 2.4)}${SS.busy ? 'Synchro…' : SS.err ? 'Smartschool : réessayer' : `Smartschool · ${ssWhen()}`}</button>`;
}
function ssCard() {
  const head = `<h3>Smartschool</h3>${ssOn() ? '<span class="tag g">branché</span>' : '<span class="tag c">synchro auto</span>'}`;
  if (!ssReady()) return card('s12', head, `<p class="mute" style="font-size:12.5px;font-weight:650">Ta base n’a pas encore la mise à jour Smartschool. Colle le code SQL que Claude t’a donné dans Supabase (<b>SQL Editor → Run</b>), puis recharge cette page.</p>`);
  if (!ssOn() || ui.ssEdit) return card('s12', head, `<ol style="padding-left:18px;font-size:13px;font-weight:600;line-height:1.7;color:var(--ink2);margin-bottom:12px"><li>Dans Smartschool, ouvre le <b>Planner</b>.</li><li>Cherche <b>Synchroniser</b> (lien iCal) et copie le lien.</li><li>Colle-le ici. Cours, interros, devoirs et congés arrivent tout seuls et se mettent à jour.</li></ol>
    <div class="row gap8" style="flex-wrap:wrap"><input class="inp" style="flex:1;min-width:200px" id="ss_url" type="url" inputmode="url" autocomplete="off" spellcheck="false" placeholder="https://…smartschool.be/planner/sync/ics/…"><button class="pb" data-act="ss-save">${ic('link', 14, 2.2)}Brancher</button>${ssOn() ? '<button class="gb" data-act="ss-cancel">Annuler</button>' : ''}</div>
    <p class="mono mute" style="font-size:10.5px;margin-top:8px">Le lien reste dans ta base privée. Il n’est jamais publié.</p>`);
  const d = today(), up = S.tasks.filter(t => t.source === 'smartschool' && t.status !== 'done' && t.due_date && t.due_date >= d), nb = S.blocks.filter(b => b.source === 'smartschool' && b.subject_id && !b.all_day && b.date >= d).length, i = SS.info;
  return card('s12', head + `<div class="r"><button class="gb" data-act="ss-sync">${ic(SS.busy ? 'clock' : 'check', 14, 2.2)}${SS.busy ? 'Synchro…' : 'Synchroniser'}</button></div>`,
    `<p style="font-size:12.5px;font-weight:700;color:var(--ink2);line-height:1.5">Dernière synchro : ${ssWhen()} · ${nb} cours à venir${up.length ? ' · ' + ssSummary(up) : ''}. Elle se refait toute seule à l’ouverture et toutes les 15 min.</p>
    ${SS.err ? `<p style="font-size:12.5px;font-weight:700;color:var(--bad);margin-top:6px">Dernier essai raté : ${esc(SS.err)}</p>` : ''}
    ${i ? `<div class="lbl" style="margin:14px 0 8px">Tes cours · touche pour masquer ou afficher</div><div class="chips">${i.courses.map(c => `<button data-act="ss-course" data-v="${esc(c.name)}" class="${c.hidden ? '' : 'on'}"${c.hidden ? ' style="text-decoration:line-through;opacity:.75"' : ''}>${esc(c.name)}${c.auto && c.hidden ? ' · auto' : ''}</button>`).join('')}</div>
      ${i.courses.some(c => c.auto) ? '<p class="mute" style="font-size:11.5px;font-weight:650;margin-top:8px;line-height:1.45">« auto » : cours d’une autre option, à la même heure qu’un de tes cours de groupe. Masqué d’office ; touche-le si tu le suis.</p>' : ''}` : ''}
    <div class="row gap10" style="margin-top:14px;flex-wrap:wrap"><button class="gb" data-act="ss-edit">${ic('edit', 13)}Changer le lien</button><button class="danger" data-act="ss-unplug">Débrancher</button></div>`);
}
export { saveSettings };
