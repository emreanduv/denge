/*
 * ses-kurtarici.js — Mr. Anduv! oyun ve uygulamaları için ortak ses koruyucu (v7, 21 Aralık 2026)
 *
 * v7 (Emre, 21 Aralık 2026, Malazgirt: 2.5.4'ten beri oyun saniyede 20 kareye düştü; Müzik: Kapalı'da akıyor):
 *  - Sessiz dürtme sesi (<audio>) artık DOKUNUŞTA çalınmaz; yalnız arka plandan dönüşte. iOS'ta oyunun içinde bir
 *    <audio> çalınması ses motorunu (AudioContext) "interrupted" yapıyor, bir sonraki dokunuş onu yeniden açıp
 *    dürtmeyi yine çalıyordu: her dokunuşta motor kesilip açılıyor, ara ara sıfırdan kuruluyor, oyun takılıyordu.
 *    2.5.3'te müzik hata yüzünden "dış müzik" sanıldığı için dürtme hiç çalmıyordu, oyun bu yüzden akıyordu.
 *  - Motoru sıfırdan kurma en çok 10 sn'de bir; dokunuşla uyandırma en çok 0,8 sn'de bir.
 *  - navigator.audioSession.type yalnız değişince yazılır.
 *  - SesKurtarici.tani(): uyandırma, dürtme, kurma sayaçları (akıcılık denetimi için).
 *
 * v6 (Emre, 19 Aralık 2026, Malazgirt: "yeni güncelleme gelince arka fonda çalan müzik çalmamaya başladı"):
 *  - Dış müziği kendiliğinden sezme artık varsayılan değil ('el'). Yerel kabuğun "dışarıda ses çalıyor" bildirimi
 *    oyunun kendi sesini de dış ses sanabiliyor, müzik bir daha gelmiyordu. Spotify dinlemek isteyen
 *    Ayarlar › Müzik › Kapalı der (ortak ses-ayar.js, G150). 'oto' seçen eski oyuncunun ayarı korunur.
 *  - disMuzikAyar('el' | 'oto' | 'acik'). iOS kabuğu yalnız secondaryAudioShouldBeSilencedHint'e bakar.
 *
 * v5 (Emre, 18 Aralık 2026, Kervan Yolu: "çıktım girdim gene ses yok"):
 *  - iOS dönüşte motoru "running" gösterip saatini de ilerletirken sessiz bırakabiliyor; saat
 *    denetimi bunu yakalamıyordu. Artık sayfa 1 sn'den uzun gizli kaldıysa, oyun yenidenKur()
 *    bildirdiyse, dönüşteki İLK DOKUNUŞTA motor sıfırdan kurulur (dokunuş içinde kurulan motor
 *    iOS'ta hemen çalar). Yeniden kurma yalnız dokunuşta yapılır, dönüşte üst üste kurulmaz.
 *    yenidenKur() bildirmeyen oyunlarda o dokunuşta motor kapatılıp yeniden açılır.
 *  - new Audio() ile yaratılan, sayfaya eklenmeyen çalarlar (Mr. Anduv! FM gibi) da kayda
 *    alınır: arka planda durdurulur, dönüşte sürdürülür. Ekran kilitliyken çalması gereken
 *    uygulama (sesli meal, anlatım) window.SES_ARKA_PLAN = true der, onlara dokunulmaz.
 *
 * v4 (Emre, 14 Aralık 2026: "arka planda Spotify, YouTube açıkken oyunlarımızı kullanabilsinler"):
 *  - Kendi müziği çalan oyuncunun müziği kesilmez. Yerel kabuk (iOS isOtherAudioPlaying /
 *    secondaryAudioShouldBeSilencedHint, Android AudioManager.isMusicActive) dışarıda ses
 *    çaldığını window.sesKurtarDisSes(true) ile bildirir; ayar "Her zaman" ise de öyle.
 *  - Dış müzik varken: navigator.audioSession.type = 'ambient' (karışır, Spotify durmaz),
 *    uyandırma için <audio> dürtmesi çalınmaz (o da Spotify'ı durdururdu), oyunlara
 *    'mranduv-dismuzik' olayı gider: oyun kendi MÜZİĞİNİ susturur, efekt ve konuşma sürer.
 *  - Oyunlar: SesKurtarici.disMuzik() (true/false) ve SesKurtarici.disMuzikAyar('oto'|'acik').
 *    Ayar cihazda 'mranduv_dismuzik' anahtarında.
 *
 * Sorun: Başka uygulamaya/bildirime/kilit ekranına geçip dönünce telefon, sayfanın
 * ses motorunu (AudioContext) "suspended" ya da iOS'ta "interrupted" bırakıyor;
 * iOS bazen motoru "running" gösterip sessiz de bırakabiliyor (zombi motor).
 * v2 yalnız JS'tendi; yerel taraf (iOS AVAudioSession, Android WebView) uyanmadığı
 * için ses yine gidiyordu. v3 yerel kabuktan gelen window.sesKurtar() çağrısını da alır.
 *
 * Bu dosya:
 *  - Sayfadaki her AudioContext'i (Phaser, Howler, oyunun kendi motoru) kayda alır.
 *  - Arka plana gidince sesi düzgünce durdurur; dönünce, odakta ve ilk dokunuşta
 *    birkaç kez (0 / 150 / 600 / 1500 ms) açar, sessiz dürtme sesiyle oturumu uyandırır.
 *  - Motor yine açılmazsa oyunun bildirdiği "yeniden kur" fonksiyonunu çağırır.
 *  - Duran <audio>/<video> müziklerini sürdürür.
 *  - iOS AppDelegate / Android MainActivity dönüşte window.sesKurtar() çağırır.
 *
 * Kullanım: index.html <head> içinde, BÜTÜN betiklerden ÖNCE:
 *   <script src="ses-kurtarici.js"></script>
 * İsteğe bağlı: SesKurtarici.yenidenKur(() => { AC = null; });
 * Kaynak: emreanduv/kervan-yolu www/ses-kurtarici.js (bütün repolarda aynı dosya).
 */
