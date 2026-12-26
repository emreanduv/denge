// Masaüstü paketi denemesi: paketlenmiş oyunu gerçekten açar (her üründe birebir aynı dosya).
// Kullanım: node araclar/masaustu-deneme.cjs <çalıştırılabilir dosya> [görüntü klasörü] [--kaynak]   (--kaynak: desktop/ klasörünü paketlemeden dener)
// Bakılanlar: sayfa hatasız açılıyor, boş değil, WebGL var, Tam Sürüm kilidi yok, oyunun kayıt klasörü doğru,
// kayıt uygulama kapanıp açılınca duruyor, ikinci kopya açılmıyor, tam ekran açılıp kapanıyor.
const path = require('path'), fs = require('fs'), os = require('os'), { spawn } = require('child_process');
let pw; try { pw = require('playwright-core'); } catch (e) { pw = require('playwright'); }
const [exe, cikti = 'masaustu-goruntu'] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const args = process.argv.includes('--kaynak') ? [path.join(__dirname, '..', 'desktop')] : [];
const OYUN = require('../desktop/oyun.json'), UYGULAMA = OYUN.tur === 'uygulama';   // uygulama: internetten gelen isteğe bağlı bilginin hatası sayılmaz
let hata = 0; const h = (ok, m) => { console.log((ok ? 'tamam  ' : 'HATA   ') + m); if (!ok) hata++; };
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const sinir = setTimeout(() => { console.log('HATA   deneme 150 sn içinde bitmedi'); process.exit(1); }, 150000);

async function ac() {
  const hatalar = [], a = await pw._electron.launch({ executablePath: path.resolve(exe), args, timeout: 60000 });
  const s = await a.firstWindow({ timeout: 60000 });
  s.on('pageerror', (e) => hatalar.push('sayfa: ' + e.message));
  s.on('console', (m) => { if (m.type() === 'error' && !(UYGULAMA && /^https?:/.test((m.location() || {}).url || ''))) hatalar.push('konsol: ' + m.text()); });
  s.on('requestfailed', (r) => /^(file|uygulama):/.test(r.url()) && !/ERR_ABORTED/.test((r.failure() || {}).errorText) && hatalar.push('dosya: ' + r.url().split('/www/').pop() + ' ' + (r.failure() || {}).errorText));
  await s.waitForLoadState('load'); return { a, s, hatalar };
}
(async () => {
  fs.mkdirSync(cikti, { recursive: true });
  let o = await ac(); await bekle(6000);
  await o.s.screenshot({ path: path.join(cikti, 'acilis.png') });
  h(o.hatalar.length === 0, 'açılış hatasız ' + o.hatalar.slice(0, 5).join(' | '));
  const kd = await o.a.evaluate(({ app }) => app.getPath('userData'));
  h(path.basename(kd) === OYUN.klasor, 'kayıt klasörü: ' + path.basename(kd));
  if (UYGULAMA) {
    h(await o.s.evaluate(() => location.href.startsWith('uygulama://yerel/') && document.body.innerText.trim().length > 40), 'uygulama çizildi');
    h(await o.s.evaluate(async () => { const r = await fetch('index.html', { headers: { range: 'bytes=0-9' } }); return r.status === 206 && (await r.arrayBuffer()).byteLength === 10; }), 'dosyalar parça parça okunuyor (ses ileri sarma)');
    h(await o.s.evaluate(async () => (await fetch('/../oyun.json')).status !== 200 && (await fetch('/%2e%2e%2foyun.json')).status !== 200), 'www dışındaki dosyalar kapalı');
  } else h(await o.s.evaluate(() => { const c = [...document.querySelectorAll('canvas')].some((x) => x.width > 100 && x.getBoundingClientRect().width > 100); return c && document.body.innerHTML.length > 200; }), 'oyun çizildi');
  h(await o.s.evaluate(() => !!document.createElement('canvas').getContext('webgl')), 'WebGL var');
  h(await o.s.evaluate(() => !(window.WebKilit && window.WebKilit.var()) && !(window.TamSurum && window.TamSurum.kilitVar && window.TamSurum.kilitVar(500, 500))), 'Tam Sürüm kilidi yok');
  h(await o.s.evaluate(() => typeof require === 'undefined' && typeof process === 'undefined'), 'sayfa bilgisayara erişemiyor');
  const te = () => o.a.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].isFullScreen());
  const f11 = () => o.a.evaluate(({ BrowserWindow }) => { const w = BrowserWindow.getAllWindows()[0].webContents; w.sendInputEvent({ type: 'keyDown', keyCode: 'F11' }); w.sendInputEvent({ type: 'keyUp', keyCode: 'F11' }); });
  // macOS geçişi canlandırmalı ve makineye göre yavaş: sabit süre değil, durumun değişmesi beklenir
  const olana = async (v) => { for (let i = 0; i < 60; i++) { if (await te() === v) return true; await bekle(250); } return false; };
  await f11(); const acildi = await olana(true); await bekle(1500); await o.s.screenshot({ path: path.join(cikti, 'tam-ekran.png') });
  await f11(); const kapandi = await olana(false); await bekle(1000);
  h(await o.a.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].isFullScreenable()), 'pencere tam ekran olabiliyor');
  h(acildi && kapandi, `tam ekran açılıyor ve kapanıyor (açıldı=${acildi} kapandı=${kapandi})`);
  const iki = spawn(path.resolve(exe), args, { stdio: 'ignore' });
  h(await Promise.race([new Promise((r) => iki.on('exit', () => r(true))), bekle(20000).then(() => false)]), 'ikinci kopya kendiliğinden kapandı');
  await o.s.evaluate(() => localStorage.setItem('masaustu-deneme', 'duruyor'));
  await o.a.close();
  o = await ac(); await bekle(1500);
  h(await o.s.evaluate(() => localStorage.getItem('masaustu-deneme')) === 'duruyor', 'kayıt kapanıp açılınca duruyor');
  await o.s.evaluate(() => localStorage.removeItem('masaustu-deneme'));
  await o.a.close(); clearTimeout(sinir);
  console.log(`masaustu-deneme (${os.platform()} ${os.arch()}) hata=${hata}`); process.exit(hata ? 1 : 0);
})().catch((e) => { console.log('HATA   ' + e.message); process.exit(1); });
