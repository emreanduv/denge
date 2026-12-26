// Uygulama yalnız oyun koluyla kullanılabiliyor mu: node araclar/oyun-kolu-deneme.cjs [görüntü klasörü]
// Sayfaya sahte kol takılır, bütün gezinme koldan yapılır (fare ve klavye kullanılmaz). Gerçek kolla deneme değildir.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const KOK = path.join(__dirname, '..', 'www'), F = process.argv[2] || 'kol-goruntu'; fs.mkdirSync(F, { recursive: true });
const TUR = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', woff2: 'font/woff2', mp3: 'audio/mpeg', m4a: 'audio/mp4' };
let hata = 0; const h = (ok, m) => { console.log((ok ? 'tamam  ' : 'HATA   ') + m); if (!ok) hata++; };
(async () => {
  const b = await chromium.launch(), s = await b.newPage({ viewport: { width: 1280, height: 760 }, locale: 'tr-TR' }), ph = [];
  s.on('pageerror', (e) => ph.push(e.message));
  await s.route('**/*', (r) => { const u = new URL(r.request().url()); if (u.host !== 'localhost') return r.abort(); const f = path.join(KOK, decodeURIComponent(u.pathname)); fs.existsSync(f) && fs.statSync(f).isFile() ? r.fulfill({ body: fs.readFileSync(f), contentType: TUR[path.extname(f).slice(1)] || 'application/octet-stream' }) : r.fulfill({ status: 404, body: '' }); });
  await s.addInitScript(() => { if (window === top) window.__kol = { connected: true, id: 'deneme', index: 0, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; Object.defineProperty(navigator, 'getGamepads', { value: () => [top.__kol] }); });
  const D = { a: 0, b: 1, lb: 4, rb: 5, yuk: 12, asa: 13, sol: 14, sag: 15 }, bekle = (ms) => s.waitForTimeout(ms);
  const tut = (t, v) => s.evaluate(([i, v]) => { __kol.buttons[i] = { pressed: v, value: +v }; }, [D[t], v]);
  const bas = async (t) => { await tut(t, true); await bekle(70); await tut(t, false); await bekle(130); };
  const cubuk = (i, v) => s.evaluate(([i, v]) => { __kol.axes[i] = v; }, [i, v]);
  const foto = (ad) => s.screenshot({ path: path.join(F, ad + '.png') });
  const cer = () => s.frames().find((f) => f !== s.mainFrame() && /moduller/.test(f.url()));
  // Seçiciye uyan ilk görünür düğmeye yalnız yön tuşlarıyla gider; varınca true
  const git = async (sec, yer = s, enCok = 60) => {
    for (let i = 0, ayni = 0, eski = ''; i < enCok; i++) {
      const y = await yer.evaluate((sec) => {
        const o = document.querySelector('.kol-odak'), l = [...document.querySelectorAll(sec)].filter((x) => x.getClientRects().length); if (!l.length) return { yok: 1 };
        if (o && l.includes(o)) return { tamam: 1 }; const a = o ? o.getBoundingClientRect() : { left: 0, top: 0, width: 0, height: 0 }, c = l[0].getBoundingClientRect();
        return { dx: c.left + c.width / 2 - a.left - a.width / 2, dy: c.top + c.height / 2 - a.top - a.height / 2, b: c.height / 2 + 4, iz: [a.left, a.top, scrollY].join() };
      }, sec);
      if (y.tamam) return true; if (y.yok) return false;
      ayni = y.iz === eski ? ayni + 1 : 0; eski = y.iz; const dik = Math.abs(y.dy) > y.b;
      await bas((ayni % 2 ? !dik : dik) ? (y.dy > 0 ? 'asa' : 'yuk') : (y.dx > 0 ? 'sag' : 'sol'));
    } return false;
  };
  const sec = async (q, ad, yer = s) => { const v = await git(q, yer); if (v) await bas('a'); h(v, ad); await bekle(350); return v; };
  await s.goto('http://localhost/index.html'); await bekle(1800);
  await sec('.langbtn', 'dil seçildi (Türkçe)');
  await sec('#bHelp', 'Nasıl kullanılır açıldı');
  h(await s.evaluate(() => /Oyun kolu: yön tuşu/.test(document.body.innerText)), 'yardımda oyun kolu yazıyor'); await foto('1-yardim');
  await bas('b'); await bekle(300); h(await s.evaluate(() => !/Oyun kolu: yön tuşu/.test(document.body.innerText)), 'B yardımı kapattı');
  await sec('.btn.g', 'Serbest Mod başladı');
  h(await s.evaluate(() => U.screen === 'app'), 'ana ekran açık'); await foto('2-ana');
  await sec('.tipcard button', 'ipucu kapatıldı');
  const sekme = () => s.evaluate(() => U.tab);
  await bas('rb'); const s1 = await sekme(); await bas('rb'); const s2 = await sekme(); await bas('lb'); const s3 = await sekme(); h(s1 === 'meals' && s2 === 'water' && s3 === 'meals', `LB/RB sekme değiştiriyor (${s1} ${s2} ${s3})`); await bas('rb');
  await sec('.tipcard button', 'su ipucu kapatıldı');
  const su = () => s.evaluate(() => (day(U.date).water || 0)), su0 = await su(); await git('main button'); await bas('a'); await bekle(300); h(await su() > su0, `bardak eklendi (${su0} → ${await su()} ml)`); await foto('3-su');
  await bas('rb'); await sec('.tipcard button', 'hareket ipucu kapatıldı');
  if (await git('main input[type=number]')) { const oku = () => s.evaluate(() => document.querySelector('main input[type=number]').value), a0 = await oku(); await bas('a'); await bas('yuk'); await bas('rb'); const a1 = await oku(); await foto('4-sayi'); h(+a1 === +(a0 || 0) + 11 || +a1 > +a0, `sayı kutusu kolla değişti (${a0} → ${a1})`); await bas('b'); h(await oku() === a0, 'B vazgeçirdi'); } else h(false, 'sayı kutusuna gidildi');
  for (let i = 0; i < 5; i++) await bas('rb'); await bekle(300); h(await sekme() === 'prof', 'Profil sekmesi'); const y0 = await s.evaluate(() => scrollY); await cubuk(3, 1); await bekle(700); await cubuk(3, 0); h(await s.evaluate(() => scrollY) > y0, 'sağ çubuk kaydırdı'); await foto('5-profil');
  { // Esc ve B yalnız pencere kapatır, kayıt silmez (✕ aynı zamanda silme düğmesidir)
    const y = s, say = () => y.evaluate(() => { const d = day(U.date); return JSON.stringify([d, S]); });
    await y.evaluate(() => { U.screen = 'app'; day(U.date).ex.push({ id: 'x', name: 'Deneme', min: 10, kcal: 50 }); S.weights.push({ d: U.date, w: 80 }); setOruc(addDays(U.date, 1), true); const g = {}; TABS.forEach((t) => { g[t[0]] = 1; }); localStorage.setItem(LS + '.tips', JSON.stringify(g)); });
    await y.evaluate(() => { TABS.forEach((t) => { U.tab = t[0]; render(); }); });   // ilk açılışta yazılan varsayılanlar sayılmasın
    const once = await say(); let gez = 0;
    for (const t of await y.evaluate(() => TABS.map((x) => x[0]))) {
      await y.evaluate((t) => { closeModal(); U.tab = t; render(); document.getElementById('tip').innerHTML = ''; if (document.activeElement) document.activeElement.blur(); }, t);
      for (const pencere of [false, true]) { await y.evaluate((p) => { p ? openHelp() : closeModal(); }, pencere); await y.evaluate(() => { document.body.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape', key: 'Escape', bubbles: true, cancelable: true })); }); h(!pencere || await y.evaluate(() => document.getElementById('modal').classList.contains('hidden')), t + ': Esc yardımı kapattı'); }
      await y.evaluate(() => UygulamaKolu.geri(true)); gez++;
    }
    h(await say() === once, `Esc ve B ${gez} sekmede kayıt değiştirmedi (${once.length} harflik kaydın tamamı aynı)`);
    const gun = await y.evaluate(() => { const g = U.date; U.date = addDays(g, -1); render(); const b = document.querySelector('main button'); b.focus(); const o = U.date; b.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter', key: 'Enter', bubbles: true })); return U.date === o && document.getElementById('modal').classList.contains('hidden'); });
    h(gun, 'düğmede Enter ayrıca Devam çalıştırmadı');
    // Silinen kayıt "Geri al" ile aynı yerine döner; oyun kolunda B onu geri düğmesi sanmaz
    const ga = await y.evaluate(() => { const g = U.date, d = day(g); d.meals.b.push({ name: 'A', kcal: 1 }, { name: 'B', kcal: 2 }, { name: 'C', kcal: 3 }); d.ex.push({ id: 'e1', name: 'E', min: 1, kcal: 1 });
      if (!S.weights.some((w) => w.d === g)) S.weights.push({ d: g, kg: 80 }); S.hlog.bp.push({ d: g, id: 'bp1', s: 120, k: 80 }); S.inbox.push({ id: 'm1', t: 'x', d: g });
      const oku = () => JSON.stringify([d.meals, d.ex, S.weights, S.hlog.bp, S.inbox]), sonuc = [];
      for (const [ad, sil] of [['yemek', () => delItem('b', d.meals.b.length - 2)], ['egzersiz', () => delEx(0)], ['kilo', () => delWeight(g)], ['tansiyon', () => delLog('bp', 'bp1')], ['mesaj', () => delMsg('m1')]]) {
        const o = oku(); sil(); const silinmis = oku() !== o; UygulamaKolu.geri(true); const b = document.querySelector('#toast button'), duruyor = !!b && oku() !== o; if (b) b.click(); if (!(silinmis && duruyor && oku() === o)) sonuc.push(ad); } return sonuc; });
    const ayniGun = await y.evaluate(() => { const g = U.date; S.hlog.glu = [{ d: g, id: 'x1', v: 90 }]; delLog('glu', 'x1'); S.hlog.glu.push({ d: g, id: 'x2', v: 111 }); document.querySelector('#toast button').click(); return S.hlog.glu.length === 1 && S.hlog.glu[0].v === 111; });
    h(ayniGun, 'aynı güne yeni ölçüm girildiyse Geri al ikinci kayıt oluşturmadı');
    h(ga.length === 0, 'silinen kayıt Geri al ile yerine döndü ' + ga.join(', '));
  }
  h(ph.length === 0, 'sayfa hatasız ' + ph.slice(0, 3).join(' | '));
  await b.close(); console.log('oyun-kolu-deneme hata=' + hata); process.exit(hata ? 1 : 0);
})().catch((e) => { console.log('HATA   ' + e.message); process.exit(1); });
