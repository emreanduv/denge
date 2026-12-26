// Mr. Anduv! ortak masaüstü kabuğu (Windows, macOS, Linux). Oyunun ya da uygulamanın kendisi www/ içindedir.
// Bu dosya her üründe birebir aynıdır; ürüne özgü her şey oyun.json içindedir.
// oyun.json "tur": "uygulama" ise sayfa yerel bir adresten (uygulama://yerel) verilir: veri dosyaları (fetch) ve modüller file:// ile açılmaz.
const { app, BrowserWindow, Menu, powerSaveBlocker, protocol, screen, session, shell } = require('electron');
const path = require('path'), fs = require('fs');
const { Readable } = require('stream');
const OYUN = require('./oyun.json');
const UYGULAMA = OYUN.tur === 'uygulama', KOK = path.join(__dirname, 'www');
if (UYGULAMA) protocol.registerSchemesAsPrivileged([{ scheme: 'uygulama', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);

app.setName(OYUN.klasor);   // kayıt klasörü ASCII ve sabit: ürün adı değişse de ilerleme kaybolmaz
app.setPath('userData', path.join(app.getPath('appData'), OYUN.klasor));
if (process.platform === 'linux') app.commandLine.appendSwitch('no-sandbox');   // Steam / Pardus / AppImage: SUID sandbox izni olmadan da açılsın
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
app.commandLine.appendSwitch('enable-unsafe-swiftshader');   // ekran kartı ya da sürücüsü yetersizse WebGL yazılımla çizilir (yoksa Kurt Yolu'nda yazılar bozuluyordu); yalnız kendi dosyalarımız açılır
app.commandLine.appendSwitch('disable-component-update');

let win = null;
const PENCERE = () => path.join(app.getPath('userData'), 'pencere.json');
const pencereOku = () => { try { return JSON.parse(fs.readFileSync(PENCERE(), 'utf8')) || {}; } catch (e) { return {}; } };
function pencereYaz() {
  if (!win || win.isDestroyed()) return;
  const n = win.getNormalBounds();
  try { fs.writeFileSync(PENCERE(), JSON.stringify({ en: n.width, boy: n.height, tamEkran: win.isFullScreen() })); } catch (e) { /* yazılamazsa varsayılan boy */ }
}
let sonAdres = '', sonAn = 0;   // window.open reddedilince uygulama aynı adresi bir de location ile açar: tarayıcıda iki sekme açılmasın
const disari = (adres) => { if (!/^(https:|mailto:)/i.test(adres) || (adres === sonAdres && Date.now() - sonAn < 1000)) return; sonAdres = adres; sonAn = Date.now(); shell.openExternal(adres); };
const tamEkran = () => { if (win) win.setFullScreen(!win.isFullScreen()); };

function pencereAc() {
  const ekran = screen.getPrimaryDisplay().workAreaSize, p = pencereOku();
  win = new BrowserWindow({
    width: Math.min(p.en || OYUN.en, ekran.width), height: Math.min(p.boy || OYUN.boy, ekran.height),
    minWidth: OYUN.enAz[0], minHeight: OYUN.enAz[1], ...(p.tamEkran ? { fullscreen: true } : {}),   // fullscreen: false verilirse macOS tam ekranı büsbütün yasaklar
   
    backgroundColor: OYUN.zemin, title: OYUN.ad, show: false, autoHideMenuBar: true,
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, spellcheck: false }
  });
  if (UYGULAMA) win.loadURL('uygulama://yerel/index.html'); else win.loadFile(path.join(KOK, 'index.html'));
  win.once('ready-to-show', () => win.show());
  win.on('page-title-updated', (e) => e.preventDefault());
  win.on('close', pencereYaz);
  win.on('closed', () => { win = null; });
  // Bağlantılar (mağaza, gizlilik, Bize yaz) oyunun içinde değil, oyuncunun kendi tarayıcısında / e-postasında açılır
  win.webContents.setWindowOpenHandler(({ url }) => { disari(url); return { action: 'deny' }; });
  win.webContents.on('will-frame-navigate', (e) => { if (!/^(about|blob|data):/.test(e.url) && !e.url.startsWith(UYGULAMA ? 'uygulama://yerel/' : 'file:')) { e.preventDefault(); disari(e.url); } });   // modül çerçeveleri de içinde
  win.webContents.on('before-input-event', (e, t) => {   // F11 ya da Alt+Enter: tam ekran
    if (t.type !== 'keyDown' || t.isAutoRepeat) return;
    if (t.key === 'F11' || (t.key === 'Enter' && t.alt)) { e.preventDefault(); tamEkran(); }
  });
}

// Uygulamanın kendi dosyaları: yalnız www/ içi; ses dosyasında ileri sarma için parça (Range) istekleri de karşılanır
const TUR = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', mjs: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json; charset=utf-8', webmanifest: 'application/manifest+json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', ico: 'image/x-icon', woff: 'font/woff', woff2: 'font/woff2', ttf: 'font/ttf', mp3: 'audio/mpeg', m4a: 'audio/mp4', ogg: 'audio/ogg', wav: 'audio/wav', mp4: 'video/mp4', wasm: 'application/wasm', txt: 'text/plain; charset=utf-8' };
async function dosyaVer(istek) {
  const u = new URL(istek.url); let f;
  try { f = path.join(KOK, decodeURIComponent(u.pathname)); } catch (e) { return new Response('', { status: 400 }); }
  if (u.host !== 'yerel' || !f.startsWith(KOK + path.sep)) return new Response('', { status: 403 });
  let boy; try { const s = await fs.promises.stat(f); if (!s.isFile()) throw 0; boy = s.size; } catch (e) { return new Response('', { status: 404 }); }
  const baslik = { 'content-type': TUR[path.extname(f).slice(1).toLowerCase()] || 'application/octet-stream', 'accept-ranges': 'bytes', 'cache-control': 'no-cache' };
  const a = /^bytes=(\d*)-(\d*)$/.exec(istek.headers.get('range') || ''); let bas = 0, son = boy - 1, durum = 200;
  if (a && (a[1] || a[2])) {
    if (a[1]) { bas = +a[1]; if (a[2]) son = Math.min(son, +a[2]); } else bas = Math.max(0, boy - +a[2]);
    if (bas > son) return new Response('', { status: 416, headers: { 'content-range': `bytes */${boy}` } });
    durum = 206; baslik['content-range'] = `bytes ${bas}-${son}/${boy}`;
  }
  baslik['content-length'] = String(son - bas + 1);
  return new Response(boy ? Readable.toWeb(fs.createReadStream(f, { start: bas, end: son })) : null, { status: durum, headers: baslik });
}

