/* uygulama-kolu.js v2 — Mr. Anduv! uygulamalarında oyun kolu ve Esc (G111, G166). Oyunların ortak oyun-kolu.js çekirdeğinin üstüne kurulur;
   Denge, Nutuk Salonu ve Yaşam Rehberi'nde BİREBİR aynıdır. Döngü ancak kol bağlanınca başlar (telefonda pil yemesin); kol yokken yalnız Esc dinlenir.
   Yön haçı / sol çubuk düğmeler arasında gezer, gidecek düğme yoksa sayfayı kaydırır · sağ çubuk kaydırır · A basar · B ve Esc açık pencereyi kapatır ya da geri döner.
   LB/RB sekme değiştirir (betik etiketindeki data-sekme seçicisi) · seçim ve sayı kutusunda A açar, yukarı/aşağı ve LB/RB değiştirir, A onaylar, B vazgeçer.
   Çerçeve içindeki modülde (iframe.modul ya da iframe[data-kol-modul]) de çalışır: B modülden çıkar, sekmelerden yukarı basınca modüle girilir.
   data-kol-modul (değeri: çıkış düğmesinin seçicisi) çerçevesinde bu betikler yoksa kol bağlıyken kendisi ekler (Nutuk Salonu'nun 3B salonu). */
(function () {
  'use strict';
  if (window.UygulamaKolu || !window.OyunKolu) return;
  var SEKME = (document.currentScript && document.currentScript.dataset.sekme) || '', KAYNAK = (document.currentScript && document.currentScript.src) || '';
  var UST = null; try { if (parent !== window) UST = parent.UygulamaKolu || null; } catch (e) { /* başka köken */ }
  var modulEski = null, icinde = false, secim = null, yonSon = 0;
  var pad = function () { var l = navigator.getGamepads ? navigator.getGamepads() : []; for (var i = 0; i < l.length; i++) if (l[i] && l[i].connected && l[i].buttons.length) return l[i]; return null; };
  var gor = function (el) {
    if (!el || el.disabled) return false; var r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || r.bottom < 4 || r.top > innerHeight - 4 || r.right < 4 || r.left > innerWidth - 4) return false;
    var u = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2))); return !!u && (u === el || el.contains(u));
  };
  function modul() { var f = document.querySelector('iframe.modul,iframe[data-kol-modul]'); f = f && f.getClientRects().length ? f : null; if (f !== modulEski) { modulEski = f; icinde = !!f; } return f; }
  function iceride() { return !!(modul() && icinde && ![].some.call(document.querySelectorAll('.rh-kart button'), gor)); }   // üstte ipucu kartı varsa önce o
  function gezilir() { return !(document.getElementById('dilSoru')) && !secim && (UST ? UST.icinde() : !iceride()); }   // dil sorusunun kolu dil.js'tedir
  var odak = function () { var o = document.querySelector('.kol-odak'); return o && o.isConnected ? o : null; };

  /* ---- kaydırma ---- */
  function kaydirilan() {
    for (var e = document.elementFromPoint(innerWidth / 2, innerHeight / 2); e && e !== document.body && e !== document.documentElement; e = e.parentElement) if (e.scrollHeight > e.clientHeight + 8 && /auto|scroll/.test(getComputedStyle(e).overflowY)) return e;
    var k = document.scrollingElement || document.documentElement, g = document.body;
    return k !== g && k.scrollHeight <= k.clientHeight + 2 && g.scrollHeight > g.clientHeight + 8 ? g : k;   // Yaşam Rehberi'nde kayan sayfa değil gövdedir
  }
  function kaydir(y) { yonSon = Math.sign(y); var k = kaydirilan(), o = k.scrollTop; k.scrollTop = o + y; return k.scrollTop !== o; }
  // Ekranın üst ya da alt kenarına yapışık çubuklar (sekmeler, başlık): sayfa o yöne kaydırılabildiği sürece odağa kapalıdır,
  // yoksa odak çubukta kalır ve sayfanın devamına inilemez. Çekirdek aria-hidden olanı atlar.
  var cubuklar = [], cubukT = 0;
  function cubukAc() { [].forEach.call(document.querySelectorAll('[data-kol-kapali]'), function (x) { x.removeAttribute('aria-hidden'); x.removeAttribute('data-kol-kapali'); }); }
  function cubukBak(t) {
    if (t > cubukT) {
      cubukT = t + 400; cubuklar = []; cubukAc(); var ka = kaydirilan(), kok = document.scrollingElement;
      [].forEach.call(document.querySelectorAll('button,a[href]'), function (x) {
        for (var e = x; e && e !== document.body; e = e.parentElement) if (/fixed|sticky/.test(getComputedStyle(e).position)) {
          var r = e.getBoundingClientRect(); if (cubuklar.indexOf(e) < 0 && r.width > innerWidth * 0.9 && r.height < innerHeight * 0.35 && (r.top < 4 || r.bottom > innerHeight - 4)) cubuklar.push(e); return;
        }
        if (ka === kok || ka.contains(x) || ka.closest('dialog')) return;   // sayfa değil iç kutu kayıyorsa onun dışındaki başlık ve sekmeler de çubuktur
        for (e = x; e.parentElement && !e.parentElement.contains(ka); e = e.parentElement); if (e !== document.body && cubuklar.indexOf(e) < 0) cubuklar.push(e);
      });
    }
    if (!cubuklar.length) return; var k = kaydirilan(), yukari = k.scrollTop > 2, asagi = k.scrollTop + k.clientHeight < k.scrollHeight - 2;
    cubuklar.forEach(function (c) {
      var kapa = c.getBoundingClientRect().top < innerHeight / 2 ? yukari : asagi;
      [].forEach.call(c.querySelectorAll('button,a[href],select,input,[data-kol]'), function (x) {
        if (kapa) { if (!x.hasAttribute('aria-hidden')) { x.setAttribute('aria-hidden', 'true'); x.setAttribute('data-kol-kapali', ''); } }
        else if (x.hasAttribute('data-kol-kapali')) { x.removeAttribute('aria-hidden'); x.removeAttribute('data-kol-kapali'); }
      });
    });
  }
  var sabitMi = function (el) { for (var e = el; e && e !== document.body; e = e.parentElement) if (/fixed|sticky/.test(getComputedStyle(e).position)) return true; return false; };
  // odak ekrandan çıkınca: kaydırılan yönün başındaki içerik düğmesi; açık pencere ya da ipucu varsa onun ana düğmesi
  function ilk() {
    var d = donus; donus = null; if (d && gor(d)) return d;   // seçim kutusundan çıkınca odak yerinde kalır
    var ana = [].filter.call(document.querySelectorAll('.rh-kart button,.tipcard button'), gor)[0]; if (ana) return ana;
    var l = [].filter.call(document.querySelectorAll('button,a[href],select,input[type=range],input[type=checkbox],[role=button],[data-kol]'), gor), ic = l.filter(function (x) { return !sabitMi(x) && !(SEKME && x.matches(SEKME)); });
    if (!ic.length) ic = l; ic.sort(function (a, b) { return a.getBoundingClientRect().top - b.getBoundingClientRect().top; }); return yonSon < 0 ? ic[ic.length - 1] : ic[0];
  }

  /* ---- geri: açık pencerenin kapatma düğmesi, yoksa bir önceki sayfa, modülde çıkış ---- */
  // ✕ tek başına yetmez: kayıt silme düğmeleri de ✕'dir (Denge'de Esc egzersizi siliyordu). Düğmenin adı, kimliği ya da eylemi "kapat" demeli.
  var KAPAT = /^\s*(((Kapat|Close)\s*[✕✖×]?)|Vazgeç|Cancel|Anladım|Got it)\s*$/i, CARPI = /^\s*[✕✖×]\s*$/, GERI = /^\s*([‹←]\s*\S|Geri|Back)/i;
  // Kaydı değiştiren düğme, adı "Vazgeç" bile olsa kapatma düğmesi değildir (oruç kaydındaki Vazgeç kaydı siliyordu).
  function kapatir(x) {
    if (/^\s*(set|sil|del|remove|reset|kaldir|temizle)/i.test(x.getAttribute('onclick') || '')) return false;
    var ad = x.getAttribute('aria-label') || ''; if (/^(kapat|close)$/i.test(ad) || KAPAT.test(x.textContent)) return true;
    return CARPI.test(x.textContent) && /kapat|close/i.test([x.id, x.className, x.getAttribute('onclick') || ''].concat(Object.keys(x.dataset).map(function (k) { return x.dataset[k]; })).join(' '));
  }
  function geri(yalnizPencere) {
    var d = document.querySelector('dialog[open]'), l = [].filter.call((d || document).querySelectorAll('button,a[href],[role=button]'), gor);
    var b = l.filter(kapatir)[0]; if (b) { b.click(); return true; }
    if (d) { d.close(); return true; } if (yalnizPencere) return false;
    b = l.filter(function (x) { return GERI.test(x.textContent) || /^(geri|back)/i.test(x.getAttribute('aria-label') || ''); })[0]; if (b) { b.click(); return true; }
    if (UST) { UST.cik(); return true; } if (location.hash.length > 2) history.back(); return true;
  }
  addEventListener('keydown', function (e) { if (e.code !== 'Escape' || e.defaultPrevented || e._oyunKolu || e.isComposing || document.querySelector('dialog[open]')) return; if (geri(true)) e.preventDefault(); });

  function sekme(yon) {
    if (!SEKME) return; var l = [].filter.call(document.querySelectorAll(SEKME), function (x) { return x.getClientRects().length; }); if (l.length < 2) return;
    var i = -1; [function (x) { return /(^| )(on|aktif|active)( |$)/.test(x.className); }, function (x) { return x.getAttribute('aria-current') === 'page' || x.getAttribute('aria-selected') === 'true'; }].forEach(function (f) { if (i < 0) i = l.findIndex(f); });
    if (i < 0) i = yon > 0 ? -1 : 0; var h = l[(i + yon + l.length) % l.length]; yonSon = 0; h.click(); try { h.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) { /* */ }
  }

  /* ---- seçim kutusu ---- */
  var sayiMi = function (s) { return s.tagName === 'INPUT' && s.type === 'number'; };
  function secimBasla(s) { secim = { el: s, ilk: sayiMi(s) ? s.value : s.selectedIndex }; s.classList.add('kol-secim'); }
  var donus = null;
  function secimBitir(onay) { var s = secim; secim = null; donus = s.el; s.el.classList.remove('kol-secim'); var al = sayiMi(s.el) ? 'value' : 'selectedIndex'; if (!onay) { s.el[al] = s.ilk; return; } if (s.el[al] !== s.ilk) { s.el.dispatchEvent(new Event('input', { bubbles: true })); s.el.dispatchEvent(new Event('change', { bubbles: true })); } }
  function secimGez(n) {
    var s = secim.el; if (sayiMi(s)) { if (s.value === '') s.value = s.placeholder && +s.placeholder.replace(',', '.') > 0 ? +s.placeholder.replace(',', '.') : s.min || 0; try { if (n > 0) s.stepDown(n); else s.stepUp(-n); } catch (e) { /* step=any */ s.value = +s.value - n; } return; }   // yukarı artırır
    var i = Math.max(0, Math.min(s.options.length - 1, s.selectedIndex + n)); s.selectedIndex = i; }

  var bos = {}; ['a', 'b', 'x', 'y', 'lb', 'rb', 'lt', 'rt', 'geri', 'baslat'].forEach(function (k) { bos[k] = 'Unidentified'; });
  // Çekirdek gezinme dışında yön tuşu üretir (oyunlar için); uygulamada istenmez
  ['keydown', 'keyup'].forEach(function (t) { addEventListener(t, function (e) { if (e._oyunKolu) e.stopImmediatePropagation(); }, true); });
  var EK = ['input:not([type=hidden]):not([type=file])', 'textarea', 'summary', '[onclick]'].map(function (x) { return x + ':not([data-kol])'; }).join(','), isaretT = 0;   // çekirdeğin bilmediği tıklanabilirler
  // Çekirdek geniş düğmelerde sağ/sol yerine alttaki satıra inebiliyor: aynı satırda komşu varsa o seçilir (odak bir kare sonra ilk() ile taşınır)
  var kapaliAn = null;
  function komsu(el, yn) {
    var a = el.getBoundingClientRect(), en = null, ed = 1e9;
    [].forEach.call(document.querySelectorAll('button,a[href],select,input,textarea,[role=button],[data-kol]'), function (x) {
      if (x === el || x.contains(el) || el.contains(x) || x.getAttribute('aria-hidden') === 'true') return; var r = x.getBoundingClientRect(), ust = Math.min(a.bottom, r.bottom) - Math.max(a.top, r.top);
      if (ust < Math.min(a.height, r.height) * 0.4) return; var d = yn > 0 ? r.left - a.right : a.left - r.right; if (d < -4 || d >= ed || !gor(x)) return; ed = d; en = x;
    }); return en;
  }
  function modulKur() {
    var m = modul(); if (!m) return;
    try {
      var w = m.contentWindow, d = m.contentDocument; if (!d || d.readyState !== 'complete' || d.URL === 'about:blank') return;
      if (w.UygulamaKolu) w.UygulamaKolu.basla();
      else if (m.hasAttribute('data-kol-modul') && !w.__kolEklendi) { w.__kolEklendi = 1; [KAYNAK.replace('uygulama-kolu.js', 'oyun-kolu.js'), KAYNAK].forEach(function (u) { var x = d.createElement('script'); x.async = false; x.src = u; d.head.appendChild(x); }); }
    } catch (e) { /* başka köken */ }
  }
  var basladi = false;
  function basla() {
  if (basladi) return; basladi = true;
  OyunKolu.kur({ esle: bos, menu: gezilir, ilk: ilk, geriMenu: function () { geri(false); return true; }, dil: function () { return window.DIL ? DIL.kod : document.documentElement.lang || 'tr'; } });
  var st = document.createElement('style'); st.textContent = '.kol-secim{outline:4px solid #2fe3cf!important;outline-offset:3px!important}'; document.head.appendChild(st);

  // Çekirdeğin döngüsünden sonra çalışır: odak yerinden oynamadıysa aynı basış sayfayı kaydırır
  var once = {}, sonOdak = null, t0 = performance.now(), basT = 0;
  (function dongu() {
    requestAnimationFrame(dongu); var t = performance.now(), dt = Math.min(0.05, (t - t0) / 1000); t0 = t;
    var g = pad(); if (!g) { if (Object.keys(once).length) cubukAc(); once = {}; return; }
    var b = function (i) { return !!(g.buttons[i] && (g.buttons[i].pressed || g.buttons[i].value > 0.5)); }, ay = g.axes[1] || 0, sy = g.axes[3] || 0;
    var s = { a: b(0), b: b(1), lb: b(4), rb: b(5), yuk: b(12) || ay < -0.45, asa: b(13) || ay > 0.45, sol: b(14) || (g.axes[0] || 0) < -0.45, sag: b(15) || (g.axes[0] || 0) > 0.45 }, yeni = function (k) { return s[k] && !once[k]; }, o = odak(), dikey = (s.asa ? 1 : 0) - (s.yuk ? 1 : 0);
    cubukBak(t);
    if (t > isaretT) { isaretT = t + 400; modulKur(); [].forEach.call(document.querySelectorAll(EK), function (x) { x.setAttribute('data-kol', ''); }); }
    if (secim) {
      if (!secim.el.isConnected) secim = null;
      else if (yeni('a')) secimBitir(true); else if (yeni('b')) secimBitir(false);
      else { if (dikey && (yeni('asa') || yeni('yuk') || t > basT)) { basT = t + (yeni('asa') || yeni('yuk') ? 380 : 70); secimGez(dikey); } var on = sayiMi(secim.el) ? -10 : 10; if (yeni('rb')) secimGez(on); if (yeni('lb')) secimGez(-on); }
    } else if (gezilir()) {
      if (yeni('a') && o && (o.tagName === 'SELECT' || sayiMi(o)) && o === sonOdak) secimBasla(o);
      if (kapaliAn) { kapaliAn.removeAttribute('aria-hidden'); kapaliAn = null; }
      if ((s.sol || s.sag) && o && sonOdak && o !== sonOdak && sonOdak.isConnected) { var kom = komsu(sonOdak, s.sag ? 1 : -1); if (kom && kom !== o && !o.hasAttribute('aria-hidden')) { donus = kom; kapaliAn = o; o.setAttribute('aria-hidden', 'true'); } }
      if (Math.abs(sy) > 0.2) kaydir(sy * 1100 * dt);
      if (dikey) {
        if (yeni('asa') || yeni('yuk')) { basT = t + 420; if (o && o === sonOdak && !kaydir(dikey * innerHeight * 0.4) && !UST && dikey < 0 && modul()) icinde = true; }
        else if (o !== sonOdak) basT = t + 200; else if (t > basT) kaydir(dikey * 700 * dt);
      }
      if (!UST) { if (yeni('lb')) sekme(-1); if (yeni('rb')) sekme(1); }
    } else if (!UST && iceride() && !modul().hasAttribute('data-kol-modul')) { if (yeni('lb')) sekme(-1); if (yeni('rb')) sekme(1); }   // modüldeyken de sekmeler ana pencerededir
    once = s; sonOdak = odak();
  })();
  }
  addEventListener('gamepadconnected', basla); if (pad() || (UST && UST.basladi())) basla();
  window.UygulamaKolu = { basla: basla, basladi: function () { return basladi; }, icinde: iceride, cik: function () { var m = modul(), q = m && m.getAttribute('data-kol-modul'); icinde = false; if (q) document.querySelector(q).click(); }, geri: geri };
})();
