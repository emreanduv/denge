/* oyun-kolu.js v1 — Mr. Anduv! ortak oyun kolu çekirdeği (G111, 29 Kasım 2026).
   Kaynak: emreanduv/kervan-yolu www/oyun-kolu.js; bütün ürünlere BİREBİR kopyalanır.
   Neden: Steam (Steam Deck), masaüstü, Quest ve Bluetooth kollu telefonlarda oyun kolu şart.
   Nasıl: Gamepad API'den okunan kol, oyunun ZATEN bildiği klavye tuşlarına çevrilir (keydown/keyup, e.code).
   WASD + oklar kuralına uyan her oyun bu dosyayla kendiliğinden kolla oynanır; oyuna ayrı kod yazılmaz.
   Menülerde (isteğe bağlı) yön tuşları görünen düğmeler arasında gezer, A basar, B geri.

   Kullanım:
     <script src="oyun-kolu.js"></script>
     OyunKolu.kur({
       esle: { a:'Space', b:'Escape', x:'KeyE', y:'KeyQ', lb:'KeyQ', rb:'KeyE', lt:'ArrowDown', rt:'ArrowUp', geri:'KeyC', baslat:'KeyP' }, // isteğe bağlı
       menu: () => oyunMenudeMi,     // isteğe bağlı: true ise kol DOM düğmeleri arasında gezer
       ilk: () => anaDugme,          // isteğe bağlı: menüye girince ilk odaklanacak düğme
       geriMenu: () => {},           // isteğe bağlı: menüde B'ye basınca (yoksa Escape gönderilir)
       bildir: (yazi) => toast(yazi) // isteğe bağlı: kol bağlanınca kısa yazı
     });
   Varsayılan eşleme (standart kol düzeni, Xbox adlarıyla):
     sol çubuk / yön haçı → oklar · A → Boşluk · B → Esc · X → E · Y → Q · LB → Q · RB → E
     LT → Aşağı ok · RT → Yukarı ok · Geri/Select → C · Start/Menü → P */
