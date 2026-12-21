/* Mr. Anduv! ortak çekirdek — Grafik ayarı (v1, 21 Aralık 2026; Gelişim Defteri G152)
 * Emre'nin kuralı: bütün oyun ve uygulamalarda Ayarlar'da Grafik: Otomatik / Düşük / Orta / Yüksek.
 * Kaynak: emreanduv/emreanduv-tamga-yolu ortak/grafik-ayar.js (birebir kopyalanır; ses-ayar.js'ten hemen sonra, oyunun
 * betiklerinden önce yüklenir, çünkü çizim çözünürlüğü açılışta okunur).
 *
 * Varsayılan Otomatik: cihaza bakar (işlemci, bellek, ekran kartı, telefon mu), oyun sırasında kare hızını izler;
 * takılırsa (2 ölçümde < 40 kare/sn) bir kademe iner ve bunu cihazda hatırlar (7 gün sonra yeniden dener).
 *
 * Kendiliğinden yapılanlar (oyuna kod yazmadan):
 *  - Çizim çözünürlüğü: window.devicePixelRatio kademeye göre sınırlanır (Düşük 1.5, Orta 2, Yüksek cihazınki, en çok 3).
 *    Canvas, Phaser, three.js, Godot web açılışta bunu okur. Ayar değişince 'resize' olayı gönderilir.
 *  - <html> sınıfı: grafik-dusuk | grafik-orta | grafik-yuksek. Düşük'te bulanık cam (backdrop-filter) kapanır.
 *  - 2B tuval: Düşük'te shadowBlur ve bulanıklık süzgeci çizilmez (kur({tuval:false}) ile kapatılır).
 *  - Ses ayarı satırları (SesAyar) varsa, Grafik satırı onların hemen altına kendiliğinden eklenir.
 *
 * Kullanım (gerekirse):
 *   GrafikAyar.kur({ ayarSatiri: '#setSound', dil: () => 'tr', degisti: (p) => {} , dprSinir: true });
 *   GrafikAyar.seviye()   → 'dusuk' | 'orta' | 'yuksek'   (Otomatik'te cihazın karşılığı)
 *   GrafikAyar.secim()    → 'oto' | 'dusuk' | 'orta' | 'yuksek'
 *   GrafikAyar.profil()   → { seviye, pikselOrani, golge (0/1/2), parcacik (0..1), efekt, uzaklik, fpsHedef, antialias }
 *   GrafikAyar.ayarla('orta'), GrafikAyar.dongu()   (sıradaki seçeneğe geçer, kendi menüsünü çizen oyun için)
 *   GrafikAyar.etiket()   → 'Grafik: Otomatik (Orta)'  · GrafikAyar.etiket('dusuk') → 'Düşük'
 *   GrafikAyar.satirlar(el)   kendi menüsünü kuran oyun için düz satır ekler
 *   GrafikAyar.threeBagla(renderer, { gunes })   three.js: piksel oranı + gölge kademesi, değişince yeniden uygular
 *   window 'mranduv-grafik' olayı: detail = profil
 * "Verilerimi sil" ile Otomatik'e döner.
 */
