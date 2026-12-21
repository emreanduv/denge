/* Mr. Anduv! ortak çekirdek — Ses ayarları (v1, 19 Aralık 2026; Gelişim Defteri G150)
 * Emre'nin kuralı: bütün oyun ve uygulamalarda Ayarlar'da Müzik, Efektler, Konuşmalar ayrı ayrı aç/kapa.
 * Oyuncu müziği kapatır, Spotify'ı dinler; efektler ve konuşmalar sürer. Kaynak: emreanduv/emreanduv-tamga-yolu ortak/ses-ayar.js
 * (birebir kopyalanır; ses-kurtarici.js'ten sonra, ornek-ses.js ve mranduv-fm.js'ten önce yüklenir).
 *
 * Kullanım:
 *   SesAyar.kur({
 *     ayarSatiri: '#setSfx',   // Ayarlar'da var olan bir satırın içindeki öğe; satır kopyalanır, altına 3 satır eklenir
 *     konusma: true,           // oyunda konuşma/seslendirme varsa (yoksa satır çıkmaz)
 *     muzik: true,             // oyunda müzik yoksa false
 *     efekt: true,             // oyunun kendi 'Ses' satırı zaten efekt aç/kapa ise false (satır çıkmaz, SesAyar.efekt() yine okunur)
 *     dil: () => 'tr',         // 'tr' | 'en'
 *     degisti: (d) => {}       // { muzik, efekt, konusma } değişince (oyun kendi kazançlarını günceller)
 *   });
 *   SesAyar.muzik() / SesAyar.efekt() / SesAyar.konusma()  → true/false
 *   SesAyar.ayarla('muzik', false)
 *   SesAyar.satirlar(el)      // satırları kendi menüsüne kendi ekleyen oyun için: el'in sonuna ekler
 *
 * Ortak çekirdekler kendiliğinden uyar: ornek-ses.js (müzik / efekt / 'vox-' ile başlayan konuşma) ve
 * mranduv-fm.js (açılış teması ve kendiliğinden açılan radyo; oyuncunun elle açtığı radyo çalar).
 * Müzik açılıp kapanınca 'mranduv-dismuzik' olayı da gönderilir; dış müziği dinleyen her şey yeniden bakar.
 * "Verilerimi sil" ile ayarlar varsayılana (hepsi açık) döner.
 */
