// Denge yalnız oyun koluyla kullanılır mı: her sekmede ve pencerede her düğmeye gidilir, B geri döner ve hiçbir kaydı silmez. node araclar/testler/kol-denetimi.cjs
const { BOY, h, tarayici, ac, gez, git, sec, bitir } = require('./kol-surucu.cjs');
const VERI = `S.profile = normDraft({ name: 'Deneme', sex: 'f', age: 35, height: 165, weight: 72, targetW: 60, waist: 90, job: 'desk', goal: 'lose', rate: .5, preg: 'no', diet: 'veg', conds: ['diab'], allergies: ['g', 'm'], allergyOther: '', dislikes: '', stepGoal: 8000 });
  S.mode = 'prog'; { const k = dk(new Date()), d = day(k); d.water = 400; d.wlog = [{ t: Date.now(), ml: 250 }]; d.meals.b.push({ id: uid(), name: 'Simit', g: 100, kcal: 300, p: 30, c: 60, f: 20, fib: 12, src: 'db', al: ['g'] }); d.ex.push({ id: EX[0][0], name: EX[0][1], min: 30, kcal: 90 }); S.weights.push({ d: k, kg: 72 }); upsertLog('bp', k, { s: 145, di: 92 }); upsertLog('glu', k, { v: 105 });
  pushMsg('📊', 'Koç', 'Gün raporu', 'Kalori hedefinde.', {}); pushMsg('⚙️', 'Sistem', 'Profil', 'Okundu', { read: true }); }`;
(async () => {
  const b = await tarayici();
  for (const [i, boy] of BOY.entries()) for (const kabuk of [false, true]) {
    const dil = (i + kabuk) % 2 ? 'en' : 'tr', s = await ac(b, { boy, dil, kabuk, koyu: dil === 'en' }), js = async (k) => { await s.evaluate((k) => { (0, eval)(k); }, k); await s.kare(30); }, pencere = () => s.evaluate(() => !document.getElementById('modal').classList.contains('hidden'));
    const bolum = async (kok, ad, enAz) => { await gez(s, kok, ad, { enAz, okuma: true }); await s.foto(ad); };
    await bolum('#app', 'dil sorusu', 2); await sec(s, `.langbtn[onclick*='${dil}']`, 'dil seçildi'); await s.kare(30); await bolum('#app', 'ana menü', 4);
    // yazı tipi ne kadar geniş olursa olsun yukarı ve aşağı, aradaki "Serbest Modda Başla"yı atlamaz (tuş gerçek oyuncudaki gibi 8 kare basılı)
    const atla = []; for (const ek of [0, .5, 1, 1.5, 2, 3]) { await s.evaluate((ek) => { document.getElementById('app').style.letterSpacing = ek + 'px'; }, ek); for (const [q, t] of [['#bHelp', 'yuk'], ['#bShare', 'yuk'], ['.tabs button', 'asa'], ['.tabs button:last-child', 'asa']]) if (await git(s, q)) { await s.bas(t, 8); if (!await s.evaluate(() => !!document.querySelector('.btn.g.kol-odak'))) atla.push(`${ek}px ${q} ${t} → ${await s.odak()}`); } else atla.push(q + ' yok'); }
    await s.evaluate(() => { document.getElementById('app').style.letterSpacing = ''; }); h(!atla.length, s.ad + 'Serbest Modda Başla atlanmıyor ' + atla.join(' | '));
    await js("U.menuTab = 'prog'; render()"); await bolum('#app', 'ana menü, program', 4);
    await js("const g = {}; TABS.forEach((t) => { g[t[0]] = 1; }); localStorage.setItem(LS + '.tips', JSON.stringify(g)); if (window.TamSurum) 0; S.full = 1; newProfile(); Object.assign(U.draft, { name: 'Deneme', age: 35, height: 165, weight: 72, targetW: 60, waist: 90, stepGoal: 8000 })");
    for (let k = 0; k < 6; k++) { await js(`U.onb = ${k}; render()`); await bolum('#app', 'kurulum ' + (k + 1), 2); }
    await js(`${VERI} S.notifAsked = 1; S.full = 0; U.screen = 'app'; closeModal(); go('plan'); genPlanOffline(); go('ov')`); await s.waitForTimeout(400);
    const kayit = () => s.evaluate(() => { const d = day(dk(new Date())); return JSON.stringify([d.meals, d.ex, d.water, S.weights, S.hlog, S.inbox.length, S.profile]); }), k0 = await kayit();
    for (const t of await s.evaluate(() => TABS.map((x) => x[0]))) { await js(`closeModal(); document.getElementById('tip').innerHTML = ''; go('${t}'); scrollTo(0, 0)`); await gez(s, '#app', 'sekme ' + t, { enAz: 9, okuma: true }); await s.foto('sekme ' + t); }
    const p = async (ad, k, enAz = 2, asagi = 0) => { await js(`document.getElementById('tip').innerHTML = ''; ${k}`); await s.waitForTimeout(250); await bolum('#modal', 'pencere ' + ad, enAz); for (let i = 0; i < asagi; i++) await s.bas('asa'); await s.bas('b', 20); await s.waitForTimeout(100); h(!await pencere(), s.ad + 'B kapattı: ' + ad); await js('closeModal()'); };
    await p('besin ara', "go('meals'); openSearch('b')", 5); await p('elle gir', "openManual('b')", 5); await p('fotoğraf', "openPhoto('b')"); await p('barkod', "openBarcode('b')"); await p('mesaj', 'openMsg(S.inbox[0].id)'); await p('yardım', 'openHelp()', 2, 12); await p('silme sorusu', 'resetAsk()'); await p('Tam Sürüm', 'openFull()', 2); await p('sağlık verisi', 'saglikAc()');
    if (kabuk) { await p('bildirim sorusu', 'S.notifAsked = 0; notifIntro()'); await p('puan sorusu', 'maybeAskRate()'); }
    h(await kayit() === k0, s.ad + 'gezinmek ve B hiçbir kaydı değiştirmedi'); h(await s.evaluate(() => !!S.profile), s.ad + 'veriler duruyor');
    // basılı tutulan A bir kez basar; ekran yeniden çizilince seçim aynı düğmede kalır
    await js("S.notifAsked = 1; closeModal(); go('water'); scrollTo(0, 0)"); const su = () => s.evaluate(() => day(U.date).water), q = "main button[onclick='addWater(500)']"; if (h(await git(s, q), s.ad + '500 ml düğmesine gidildi')) for (const n of [1, 2]) { const s0 = await su(); await s.bas('a', 60); h(await su() === s0 + 500 && await s.evaluate((q) => document.querySelector(q).classList.contains('kol-odak'), q), `${s.ad}basılı tutulan A bir kez su ekler, seçim yerinde kalır (${s0} → ${await su()}, ${await s.odak()})`); }
    await s.kapat();
  }
  const s = await ac(b, { kol: false }); await s.evaluate(() => document.querySelector('.langbtn').click()); await s.kare(30); h(await s.evaluate(() => !document.querySelector('.kol-odak,[data-kol],[data-kol-kapali]') && !UygulamaKolu.basladi() && !document.getElementById('kol-stil')), 'kol yokken sayfada kolun izi yok');
  await s.kapat(); await b.close(); bitir('kol-denetimi');
})().catch((e) => { console.log('HATA   yarıda kaldı: ' + e.message.split('\n').slice(0, 3).join(' ')); process.exit(1); });
