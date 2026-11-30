// QG : démarrage, connexion, navigation et actions.
import { S, $, esc, ic, initDb, loadAll, realtime, onChange, emit, ins, upd, del, toast, today, weekday, saveSettings, errMsg, fromH } from './core.js';
import * as V from './views.js';
import * as SSm from './smartschool.js';
import { CONFIG } from './config.js';

const NAV = [
  ['Ma journée', [['aujourdhui', 'Aujourd’hui', 'home'], ['taches', 'Tâches', 'tasks'], ['horaire', 'Horaire', 'cal']]],
  ['Projets', [['projets', 'Mes projets', 'folder'], ['chiffres', 'Chiffres', 'chart'], ['produits', 'Produits', 'box']]],
  ['École', [['ecole', 'Mon école', 'capi'], ['devoirs', 'Devoirs', 'book'], ['examens', 'Examens', 'flag']]],
  ['Moi', [['objectifs', 'Objectifs', 'target'], ['pensees', 'Pensées', 'bulb'], ['stats', 'Stats', 'stats']]],
];
const PAGES = { aujourdhui: V.pageToday, taches: V.pageTasks, horaire: V.pageSchedule, projets: V.pageProjects, chiffres: V.pageMetrics, produits: V.pageProducts,
  ecole: V.pageSchool, devoirs: V.pageHomework, examens: V.pageExams, objectifs: V.pageGoals, pensees: V.pageThoughts, stats: V.pageStats, reglages: V.pageSettings };
const route = () => { const h = location.hash.slice(1); return PAGES[h] ? h : 'aujourdhui'; };
const root = document.getElementById('root');

