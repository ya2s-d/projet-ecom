// QG : état, base de données (Supabase), dates, icônes, graphiques, fenêtres de saisie.
export const $ = (q, el = document) => el.querySelector(q);
export const $$ = (q, el = document) => [...el.querySelectorAll(q)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const num = v => (v === null || v === undefined || v === '' ? null : Number(v));
export const fmtN = (v, d = 0) => v === null || v === undefined || isNaN(v) ? '—' : Number(v).toLocaleString('fr-BE', { minimumFractionDigits: d, maximumFractionDigits: d });

// ---------- dates (heure locale de l'appareil) ----------
export const pad = n => String(n).padStart(2, '0');
export const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseD = s => { const [y, m, d] = s.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
export const today = () => iso(new Date());
export const addDays = (s, n) => { const d = parseD(s); d.setDate(d.getDate() + n); return iso(d); };
export const diffDays = (a, b) => Math.round((parseD(b) - parseD(a)) / 864e5);
export const weekday = s => ((parseD(s).getDay() + 6) % 7) + 1;           // 1 = lundi
export const monday = s => addDays(s, 1 - weekday(s));
const F = o => new Intl.DateTimeFormat('fr-BE', o);
export const fmtDay = s => F({ weekday: 'short', day: 'numeric', month: 'short' }).format(parseD(s));
export const fmtShort = s => F({ day: 'numeric', month: 'short' }).format(parseD(s));
export const fmtLong = s => F({ weekday: 'long', day: 'numeric', month: 'long' }).format(parseD(s));
export const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
export const hm = t => (t ? t.slice(0, 5) : '');
export const toH = t => { if (!t) return null; const [h, m] = t.split(':').map(Number); return h + m / 60; };
export const fromH = h => `${pad(Math.floor(h))}:${pad(Math.round((h % 1) * 60))}`;
export const nowH = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
export function weekNo(s) { const d = parseD(s); d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7)); const w1 = new Date(d.getFullYear(), 0, 4); return 1 + Math.round(((d - w1) / 864e5 - 3 + ((w1.getDay() + 6) % 7)) / 7); }
export function relDay(s) {
  if (!s) return '';
  const n = diffDays(today(), s);
  if (n === 0) return 'aujourd’hui'; if (n === 1) return 'demain'; if (n === -1) return 'hier';
  if (n > 1 && n < 7) return F({ weekday: 'long' }).format(parseD(s));
  return fmtDay(s);
}
export const dur = min => { min = Math.round(min || 0); const h = Math.floor(min / 60), m = min % 60; return h ? `${h} h${m ? ' ' + pad(m) : ''}` : `${m} min`; };

// ---------- état ----------
export const S = { user: null, settings: null, projects: [], subjects: [], tasks: [], grades: [], blocks: [], mdefs: [], mvals: [], goals: [], thoughts: [], products: [], focus: [], messages: [] };
export const T = { projects: 'projects', subjects: 'subjects', tasks: 'tasks', grades: 'grades', blocks: 'schedule_blocks', mdefs: 'metric_defs', mvals: 'metric_values', goals: 'goals', thoughts: 'thoughts', products: 'products', focus: 'focus_sessions', messages: 'messages' };
export let sb = null;
export function initDb(url, key) { sb = window.supabase.createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true } }); return sb; }
const subs = new Set();
export const onChange = f => subs.add(f);
let pend = false;
export const emit = () => { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; subs.forEach(f => f()); }); };
const putLocal = (k, row) => { const a = S[k], i = a.findIndex(r => r.id === row.id); if (i >= 0) a[i] = row; else a.push(row); };
export const errMsg = e => (e && e.message ? e.message : 'Erreur inconnue');

