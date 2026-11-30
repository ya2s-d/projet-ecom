// QG · mise en route. S'ouvre au premier lancement (et depuis Réglages → « Refaire la mise en route »).
// 3 étapes, sans code ni IA : ton prénom → ton horaire de cours (Smartschool) → tes autres heures fixes.
import { S, esc, ic, hm, today, saveSettings, toast, emit } from './core.js';
import { SS, ssReady, ssOn, saveLink, summary } from './smartschool.js';
import { blockForm } from './views.js';

const DAYS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
const KEY = 'qg_onb';
export const ONB = { on: false, step: 1, name: '', link: '', relink: false };
const mark = v => { try { if (v) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY); } catch { /* rien */ } };
export const onbPending = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };

export function startOnboarding() {
  Object.assign(ONB, { on: true, step: 1, name: S.settings?.display_name || '', link: '', relink: false });
  mark(true); emit();
}
// garde ce que tu tapes si l'écran se redessine
document.addEventListener('input', e => { const k = e.target?.dataset?.onb; if (k) ONB[k] = e.target.value; });

export function onbView() {
  const n = ONB.step, nm = S.settings?.display_name || ONB.name;
  const nav = (back, act, label) => `<div class="row gap8 onb-nav">${back ? `<button class="gb" data-act="onb-back">${ic('chevL', 14)}Retour</button>` : ''}<span class="grow"></span><button class="pb" data-act="${act}">${label}${ic('chevR', 14, 2.4)}</button></div>`;
  let body = '';
  if (n === 1) body = `<div class="orb" style="width:72px;height:72px;margin:4px auto 6px"></div>
    <h1>Bienvenue dans ton QG</h1>
    <p class="mute onb-p">Ta journée, tes cours et tes projets au même endroit. On le met en place en une minute.</p>
    <div class="fld"><label for="onb_name">Comment tu t’appelles ?</label><input class="inp" id="onb_name" data-onb="name" value="${esc(ONB.name)}" placeholder="Ton prénom" autocomplete="given-name" enterkeyhint="next"></div>
    <p class="mono mute" style="font-size:10.5px">Tu pourras le changer dans Réglages.</p>
    ${nav(false, 'onb-name', 'Continuer')}`;
  if (n === 2) {
    const d = today(), nb = S.blocks.filter(b => b.source === 'smartschool' && b.subject_id && !b.all_day && b.date >= d).length;
    const up = S.tasks.filter(t => t.source === 'smartschool' && t.status !== 'done' && t.due_date && t.due_date >= d);
    const hid = (SS.info?.courses || []).filter(c => c.hidden).map(c => c.name);
    let box;
    if (!ssReady()) box = `<p class="onb-warn">Ta base n’a pas encore la mise à jour Smartschool. Tu peux passer cette étape et brancher Smartschool plus tard dans Réglages.</p>`;
    else if (ssOn() && !ONB.relink) box = `<div class="onb-ok">${ic(SS.busy ? 'clock' : SS.err ? 'bell' : 'check', 18, 2.6)}<div><b>${SS.busy ? 'Import en cours…' : SS.err ? 'Smartschool ne répond pas' : 'Horaire importé'}</b>
        <div class="mute">${SS.err ? esc(SS.err) : `${nb} cours à venir${up.length ? ' · ' + summary(up) : ''} · ${S.subjects.length} matières${SS.info?.myClass ? ' · classe ' + esc(SS.info.myClass) : ''}`}</div>
        ${hid.length && !SS.busy ? `<div class="mute" style="font-size:11.5px;margin-top:4px">Masqués, car ce sont les cours d’une autre option : ${esc(hid.join(', '))}. Modifiable dans Réglages.</div>` : ''}</div></div>
        <button class="lk" data-act="onb-relink">Changer le lien</button>`;
    else box = `<ol class="onb-ol"><li>Dans Smartschool, ouvre le <b>Planner</b>.</li><li>Clique sur <b>Synchroniser</b> et copie le lien iCal.</li><li>Colle-le ici.</li></ol>
        <div class="row gap8" style="flex-wrap:wrap"><input class="inp" style="flex:1;min-width:190px" id="onb_link" data-onb="link" value="${esc(ONB.link)}" type="url" inputmode="url" autocomplete="off" spellcheck="false" placeholder="https://…smartschool.be/planner/sync/ics/…"><button class="pb" data-act="onb-ss"${SS.busy ? ' disabled' : ''}>${SS.busy ? 'Import…' : 'Importer'}</button></div>
        <p class="mono mute" style="font-size:10.5px">Le lien reste dans ta base privée. Pas de Smartschool ? Passe : tu ajouteras tes cours à l’étape suivante.</p>`;
    body = `<h1>Ton horaire de cours${nm ? ', ' + esc(nm) : ''}</h1>
      <p class="mute onb-p">Importe-le une fois : tes cours, interros, devoirs et congés se rangent tout seuls, et se mettent à jour.</p>${box}
      ${nav(true, 'onb-next', ssOn() ? 'Continuer' : 'Passer')}`;
  }
  if (n === 3) {
    const wk = S.blocks.filter(b => b.weekday && !b.source).sort((a, b) => a.weekday - b.weekday || a.start_time.localeCompare(b.start_time));
    const kinds = [['job', 'Job', 'pizza'], ['sport', 'Sport', 'heart'], ['perso', 'Autre', 'plus']];
    if (!ssOn()) kinds.unshift(['cours', 'Cours', 'book']);
    body = `<h1>Tes autres heures fixes</h1>
      <p class="mute onb-p">Job, sport, activités : ajoute-les une fois, ils reviennent chaque semaine dans ton horaire.</p>
      <div class="row gap8" style="justify-content:center;flex-wrap:wrap">${kinds.map(([k, l, i]) => `<button class="gb" data-act="onb-block" data-kind="${k}">${ic(i, 14)}${l}</button>`).join('')}</div>
      <div class="onb-list">${wk.map(b => `<button class="row gap10" data-act="edit-block" data-id="${b.id}"><span class="pd" style="background:${esc(b.color || '#8A4524')}"></span><b class="grow">${esc(b.title)}</b><span class="mono mute">${DAYS[b.weekday - 1]} ${hm(b.start_time)}–${hm(b.end_time)}</span></button>`).join('') || '<p class="mute" style="font-size:12.5px;font-weight:650">Rien pour l’instant. Tu pourras aussi en ajouter plus tard dans Horaire.</p>'}</div>
      ${nav(true, 'onb-finish', 'C’est parti')}`;
  }
  return `<div class="login onb"><section class="card"><div class="onb-steps">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}<span class="mono mute">étape ${n} sur 3</span></div>${body}</section></div>`;
}