// macOS'ta menü olmazsa Cmd+Q ve Cmd+H çalışmaz, F11'i de sistem kullanır (tam ekran: Ctrl+Cmd+F); öbürlerinde menü yok
function menuKur() {
  Menu.setApplicationMenu(process.platform !== 'darwin' ? null : Menu.buildFromTemplate([
    { label: OYUN.ad, submenu: [{ role: 'togglefullscreen', label: 'Tam Ekran · Full Screen' }, { type: 'separator' }, { role: 'hide' }, { role: 'hideOthers' }, { type: 'separator' }, { role: 'quit' }] },
    { role: 'editMenu' }, { role: 'windowMenu' }
  ]));
}

// Oyun iki kez açılırsa iki pencere aynı kaydı ezer: ikincisi açılmaz, birincisi öne gelir
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(() => {
    session.defaultSession.setSpellCheckerLanguages([]);   // yoksa açılışta Google'dan yazım sözlüğü indiriyor; oyun internete bağlanmaz
    if (UYGULAMA) {
      protocol.handle('uygulama', dosyaVer);
      // Konum verilmez: Electron konumu bulmak için çevredeki kablosuz ağları Google'a sorar; uygulamada il elle seçilir
      const izin = (ad) => ['notifications', 'fullscreen', 'clipboard-sanitized-write', 'screen-wake-lock'].includes(ad);
      session.defaultSession.setPermissionRequestHandler((w, ad, ver) => ver(izin(ad))); session.defaultSession.setPermissionCheckHandler((w, ad) => izin(ad));
    }
    menuKur(); pencereAc();
    if (!UYGULAMA) powerSaveBlocker.start('prevent-display-sleep');   // G75: oyunda ekran kararmasın (uygulama gerektiğinde kendi ister)
  });
  app.on('before-quit', () => { try { session.defaultSession.flushStorageData(); } catch (e) { /* */ } });
  app.on('window-all-closed', () => app.quit());
}