export async function loadAll() {
  await Promise.all(Object.entries(T).map(async ([k, t]) => {
    const { data, error } = await sb.from(t).select('*');
    if (error) throw error;
    S[k] = data || [];
  }));
  const { data } = await sb.from('settings').select('*').maybeSingle();
  S.settings = data;
}
export function realtime() {
  const keyOf = Object.fromEntries(Object.entries(T).map(([k, t]) => [t, k]));
  sb.channel('qg').on('postgres_changes', { event: '*', schema: 'public' }, p => {
    if (p.table === 'settings') { if (p.new && p.new.user_id) S.settings = p.new; emit(); return; }
    const k = keyOf[p.table]; if (!k) return;
    if (p.eventType === 'DELETE') S[k] = S[k].filter(r => r.id !== p.old.id); else putLocal(k, p.new);
    emit();
  }).subscribe();
}
export async function ins(k, row) {
  const { data, error } = await sb.from(T[k]).insert(row).select().single();
  if (error) { toast('Pas enregistré : ' + errMsg(error)); throw error; }
  putLocal(k, data); emit(); return data;
}
export async function upd(k, id, patch) {
  const a = S[k], i = a.findIndex(r => r.id === id), prev = a[i];
  if (i >= 0) { a[i] = { ...prev, ...patch }; emit(); }
  const { data, error } = await sb.from(T[k]).update(patch).eq('id', id).select().single();
  if (error) { if (i >= 0) { a[i] = prev; emit(); } toast('Pas enregistré : ' + errMsg(error)); throw error; }
  putLocal(k, data); emit(); return data;
}
export async function del(k, id) {
  const prev = S[k]; S[k] = prev.filter(r => r.id !== id); emit();
  const { error } = await sb.from(T[k]).delete().eq('id', id);
  if (error) { S[k] = prev; emit(); toast('Pas supprimé : ' + errMsg(error)); throw error; }
}
export async function setValue(metric_id, date, value) {
  const { data, error } = await sb.from('metric_values').upsert({ metric_id, date, value }, { onConflict: 'metric_id,date' }).select().single();
  if (error) { toast('Pas enregistré : ' + errMsg(error)); throw error; }
  putLocal('mvals', data); emit(); return data;
}
export async function saveSettings(patch) {
  const row = { ...(S.settings || {}), ...patch, user_id: S.user.id };
  delete row.created_at; delete row.updated_at;
  const { data, error } = await sb.from('settings').upsert(row).select().single();
  if (error) { toast('Pas enregistré : ' + errMsg(error)); throw error; }
  S.settings = data; emit(); return data;
}

