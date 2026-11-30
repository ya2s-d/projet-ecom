// QG · relais Smartschool.
// Le navigateur ne peut pas lire l'agenda Smartschool directement (Smartschool ne l'autorise pas).
// Ce relais le fait à sa place :
//   1. il vérifie ta session QG (le jeton envoyé par l'appli) ;
//   2. il lit TON lien d'agenda dans tes réglages Supabase, avec ta session (personne d'autre n'y a accès) ;
//   3. il télécharge l'agenda et le renvoie tel quel. Rien n'est gardé ici.
// Le lien n'est jamais écrit dans le code ni dans l'adresse de la requête.
const SUPABASE = 'https://jrfcbhvsbdpbvxkvipjj.supabase.co';
const KEY = 'sb_publishable_OIH20h_LbzH2BPBVy_fUBQ_oti7Tfj8'; // clé publique (la même que dans l'appli)
const ICS = /^https:\/\/[a-z0-9-]+\.smartschool\.be\/planner\/sync\/ics\/[0-9a-f-]{20,}\/[0-9a-f-]{20,}\/?$/i;

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const fail = (code, error) => res.status(code).json({ error });
  if (req.method !== 'POST') return fail(405, 'Méthode non autorisée');
  const auth = String(req.headers.authorization || '');
  if (!/^Bearer [\w-]+\.[\w-]+\.[\w-]+$/.test(auth)) return fail(401, 'Reconnecte-toi au QG');
  try {
    const r = await fetch(`${SUPABASE}/rest/v1/settings?select=smartschool_ics`, { headers: { apikey: KEY, Authorization: auth }, signal: AbortSignal.timeout(10000) });
    if (r.status === 401 || r.status === 403) return fail(401, 'Session expirée : reconnecte-toi');
    if (!r.ok) return fail(502, r.status === 400 ? 'Ta base n’a pas encore la mise à jour Smartschool' : `Supabase a répondu ${r.status}`);
    const rows = await r.json();
    const url = String((rows[0] && rows[0].smartschool_ics) || '').trim();
    if (!url) return fail(404, 'Aucun lien Smartschool dans tes réglages');
    if (!ICS.test(url)) return fail(400, 'Ce lien n’est pas un lien d’agenda Smartschool');
    const s = await fetch(url, { headers: { Accept: 'text/calendar', 'User-Agent': 'QG-agenda/1.0' }, redirect: 'error', signal: AbortSignal.timeout(15000) });
    if (!s.ok) return fail(502, s.status === 404 || s.status === 403 ? 'Smartschool refuse ce lien : recopie-le depuis ton Planner' : `Smartschool a répondu ${s.status}`);
    const text = await s.text();
    if (!text.includes('BEGIN:VCALENDAR')) return fail(502, 'Smartschool a renvoyé autre chose qu’un agenda');
    res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
    return res.status(200).send(text);
  } catch (e) {
    return fail(504, e && e.name === 'TimeoutError' ? 'Smartschool ne répond pas, réessaie dans un instant' : 'Smartschool injoignable');
  }
};