// ---------- thème ----------
function applyTheme() { const t = S.settings?.theme || 'auto'; if (t === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = t; }

// ---------- coque ----------
function counts() {
  const d = today(), mine = t => t.status !== 'done' && t.assignee !== 'claude';
  return {
    taches: S.tasks.filter(t => mine(t) && t.kind !== 'rappel' && t.due_date && t.due_date <= d && !((t.kind === 'interro' || t.kind === 'examen') && t.due_date < d)).length,
    projets: S.projects.filter(p => p.status === 'actif' && p.kind !== 'ecole').length,
    produits: S.products.filter(p => p.stage !== 'abandonne').length,
    devoirs: S.tasks.filter(t => mine(t) && (t.kind === 'devoir' || t.kind === 'lecture')).length,
    examens: S.tasks.filter(t => t.status !== 'done' && (t.kind === 'examen' || t.kind === 'interro') && t.due_date && t.due_date >= d).length,
  };
}
function side(on) {
  const c = counts();
  return `<aside class="side"><div class="logo"><div class="mark">Q</div><div><b>QG</b><small>de ${esc(S.settings?.display_name || 'toi')}</small></div></div>
  <nav class="nav">${NAV.map(([h, items]) => `<h6>${h}</h6>${items.map(([k, l, i]) => `<a href="#${k}" class="${k === on ? 'on' : ''}">${ic(i)}${l}${c[k] ? `<span class="n">${c[k]}</span>` : ''}</a>`).join('')}`).join('')}</nav>
  <div class="cl"><div class="row gap10"><div class="orb" style="width:30px;height:30px"></div><div><div style="font-weight:800;font-size:13.5px">Claude</div><div class="mute" style="font-size:11px;font-weight:700">ton associé</div></div></div>
  <p>Il lit ton QG, ajoute des tâches et répond à tes questions dans l’appli Claude.</p><a class="pb" style="width:100%;padding:7px;font-size:12px" href="https://claude.ai/new" target="_blank" rel="noopener">${ic('spark', 14)}Lui parler</a></div>
  <a class="me" href="#reglages"><div class="av">${esc((S.settings?.display_name || 'Q').slice(0, 2).toUpperCase())}</div><div class="grow"><div style="font-weight:800;font-size:13px">${esc(S.settings?.display_name || 'Moi')}</div><div class="mono mute" style="font-size:10.5px">réglages</div></div><span class="mute">${ic('gear', 16)}</span></a></aside>`;
}
function tabs(on) {
  const t = (k, l, i) => `<a href="#${k}" class="${on === k ? 'on' : ''}">${ic(i, 20)}${l}</a>`;
  return `<nav class="tabs">${t('aujourdhui', 'Aujourd’hui', 'home')}${t('taches', 'Tâches', 'tasks')}<button class="fab" data-act="quick" aria-label="Ajouter">${ic('plus', 21, 2.6)}</button>${t('ecole', 'École', 'capi')}<button data-act="more" class="${['aujourdhui', 'taches', 'ecole'].includes(on) ? '' : 'on'}">${ic('menu', 20)}Plus</button></nav>`;
}
let deferred = false;
const typing = () => { const a = document.activeElement; return a && a.closest && a.closest('.main') && (a.tagName === 'TEXTAREA' || a.tagName === 'INPUT') && a.value; };
function render() {
  if (!S.user) return;
  if (typing()) { deferred = true; return; }
  deferred = false;
  const r = route(), y = window.scrollY;
  root.innerHTML = `<div class="shell"><div class="app">${side(r)}<main class="main">${PAGES[r]()}</main></div></div>${tabs(r)}`;
  window.scrollTo(0, y);
}
document.addEventListener('focusout', () => setTimeout(() => { if (deferred) render(); }, 50));
window.addEventListener('hashchange', () => { window.scrollTo(0, 0); render(); });
onChange(render);
setInterval(() => { const f = V.focusState(); document.querySelectorAll('[data-timer]').forEach(el => { el.textContent = f.on ? f.label : el.textContent; }); }, 1000);
let lastDay = today(); setInterval(() => { if (today() !== lastDay) { lastDay = today(); render(); } }, 60000);

// ---------- menus (ajout rapide, plus) ----------
function menu(title, items) {
  const ov = document.createElement('div'); ov.className = 'ov';
  ov.innerHTML = `<div class="sheet"><div class="row"><h2 class="grow">${title}</h2><button class="ib sm" data-x aria-label="Fermer">${ic('x', 15)}</button></div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px">${items.map(([l, i, a, extra = '']) => `<button class="qa" data-m="${a}" ${extra}>${ic(i, 16)}${l}</button>`).join('')}</div></div>`;
  ov.addEventListener('click', e => { if (e.target === ov || e.target.closest('[data-x]')) ov.remove(); else if (e.target.closest('[data-m]')) ov.remove(); });
  document.body.append(ov); return ov;
}
const QUICK = [['Tâche', 'tasks', 'q-task'], ['Devoir', 'book', 'q-devoir'], ['Interro / examen', 'flag', 'q-exam'], ['Rappel', 'bell', 'q-rappel'], ['Bloc d’horaire', 'cal', 'q-block'], ['Chiffres du jour', 'chart', 'q-entry'],
  ['Pensée', 'bulb', 'q-thought'], ['Note (bulletin)', 'capi', 'q-grade'], ['Objectif', 'target', 'q-goal'], ['Projet', 'folder', 'q-project'], ['Produit', 'box', 'q-product'], ['Tâche pour Claude', 'spark', 'q-claude']];

// ---------- actions ----------
async function act(a, el, e) {
  const id = el.dataset.id, ds = el.dataset;
  switch (a) {
    case 'toggle': return V.toggleTask(id);
    case 'edit-task': return V.taskForm(S.tasks.find(t => t.id === id));
    case 'add-task': return V.taskForm({}, { due_date: ds.due || (V.SCHOOL.has(ds.kind) || ds.kind === 'rappel' ? null : null), kind: ds.kind || 'tache', project_id: ds.project || null });
    case 'claude-task': return V.taskForm({}, { assignee: 'claude', title: ds.title || '' });
    case 'add-block': {
      const d = ds.date || today(), once = ds.kind === 'revision';
      return V.blockForm({}, { kind: ds.kind || 'cours', rep: once ? 'once' : 'hebdo', date: d, weekday: weekday(d), subject_id: ds.subject || null, title: ds.title || '' });
    }
    case 'edit-block': return V.blockForm(S.blocks.find(b => b.id === id));
    case 'grid-add': {
      const r = el.getBoundingClientRect(), h = Number(ds.h0) + Math.max(0, e.clientY - r.top) / Number(ds.px), st = Math.floor(h * 2) / 2;
      return V.blockForm({}, { rep: 'hebdo', weekday: weekday(ds.date), date: ds.date, start_time: fromH(st), end_time: fromH(Math.min(23.5, st + 1)) });
    }
    case 'go': location.hash = ds.to; return;
    case 'tf': V.ui.tf = ds.v; return render();
    case 'tp': V.ui.tp = ds.v; return render();
    case 'hw': V.ui.hw = ds.v === '0' ? 0 : V.ui.hw + Number(ds.v); return render();
    case 'hd': V.ui.hd = ds.v; return render();
    case 'ef': V.ui.ef = ds.v; return render();
    case 'add-goal': return V.goalForm();
    case 'edit-goal': return V.goalForm(S.goals.find(g => g.id === id));
    case 'goal-step': { const g = S.goals.find(x => x.id === id), c = Math.max(0, Number(g.current) + Number(ds.v)); return upd('goals', id, { current: c, status: c >= Number(g.target) ? 'atteint' : g.status === 'atteint' ? 'actif' : g.status }); }
    case 'add-thought': return V.thoughtForm();
    case 'edit-thought': return V.thoughtForm(S.thoughts.find(t => t.id === id));
    case 'pin': { const t = S.thoughts.find(x => x.id === id); return upd('thoughts', id, { pinned: !t.pinned }); }
    case 'add-project': return V.projectForm();
    case 'edit-project': return V.projectForm(S.projects.find(p => p.id === id));
    case 'add-metric': return V.metricForm();
    case 'edit-metric': return V.metricForm(S.mdefs.find(m => m.id === id));
    case 'entry': return V.entryForm(ds.date || today());
    case 'add-product': return V.productForm();
    case 'edit-product': return V.productForm(S.products.find(p => p.id === id));
    case 'stage': { const st = ['idee', 'analyse', 'test', 'valide', 'abandonne'], p = S.products.find(x => x.id === id), i = st.indexOf(p.stage) + Number(ds.v); if (i >= 0 && i < st.length) return upd('products', id, { stage: st[i] }); return; }
    case 'add-subject': return V.subjectForm();
    case 'edit-subject': return V.subjectForm(S.subjects.find(s => s.id === id));
    case 'subject': return V.gradeForm({}, { subject_id: id });
    case 'add-grade': return V.gradeForm();
    case 'chap': { const t = S.tasks.find(x => x.id === id), n = Math.max(0, Math.min(t.chapters_total || 0, (t.chapters_done || 0) + Number(ds.v))); return upd('tasks', id, { chapters_done: n }); }
    case 'focus-start': try { localStorage.setItem('qg_focus', JSON.stringify({ start: Date.now() })); } catch { toast('Ton navigateur bloque le chrono'); } return render();
    case 'focus-stop': {
      const f = V.focusState(); try { localStorage.removeItem('qg_focus'); } catch { }
      const min = Math.round((Date.now() - f.start) / 60000);
      if (min >= 1) { await ins('focus', { started_at: new Date(f.start).toISOString(), minutes: min }); toast(`${min} min de focus enregistrées`); } else render();
      return;
    }
    case 'focus-add': return V.focusForm();
    case 'theme': { const dark = document.documentElement.dataset.theme === 'dark' || (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches); await saveSettings({ theme: dark ? 'light' : 'dark' }); return applyTheme(); }
    case 'set-theme': await saveSettings({ theme: ds.v }); return applyTheme();
    case 'save-settings': {
      const g = k => document.getElementById(k)?.value;
      await saveSettings({ display_name: g('set_name') || null, school_label: g('set_school') || null, average_goal: Number(g('set_avg')) || 14, focus_goal_min: Math.round(Number(g('set_focus')) || 180) });
      return toast('Réglages enregistrés');
    }
    case 'ss-sync': return SSm.syncSmartschool({ manual: true });
    case 'ss-save': { if (await SSm.saveLink(document.getElementById('ss_url')?.value)) { V.ui.ssEdit = false; render(); } return; }
    case 'ss-edit': V.ui.ssEdit = true; return render();
    case 'ss-cancel': V.ui.ssEdit = false; return render();
    case 'ss-course': return SSm.toggleCourse(ds.v);
    case 'ss-unplug': if (!el.dataset.sure) { el.dataset.sure = 1; el.textContent = 'Confirmer : débrancher et retirer les cours importés'; return; } await SSm.unplug(); V.ui.ssEdit = false; return render();
    case 'logout': await window.sbc.auth.signOut(); location.hash = ''; location.reload(); return;
    case 'quick': {
      const m = menu('Ajouter', QUICK);
      m.addEventListener('click', ev => { const b = ev.target.closest('[data-m]'); if (!b) return; ({
        'q-task': () => V.taskForm({}, { due_date: today() }), 'q-devoir': () => V.taskForm({}, { kind: 'devoir' }), 'q-exam': () => V.taskForm({}, { kind: 'examen' }), 'q-rappel': () => V.taskForm({}, { kind: 'rappel' }),
        'q-block': () => V.blockForm({}, { weekday: weekday(today()), date: today() }), 'q-entry': () => V.entryForm(), 'q-thought': () => V.thoughtForm(), 'q-grade': () => V.gradeForm(),
        'q-goal': () => V.goalForm(), 'q-project': () => V.projectForm(), 'q-product': () => V.productForm(), 'q-claude': () => V.taskForm({}, { assignee: 'claude' }) })[b.dataset.m]?.(); });
      return;
    }
    case 'more': {
      const items = NAV.flatMap(([, it]) => it).filter(([k]) => !['aujourdhui', 'taches', 'ecole'].includes(k)).map(([k, l, i]) => [l, i, 'go:' + k]).concat([['Réglages', 'gear', 'go:reglages']]);
      const m = menu('Aller à', items);
      m.addEventListener('click', ev => { const b = ev.target.closest('[data-m]'); if (b) location.hash = b.dataset.m.slice(3); });
      return;
    }
  }
}
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  if (el.dataset.act === 'grid-add' && e.target.closest('.wb')) return;
  e.preventDefault(); el.closest('.ov')?.remove();
  act(el.dataset.act, el, e).catch(err => console.warn(err));
});
document.addEventListener('submit', async e => {
  const f = e.target.closest('[data-form]'); if (!f) return;
  e.preventDefault();
  const ta = f.querySelector('textarea'), v = ta.value.trim(); if (!v) return;
  ta.value = ''; ta.blur();
  if (f.dataset.form === 'msg') { await ins('messages', { author: 'moi', kind: 'message', body: v }); toast('Message laissé pour Claude'); }
  if (f.dataset.form === 'thought') await ins('thoughts', { body: v });
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelector('.ov')?.remove(); if (e.key === 'Enter' && !e.shiftKey && e.target.matches('[data-form] textarea')) { e.preventDefault(); e.target.closest('form').requestSubmit(); } });