(function () {
  'use strict';
  var W = window;
  if (W.SesKurtarici) return;
  var contexts = [], pausedMedia = [], rebuildFns = [];
  var broken = false, kick = null, sonKurma = 0, sonDokunus = 0, sonTur = null;
  var T = { uyandirma: 0, durtme: 0, kurma: 0, dokunus: 0 };

  // 1) Oluşturulan her AudioContext'i kaydet
  ['AudioContext', 'webkitAudioContext'].forEach(function (name) {
    var Orig = W[name];
    if (!Orig || Orig.__sesKurtarici) return;
    var Wrapped = function (opts) {
      var ctx = opts ? new Orig(opts) : new Orig();
      contexts.push(ctx);
      return ctx;
    };
    Wrapped.prototype = Orig.prototype;
    try { Object.setPrototypeOf(Wrapped, Orig); } catch (e) {}
    Wrapped.__sesKurtarici = true;
    W[name] = Wrapped;
  });

  // v5: new Audio() ile yaratılan çalarlar (sayfada olmayanlar da) kayda
  var medias = [];
  (function () {
    var OA = W.Audio;
    if (!OA || OA.__sesKurtarici) return;
    var WA = function (src) { var m = arguments.length ? new OA(src) : new OA(); medias.push(m); return m; };
    WA.prototype = OA.prototype;
    try { Object.setPrototypeOf(WA, OA); } catch (e) {}
    WA.__sesKurtarici = true;
    W.Audio = WA;
  })();
  var gizliT = 0, zombi = false;

  // v4: dış müzik (Spotify, YouTube…) varsa karış, yoksa oyun sesi her zamanki gibi
  var disSes = false, ayar = 'el';
  try { ayar = localStorage.getItem('mranduv_dismuzik') || 'el'; } catch (e) {}
  // v6: 'el' (varsayılan) = sezme yok, müzik Ayarlar'dan kapanır; 'oto' = dış müzik sezilirse susar; 'acik' = hep sus
  function disMuzik() { return ayar === 'acik' || (ayar === 'oto' && disSes); }
  // Karışma kipi: dışarıda ses var ya da oyuncu müziği kapatmış (Spotify dinliyor) → oturum karışır, dürtme sesi çalınmaz
  function karis() { try { return disMuzik() || disSes || !!(W.SesAyar && !W.SesAyar.muzik()); } catch (e) { return disMuzik(); } }
  function oturumTuru() {
    try { var t = karis() ? 'ambient' : 'playback'; if (navigator.audioSession && t !== sonTur) { sonTur = t; navigator.audioSession.type = t; } } catch (e) {}
  }
  function duyur() {
    oturumTuru();
    try { W.dispatchEvent(new CustomEvent('mranduv-dismuzik', { detail: { acik: disMuzik() } })); } catch (e) {}
  }
  oturumTuru();
  W.addEventListener('mranduv-sesayar', oturumTuru);   // v6: Ayarlar › Müzik değişince

  // 2) Sessiz dürtme sesi (iOS'ta askıda kalan oturumu yeniden başlatır)
  function makeKick() {
    try {
      var n = 800, sr = 8000, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
      var w = function (o, s) { for (var i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
      w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
      v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
      v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
      w(36, 'data'); v.setUint32(40, n * 2, true);
      kick = new Audio(URL.createObjectURL(new Blob([buf], { type: 'audio/wav' })));
      kick.setAttribute('playsinline', '');
      kick.preload = 'auto';
    } catch (e) { kick = null; }
  }

  function alive() { return contexts.filter(function (c) { return c.state !== 'closed'; }); }
  function allContexts() {
    var list = alive();
    try { if (W.Howler && Howler.ctx && list.indexOf(Howler.ctx) < 0) list.push(Howler.ctx); } catch (e) {}
    return list;
  }

  // Açtıktan yarım saniye sonra motor gerçekten çalışıyor mu? (saat ilerliyor mu)
  function checkLater() {
    var snaps = allContexts().map(function (c) { return [c, c.currentTime]; });
    setTimeout(function () {
      if (document.hidden) return;
      snaps.forEach(function (s) {
        if (s[0].state === 'closed') return;
        if (s[0].state !== 'running' || s[0].currentTime - s[1] < 0.1) broken = true;
      });
    }, 500);
  }

  function wake(dokunus) {
    if (document.hidden) return;
    T.uyandirma++;
    var donus = zombi;   // arka plandan dönüş (dürtme yalnız o zaman çalar)
    if ((broken || zombi) && rebuildFns.length && dokunus === true && Date.now() - sonKurma > 10000) {
      broken = false; zombi = false; sonKurma = Date.now(); T.kurma++;
      alive().forEach(function (c) { try { c.close(); } catch (e) {} });
      rebuildFns.forEach(function (fn) { try { fn(); } catch (e) {} });
    }
    oturumTuru();
    // v7: dürtme <audio>'su yalnız dönüşte (dokunuşta değil): oyunun içinde çalınan <audio> iOS'ta motoru kesiyordu
    if (dokunus !== true || donus) {
      if (!kick && !karis()) makeKick();
      if (kick && !karis()) { T.durtme++; try { kick.currentTime = 0; var p = kick.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
    }
    // v5: yeniden kurma bildirmeyen oyunlarda da dönüşteki ilk dokunuşta "running" görünen motor
    // kapatılıp açılır (iOS sessiz motor); ikisi de dokunuşun içinde, art arda çağrılır.
    var dongu = zombi && dokunus === true;
    if (dongu) zombi = false;
    allContexts().forEach(function (c) {
      if (dongu && c.state === 'running') { try { c.suspend().catch(function () {}); c.resume().catch(function () { broken = true; }); } catch (e) {} }
      else if (c.state !== 'running') { try { c.resume().catch(function () { broken = true; }); } catch (e) {} }
      try { // boş bir ses parçası çalarak motoru dürt
        var b = c.createBuffer(1, 1, 22050), s = c.createBufferSource();
        s.buffer = b; s.connect(c.destination); s.start(0);
      } catch (e) {}
    });
    // Dış müzik varken duran <audio> müziği sürdürülmez: Spotify'ı durdururdu
    var pm = disMuzik() ? [] : pausedMedia; if (!disMuzik()) pausedMedia = [];
    pm.forEach(function (m) { try { var p = m.play(); if (p && p.catch) p.catch(function () { pausedMedia.push(m); }); } catch (e) {} });
    checkLater();
  }
  // Dönüşte telefon ilk denemeyi reddedebilir: birkaç kez dene
  function later() { wake(); setTimeout(wake, 150); setTimeout(wake, 600); setTimeout(wake, 1500); }

  function sleep() {
    allContexts().forEach(function (c) { if (c.state === 'running') { try { c.suspend().catch(function () {}); } catch (e) {} } });
    try {
      var hepsi = Array.prototype.slice.call(document.querySelectorAll('audio,video'));
      // Ekran kilitliyken de çalması gereken uygulamalar (Yaşam Rehberi sesli meal, Nutuk Salonu anlatım)
      // window.SES_ARKA_PLAN = true der: sayfada olmayan çalarlarına dokunulmaz.
      if (!W.SES_ARKA_PLAN) medias.forEach(function (m) { if (hepsi.indexOf(m) < 0) hepsi.push(m); });
      hepsi.forEach(function (m) {
        if (!m.paused && m !== kick && pausedMedia.indexOf(m) < 0) { m.pause(); pausedMedia.push(m); }
      });
    } catch (e) {}
  }
  function gizlendi() { if (!gizliT) gizliT = Date.now(); sleep(); }
  function dondu() { if (gizliT && Date.now() - gizliT > 1000) zombi = true; gizliT = 0; later(); }

  // 3) Her dokunuşta: ses kapalı ya da bozuksa aç (tarayıcı yalnız dokunuşla izin verir)
  ['pointerdown', 'touchstart', 'touchend', 'mousedown', 'keydown'].forEach(function (ev) {
    document.addEventListener(ev, function () {
      var needs = broken || zombi || pausedMedia.length ||
        allContexts().some(function (c) { return c.state !== 'running'; });
      if (!needs) return;
      var simdi = Date.now();
      if (!zombi && simdi - sonDokunus < 800) return;   // v7: dokunuşla uyandırma en çok 0,8 sn'de bir
      sonDokunus = simdi; T.dokunus++;
      wake(true);
    }, { capture: true, passive: true });
  });

  // 4) Arka plana gidiş / dönüş
  document.addEventListener('visibilitychange', function () { document.hidden ? gizlendi() : dondu(); });
  W.addEventListener('pagehide', gizlendi);
  W.addEventListener('pageshow', dondu);
  W.addEventListener('focus', later);

  // 5) Capacitor yerel olayları
  document.addEventListener('pause', gizlendi, false);
  document.addEventListener('resume', dondu, false);
  function hookCapacitor() {
    try {
      var App = W.Capacitor && W.Capacitor.Plugins && W.Capacitor.Plugins.App;
      if (App && App.addListener) { App.addListener('appStateChange', function (s) { s.isActive ? dondu() : gizlendi(); }); return true; }
    } catch (e) {}
    return false;
  }
  if (!hookCapacitor()) W.addEventListener('load', hookCapacitor);

  W.SesKurtarici = {
    yenidenKur: function (fn) { if (typeof fn === 'function') rebuildFns.push(fn); },
    uyandir: later,
    disMuzik: disMuzik,
    disMuzikAyar: function (v) {
      if (v === undefined) return ayar;
      ayar = v === 'acik' ? 'acik' : v === 'oto' ? 'oto' : 'el';
      try { localStorage.setItem('mranduv_dismuzik', ayar); } catch (e) {}
      duyur();
    },
    durum: function () { return allContexts().map(function (c) { return c.state; }); },
    zombi: function () { return zombi; },
    tani: function () { return { uyandirma: T.uyandirma, durtme: T.durtme, kurma: T.kurma, dokunus: T.dokunus, durum: allContexts().map(function (c) { return c.state; }) }; }
  };
  // iOS AppDelegate ve Android MainActivity dönüşte bunu çağırır
  W.sesKurtar = later;
  W.sesKurtarDurum = W.SesKurtarici.durum;
  // Yerel kabuk dışarıda müzik çalıp çalmadığını bildirir (iOS SesKoruyucu, Android MainActivity)
  W.sesKurtarDisSes = function (var_) { var y = !!var_; if (y !== disSes) { disSes = y; duyur(); } };
})();