(function () {
  'use strict';
  if (window.SesAyar) return;
  var K = 'mranduv_ses_ayar';
  var O = { muzik: true, konusma: false };
  var d = { muzik: true, efekt: true, konusma: true };
  function oku() {
    try { var v = JSON.parse(localStorage.getItem(K) || '{}'); ['muzik', 'efekt', 'konusma'].forEach(function (k) { if (typeof v[k] === 'boolean') d[k] = v[k]; }); } catch (e) {}
  }
  function yaz() { try { localStorage.setItem(K, JSON.stringify(d)); } catch (e) {} }
  oku();

  var YAZI = {
    tr: { muzik: 'Müzik', efekt: 'Ses efektleri', konusma: 'Konuşmalar', ac: 'Açık', kap: 'Kapalı' },
    en: { muzik: 'Music', efekt: 'Sound effects', konusma: 'Voice lines', ac: 'On', kap: 'Off' }
  };
  function dil() {
    var l = 'tr';
    try { l = (O.dil && O.dil()) || document.documentElement.lang || 'tr'; } catch (e) {}
    return String(l).slice(0, 2) === 'en' ? 'en' : 'tr';
  }
  function T(k) { return YAZI[dil()][k]; }

  function duyur(k) {
    try { window.dispatchEvent(new CustomEvent('mranduv-sesayar', { detail: { anahtar: k, muzik: d.muzik, efekt: d.efekt, konusma: d.konusma } })); } catch (e) {}
    if (k === 'muzik') { try { window.dispatchEvent(new CustomEvent('mranduv-dismuzik', { detail: { acik: !d.muzik } })); } catch (e) {} }
    try { O.degisti && O.degisti({ muzik: d.muzik, efekt: d.efekt, konusma: d.konusma }); } catch (e) {}
    yenile();
  }
  function ayarla(k, v) { if (!(k in d)) return; v = !!v; if (d[k] === v) return; d[k] = v; yaz(); duyur(k); }

  /* ---- Ayarlar satırları ---- */
  var kayit = [];   // { d: düğme, y: yazı, k: anahtar, tek }
  function gorunen() { var l = []; if (O.muzik !== false) l.push('muzik'); if (O.efekt !== false) l.push('efekt'); if (O.konusma) l.push('konusma'); return l; }
  function yenile() {
    kayit = kayit.filter(function (x) { return x.d.isConnected; });
    kayit.forEach(function (x) {
      var s = d[x.k] ? T('ac') : T('kap');
      // v1.1 (21 Ara 2026, G155): yazı değişmediyse dokunulmaz; yoksa kendi gözcüsünü tetikleyip saniyede ~60 kez döner
      var yaz = function (el, v) { if (el && el.textContent !== v) el.textContent = v; };
      if (x.tek) yaz(x.d, T(x.k) + ': ' + s); else { yaz(x.d, s); yaz(x.y, T(x.k)); }
      x.d.setAttribute('aria-pressed', d[x.k] ? 'true' : 'false');
      if (x.d.classList) x.d.classList.toggle('sesAyarKapali', !d[x.k]);
    });
  }
  function temizle(el) {
    [el].concat(Array.prototype.slice.call(el.querySelectorAll('*'))).forEach(function (e) {
      Array.prototype.slice.call(e.attributes).forEach(function (a) {
        if (a.name === 'id' || a.name === 'for' || a.name === 'href' || a.name === 'hidden' || a.name.indexOf('data-') === 0 || a.name.indexOf('on') === 0) e.removeAttribute(a.name);
      });
    });
    el.hidden = false; el.style.display = '';
  }
  function bagla(x) {
    x.d.addEventListener('click', function (e) { e.preventDefault(); e.stopImmediatePropagation(); ayarla(x.k, !d[x.k]); }, true);
    kayit.push(x);
  }
  // Satırı kopyalar: yazı + düğme satırıysa satır, düğme listesindeyse düğmenin kendisi. Kaydırıcı/seçim satırı da olur: kopyada düğmeye çevrilir.
  function kopyala(ornek, k) {
    var satir = ornek.parentElement;
    var tek = !satir || satir.querySelectorAll('button,a,[role=button]').length > 1 || O.ayarTek;
    if (ornek.matches && ornek.matches('input,select')) tek = false;
    var hedef = tek ? ornek : satir;
    var c = hedef.cloneNode(true); temizle(c); c.classList.add('sesAyarSatir');
    var x;
    if (tek) x = { d: c, tek: 1, k: k };
    else {
      var bd = c.querySelector('button,a,[role=button]');
      if (!bd) {   // kaydırıcı / seçim kutusu: yerine düğme
        var g = c.querySelector('input,select');
        bd = document.createElement('button'); bd.type = 'button'; bd.className = 'sesAyarDugme';
        if (g) g.parentNode.replaceChild(bd, g); else c.appendChild(bd);
      }
      var yz = null;
      Array.prototype.some.call(c.children, function (ch) { if (ch !== bd && !ch.contains(bd)) { yz = ch; return true; } return false; });
      x = yz ? { d: bd, y: yz, k: k } : { d: bd, tek: 1, k: k };
    }
    bagla(x);
    return { el: c, hedef: hedef };
  }
  function satirEkle() {
    if (!O.ayarSatiri) return;
    Array.prototype.forEach.call(document.querySelectorAll(O.ayarSatiri), function (ornek) {
      if (ornek.__sesAyar && ornek.__sesAyar.every(function (e) { return e.isConnected; })) return;
      var son = null, eklenen = [];
      gorunen().forEach(function (k) {
        var r = kopyala(ornek, k);
        var once = son || r.hedef;
        once.parentNode.insertBefore(r.el, once.nextSibling);
        son = r.el; eklenen.push(r.el);
      });
      ornek.__sesAyar = eklenen;
    });
    yenile();
  }
  function satirlar(el) {   // kendi menüsünü kendi kuran oyun için: basit satırlar
    gorunen().forEach(function (k) {
      var r = document.createElement('div'); r.className = 'sesAyarSatir';
      var y = document.createElement('span'); var b = document.createElement('button'); b.type = 'button'; b.className = 'sesAyarDugme';
      r.appendChild(y); r.appendChild(b); el.appendChild(r);
      bagla({ d: b, y: y, k: k });
    });
    yenile();
  }

  function silmeKur() {
    try {
      var rem = Storage.prototype.removeItem, clr = Storage.prototype.clear;
      Storage.prototype.removeItem = function (k) { rem.call(this, k); if (this === localStorage && k === K) { d = { muzik: true, efekt: true, konusma: true }; duyur('muzik'); } };
      Storage.prototype.clear = function () { clr.call(this); if (this === localStorage) { d = { muzik: true, efekt: true, konusma: true }; duyur('muzik'); } };
    } catch (e) {}
  }

  window.SesAyar = {
    kur: function (o) {
      for (var k in o) O[k] = o[k];
      if (O.ayarSatiri) {
        satirEkle();
        var bek = 0;
        new MutationObserver(function () { if (bek) return; bek = 1; setTimeout(function () { bek = 0; satirEkle(); }, 30); })
          .observe(document.body, { childList: true, subtree: true });
        setInterval(yenile, 1500);   // dil değişince yazıyı tazele
      }
      try { O.degisti && O.degisti({ muzik: d.muzik, efekt: d.efekt, konusma: d.konusma }); } catch (e) {}
    },
    muzik: function () { return d.muzik; },
    efekt: function () { return d.efekt; },
    konusma: function () { return d.konusma; },
    ayarla: ayarla,
    satirlar: satirlar,
    yenile: yenile,
    durum: function () { return { muzik: d.muzik, efekt: d.efekt, konusma: d.konusma }; }
  };
  silmeKur();
})();