// ---------- petits éléments ----------
let tt;
export function toast(msg) {
  document.querySelector('.toast')?.remove();
  const el = document.createElement('div'); el.className = 'toast'; el.textContent = msg; document.body.append(el);
  clearTimeout(tt); tt = setTimeout(() => el.remove(), 2600);
}
const I = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', check: '<path d="M20 6 9 17l-5-5"/>',
  tasks: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m7 10 2 2 4-4M7 16h10"/>', folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>', chart: '<path d="M5 20V11M11 20V5M17 20v-6M3 20h18"/>',
  box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>', target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>', stats: '<path d="M3 3v18h18"/><path d="m7 14 4-4 3 3 5-6"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
  send: '<path d="M12 19V5M5 12l7-7 7 7"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>', spark: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/>',
  rocket: '<path d="M5 15c-1.5 1-2 4-2 6 2 0 5-.5 6-2M9 15l-3-3c1-4 4-8 10-9 0 6-4 9-8 10z"/><circle cx="14.5" cy="9.5" r="1.5"/>', arrow: '<path d="M7 17 17 7M8 7h9v9"/>',
  dots: '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>', chevL: '<path d="m15 18-6-6 6-6"/>', chevR: '<path d="m9 18 6-6-6-6"/>',
  bag: '<path d="M5 8h14l-1 13H6z"/><path d="M9 8a3 3 0 0 1 6 0"/>', book: '<path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-6a3 3 0 0 0-3 3M20 4v14h-7"/>',
  pizza: '<path d="M12 21 3 6a14 14 0 0 1 18 0z"/><circle cx="10" cy="10" r="1"/><circle cx="14" cy="12" r="1"/>', video: '<rect x="3" y="6" width="13" height="12" rx="3"/><path d="m16 10 5-3v10l-5-3"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>', flame: '<path d="M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-4 5-4 7-1-1-2-2-2-4-2 2-3 5-3 9 0 4 3 7 7 7z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  wallet: '<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M16 13h2M3 10h18"/>', camera: '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.5"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0"/>', flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>', capi: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5M22 9v6"/>',
  play: '<path d="M7 4v16l13-8z"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>', pin: '<path d="M12 17v5M5 17h14l-2-4V5H7v8z"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  link: '<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>', logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
};
export const ic = (n, s = 17, w = 1.9) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n] || ''}</svg>`;

// ---------- graphiques (couleurs tirées du thème) ----------
export function gauge(v, w = 210, r2 = 92, r1 = 70, n = 44) {
  const cx = w / 2, cy = r2 + 8; let s = '';
  for (let i = 0; i < n; i++) {
    const f = i / (n - 1), a = Math.PI * (1 - f), on = f <= v / 100 && v > 0;
    s += `<line x1="${(cx + r1 * Math.cos(a)).toFixed(1)}" y1="${(cy - r1 * Math.sin(a)).toFixed(1)}" x2="${(cx + r2 * Math.cos(a)).toFixed(1)}" y2="${(cy - r2 * Math.sin(a)).toFixed(1)}" style="stroke:${on ? 'var(--brand)' : 'var(--line2)'}" stroke-opacity="${on ? (.35 + .65 * f).toFixed(2) : 1}" stroke-width="4.6" stroke-linecap="round"/>`;
  }
  return `<svg width="${w}" height="${cy + 4}" viewBox="0 0 ${w} ${cy + 4}" style="max-width:100%">${s}</svg>`;
}
let gid = 0;
export function spark(d, w = 160, h = 44) {
  if (!d.length || d.every(v => v === null)) return `<svg width="100%" height="${h}"></svg>`;
  const vals = d.map(v => v ?? 0), mx = Math.max(...vals), mn = Math.min(...vals), x = i => (d.length === 1 ? w : i / (d.length - 1) * w), y = v => h - 4 - (v - mn) / ((mx - mn) || 1) * (h - 10);
  const p = vals.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(''), id = 'sg' + (++gid);
  return `<svg width="100%" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--brand);stop-opacity:.28"/><stop offset="1" style="stop-color:var(--brand);stop-opacity:0"/></linearGradient></defs><path d="${p}L${w} ${h}L0 ${h}Z" fill="url(#${id})"/><path d="${p}" fill="none" style="stroke:var(--brand)" stroke-width="2.2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`;
}
export function bars(d, labels, w = 470, h = 230, hi = -1) {
  const n = d.length, bw = w / n * .58, mx = Math.max(1, ...d);
  return `<svg width="100%" viewBox="0 0 ${w} ${h + 24}">${d.map((v, i) => {
    const x = i * w / n + (w / n - bw) / 2, bh = Math.max(4, v / mx * (h - 28)), on = i === hi;
    return `<rect x="${x.toFixed(1)}" y="${(h - bh).toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="${(bw / 2).toFixed(1)}" style="fill:${on ? 'var(--brand)' : 'var(--line2)'}"/>${on ? `<rect x="${(x + bw / 2 - 16).toFixed(1)}" y="${(h - bh - 28).toFixed(1)}" width="32" height="20" rx="10" style="fill:var(--ink)"/><text x="${(x + bw / 2).toFixed(1)}" y="${(h - bh - 14).toFixed(1)}" text-anchor="middle" style="font:700 11px Manrope;fill:var(--bg)">${v}</text>` : ''}<text x="${(x + bw / 2).toFixed(1)}" y="${h + 16}" text-anchor="middle" style="font:500 9.5px Mono;fill:var(--mute)">${labels[i]}</text>`;
  }).join('')}</svg>`;
}
export function line(d, w = 260, h = 200) {
  const mx = Math.max(.1, ...d) * 1.15, x = i => 12 + i / Math.max(1, d.length - 1) * (w - 24), y = v => h - 14 - v / mx * (h - 30);
  let p = ''; d.forEach((v, i) => { if (!i) { p = `M${x(0)} ${y(v)}`; return; } const x0 = x(i - 1), x1 = x(i); p += `C${(x0 + x1) / 2} ${y(d[i - 1])},${(x0 + x1) / 2} ${y(v)},${x1} ${y(v)}`; });
  let g = ''; for (let k = 0; k < 4; k++) g += `<line x1="0" x2="${w}" y1="${16 + k * (h - 30) / 3}" y2="${16 + k * (h - 30) / 3}" style="stroke:var(--line)" stroke-dasharray="3 4"/>`;
  const id = 'lg' + (++gid);
  return `<svg width="100%" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--brand);stop-opacity:.32"/><stop offset="1" style="stop-color:var(--brand);stop-opacity:0"/></linearGradient></defs>${g}<path d="${p}L${x(d.length - 1)} ${h}L${x(0)} ${h}Z" fill="url(#${id})"/><path d="${p}" fill="none" style="stroke:var(--brand)" stroke-width="2.4"/><circle cx="${x(d.length - 1)}" cy="${y(d[d.length - 1])}" r="5" style="fill:var(--brand);stroke:var(--bg)" stroke-width="3"/></svg>`;
}
export function ring(v, c, s = 40) {
  const r = s / 2 - 5, L = 2 * Math.PI * r, val = Math.max(0, Math.min(100, Math.round(v)));
  return `<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}"><circle cx="${s / 2}" cy="${s / 2}" r="${r}" fill="none" style="stroke:var(--line)" stroke-width="5"/><circle cx="${s / 2}" cy="${s / 2}" r="${r}" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${L * val / 100} ${L}" transform="rotate(-90 ${s / 2} ${s / 2})"/><text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle" style="font:700 10.5px Manrope;fill:var(--ink)">${val}%</text></svg>`;
}

