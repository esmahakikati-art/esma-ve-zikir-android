/* Birlikte Zikir sunucusu (Cloudflare Worker + D1).
   Uygulama: esma-zikir/js/birlikte.js. Hesap yok; cihaz kimliği yalnızca SHA-256 özetiyle saklanır.
   POST /g                 {z,target,title,ends,did,lang} -> {code,key,group}
   GET  /g/:code?did=      -> grup (+ mine: bu cihazın katkısı)
   POST /g/:code/add       {did,n}  n: -100..1000 (geri alma için eksi olabilir, katkı 0'ın altına inmez)
   POST /g/:code/close     {key}    yalnızca başlatan cihaz
   GET  /k/:code           davet sayfası (paylaşılan bağlantı) */
const Z = ['salavat', 'istigfar', 'tevhid', 'subhan', 'hamd', 'tekbir'];
const ZN = {
  salavat: { tr: 'Salavât', en: 'Salawat', ar: 'الصلاة على النبي' }, istigfar: { tr: 'Estağfirullah', en: 'Astaghfirullah', ar: 'أستغفر الله' },
  tevhid: { tr: 'Lâ ilâhe illallah', en: 'La ilaha illallah', ar: 'لا إله إلا الله' }, subhan: { tr: 'Sübhânallah', en: 'SubhanAllah', ar: 'سبحان الله' },
  hamd: { tr: 'Elhamdülillah', en: 'Alhamdulillah', ar: 'الحمد لله' }, tekbir: { tr: 'Allâhu Ekber', en: 'Allahu Akbar', ar: 'الله أكبر' } };
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const MAX_TOTAL = 100000000, NEW_PER_DEVICE = 10, NEW_PER_IP = 40;
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET,POST,OPTIONS', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400' };
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...CORS } });
const err = (e, s) => json({ error: e }, s);
const today = () => new Date().toISOString().slice(0, 10);
async function sha(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
const rnd = (n, a = ABC) => { const b = crypto.getRandomValues(new Uint8Array(n)); return [...b].map(x => a[x % a.length]).join(''); };
/* niyet metni: kontrol karakterleri ve bağlantılar atılır, 60 harfe kısaltılır */
function clean(t) {
  return String(t || '').replace(/[\u0000-\u001f\u007f​-‏‪-‮⁦-⁩]/g, ' ')
    .replace(/(https?:\/\/|www\.)\S+/gi, '').replace(/\b\S+\.(com|net|org|io|me|ly|co|tr|xyz|app|link)\b\S*/gi, '')
    .replace(/\s+/g, ' ').trim().slice(0, 60);
}
/* bitişten sonra 1 gün tolerans: saat dilimi farkları için */
const ended = g => g.closed || (g.ends && g.ends < new Date(Date.now() - 864e5).toISOString().slice(0, 10));
const pub = (g, mine) => ({ code: g.code, z: g.z, target: g.target, title: g.title, total: g.total, people: g.people, created: g.created, ends: g.ends, closed: ended(g) ? 1 : 0, ...(mine != null ? { mine } : {}) });
async function limit(env, k, max) {
  const d = today(), r = await env.DB.prepare('SELECT day,n FROM rl WHERE k=?').bind(k).first();
  const n = r && r.day === d ? r.n : 0; if (n >= max) return false;
  await env.DB.prepare('INSERT INTO rl(k,day,n) VALUES(?,?,1) ON CONFLICT(k) DO UPDATE SET day=excluded.day, n=CASE WHEN rl.day=excluded.day THEN rl.n+1 ELSE 1 END').bind(k, d).run();
  return true;
}
const getG = (env, code) => env.DB.prepare('SELECT * FROM g WHERE code=?').bind(code).first();

async function create(req, env) {
  const b = await req.json().catch(() => null); if (!b) return err('bad', 400);
  const z = Z.includes(b.z) ? b.z : null, target = Math.floor(Number(b.target)), did = String(b.did || '').slice(0, 64);
  if (!z || !(target >= 33 && target <= 1000000) || did.length < 8) return err('bad', 400);
  let ends = null; if (b.ends) { if (!/^\d{4}-\d{2}-\d{2}$/.test(b.ends)) return err('bad', 400); const dd = (Date.parse(b.ends) - Date.now()) / 864e5; if (!(dd > -2 && dd < 400)) return err('bad', 400); ends = b.ends; }
  const dh = await sha('d:' + did), ip = req.headers.get('cf-connecting-ip') || '';
  if (!(await limit(env, 'nd:' + dh, NEW_PER_DEVICE)) || (ip && !(await limit(env, 'ni:' + (await sha('i:' + ip)), NEW_PER_IP)))) return err('rate', 429);
  const key = rnd(24, ABC + 'abcdefghijkmnpqrstuvwxyz'), keyh = await sha('k:' + key), lang = ['tr', 'en', 'ar'].includes(b.lang) ? b.lang : 'tr';
  for (let i = 0; i < 6; i++) {
    const code = rnd(6);
    try {
      await env.DB.prepare('INSERT INTO g(code,z,target,title,created,ends,keyh,lang) VALUES(?,?,?,?,?,?,?,?)').bind(code, z, target, clean(b.title), new Date().toISOString(), ends, keyh, lang).run();
      return json({ code, key, group: pub(await getG(env, code), 0) }, 201);
    } catch (e) { if (!/UNIQUE|constraint/i.test(String(e))) throw e; }
  }
  return err('busy', 503);
}
async function add(req, env, code) {
  const b = await req.json().catch(() => null); if (!b) return err('bad', 400);
  const n = Math.trunc(Number(b.n)), did = String(b.did || '').slice(0, 64);
  if (!n || n < -100 || n > 1000 || did.length < 8) return err('bad', 400);
  const g = await getG(env, code); if (!g) return err('not found', 404); if (ended(g)) return err('closed', 410);
  const dh = await sha('d:' + did), row = await env.DB.prepare('SELECT n FROM c WHERE code=? AND did=?').bind(code, dh).first();
  const was = row ? row.n : 0, now = Math.max(0, was + n), delta = Math.min(now - was, MAX_TOTAL - g.total);
  if (delta) {
    await env.DB.batch([
      env.DB.prepare('INSERT INTO c(code,did,n) VALUES(?,?,?) ON CONFLICT(code,did) DO UPDATE SET n=MAX(0,c.n+?)').bind(code, dh, was + delta, delta),
      env.DB.prepare('UPDATE g SET total=MAX(0,total+?), people=people+? WHERE code=?').bind(delta, !row && delta > 0 ? 1 : 0, code)]);
  }
  return json(pub(await getG(env, code), was + delta));
}
async function close(req, env, code) {
  const b = await req.json().catch(() => null), g = await getG(env, code); if (!g) return err('not found', 404);
  if (!b || !b.key || (await sha('k:' + b.key)) !== g.keyh) return err('forbidden', 403);
  await env.DB.prepare('UPDATE g SET closed=1 WHERE code=?').bind(code).run();
  return json(pub(await getG(env, code)));
}
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const PT = {
  tr: { t: 'Birlikte Zikir', inv: 'Bu Birlikte Zikir’e sen de katıl', goal: 'ortak hedef', ppl: 'kişi', code: 'Katılım kodu', how: 'Esmâ ve Zikir uygulamasında “Birlikte Zikir › Kodla katıl” bölümüne bu kodu yaz.', open: 'Uygulamada aç', get: 'Uygulamayı indir', done: 'Hedefe ulaşıldı. Allah kabul etsin.', ended: 'Bu Birlikte Zikir sona erdi.', nf: 'Bu kodla bir Birlikte Zikir bulunamadı.' },
  en: { t: 'Dhikr Together', inv: 'Join this Dhikr Together', goal: 'shared goal', ppl: 'people', code: 'Join code', how: 'In the Esma & Dhikr app, go to “Dhikr Together › Join with code” and enter this code.', open: 'Open in the app', get: 'Get the app', done: 'The goal is reached. May Allah accept it.', ended: 'This Dhikr Together has ended.', nf: 'No Dhikr Together found with this code.' },
  ar: { t: 'ذكر جماعي', inv: 'انضم إلى هذا الذكر الجماعي', goal: 'الهدف المشترك', ppl: 'مشارك', code: 'رمز الانضمام', how: 'في تطبيق الأسماء والذكر افتح «ذكر جماعي › انضم برمز» واكتب هذا الرمز.', open: 'افتح في التطبيق', get: 'حمّل التطبيق', done: 'تحقّق الهدف. تقبّل الله.', ended: 'انتهى هذا الذكر الجماعي.', nf: 'لا يوجد ذكر جماعي بهذا الرمز.' } };
async function page(req, env, code) {
  const al = (req.headers.get('accept-language') || '').slice(0, 2).toLowerCase(), g = await getG(env, code);
  const L = PT[al] ? al : g && PT[g.lang] ? g.lang : 'en', T = PT[L], nf = n => Number(n).toLocaleString(L === 'ar' ? 'ar-u-nu-latn' : L);
  const store = [env.APPSTORE_URL && `<a class="b" href="${esc(env.APPSTORE_URL)}">App Store</a>`, env.PLAY_URL && `<a class="b" href="${esc(env.PLAY_URL)}">Google Play</a>`].filter(Boolean).join('');
  let body;
  if (!g) body = `<p>${T.nf}</p>`;
  else {
    const pct = Math.min(100, g.total / g.target * 100), done = g.total >= g.target;
    body = `<div class="tag">${T.inv}</div>${g.title ? `<h1>${esc(g.title)}</h1>` : ''}<div class="z">${esc(ZN[g.z][L])}</div>
      <div class="n">${nf(g.total)}</div><div class="s">${T.goal} ${nf(g.target)} · ${nf(g.people)} ${T.ppl}</div><div class="bar"><i style="width:${pct}%"></i></div>
      ${ended(g) ? `<p>${T.ended}</p>` : done ? `<p>${T.done}</p>` : ''}
      <div class="tag" style="margin-top:26px">${T.code}</div><div class="code">${g.code}</div><p class="s">${T.how}</p>
      <a class="b on" href="esmazikir://bz/${g.code}">${T.open}</a>${store}`;
  }
  const html = `<!doctype html><html lang="${L}" dir="${L === 'ar' ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${T.t}</title>
<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:radial-gradient(120% 60% at 50% 0%,#0F3A2D,#0C1D15 65%);color:#F4EAD2;font:16px/1.5 -apple-system,system-ui,sans-serif}
main{max-width:420px;width:100%;padding:32px 24px;text-align:center}.tag{color:#D9B46A;letter-spacing:.18em;text-transform:uppercase;font-size:12px}h1{font:600 28px/1.2 Georgia,serif;margin:10px 0 4px}
.z{color:#EBCB86;font-size:18px}.n{font:600 48px/1.1 Georgia,serif;color:#EBCB86;margin-top:18px}.s{color:#cfc3a8;font-size:14px}.bar{height:6px;border-radius:6px;background:rgba(255,255,255,.08);margin:14px 0}.bar i{display:block;height:100%;border-radius:6px;background:linear-gradient(90deg,#F6E2A8,#C9A04A)}
.code{font:600 34px/1.2 ui-monospace,Menlo,monospace;letter-spacing:.2em;color:#F6E2A8;margin:6px 0}.b{display:block;margin:12px auto 0;padding:14px;border-radius:14px;border:1px solid rgba(217,180,106,.5);color:#F4EAD2;text-decoration:none}.b.on{background:linear-gradient(135deg,#F6E2A8,#C9A04A);color:#1d1606;border:0;font-weight:600}</style></head>
<body><main><div class="tag" style="opacity:.8">${T.t}</div>${body}</main></body></html>`;
  return new Response(html, { status: g ? 200 : 404, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex', 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; img-src data:", 'referrer-policy': 'no-referrer' } });
}

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    const u = new URL(req.url), p = u.pathname.split('/').filter(Boolean), code = (p[1] || '').toUpperCase();
    try {
      if (p[0] === 'g' && p.length === 1 && req.method === 'POST') return await create(req, env);
      if (p[0] === 'g' && /^[A-Z0-9]{6}$/.test(code)) {
        if (p.length === 2 && req.method === 'GET') {
          const g = await getG(env, code); if (!g) return err('not found', 404);
          const did = u.searchParams.get('did'); let mine;
          if (did) { const r = await env.DB.prepare('SELECT n FROM c WHERE code=? AND did=?').bind(code, await sha('d:' + did.slice(0, 64))).first(); mine = r ? r.n : 0; }
          return json(pub(g, mine));
        }
        if (p[2] === 'add' && req.method === 'POST') return await add(req, env, code);
        if (p[2] === 'close' && req.method === 'POST') return await close(req, env, code);
      }
      if (p[0] === 'k' && /^[A-Z0-9]{6}$/.test(code) && req.method === 'GET') return await page(req, env, code);
      if (!p.length) return new Response('Birlikte Zikir', { headers: CORS });
      return err('not found', 404);
    } catch (e) { console.error(e); return err('server', 500); }
  }
};