(function () {
  'use strict';
  if (window.OyunKolu) return;
  var KC = { ArrowUp: 38, ArrowDown: 40, ArrowLeft: 37, ArrowRight: 39, Space: 32, Enter: 13, Escape: 27, ShiftLeft: 16, Tab: 9 };
  function kodSayi(c) {
    if (KC[c]) return KC[c];
    var m = /^Key([A-Z])$/.exec(c); if (m) return m[1].charCodeAt(0);
    m = /^Digit(\d)$/.exec(c); if (m) return 48 + +m[1];
    return 0;
  }
  function kodAd(c) {
    if (c === 'Space') return ' ';
    var m = /^Key([A-Z])$/.exec(c); if (m) return m[1].toLowerCase();
    m = /^Digit(\d)$/.exec(c); if (m) return m[1];
    return c;
  }
  var VARS = { a: 'Space', b: 'Escape', x: 'KeyE', y: 'KeyQ', lb: 'KeyQ', rb: 'KeyE', lt: 'ArrowDown', rt: 'ArrowUp', geri: 'KeyC', baslat: 'KeyP' };
  var DUG = { a: 0, b: 1, x: 2, y: 3, lb: 4, rb: 5, lt: 6, rt: 7, geri: 8, baslat: 9 };
  var O = {}, esle = {}, basili = {}, onceki = {}, calisiyor = false, bagliIdi = false, tekrarT = {};
  var hedefEl = function () { return document.activeElement && document.activeElement !== document.body ? document.activeElement : document; };

  function gonder(tur, code) {
    try {
      var ev = new KeyboardEvent(tur, { code: code, key: kodAd(code), bubbles: true, cancelable: true });
      var kc = kodSayi(code);
      try { Object.defineProperty(ev, 'keyCode', { get: function () { return kc; } }); Object.defineProperty(ev, 'which', { get: function () { return kc; } }); } catch (e) {}
      ev._oyunKolu = true;
      // Yazı kutusuna değil, sayfaya gönder (oyunlar window/document dinler)
      var h = hedefEl(); if (h && /^(INPUT|TEXTAREA|SELECT)$/.test(h.tagName)) h = document;
      h.dispatchEvent(ev);
    } catch (e) {}
  }
  function bas(code) { if (basili[code]) return; basili[code] = 1; gonder('keydown', code); }
  function birak(code) { if (!basili[code]) return; basili[code] = 0; gonder('keyup', code); }
  function hepsiniBirak() { for (var k in basili) if (basili[k]) birak(k); }

  /* ---- Menüde gezinme (DOM düğmeleri) ---- */
  var SECICI = 'button,[role=button],a[href],input[type=range],input[type=checkbox],select,.btn,[data-kol]';
  function gorunur(el) {
    if (el.disabled || el.getAttribute('aria-hidden') === 'true') return false;
    var r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4 || r.bottom < 0 || r.right < 0 || r.top > innerHeight || r.left > innerWidth) return false;
    var s = getComputedStyle(el); if (s.visibility === 'hidden' || s.pointerEvents === 'none' || +s.opacity < 0.05) return false;
    var cx = Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), cy = Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2));
    var ust = document.elementFromPoint(cx, cy);
    return !ust || ust === el || el.contains(ust) || ust.contains(el);
  }
  function adaylar() { return Array.prototype.filter.call(document.querySelectorAll(SECICI), gorunur); }
  var odak = null;
  function odakla(el) {
    if (odak && odak !== el) odak.classList.remove('kol-odak');
    odak = el; if (!el) return;
    el.classList.add('kol-odak');
    try { el.focus({ preventScroll: true }); } catch (e) {}
    try { el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {}
  }
  function yon(dx, dy) {
    var l = adaylar(); if (!l.length) return;
    if (!odak || l.indexOf(odak) < 0) { odakla(l[0]); return; }
    var a = odak.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2, en = null, ed = 1e9;
    l.forEach(function (el) {
      if (el === odak) return;
      var b = el.getBoundingClientRect(), bx = b.left + b.width / 2, by = b.top + b.height / 2, vx = bx - ax, vy = by - ay;
      var ileri = dx ? vx * dx : vy * dy; if (ileri <= 2) return;
      var yan = dx ? Math.abs(vy) : Math.abs(vx);
      var d = ileri + yan * 2.2; if (d < ed) { ed = d; en = el; }
    });
    if (en) odakla(en);
  }
  function tikla() {
    if (!odak) return;
    if (odak.tagName === 'INPUT' && odak.type === 'range') return;
    try { odak.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); odak.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); } catch (e) {}
    odak.click();
  }
  function kaydir(el, yonu) {
    if (!el || el.tagName !== 'INPUT' || el.type !== 'range') return false;
    var st = +el.step || 1; el.value = Math.min(+el.max, Math.max(+el.min, +el.value + st * yonu * Math.max(1, ((+el.max - +el.min) / st) / 20)));
    el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }

  function oku() {
    var l = navigator.getGamepads ? navigator.getGamepads() : [];
    for (var i = 0; i < l.length; i++) if (l[i] && l[i].connected && l[i].buttons && l[i].buttons.length) return l[i];
    return null;
  }
  function adim() {
    requestAnimationFrame(adim);
    var g = oku();
    if (!g) { if (bagliIdi) { bagliIdi = false; hepsiniBirak(); onceki = {}; } return; }
    if (!bagliIdi) { bagliIdi = true; if (O.bildir) try { O.bildir(dilTr() ? 'Oyun kolu bağlandı' : 'Controller connected'); } catch (e) {} }
    var b = function (i) { var x = g.buttons[i]; return !!(x && (x.pressed || x.value > 0.5)); };
    var ax = g.axes[0] || 0, ay = g.axes[1] || 0;
    var s = {
      sol: b(14) || ax < -0.45, sag: b(15) || ax > 0.45, yuk: b(12) || ay < -0.45, asa: b(13) || ay > 0.45
    };
    for (var k in DUG) s[k] = b(DUG[k]);
    var menude = false; try { menude = !!(O.menu && O.menu()); } catch (e) {}
    var simdi = performance.now();
    if (menude) {
      hepsiniBirak();
      if (!odak || !odak.isConnected || !gorunur(odak)) { var l0 = adaylar(); if (l0.length) { var ilk = null; try { ilk = O.ilk && O.ilk(); } catch (e) {} odakla((ilk && l0.indexOf(ilk) >= 0 && ilk) || l0.filter(function (el) { return el.autofocus || /(^|\s)(gold|primary|ana|birincil|go|cta|main)(\s|$)/i.test(el.className || '') || /^(go|play|start|basla|oyna)/i.test(el.id || ''); })[0] || l0[0]); } }
      var yonler = [['sol', -1, 0], ['sag', 1, 0], ['yuk', 0, -1], ['asa', 0, 1]];
      yonler.forEach(function (y) {
        var ad = y[0];
        if (s[ad] && (!onceki[ad] || simdi > (tekrarT[ad] || 0))) {
          tekrarT[ad] = simdi + (onceki[ad] ? 140 : 420);
          if (!(y[1] && kaydir(odak, y[1]))) yon(y[1], y[2]);
        }
      });
      if (s.a && !onceki.a) tikla();
      if (s.b && !onceki.b) {
        var gm = false; if (O.geriMenu) try { gm = O.geriMenu() !== false; } catch (e) {}
        if (!gm) {
          var gd = adaylar().filter(function (el) { return /(^|[-_ ])(geri|back|kapat|close)/i.test((el.id || '') + ' ' + (el.className || '')) || /^\s*(‹|←|✕|×|Geri|Back|Kapat|Close)/.test(el.textContent || ''); })[0];
          if (gd) gd.click(); else { gonder('keydown', 'Escape'); gonder('keyup', 'Escape'); }
        }
      }
      if (s.baslat && !onceki.baslat) { gonder('keydown', esle.baslat); gonder('keyup', esle.baslat); }
    } else {
      if (odak) { odak.classList.remove('kol-odak'); odak = null; }
      var yonKod = { sol: 'ArrowLeft', sag: 'ArrowRight', yuk: 'ArrowUp', asa: 'ArrowDown' };
      var iste = {};
      for (var y2 in yonKod) if (s[y2]) iste[yonKod[y2]] = 1;
      for (var d in DUG) if (s[d] && esle[d]) iste[esle[d]] = 1;
      var hepsi = {}; for (var c in basili) hepsi[c] = 1; for (var c2 in iste) hepsi[c2] = 1;
      for (var c3 in hepsi) { if (iste[c3]) bas(c3); else birak(c3); }
    }
    onceki = s;
  }
  function dilTr() { try { return (O.dil ? O.dil() : (document.documentElement.lang || 'tr')).indexOf('en') !== 0; } catch (e) { return true; } }
  function kur(o) {
    O = o || {}; esle = {}; for (var k in VARS) esle[k] = VARS[k];
    if (O.esle) for (var k2 in O.esle) esle[k2] = O.esle[k2];
    if (!document.getElementById('kol-stil')) {
      var st = document.createElement('style'); st.id = 'kol-stil';
      st.textContent = '.kol-odak{outline:3px solid #ffd54a!important;outline-offset:3px!important;box-shadow:0 0 0 6px rgba(255,213,74,.25)!important}';
      (document.head || document.documentElement).appendChild(st);
    }
    addEventListener('blur', hepsiniBirak);
    if (!calisiyor && navigator.getGamepads) { calisiyor = true; requestAnimationFrame(adim); }
  }
  window.OyunKolu = { kur: kur, bagli: function () { return !!oku(); }, surum: 1 };
})();