// ---------- premier lancement : catégories, matières et chiffres de départ ----------
async function firstRun() {
  if (S.settings || S.projects.length || S.subjects.length || S.mdefs.length) return;
  await saveSettings({ display_name: 'Yasser', school_label: '6e secondaire', average_goal: 14, focus_goal_min: 180, theme: 'auto' });
  const P = [['Plush', 'projet', '#8A4524', 'Lancer le test 1 et trouver une créa gagnante'], ['Contenu', 'contenu', '#1E9E8B', '2 vidéos organiques par jour'], ['Pizza Hut', 'job', '#E4573D', null], ['Perso', 'perso', '#A96BD6', null]];
  for (const [i, [name, kind, color, goal]] of P.entries()) await ins('projects', { name, kind, color, goal, position: i });
  const SU = [['Maths', '#5B6CF0'], ['Français', '#C2783F'], ['Néerlandais', '#D99A22'], ['Anglais', '#D0533F'], ['Chimie', '#1E9E8B'], ['Physique', '#3A9BD5'], ['Histoire', '#A96BD6']];
  for (const [i, [name, color]] of SU.entries()) await ins('subjects', { name, color, position: i });
  const pid = n => S.projects.find(p => p.name === n)?.id || null;
  const M = [['Commandes Plush', '', 32, 'sum', 'up', true, 'Plush'], ['Vues organiques', 'vues', null, 'sum', 'up', true, 'Contenu'], ['Dépense pub', '€', null, 'sum', 'down', false, 'Plush'], ['Chiffre d’affaires Plush', '$', null, 'sum', 'up', false, 'Plush']];
  for (const [i, [label, unit, goal, agg, direction, pinned, p]] of M.entries()) await ins('mdefs', { label, unit, goal, agg, direction, pinned, project_id: pid(p), position: i });
  await ins('messages', { author: 'claude', kind: 'brief', body: 'Bienvenue dans ton QG. Commence par ton horaire de cours et tes devoirs de la semaine. Dès que tu me branches (Réglages, puis « Brancher Claude »), je lis tout et je te prépare tes journées ici.' });
}