(function () {
  'use strict';
  if (window.GrafikAyar) return;
  var K = 'mranduv_grafik', KO = 'mranduv_grafik_oto';
  var SIRA = ['oto', 'dusuk', 'orta', 'yuksek'];
  var O = { dprSinir: true };
  var secim = 'oto';
  try { var v = localStorage.getItem(K); if (SIRA.indexOf(v) >= 0) secim = v; } catch (e) {}

  var gercekDpr = window.devicePixelRatio || 1;
  var ua = navigator.userAgent || '';
  var IOS = /iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var MOBIL = IOS || /Android|Mobi/i.test(ua) || (window.matchMedia && matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 820);

  /* ---- cihaza göre Otomatik ---- */
  function gpu() {
    try {
      var c = document.createElement('canvas'), g = c.getContext('webgl') || c.getContext('experimental-webgl');
      if (!g) return 'yok';
      var x = g.getExtension('WEBGL_debug_renderer_info');
      var r = String(x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER) || '');
      var l = g.getExtension('WEBGL_lose_context'); if (l) l.loseContext();
      return r;
    } catch (e) { return ''; }
  }
  function cihaz() {
    var r = gpu(), c = navigator.hardwareConcurrency || 4, m = navigator.deviceMemory || 4;
    if (r === 'yok' || /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(r)) return 'dusuk';
    if (!MOBIL) return (c <= 2 || m <= 2) ? 'dusuk' : (/Intel.*(HD|UHD) Graphics [2-5]\d\d\b|GMA/i.test(r) ? 'orta' : 'yuksek');
    if (IOS) return 'orta';   // iOS çekirdek ve belleği gizler; dengeli ayar, isteyen Yüksek seçer
    if (m <= 2 || c <= 4 || /Mali-(4|T)|Adreno \(TM\) [3-5]\d\d|PowerVR|Vivante/i.test(r)) return 'dusuk';
    if (m >= 6 && c >= 8 && /Adreno \(TM\) (6[4-9]\d|7\d\d|8\d\d)|Mali-G(7[1-9]|7\d\d|[89]\d\d|1\d\d\d)|Immortalis|Xclipse/i.test(r)) return 'yuksek';
    return 'orta';
  }
  var otoSev = null;
  function oto() {
    if (otoSev) return otoSev;
    var c = cihaz();
    try {   // takıldığı için indirilmiş kademe (7 gün geçerli)
      var k = JSON.parse(localStorage.getItem(KO) || 'null');
      if (k && Date.now() - k.t < 7 * 864e5 && SIRA.indexOf(k.s) > 0 && SIRA.indexOf(k.s) < SIRA.indexOf(c)) c = k.s;
    } catch (e) {}
    otoSev = c; return c;
  }
  function seviye() { return secim === 'oto' ? oto() : secim; }

  var PROFIL = {
    dusuk:  { pikselOrani: 1.5, golge: 0, parcacik: 0.4, efekt: false, uzaklik: 0.7,  fpsHedef: 30, antialias: false },
    orta:   { pikselOrani: 2,   golge: 1, parcacik: 0.7, efekt: true,  uzaklik: 1,    fpsHedef: 60, antialias: true },
    yuksek: { pikselOrani: 3,   golge: 2, parcacik: 1,   efekt: true,  uzaklik: 1.35, fpsHedef: 60, antialias: true }
  };
  function profil() {
    var s = seviye(), p = {}, a = PROFIL[s];
    for (var k in a) p[k] = a[k];
    p.seviye = s; p.secim = secim;
    p.pikselOrani = Math.min(gercekDpr, p.pikselOrani);
    return p;
  }

  /* ---- kendiliğinden uygulananlar ---- */
  function dprUygula() {
    if (!O.dprSinir) return;
    try {
      var p = profil().pikselOrani;
      Object.defineProperty(window, 'devicePixelRatio', { configurable: true, get: function () { return p; } });
    } catch (e) {}
  }
  // 2B tuval: Düşük'te gölge bulanıklığı (shadowBlur) ve tuval süzgeci (filter) çizilmez; telefonda en pahalı iki şey
  var tuvalAz = false;
  (function tuval() {
    try {
      var P = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype; if (!P) return;
      var sb = Object.getOwnPropertyDescriptor(P, 'shadowBlur'), fl = Object.getOwnPropertyDescriptor(P, 'filter');
      if (sb && sb.set) Object.defineProperty(P, 'shadowBlur', { configurable: true, enumerable: sb.enumerable, get: sb.get, set: function (v) { sb.set.call(this, tuvalAz ? 0 : v); } });
      if (fl && fl.set) Object.defineProperty(P, 'filter', { configurable: true, enumerable: fl.enumerable, get: fl.get, set: function (v) { fl.set.call(this, tuvalAz && /blur|drop-shadow/.test(String(v)) ? 'none' : v); } });
    } catch (e) {}
  })();
  var stil = null;
  function sinif() {
    var h = document.documentElement, s = seviye();
    tuvalAz = s === 'dusuk' && O.tuval !== false;
    ['dusuk', 'orta', 'yuksek'].forEach(function (x) { h.classList.toggle('grafik-' + x, x === s); });
    if (!stil && document.head) {
      stil = document.createElement('style');
      stil.textContent = 'html.grafik-dusuk *{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}';
      document.head.appendChild(stil);
    }
  }
  function duyur() {
    var p = profil();
    dprUygula(); sinif();
    try { window.dispatchEvent(new CustomEvent('mranduv-grafik', { detail: p })); } catch (e) {}
    try { O.degisti && O.degisti(p); } catch (e) {}
    try { window.dispatchEvent(new Event('resize')); } catch (e) {}
    yenile();
  }
  function ayarla(s) {
    if (SIRA.indexOf(s) < 0 || s === secim) return;
    var once = seviye();
    secim = s;
    try { localStorage.setItem(K, s); } catch (e) {}
    if (s === 'oto') { try { localStorage.removeItem(KO); } catch (e) {} otoSev = null; }
    if (seviye() !== once) duyur(); else yenile();
  }
  function dongu() { ayarla(SIRA[(SIRA.indexOf(secim) + 1) % SIRA.length]); return etiket(); }

  /* ---- Otomatik'te kare hızı izleme: takılırsa bir kademe in ---- */
  (function izle() {
    var n = 0, t0 = 0, kotu = 0, bas = performance.now();
    function kare(t) {
      if (document.hidden) { t0 = 0; n = 0; requestAnimationFrame(kare); return; }
      if (!t0) t0 = t;
      n++;
      if (t - t0 >= 3000) {
        var fps = n * 1000 / (t - t0);
        if (secim === 'oto' && t - bas > 8000) {
          kotu = fps < 40 ? kotu + 1 : 0;
          if (kotu >= 2) {
            kotu = 0;
            var s = seviye(), i = SIRA.indexOf(s);
            if (i > 1) {
              otoSev = SIRA[i - 1];
              try { localStorage.setItem(KO, JSON.stringify({ s: otoSev, t: Date.now() })); } catch (e) {}
              duyur();
            }
          }
        }
        t0 = t; n = 0;
      }
      requestAnimationFrame(kare);
    }
    requestAnimationFrame(kare);
  })();

  /* ---- Ayarlar satırı ---- */
  var YAZI = {
    tr: { baslik: 'Grafik', oto: 'Otomatik', dusuk: 'Düşük', orta: 'Orta', yuksek: 'Yüksek' },
    en: { baslik: 'Graphics', oto: 'Auto', dusuk: 'Low', orta: 'Medium', yuksek: 'High' }
  };
  function dil() {
    var l = 'tr';
    try { l = (O.dil && O.dil()) || document.documentElement.lang || 'tr'; } catch (e) {}
    return String(l).slice(0, 2) === 'en' ? 'en' : 'tr';
  }
  function T(k) { return YAZI[dil()][k]; }
  function deger(s) {
    s = s || secim;
    return s === 'oto' ? T('oto') + ' (' + T(seviye()) + ')' : T(s);
  }
  function etiket(s) { return s ? T(s) : T('baslik') + ': ' + deger(); }

  var kayit = [];
  function yenile() {
    kayit = kayit.filter(function (x) { return x.d.isConnected; });
    kayit.forEach(function (x) {
      // v1.1: yazı değişmediyse dokunulmaz (aksi halde kendi gözcüsünü tetikleyip boşuna döner)
      var yaz = function (el, v) { if (el && el.textContent !== v) el.textContent = v; };
      if (x.tek) yaz(x.d, etiket()); else { yaz(x.d, deger()); yaz(x.y, T('baslik')); }
      if (x.d.classList) x.d.classList.toggle('sesAyarKapali', false);
    });
  }
  function bagla(x) {
    x.d.addEventListener('click', function (e) { e.preventDefault(); e.stopImmediatePropagation(); dongu(); }, true);
    kayit.push(x);
  }
  function temizle(el) {
    [el].concat(Array.prototype.slice.call(el.querySelectorAll('*'))).forEach(function (e) {
      Array.prototype.slice.call(e.attributes).forEach(function (a) {
        if (a.name === 'id' || a.name === 'for' || a.name === 'href' || a.name === 'hidden' || a.name === 'aria-pressed' || a.name.indexOf('data-') === 0 || a.name.indexOf('on') === 0) e.removeAttribute(a.name);
      });
    });
    el.hidden = false; el.style.display = '';
    if (el.classList) { el.classList.remove('sesAyarKapali'); el.classList.remove('sesAyarSatir'); el.classList.add('grafikAyarSatir'); }
    Array.prototype.forEach.call(el.querySelectorAll('.sesAyarKapali'), function (e) { e.classList.remove('sesAyarKapali'); });
  }
  function kopyala(ornek) {
    var dugme = ornek.matches && ornek.matches('button,a,[role=button],input,select');
    var satir = dugme ? ornek.parentElement : ornek;   // örnek bir satırsa kendisi kopyalanır
    var tek = dugme && (!satir || satir.querySelectorAll('button,a,[role=button]').length > 1 || O.ayarTek);
    if (ornek.matches && ornek.matches('input,select')) tek = false;
    if (!dugme && !ornek.querySelector('button,a,[role=button],input,select')) tek = true;
    var hedef = tek ? ornek : satir;
    var c = hedef.cloneNode(true); temizle(c);
    if (tek) { bagla({ d: c, tek: 1 }); return { el: c, hedef: hedef }; }
    var bd = c.querySelector('button,a,[role=button]');
    if (!bd) { var g = c.querySelector('input,select'); bd = document.createElement('button'); bd.type = 'button'; bd.className = 'sesAyarDugme'; if (g) g.parentNode.replaceChild(bd, g); else c.appendChild(bd); }
    var yz = null;
    Array.prototype.some.call(c.children, function (ch) { if (ch !== bd && !ch.contains(bd)) { yz = ch; return true; } return false; });
    bagla(yz ? { d: bd, y: yz } : { d: bd, tek: 1 });
    return { el: c, hedef: hedef };
  }
  function ekle(ornek, sonrasi) {
    if (ornek.__grafik && ornek.__grafik.isConnected) return;
    var r = kopyala(ornek);
    var once = sonrasi || r.hedef;
    once.parentNode.insertBefore(r.el, once.nextSibling);
    ornek.__grafik = r.el;
  }
  function satirEkle() {
    if (O.ayarSatiri) {
      Array.prototype.forEach.call(document.querySelectorAll(O.ayarSatiri), function (o) { ekle(o, o.__sesAyar && o.__sesAyar.length ? o.__sesAyar[o.__sesAyar.length - 1] : null); });
    } else if (O.kendiliginden !== false) {
      // SesAyar satırlarının hemen altına: her grubun son satırı örnek olur
      var g = document.querySelectorAll('.sesAyarSatir');
      Array.prototype.forEach.call(g, function (s) {
        if (s.classList.contains('grafikAyarSatir')) return;
        var n = s.nextElementSibling;
        if (n && n.classList && n.classList.contains('sesAyarSatir')) return;
        if (n && n.classList && n.classList.contains('grafikAyarSatir')) return;
        ekle(s, s);
      });
    }
    yenile();
  }
  function satirlar(el) {
    var r = document.createElement('div'); r.className = 'grafikAyarSatir';
    var y = document.createElement('span'); var b = document.createElement('button'); b.type = 'button'; b.className = 'sesAyarDugme';
    r.appendChild(y); r.appendChild(b); el.appendChild(r);
    bagla({ d: b, y: y }); yenile();
    return r;
  }

  function threeBagla(renderer, o) {
    o = o || {};
    function uy() {
      var p = profil();
      try { renderer.setPixelRatio(p.pikselOrani); } catch (e) {}
      try {
        if (renderer.shadowMap) { renderer.shadowMap.enabled = p.golge > 0; renderer.shadowMap.needsUpdate = true; }
        if (o.gunes && o.gunes.shadow) {
          var ms = p.golge >= 2 ? 2048 : 1024;
          o.gunes.castShadow = p.golge > 0;
          if (o.gunes.shadow.mapSize.x !== ms) { o.gunes.shadow.mapSize.set(ms, ms); if (o.gunes.shadow.map) { o.gunes.shadow.map.dispose(); o.gunes.shadow.map = null; } }
        }
      } catch (e) {}
      try { var c = renderer.domElement; renderer.setSize(c.clientWidth || innerWidth, c.clientHeight || innerHeight, false); } catch (e) {}
    }
    uy(); window.addEventListener('mranduv-grafik', uy);
    return uy;
  }

  function silmeKur() {
    try {
      var rem = Storage.prototype.removeItem, clr = Storage.prototype.clear;
      function sifir() { if (secim !== 'oto') { secim = 'oto'; otoSev = null; duyur(); } }
      Storage.prototype.removeItem = function (k) { rem.call(this, k); if (this === localStorage && k === K) sifir(); };
      Storage.prototype.clear = function () { clr.call(this); if (this === localStorage) sifir(); };
    } catch (e) {}
  }

  var gozcu = null;
  function gozle() {
    if (gozcu || !document.body) return;
    var bek = 0;
    gozcu = new MutationObserver(function () { if (bek) return; bek = 1; setTimeout(function () { bek = 0; satirEkle(); }, 40); });
    gozcu.observe(document.body, { childList: true, subtree: true });
    setInterval(yenile, 1500);
    satirEkle();
  }

  window.GrafikAyar = {
    kur: function (o) { for (var k in o) O[k] = o[k]; dprUygula(); gozle(); satirEkle(); try { O.degisti && O.degisti(profil()); } catch (e) {} },
    seviye: seviye, secim: function () { return secim; }, profil: profil,
    ayarla: ayarla, dongu: dongu, etiket: etiket, deger: deger,
    satirlar: satirlar, yenile: yenile, threeBagla: threeBagla,
    gercekDpr: function () { return gercekDpr; }
  };
  dprUygula(); silmeKur();
  if (document.documentElement) sinif();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { sinif(); gozle(); }); else gozle();
})();