// ---------- fenêtre de saisie générique ----------
// fields : [{k, label, type: text|textarea|number|date|time|select|chips|toggle|url, options, req, placeholder, show(vals)}]
export function openForm({ title, fields, values = {}, onSave, onDelete, submit = 'Enregistrer', extra = '' }) {
  const vals = { ...values };
  const ov = document.createElement('div'); ov.className = 'ov';
  const opts = f => (typeof f.options === 'function' ? f.options(vals) : f.options) || [];
  const field = f => {
    if (f.show && !f.show(vals)) return '';
    const v = vals[f.k] ?? '', id = 'f_' + f.k;
    let input;
    if (f.type === 'textarea') input = `<textarea id="${id}" class="inp" rows="3" placeholder="${esc(f.placeholder || '')}">${esc(v)}</textarea>`;
    else if (f.type === 'chips') input = `<div class="chips" data-k="${f.k}">${opts(f).map(([o, l, c]) => `<button type="button" data-v="${esc(o)}" class="${String(v) === String(o) ? 'on' : ''}">${c ? `<span class="pd" style="background:${esc(c)}"></span>` : ''}${esc(l)}</button>`).join('')}</div>`;
    else if (f.type === 'select') input = `<select id="${id}" class="inp"><option value="">—</option>${opts(f).map(([o, l]) => `<option value="${esc(o)}"${String(v) === String(o) ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
    else if (f.type === 'toggle') input = `<div class="chips" data-k="${f.k}"><button type="button" data-v="true" class="${v === true ? 'on' : ''}">Oui</button><button type="button" data-v="false" class="${v !== true ? 'on' : ''}">Non</button></div>`;
    else input = `<input id="${id}" class="inp" type="${f.type === 'number' ? 'number' : f.type || 'text'}" ${f.type === 'number' ? 'step="any" inputmode="decimal"' : ''} value="${esc(v)}" placeholder="${esc(f.placeholder || '')}" ${f.req ? 'required' : ''}>`;
    return `<div class="fld"${f.half ? ' data-half="1"' : ''}><label for="${id}">${esc(f.label)}</label>${input}</div>`;
  };
  const read = () => {
    for (const f of fields) {
      const el = ov.querySelector('#f_' + f.k);
      if (el) vals[f.k] = el.value;
    }
  };
  const draw = (focus) => {
    const parts = []; let half = [];
    for (const f of fields) { const h = field(f); if (!h) continue; if (f.half) { half.push(h); if (half.length === 2) { parts.push(`<div class="two">${half.join('')}</div>`); half = []; } } else { if (half.length) { parts.push(`<div class="two">${half.join('')}</div>`); half = []; } parts.push(h); } }
    if (half.length) parts.push(`<div class="two">${half.join('')}<div></div></div>`);
    ov.innerHTML = `<form class="sheet" novalidate><div class="row"><h2 class="grow">${esc(title)}</h2><button type="button" class="ib sm" data-x aria-label="Fermer">${ic('x', 15)}</button></div>${parts.join('')}${extra}
      <div class="acts">${onDelete ? `<button type="button" class="danger" data-del>${ic('trash', 14)} Supprimer</button>` : ''}<span class="grow"></span><button type="submit" class="pb">${ic('check', 15, 2.4)}${esc(submit)}</button></div></form>`;
    if (focus) ov.querySelector('.inp')?.focus();
  };
  const close = () => ov.remove();
  draw(true);
  ov.addEventListener('click', async e => {
    if (e.target === ov || e.target.closest('[data-x]')) return close();
    const chip = e.target.closest('.chips button');
    if (chip) { read(); const k = chip.parentElement.dataset.k; let v = chip.dataset.v; vals[k] = v === 'true' ? true : v === 'false' ? false : v; draw(); return; }
    const d = e.target.closest('[data-del]');
    if (d) { if (!d.dataset.sure) { d.dataset.sure = 1; d.innerHTML = `${ic('trash', 14)} Confirmer la suppression`; return; } await onDelete(); close(); }
  });
  ov.addEventListener('submit', async e => {
    e.preventDefault(); read();
    for (const f of fields) if (f.req && (!f.show || f.show(vals)) && !String(vals[f.k] ?? '').trim()) { toast(`« ${f.label} » est obligatoire`); return; }
    const out = {};
    for (const f of fields) {
      if (f.show && !f.show(vals)) { out[f.k] = null; continue; }
      let v = vals[f.k];
      if (f.type === 'number') v = num(v);
      else if (f.type === 'toggle') v = v === true;
      else if (typeof v === 'string') { v = v.trim(); if (v === '') v = null; }
      out[f.k] = v;
    }
    const btn = ov.querySelector('[type=submit]'); btn.disabled = true;
    try { await onSave(out); close(); } catch { btn.disabled = false; }
  });
  document.body.append(ov);
}
