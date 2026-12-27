// Oyun kolu denetimlerinin ortak sürücüsü: www'yi taklit kolla açar, basar ve gezer (fare ve klavye yok). Gerçek kolla deneme değildir.
// WWW=başka klasör (bozma denemesi), KARE=ekran görüntüsü klasörü, BOY="1280x800 844x390" tek tek ölçü
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const WWW = process.env.WWW || path.join(__dirname, '..', '..', 'www'), D = { a: 0, b: 1, x: 2, y: 3, lb: 4, rb: 5, lt: 6, rt: 7, geri: 8, start: 9, yuk: 12, asa: 13, sol: 14, sag: 15 };
const SEC = 'button,[role=button],a[href],input[type=range],input[type=checkbox],select,.btn,[data-kol]';   // çekirdeğin gezdiği öğeler
const TUR = { html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', woff2: 'font/woff2', mp3: 'audio/mpeg', m4a: 'audio/mp4', wasm: 'application/wasm' };
const BOY = (process.env.BOY || '1280x800 844x390 390x844').split(' ').map((x) => x.split('x').map(Number));
// Mağaza sürümünün kabuğu yerine geçen taklit (hiçbir şey dışarı gitmez)
const KABUK = `window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: { InAppReview: { requestReview: async () => {} },
  NativePurchases: { getProducts: async () => ({ products: [{ priceString: '1,99 $' }] }), restorePurchases: async () => {}, getPurchases: async () => ({ purchases: [] }), purchaseProduct: async () => ({}) },
  LocalNotifications: { addListener() {}, cancel: async () => {}, schedule: async () => {}, checkPermissions: async () => ({ display: 'denied' }), requestPermissions: async () => ({ display: 'denied' }) } } };`;
let hata = 0; const h = (ok, m) => { console.log((ok ? 'tamam  ' : 'HATA   ') + m); if (!ok) hata++; return ok; };

async function tarayici() { const y = process.env.CHROMIUM || '/opt/pw-browsers/chromium'; return chromium.launch(fs.existsSync(y) ? { executablePath: y } : {}); }
async function ac(b, { boy = [1280, 800], dil = 'tr', kabuk = false, kol = true, koyu = false, bas = '', bekle = 1200 } = {}) {
  const c = await b.newContext({ viewport: { width: boy[0], height: boy[1] }, locale: dil === 'tr' ? 'tr-TR' : 'en-GB', colorScheme: koyu ? 'dark' : 'light' }), s = await c.newPage(); s.setDefaultTimeout(60000);
  s.ad = `${boy.join('x')} ${dil}${kabuk ? ' mağaza' : ''}${koyu ? ' koyu' : ''}: `; s.on('pageerror', (e) => h(false, s.ad + 'sayfa hatası ' + e.message));
  await c.route('**/*', (r) => { const u = new URL(r.request().url()); if (u.host !== 'localhost') return /^(data|blob):$/.test(u.protocol) ? r.continue() : r.abort(); const f = path.join(WWW, decodeURIComponent(u.pathname)); fs.existsSync(f) && fs.statSync(f).isFile() ? r.fulfill({ body: fs.readFileSync(f), contentType: TUR[f.split('.').pop()] || 'application/octet-stream' }) : r.fulfill({ status: 404, body: '' }); });
  // Saat elle ilerler (kare kare): yavaş makinede de aynı basış aynı sonucu verir, bekleme olmaz
  await s.addInitScript(() => { let T = 0; const q = new Map(); let no = 0; window.requestAnimationFrame = (f) => { q.set(++no, f); return no; }; window.cancelAnimationFrame = (n) => q.delete(n); performance.now = () => T; window.__kare = (n) => { for (let i = 0; i < n; i++) { T += 16.667; const l = [...q.values()]; q.clear(); for (const f of l) f(T); } }; });
  await s.addInitScript(({ kol, kabuk, bas }) => { if (kol && window === top) { window.__kol = { connected: true, id: 'deneme', index: 0, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; } Object.defineProperty(navigator, 'getGamepads', { value: () => (top.__kol ? [top.__kol] : []) }); if (kabuk) (0, eval)(kabuk); if (bas) (0, eval)(bas); }, { kol, kabuk: kabuk ? KABUK : '', bas });
  await s.goto('http://localhost/index.html'); await s.waitForTimeout(bekle);
  s.kare = (n) => s.evaluate((n) => __kare(n), n); await s.kare(3);
  s.tut = (t, v) => s.evaluate(([i, v]) => { __kol.buttons[i] = { pressed: !!v, value: +v }; }, [D[t], v]);
  s.cubuk = (i, v) => s.evaluate(([i, v]) => { __kol.axes[i] = v; }, [i, v]);
  s.bas = (t, n = 2) => s.evaluate(([i, n]) => { __kol.buttons[i] = { pressed: true, value: 1 }; __kare(n); __kol.buttons[i] = { pressed: false, value: 0 }; __kare(2); }, [D[t], n]);
  s.odak = () => s.evaluate(() => { const o = document.querySelector('.kol-odak'); return o ? o.id || o.textContent.trim().slice(0, 24) : null; });
  s.foto = (ad) => process.env.KARE && s.screenshot({ path: path.join(process.env.KARE, (s.ad + ad).replace(/[^\p{L}\p{N}]+/gu, '-') + '.png') });
  s.kapat = () => c.close(); return s;
}
/* Kök içindeki basılabilen her öğeye yalnız yön tuşlarıyla gidilir; seçilen öğe gerçekten görünür olmalı. kok: seçici, atla: gidilmesi beklenmeyenler,
   serbest: pencere arkasını kapatmaz, odak dışarı çıkabilir, okuma: aynı düğme seçiliyken sayfa okunmak için kayabilir (bir kez görünür olması yeter), bilinen: varılamaması bilinen öğeler, yazılır ama hata sayılmaz */
async function gez(s, kok, ad, { atla = '', enAz = 1, okuma = false, serbest = false, bilinen = '' } = {}) {
  const oku = (i) => s.evaluate(([S, kok, atla, i, bilinen]) => {
    const l = [...document.querySelectorAll(kok)].flatMap((k) => [...k.querySelectorAll('*')]).filter((x) => { const t = getComputedStyle(x); if (!x.getClientRects().length || x.disabled || t.visibility === 'hidden' || t.pointerEvents === 'none' || atla && x.matches(atla)) return false; return x.matches(S) || t.cursor === 'pointer' && getComputedStyle(x.parentElement).cursor !== 'pointer' && !x.closest(S) && !x.querySelector(S) && (x.tagName !== 'INPUT' || true); });
    const o = document.querySelector('.kol-odak'), a = o && o.getBoundingClientRect(), t = l[i] && l[i].getBoundingClientRect(), u = a && document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, a.left + a.width / 2)), Math.min(innerHeight - 1, Math.max(0, a.top + a.height / 2)));
    return { et: l.map((x) => l.indexOf(x.closest('label'))), bil: l.map((x) => !!bilinen && x.matches(bilinen)), o: l.indexOf(o), gor: !!u && (u === o || o.contains(u)), dis: o && l.indexOf(o) < 0 ? (o.id || o.textContent.trim()).slice(0, 24) : '', ad: l.map((x) => (x.id + ' ' + (x.textContent || x.getAttribute('aria-label') || '')).trim().replace(/\s+/g, ' ').slice(0, 24) + (x.matches(S) ? '' : ' (kol tanımıyor)')), dx: a && t ? t.left + t.width / 2 - a.left - a.width / 2 : 0, dy: a && t ? t.top + t.height / 2 - a.top - a.height / 2 : 0 };
  }, [SEC, kok, atla, i, bilinen]);
  // ortak çekirdekler satırlarını (Tam Sürüm, bildirim) sonradan ekler: liste oturana dek beklenir
  for (let i = 0, eski = -1; i < 12; i++) { await s.kare(4); const n = (await oku(-1)).ad.length; if (n === eski) break; eski = n; await s.waitForTimeout(350); }
  const gez = new Set(), gizli = new Set(), gorulen = new Set(), dis = new Set(), say = async () => { const y = await oku(-1); if (y.o >= 0) { gez.add(y.o); (y.gor ? gorulen : gizli).add(y.o + ' ' + y.ad[y.o]); } else if (y.dis) dis.add(y.dis); return y; };
  const bas = async (t) => { await s.bas(t); return say(); }, ilk = await say(), ad0 = ilk.ad, n = ad0.length; let son = -2, ayni = 0;
  for (const t of ['asa', 'yuk']) for (let i = 0, ayni = 0, son = -2; i < n && ayni < 2 && gez.size < n; i++) { const y = await bas(t); ayni = y.o === son ? ayni + 1 : 0; son = y.o; }
  for (let i = 0; i < n; i++) for (let k = 0, gor = {}; k < 60 && !gez.has(i); k++) { const y = await oku(i), g = gor[y.o] = (gor[y.o] || 0) + 1; let dik = Math.abs(y.dy) > 12; if (g > 4) break; if (g % 2 === 0) dik = !dik; await bas(dik ? (y.dy > 0 ? 'asa' : 'yuk') : (y.dx > 0 ? 'sag' : 'sol')); }
  // yönle varılamayan kalırsa gelişigüzel (tohumu sabit) gezinti: gerçekten yol yoksa hata
  for (let i = 0, t = 1923; i < 40 * n && i < 900 && gez.size < n; i++) { t = (t * 1103515245 + 12345) % 2147483648; await bas(['asa', 'sag', 'yuk', 'sol'][(t >> 8) % 4]); }
  ad0.forEach((_, i) => { if (ilk.et[i] >= 0 && gez.has(ilk.et[i])) gez.add(i); });   // seçeneğin yazısına varıldıysa kutucuğuna da varılmıştır: aynı işi yapar
  const eksik = ad0.filter((_, i) => !gez.has(i) && ilk.bil[i]), kalan = ad0.filter((_, i) => !gez.has(i) && !ilk.bil[i]); if (okuma) for (const x of gorulen) gizli.delete(x);
  if (eksik.length) console.log('BİLİNEN ' + s.ad + ad + ': kolla varılamıyor: ' + eksik.join(' | '));
  h(n >= enAz && !kalan.length, s.ad + ad + ': ' + (n < enAz ? `yalnız ${n} düğme var, en az ${enAz} beklenir` : kalan.length ? `${n} düğmeden ${kalan.length} tanesine ulaşılamıyor: ` + kalan.slice(0, 12).join(' | ') : `${n} düğmenin hepsine gidildi`));
  if (gizli.size) h(false, s.ad + ad + ': seçilince görünmeyen: ' + [...gizli].join(' | ')); if (dis.size && !serbest) h(false, s.ad + ad + ': odak pencerenin dışına kaçtı: ' + [...dis].join(' | '));
}
// Seçiciye uyan ilk düğmeye yalnız yön tuşlarıyla gider; varınca true
async function git(s, sec, enCok = 200) {
  for (let i = 0, gor = {}, r = 1923; i < enCok; i++) {
    const y = await s.evaluate((sec) => { const o = document.querySelector('.kol-odak'), l = [...document.querySelectorAll(sec)].filter((x) => x.getClientRects().length); if (!l.length) return { yok: 1 }; if (o && l.includes(o)) return { tamam: 1 }; const a = o ? o.getBoundingClientRect() : { left: 0, top: 0, width: 0, height: 0 }, c = l[0].getBoundingClientRect(); return { dx: c.left + c.width / 2 - a.left - a.width / 2, dy: c.top + c.height / 2 - a.top - a.height / 2, iz: [a.left | 0, a.top | 0].join() }; }, sec);
    if (y.tamam) return true; if (y.yok) return false; const g = gor[y.iz] = (gor[y.iz] || 0) + 1; let dik = Math.abs(y.dy) > 12; if (g % 2 === 0) dik = !dik; r = (r * 1103515245 + 12345) % 2147483648; await s.bas(g > 4 ? ['asa', 'sag', 'yuk', 'sol'][(r >> 8) % 4] : dik ? (y.dy > 0 ? 'asa' : 'yuk') : (y.dx > 0 ? 'sag' : 'sol'));
  } return false;
}
const sec = async (s, q, ad) => { const v = await git(s, q); if (v) await s.bas('a'); await s.waitForTimeout(150); return h(v, s.ad + ad); };
const bitir = (ad) => { console.log(ad + ' hata=' + hata); process.exit(hata ? 1 : 0); };
module.exports = { BOY, WWW, h, tarayici, ac, gez, git, sec, bitir };