// ---------- connexion ----------
function loginView(msg = '') {
  root.innerHTML = `<div class="login"><form class="card" id="login"><div class="orb" style="width:84px;height:84px;margin:0 auto 6px"></div><h1 style="font-size:32px">QG</h1><p class="mute" style="font-weight:650">Connecte-toi pour ouvrir ton QG.</p>
  <input class="inp" type="email" id="email" autocomplete="email" placeholder="Email" required><input class="inp" type="password" id="pw" autocomplete="current-password" placeholder="Mot de passe" required>
  <button class="pb" type="submit">${ic('arrow', 15, 2.4)}Entrer</button><p id="lerr" style="font-size:12.5px;font-weight:700;color:var(--bad);min-height:18px">${esc(msg)}</p></form></div>`;
  $('#login').addEventListener('submit', async e => {
    e.preventDefault(); const b = e.target.querySelector('button'); b.disabled = true; $('#lerr').textContent = '';
    const { error } = await window.sbc.auth.signInWithPassword({ email: $('#email').value.trim(), password: $('#pw').value });
    if (error) { $('#lerr').textContent = error.message === 'Invalid login credentials' ? 'Email ou mot de passe incorrect.' : error.message; b.disabled = false; return; }
    boot();
  });
}
async function boot() {
  const { data } = await window.sbc.auth.getSession();
  if (!data.session) return loginView();
  S.user = data.session.user;
  root.innerHTML = `<div class="login"><div class="orb" style="width:64px;height:64px"></div></div>`;
  try { await loadAll(); await firstRun(); } catch (err) { root.innerHTML = `<div class="login"><div class="card"><h1 style="font-size:24px">Ta base ne répond pas</h1><p class="mute" style="font-weight:650">${esc(errMsg(err))}</p><p class="mute" style="font-size:12.5px">Vérifie que le fichier schema.sql a bien été lancé dans Supabase, puis recharge la page.</p></div></div>`; return; }
  applyTheme(); realtime(); render(); SSm.autoSync();
}
if (!CONFIG.url || !CONFIG.key) {
  root.innerHTML = `<div class="login"><div class="card"><div class="orb" style="width:64px;height:64px;margin:0 auto"></div><h1 style="font-size:26px">QG</h1><p class="mute" style="font-weight:650">Il manque l’adresse de ta base Supabase dans config.js.</p></div></div>`;
} else {
  window.sbc = initDb(CONFIG.url, CONFIG.key);
  window.sbc.auth.onAuthStateChange(ev => { if (ev === 'SIGNED_OUT') { S.user = null; loginView(); } });
  boot();
}