const PRESET = { job: ['18:00', '22:00'], sport: ['17:00', '18:30'], perso: ['', ''], cours: ['08:15', '09:05'] };
export async function onbAct(a, el) {
  document.activeElement?.blur?.();   // sinon l'écran attend que tu aies fini de taper pour changer d'étape
  if (a === 'onb-back') { ONB.step = Math.max(1, ONB.step - 1); return emit(); }
  if (a === 'onb-name') {
    const v = String(document.getElementById('onb_name')?.value ?? ONB.name).trim();
    if (!v) { toast('Écris ton prénom pour continuer'); return; }
    ONB.name = v;
    if (!S.settings || S.settings.display_name !== v) await saveSettings({ display_name: v });
    ONB.step = 2; return emit();
  }
  if (a === 'onb-ss') {
    const v = document.getElementById('onb_link')?.value ?? ONB.link; ONB.link = v || '';
    ONB.relink = false;
    if (!(await saveLink(v))) ONB.relink = ssOn();
    return emit();
  }
  if (a === 'onb-relink') { ONB.relink = true; ONB.link = ''; return emit(); }
  if (a === 'onb-next') { ONB.step = 3; return emit(); }
  if (a === 'onb-block') {
    const k = el.dataset.kind, [st, en] = PRESET[k] || ['', ''];
    return blockForm({}, { kind: k, rep: 'hebdo', weekday: k === 'job' ? 5 : 3, date: today(), start_time: st, end_time: en, title: k === 'sport' ? 'Sport' : '' });
  }
  if (a === 'onb-finish') {
    Object.assign(ONB, { on: false, step: 1, relink: false }); mark(false);
    location.hash = 'aujourdhui';
    toast(`Ton QG est prêt${S.settings?.display_name ? ', ' + S.settings.display_name : ''}`);
    return emit();
  }
}
