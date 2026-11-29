/* titresim.js v1 — Mr. Anduv! ortak titreşim çekirdeği (G110, 29 Kasım 2026).
   Kaynak: emreanduv/kervan-yolu www/titresim.js; bütün ürünlere BİREBİR kopyalanır.
   Neden: iPhone/iPad'de navigator.vibrate yoktur, oyunlardaki titreşim iOS'ta hiç çalışmıyordu.
   Ne yapar:
   - Uygulama içinde (Capacitor) @capacitor/haptics eklentisiyle gerçek dokunuş titreşimi verir (iOS + Android).
   - navigator.vibrate'i sarar: oyunlardaki eski navigator.vibrate(…) çağrıları kendiliğinden iPhone'da da çalışır.
   - Bağlı bir oyun kolu varsa (Steam, masaüstü, Quest) kolun motorunu da titretir.
   - Aç/kapa: Titresim.ayarla(false) — cihazda 'mrAnduvTitresim' anahtarında saklanır (oyunun kendi ayarı varsa o da geçerli kalır).
   Kullanım: <script src="titresim.js"></script> (ses-kurtarici.js'den hemen sonra), sonra
     Titresim.hafif()  — dokunuş, düğme, top sekmesi
     Titresim.orta()   — vuruş, şut, isabet
     Titresim.agir()   — çarpışma, patlama, düşüş
     Titresim.basari() — gol, bölüm sonu, teslimat
     Titresim.hata()   — kaybetme, ceza
     Titresim.titret(ms | [ms, ara, ms…]) — navigator.vibrate ile aynı biçim
   Gereken paket: npm i @capacitor/haptics (Capacitor sürümüyle aynı ana sürüm) + npx cap sync. */
(function () {
  'use strict';
  if (window.Titresim) return;
  var ANAHTAR = 'mrAnduvTitresim';
  var asil = null;
  try { if (typeof navigator.vibrate === 'function') asil = navigator.vibrate.bind(navigator); } catch (e) {}

  function acik() { try { return localStorage.getItem(ANAHTAR) !== '0'; } catch (e) { return true; } }
  function ayarla(v) { try { localStorage.setItem(ANAHTAR, v ? '1' : '0'); } catch (e) {} if (v) orta(); }
  function H() {
    try {
      var C = window.Capacitor;
      if (C && C.isNativePlatform && C.isNativePlatform() && C.Plugins && C.Plugins.Haptics) return C.Plugins.Haptics;
    } catch (e) {}
    return null;
  }
  function kol(ms, guc) {
    try {
      if (!navigator.getGamepads) return false;
      var l = navigator.getGamepads(), ok = false;
      for (var i = 0; i < l.length; i++) {
        var g = l[i]; if (!g || !g.connected || !g.vibrationActuator || !g.vibrationActuator.playEffect) continue;
        g.vibrationActuator.playEffect('dual-rumble', { duration: Math.min(ms, 800), strongMagnitude: guc, weakMagnitude: Math.min(1, guc + 0.2) }).catch(function () {});
        ok = true;
      }
      return ok;
    } catch (e) { return false; }
  }
  function stil(ms) { return ms < 25 ? 'LIGHT' : ms < 70 ? 'MEDIUM' : 'HEAVY'; }
  function vur(h, ms) {
    try {
      if (ms <= 0) return;
      if (ms <= 200) h.impact({ style: stil(ms) });
      else h.vibrate({ duration: Math.min(ms, 1000) });
    } catch (e) {}
  }
  function titret(p) {
    if (!acik()) return false;
    var dizi = Array.isArray(p) ? p : [+p || 0];
    var toplam = 0, en = 0;
    for (var i = 0; i < dizi.length; i += 2) { toplam += +dizi[i] || 0; en = Math.max(en, +dizi[i] || 0); }
    if (toplam <= 0) { if (asil) try { asil(0); } catch (e) {} return true; }
    var h = H(), oldu = false;
    if (h) {
      var an = 0;
      for (var j = 0; j < dizi.length; j++) {
        var d = +dizi[j] || 0;
        if (j % 2 === 0) { if (an === 0) vur(h, d); else (function (dd) { setTimeout(function () { vur(h, dd); }, an); })(d); }
        an += d;
      }
      oldu = true;
    } else if (asil) {
      try { oldu = asil(p); } catch (e) {}
    }
    if (kol(toplam, en < 40 ? 0.35 : en < 100 ? 0.6 : 1)) oldu = true;
    return oldu;
  }
  function bildirim(tur, yedek) {
    if (!acik()) return;
    var h = H();
    if (h) { try { h.notification({ type: tur }); } catch (e) { titret(yedek); } kol(Array.isArray(yedek) ? 180 : yedek, 0.7); return; }
    titret(yedek);
  }
  function hafif() { return titret(15); }
  function orta() { return titret(40); }
  function agir() { return titret(110); }
  function basari() { bildirim('SUCCESS', [40, 60, 80]); }
  function hata() { bildirim('ERROR', [90, 50, 90]); }
  function secim() { var h = H(); if (h && acik()) { try { h.selectionChanged(); } catch (e) {} } else hafif(); }

  // Eski navigator.vibrate çağrıları da buradan geçsin (iPhone'da yoksa da tanımlanır)
  try { Object.defineProperty(navigator, 'vibrate', { value: titret, configurable: true, writable: true }); }
  catch (e) { try { navigator.vibrate = titret; } catch (e2) {} }

  window.Titresim = { titret: titret, hafif: hafif, orta: orta, agir: agir, basari: basari, hata: hata, secim: secim, acik: acik, ayarla: ayarla, surum: 1 };
})();
