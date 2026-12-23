/* Denge: oruç kartı için hicri tarih ve namaz vakitleri, cihazda (Yaşam Rehberi'nin vakit hesabıyla aynı:
   adhan-js "Turkey" yöntemi, Diyanet 1448 Ramazan tarihleri). Konum yalnız oruçlu günde, vakit göstermek için
   bir kez istenir; yaklaşık konum bu telefonda kalır, hiçbir yere gönderilmez. */
(function () {
  var AYLAR = ["Muharrem", "Safer", "Rebiülevvel", "Rebiülahir", "Cemaziyelevvel", "Cemaziyelahir", "Recep", "Şaban", "Ramazan", "Şevval", "Zilkade", "Zilhicce"];
  function hicri(date) {
    date = date || new Date();
    if (date.getFullYear() === 2027) {
      var i = (Date.UTC(2027, date.getMonth(), date.getDate()) - Date.UTC(2027, 1, 8)) / 864e5;
      if (i >= -1 && i <= 31) {
        var ay = i < 0 ? 8 : i < 29 ? 9 : 10;
        return { gun: i < 0 ? 30 : i < 29 ? i + 1 : i - 28, ay: ay, yil: 1448, ayAdi: AYLAR[ay - 1], ramazan: ay === 9 };
      }
    }
    var cals = ["islamic-umalqura", "islamic-civil", "islamic"];
    for (var c = 0; c < cals.length; c++) {
      try {
        var parts = new Intl.DateTimeFormat("en-u-ca-" + cals[c] + "-nu-latn", { day: "numeric", month: "numeric", year: "numeric" }).formatToParts(date);
        var get = function (t) { var p = parts.find(function (x) { return x.type === t; }); return p ? parseInt(p.value, 10) : 0; };
        var gun = get("day"), ay2 = get("month"), yil = get("year");
        if (gun && ay2 && yil) return { gun: gun, ay: ay2, yil: yil, ayAdi: AYLAR[ay2 - 1], ramazan: ay2 === 9 };
      } catch (e) { /* sıradaki takvim */ }
    }
    return null;
  }
  var KEY = "_denge-konum", A = null, istendi = false;
  function konum() { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { return null; } }
  function konumIste() {
    if (istendi) return; istendi = true;
    var yaz = function (lat, lon) {
      try { localStorage.setItem(KEY, JSON.stringify({ lat: Math.round(lat * 100) / 100, lon: Math.round(lon * 100) / 100, t: Date.now() })); } catch (e) {}
      try { window.render && window.render(); } catch (e) {}
    };
    var G = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Geolocation;
    if (G && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) {
      G.getCurrentPosition({ enableHighAccuracy: false, timeout: 15000, maximumAge: 864e5 })
        .then(function (p) { yaz(p.coords.latitude, p.coords.longitude); }).catch(function () {});
    } else if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(function (p) { yaz(p.coords.latitude, p.coords.longitude); }, function () {}, { maximumAge: 864e5, timeout: 15000 });
    }
  }
  import("./vendor/adhan.js").then(function (m) { A = m; try { window.render && window.render(); } catch (e) {} }).catch(function () {});
  function vakit(d) {
    var k = konum(); if (!k) { konumIste(); return null; }
    if (!A) return null;
    var g = d || new Date(), t = new A.PrayerTimes(new A.Coordinates(k.lat, k.lon), new Date(g.getFullYear(), g.getMonth(), g.getDate(), 12), A.CalculationMethod.Turkey());
    return { imsak: t.fajr, gunes: t.sunrise, ogle: t.dhuhr, ikindi: t.asr, aksam: t.maghrib, yatsi: t.isha };
  }
  window.YR = window.YR || {}; window.YR.hicri = hicri;
  window.YRK = { vakit: vakit };
})();
