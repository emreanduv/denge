#!/usr/bin/env python3
"""Okunurluk denetimi (G154): görünen her yazı, gerçekte üstünde durduğu zemine göre ölçülür. Normal yazı en az 4,5:1, büyük/kalın en az 3:1.
Denge'nin tek görünümü var (aydınlık/koyu ayrımı yok). Türkçe ve İngilizce; 390x844, 844x390, 1280x800. Bütün sekmeler boş ve dolu verili,
kurulum adımları, pencereler, ipucu kartları, uyarılar, oruç ve bayram günleri, mağaza sürümünde görünen ekranlar (Tam Sürüm, bildirim, sağlık verisi).
Nasıl ölçer (gövde Yaşam Rehberi test/kontrast.py ile ortak):
- Gradyanda renk durakları tek tek denenir, yarı saydam katmanlar ve opacity üst üste bindirilir; en kötüsü sayılır.
- Yazı kutularının değeri ve ipucu yazısı da ölçülür. Çizim (SVG grafik, halka, şişe) üstündeki yazıda yazının bastığı piksellerin altı okunur.
- Her ekran ve pencere kendi seçicisiyle görünür olmalı, yalnız onun yazıları sayılır; açılmazsa çıkış 1. Kapalı (disabled) düğme sayılmaz.
Kullanım: python3 araclar/testler/kontrast.py   (KARE=klasör ekran görüntüsü bırakır, BOY=390x844 ve DIL=tr tek düzen ölçer)"""
import base64, collections, os, sys, threading
from concurrent.futures import ThreadPoolExecutor
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright
WWW = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "www")
BOYLAR = [tuple(map(int, b.split("x"))) for b in os.environ.get("BOY", "390x844 844x390 1280x800").split()]
DILLER = os.environ.get("DIL", "tr en").split()
ADRES = ""
JS = r"""(kok) => {
  const lum = (c) => { const f = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126*f(c[0]) + .7152*f(c[1]) + .0722*f(c[2]); };
  const oranla = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const renkler = (s) => [...s.matchAll(/rgba?\(([^)]+)\)/g)].map((m) => { const p = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; });
  const kar = (u, a) => [0, 1, 2].map((i) => u[i]*u[3] + a[i]*(1-u[3]));
  const karis = (u, a, o) => [0, 1, 2].map((i) => u[i]*o + a[i]*(1-o));
  const tekil = (l) => l.filter((v, i) => l.findIndex((o) => o.join() === v.join()) === i).slice(0, 48);
  const bol = (s) => { const r = []; let d = 0, b = 0; for (let i = 0; i < s.length; i++) { if (s[i] === "(") d++; else if (s[i] === ")") d--; else if (s[i] === "," && !d) { r.push(s.slice(b, i)); b = i + 1; } } r.push(s.slice(b)); return r.map((x) => x.trim()); };
  const onb = new Map();
  // Konumlu çocukları hangi kutu tutar (CSS kapsayan kutu): 2 = absolute ve fixed (transform, filter, contain…), 1 = yalnız absolute (position), 0 = hiçbiri
  const tutanMi = (cs) => ["transform", "translate", "rotate", "scale", "perspective", "filter", "backdropFilter"].some((k) => cs[k] && cs[k] !== "none") || /transform|translate|rotate|scale|perspective|filter/.test(cs.willChange) || /paint|layout|strict|content/.test(cs.contain) || cs.contentVisibility === "auto" ? 2 : cs.position !== "static" ? 1 : 0;
  function bilgi(e) {   // öğenin kendi zemin katmanları (alttan üste), saydamlığı, resimli mi
    if (onb.has(e)) return onb.get(e);
    const cs = getComputedStyle(e), kat = [], c = renkler(cs.backgroundColor)[0]; let resim = false;
    if (c && c[3] > 0) kat.push([c]);
    for (const x of bol(cs.backgroundImage).reverse()) {
      if (/gradient/.test(x)) kat.push(renkler(x));
      else if (/^url\(/.test(x) && !/^url\("data:image\/svg/.test(x)) resim = true;   // gömülü SVG yalnız ince süs örgüsü
    }
    const b = { e, kat, kirpar: /^(HTML|BODY)$/.test(e.tagName) || cs.overflowX !== "visible" || cs.overflowY !== "visible", op: +cs.opacity, sabit: cs.position === "fixed", konum: cs.position, tutan: tutanMi(cs), resim, dolu: kat.some((k) => k.every((r) => r[3] >= .99)) };
    onb.set(e, b); return b;
  }
  const gorunur = (e) => { for (let x = e; x; x = x.parentElement) { const s = getComputedStyle(x); if (s.display === "none" || +s.opacity === 0) return false; } return getComputedStyle(e).visibility !== "hidden"; };
  // Üst öğenin zemini, yazı onun kutusundan taşıyorsa (çubuğun altındaki etiket) yazının altında değildir; kaydırılan/kırpan kutudan yazı taşamaz
  const altinda = (b, r) => { const q = b.e.getBoundingClientRect(), x = (r.left + r.right) / 2, y = (r.top + r.bottom) / 2; return b.kirpar || (x >= q.left - 1 && x <= q.right + 1 && y >= q.top - 1 && y <= q.bottom + 1) ? b : { ...b, kat: [], dolu: false, resim: false }; };
  // Öğeden köke zemin katmanları. Kaydırılan kutunun dışında kalmış yazı, kutunun durduğu yerde okunur: kutudan yukarısına kutunun yeriyle bakılır
  // Konumlu (absolute, fixed) öğe, kendisini tutmayan kutudan taşar: o kutu yazıyı ne kırpar ne de altında sayılır (yalnız gerçekten üstündeyse)
  const katmanlar = (el, r) => {
    const l = []; let q = r, ara = 0, bas = 0;   // ara: kapsayan kutusu henüz geçilmemiş öğe (1 absolute, 2 fixed), bas: onun sırası
    for (let e = el; e; e = e.parentElement) {
      let b = bilgi(e); if (ara && b.tutan >= ara) { if (ara === 2) l[bas] = { ...l[bas], sabit: false }; ara = 0; }   // transform'lu kutudaki fixed ekrana değil kutuya bağlıdır
      if (ara && b.kirpar && !/^(HTML|BODY)$/.test(e.tagName)) b = { ...b, kirpar: false };
      l.push(altinda(b, q)); if (b.kirpar) q = e.getBoundingClientRect();
      if (!ara) { ara = b.konum === "absolute" ? 1 : b.konum === "fixed" ? 2 : 0; bas = l.length - 1; }
    }
    return l;
  };
  // Ekranı kaplayan pencere perdesi açıkken yalnız pencerenin içi görünür; arkadaki ekran kendi adımında ölçülür
  const perde = [...document.querySelectorAll("body *")].filter((e) => { const r = e.getBoundingClientRect(); return r.width >= innerWidth * .95 && r.height >= innerHeight * .95 && getComputedStyle(e).position === "fixed" && bilgi(e).kat.length && gorunur(e); }).pop();
  function ciftler(zincir, y) {   // [yazı, zemin] renk çiftleri: her katmanın her rengi, üst üste
    const n = zincir.length, m = zincir.findIndex((b) => b.op < 1); let s = 0, taban = [[255, 255, 255]];
    for (let i = 0; i < n && (m < 0 || i < m); i++) if (zincir[i].dolu) s = i;
    zincir.forEach((b, i) => { if (b.sabit && i > s && (m < 0 || i <= m)) { s = i; taban = [[255, 255, 255], [0, 0, 0]]; } });   // sabit katman her şeyin üstüne gelebilir
    const git = (i, p) => {
      let z = [p]; for (const k of zincir[i].kat) z = tekil(z.flatMap((a) => k.map((u) => kar(u, a))));
      let c = i === n - 1 ? z.map((b) => [kar(y, b), b]) : z.flatMap((b) => git(i + 1, b));
      if (zincir[i].op < 1) c = c.map(([t, b]) => [karis(t, p, zincir[i].op), karis(b, p, zincir[i].op)]);
      return c;
    };
    return taban.flatMap((p) => git(s, p));
  }
  const cizimler = [...document.querySelectorAll("img, canvas, video, svg")].filter((e) => !e.parentElement.closest("svg") && gorunur(e)).map((e) => [e, e.getBoundingClientRect()]).filter(([, r]) => r.width > 40 && r.height > 40);
  function cizimUstu(el, r) {   // yazının altında (kardeş) fotoğraf/tuval/çizim var ve arada dolu zemin yok mu
    if (el.closest("svg")) return true;
    for (const [c, q] of cizimler) {
      if (el.contains(c)) continue;
      const en = Math.min(r.right, q.right) - Math.max(r.left, q.left), boy = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top);
      if (en <= 0 || boy <= 0 || en * boy < r.width * r.height * .25) continue;
      if (!katmanlar(el, r).some((b) => b.dolu && !b.e.contains(c))) return true;
    }
    return false;
  }
  const sorun = [], piksel = [], gorulen = new Set(); let olculen = 0;
  document.querySelectorAll("[data-okz]").forEach((e) => e.removeAttribute("data-okz"));
  function olc(el, t, cs, ek = "") {
    const yazi = t.replace(/\p{Emoji_Presentation}|\p{Emoji}\uFE0F|[\s\u200d]/gu, ""); if (!yazi) return;   // renkli emoji yazı rengini kullanmaz
    const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1 || r.right + scrollX <= 0 || !gorunur(el) || (perde && !perde.contains(el)) || (kok && !el.closest(kok))) return;
    const svg = el.closest("svg"), boya = svg ? cs.fill : cs.color, y = renkler(boya)[0];
    const px = parseFloat(cs.fontSize) * (svg && el.getScreenCTM ? el.getScreenCTM().a : 1), esik = px >= 24 || (+cs.fontWeight >= 700 && px >= 18.66) ? 3 : 4.5;
    const k = { yazi: (ek + t).slice(0, 60), esik, renk: boya, sinif: el.tagName.toLowerCase() + "." + (el.getAttribute("class") || "").slice(0, 40) };
    if (!y) { sorun.push({ ...k, oran: 0, zemin: "yazı rengi çözülemedi" }); return; }
    if (y[3] === 0) return;
    olculen++;
    const zincir = katmanlar(el, r).reverse();
    if (cizimUstu(el, r) || zincir.some((b, i) => b.resim && !zincir.slice(i + 1).some((x) => x.dolu))) {
      const op = zincir.reduce((o, b) => o * b.op, 1); el.setAttribute("data-okz", piksel.length); piksel.push({ ...k, y: [y[0], y[1], y[2], y[3] * op] }); return;
    }
    let kotu = null; for (const [a, b] of ciftler(zincir, y)) { const o = oranla(a, b); if (!kotu || o < kotu[0]) kotu = [o, b]; }
    if (kotu[0] < esik) sorun.push({ ...k, oran: +kotu[0].toFixed(2), zemin: `rgb(${kotu[1].map(Math.round)})` });
  }
  const pasif = (el) => { for (let e = el; e; e = e.parentElement) if (e.disabled) return true; return false; };
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) {
    const t = n.textContent.trim(), el = n.parentElement;
    if (!t || !el || gorulen.has(el) || /^(SCRIPT|STYLE|OPTION|TITLE|TEXTAREA)$/i.test(el.tagName) || pasif(el)) continue;
    gorulen.add(el); olc(el, t, getComputedStyle(el));
  }
  for (const el of document.querySelectorAll("input, textarea, select")) {
    if (pasif(el) || /^(checkbox|radio|range|color|file|hidden|button)$/.test(el.type)) continue;
    const v = el.tagName === "SELECT" ? el.selectedOptions[0]?.textContent.trim() : el.value;
    if (v) olc(el, v, getComputedStyle(el), "[değer] ");
    if (el.placeholder) { const ps = getComputedStyle(el, "::placeholder"); olc(el, el.placeholder, { color: ps.color, fontSize: ps.fontSize, fontWeight: ps.fontWeight }, "[ipucu] "); }
  }
  for (const el of document.querySelectorAll("body *")) for (const p of ["::before", "::after"]) {
    const cs = getComputedStyle(el, p), m = /^"(.*[\p{L}\p{N}].*)"$/u.exec(cs.content); if (m) olc(el, m[1], cs, `[${p}] `);
  }
  return { olculen, sorun, piksel };
}"""
# yazı bir kez parlak mor (hangi piksellere bastığı), bir kez saydam (altında ne var) çekilir
GIZLE = "[data-okz], [data-okz] * { color: var(--okz) !important; fill: var(--okz) !important; text-shadow: none !important; transition: none !important } :root { --okz: #f0f } .top, nav.side { position: static !important } #toast:not([data-okz]):not(:has([data-okz])), .tipcard:not(:has([data-okz])) { visibility: hidden !important }"
PIKSEL = r"""async ([cekim, kutular, liste]) => {
  const lum = (c) => { const f = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126*f(c[0]) + .7152*f(c[1]) + .0722*f(c[2]); };
  const oku = async (k) => { const im = new Image(); im.src = "data:image/png;base64," + k; await im.decode(); const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0); return x; };
  const sonuc = [], ac = []; for (const c of cekim) ac.push(await Promise.all(c.map(oku)));
  for (let i = 0; i < liste.length; i++) {
    if (!kutular[i]) { sonuc.push(null); continue; }
    const [n, ...q] = kutular[i], [m, d] = ac[n].map((x) => x.getImageData(...q).data), y = liste[i].y, o = [], mor = (p, j) => Math.abs(p[j] - 255) + p[j+1] + Math.abs(p[j+2] - 255);
    for (let j = 0; j < d.length; j += 4) { if (mor(d, j) - mor(m, j) < 120) continue; const b = [d[j], d[j+1], d[j+2]], a = lum([0,1,2].map((k) => y[k]*y[3] + b[k]*(1-y[3]))), z = lum(b); o.push([(Math.max(a, z) + .05) / (Math.min(a, z) + .05), b]); }
    o.sort((p, q) => p[0] - q[0]); sonuc.push(o[Math.floor(o.length * .1)]);
  }
  return sonuc;
}"""


class Olcum:
    def __init__(self, dil, boy):
        self.dil, self.boy, self.sorun, self.olculemeyen, self.say = dil, boy, [], [], collections.Counter()
        self.ad = f"{dil} {boy[0]}x{boy[1]}"

    def olc(self, pg, ekran, en_az, sart, kok=None):
        """sart: görünür olması gereken seçici (ekran/pencere gerçekten açıldı mı). kok: yalnız bu öğenin içi sayılır. en_az: en az kaç yazı."""
        f = pg.main_frame
        pg.wait_for_timeout(120)
        if not pg.locator(sart).first.is_visible():
            self.sorun.append((ekran, dict(yazi="EKRAN AÇILMADI", oran=0, esik=1, renk="", zemin=sart, sinif=""))); return
        if os.environ.get("KARE"):
            pg.screenshot(path=os.path.join(os.environ["KARE"], "".join(c if c.isalnum() else "-" for c in f"{self.ad} {ekran}") + ".png"))
        s = f.evaluate(JS, kok); sorun = s["sorun"]
        if s["piksel"]:
            stil = f.add_style_tag(content=GIZLE); renk = lambda c: f.evaluate("c => document.documentElement.style.setProperty('--okz', c)", c)
            kalan = list(range(len(s["piksel"])))
            for zorla in (False, True):   # önce aynı kaydırma konumundakiler tek çekimi paylaşır; görünmeyen ya da tutmayan (yapışkan başlığın gölgesinde kalmış olabilir) tek tek ortaya kaydırılıp yeniden ölçülür
                cekim, kutular = [], []
                for i in kalan:
                    try:
                        e = f.query_selector(f'[data-okz="{i}"]'); k = e.bounding_box()
                        if zorla or not cekim or k["x"] < 0 or k["y"] < 0 or k["x"] + k["width"] > self.boy[0] or k["y"] + k["height"] > self.boy[1]:
                            e.evaluate("e => e.scrollIntoView({ block: 'center', inline: 'center' })"); k = e.bounding_box(); cift = []
                            for c in ("#f0f", "transparent"): renk(c); cift.append(base64.b64encode(pg.screenshot()).decode())
                            cekim.append(cift)
                        x, y = max(0, int(k["x"])), max(0, int(k["y"])); en, by = min(self.boy[0], int(k["x"] + k["width"]) + 1) - x, min(self.boy[1], int(k["y"] + k["height"]) + 1) - y
                        kutular.append([len(cekim) - 1, x, y, en, by] if en >= 1 and by >= 1 else None)
                    except Exception: kutular.append(None)   # ölçülürken yeniden çizilen öğe
                sonuc = pg.evaluate(PIKSEL, [cekim, kutular, [s["piksel"][i] for i in kalan]])
                for i, r in zip(kalan, sonuc):
                    k = s["piksel"][i]
                    if zorla and r and r[0] < k["esik"]: sorun.append({**k, "oran": round(r[0], 2), "zemin": f"görsel rgb({','.join(map(str, r[1]))})"})
                kalan = [i for i, r in zip(kalan, sonuc) if not r or (not zorla and r[0] < s["piksel"][i]["esik"])]
                if not kalan: break
            for i in kalan: self.olculemeyen.append((ekran, s["piksel"][i]["yazi"]))
            stil.evaluate("e => { e.remove(); document.documentElement.style.removeProperty('--okz') }")
        self.say[ekran] += s["olculen"]
        if s["olculen"] < en_az: sorun.append(dict(yazi="EKRAN ÖLÇÜLEMEDİ", oran=0, esik=en_az, renk="", zemin=f"{s['olculen']} yazı", sinif=""))
        for x in sorun: self.sorun.append((ekran, x))


VERI = """() => { S.profile = normDraft({ name: 'Deneme', sex: 'f', age: 35, height: 165, weight: 72, targetW: 60, waist: 90, job: 'desk', goal: 'lose', rate: .5, preg: 'no', diet: 'veg', conds: ['diab'], allergies: ['g', 'm'], allergyOther: '', dislikes: '', stepGoal: 8000 });
  S.mode = 'prog'; const bugun = dk(new Date());
  [[0, 1500, 5000], [1, 2600, 500], [2, 300, 12000], [4, 1700, 8000], [5, 900, 2000]].forEach(([g, kc, ad], i) => { const k = addDays(bugun, -g), d = day(k); d.water = 400 * (i + 1); d.wlog = [{ t: Date.now(), ml: 250 }]; d.steps = ad;
    d.meals.b.push({ id: uid(), name: 'Simit', g: 100, kcal: kc, p: 30, c: 60, f: 20, fib: 12, src: 'db', al: ['g'] }); d.photos.push({ id: uid(), slot: 'b', thumb: '', comment: 'Dengeli', score: 3 + 2 * i, tips: ['Yeşillik ekle'], alw: ['Gluten'] });
    d.ex.push({ id: EX[0][0], name: EX[0][1], min: 30, kcal: 90 }); });
  for (let i = 0; i < 4; i++) S.weights.push({ d: addDays(bugun, -7 * i), kg: 72 + (i % 2 ? i : -i) });
  upsertLog('bp', bugun, { s: 145, di: 92 }); upsertLog('bp', bugun, { s: 131, di: 82 }); upsertLog('glu', bugun, { v: 105 }); upsertLog('sleep', bugun, { h: 6 }); upsertLog('waist', bugun, { cm: 90 });
  pushMsg('📊', 'Koç', 'Gün raporu', 'Kalori hedefinde.', { ai: 'Yarın sebze ekle.' }); pushMsg('⚙️', 'Sistem', 'Profil', 'Okundu', { read: true }); }"""
ANALIZ = """showAnalysis({ items: [{ name: 'Çorba', grams: 200, kcal: 150, confidence: 'yüksek' }, { name: 'Ekmek', grams: 50, kcal: 130, confidence: 'düşük' }], comment: 'İyi', score: 6, tips: ['Su iç'], allergenWarnings: ['Gluten'], allergenCodes: ['g'] }, 'photo', 'b'); PH.res.items[1].on = false; renderAnalysis()"""
# Mağaza sürümünün kabuğu yerine geçen taklit: satın alma, bildirim, barkod ve sağlık köprüsü (hiçbir şey dışarı gitmez)
KABUK = """window.SG = { durum: 'sorulmadi' }; window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', Plugins: {
  NativePurchases: { getProducts: async () => ({ products: [{ priceString: '1,99 $' }] }), restorePurchases: async () => {}, getPurchases: async () => ({ purchases: [] }), purchaseProduct: async () => ({}) },
  LocalNotifications: { getPending: async () => ({ notifications: [] }), checkPermissions: async () => ({ display: 'denied' }), requestPermissions: async () => ({ display: 'denied' }) }, CapacitorBarcodeScanner: {},
  Saglik: { durum: async () => { if (SG.durum === 'hata') throw new Error('Deneme hatası'); return SG; }, oku: async () => { throw SG.kilit ? Object.assign(new Error('x'), { code: 'KILITLI' }) : new Error('Deneme hatası'); }, ayarlariAc() {} } } };"""


def sayfa(o, b, saat="2026-12-24T14:10:00+03:00", kabuk=False):
    ctx = b.new_context(viewport={"width": o.boy[0], "height": o.boy[1]}, locale="tr-TR" if o.dil == "tr" else "en-GB", timezone_id="Europe/Istanbul",
                        geolocation={"latitude": 41.0225, "longitude": 29.0156}, permissions=["geolocation"])   # oruç kartındaki vakitler için
    ctx.route("**/*", lambda r: r.continue_() if r.request.url.startswith((ADRES, "data:", "blob:")) else r.abort())
    if kabuk: ctx.add_init_script(KABUK)
    pg = ctx.new_page(); pg.clock.install(time=saat)
    pg.on("pageerror", lambda e: o.sorun.append(("sayfa hatası", dict(yazi=str(e)[:200], oran=0, esik=0, renk="", zemin="", sinif=""))))
    pg.goto(ADRES + "/index.html"); pg.wait_for_selector(".langbtn"); pg.wait_for_timeout(500)
    pg.add_style_tag(content="*, *::before, *::after { transition: none !important }")   # uyarı yarı saydam geçişteyken ölçülmesin
    js = lambda s: (pg.evaluate("() => { " + s + " }"), pg.wait_for_timeout(150))
    ilk = lambda: js(f"document.querySelector(\".langbtn[onclick*='{o.dil}']\").click()")
    return ctx, pg, js, ilk


def sekmeler(o, pg, js, on, ipucu=False):
    for i, t in enumerate(pg.evaluate("TABS.map(t => t[0])")):
        js(f"go('{t}')"); pg.wait_for_timeout(350)
        o.olc(pg, f"{on} {t}", 12, f"nav.side .nb:nth-child({i + 1}).on")
        if ipucu and pg.evaluate("t => !!TIPS[t]", t): o.olc(pg, f"ipucu kartı {t}", 2, ".tipcard", ".tipcard")


def ana(o, b):
    ctx, pg, js, ilk = sayfa(o, b); m = lambda ad, n, sart, kok=None: o.olc(pg, ad, n, sart, kok)
    m("dil", 5, ".langbtn"); ilk()
    m("ana menü", 8, "#bHelp"); js("U.menuTab = 'prog'; render()"); m("ana menü, program", 8, ".btn[onclick='newProfile()']")
    js("newProfile(); onbNext()"); m("kurulum hatası", 8, "#app .warn")
    js("Object.assign(U.draft, { name: 'Deneme', age: 35, height: 165, weight: 72, targetW: 45, waist: 90, stepGoal: 8000 }); U.onbErr = ''")
    for i in range(6): js(f"U.onb = {i}; render()"); m(f"kurulum {i + 1}", 8, f".steps i.on:nth-child({i + 1})")
    js("U.menuTab = 'free'; U.screen = 'menu'; render(); startFree()")
    sekmeler(o, pg, js, "boş", True)
    js(f"({VERI})(); go('plan'); genPlanOffline()"); sekmeler(o, pg, js, "dolu")
    js("U.screen = 'menu'; U.menuTab = 'prog'; render()"); m("ana menü, kurulu program", 8, ".btn[onclick='startProg()']"); js("U.screen = 'app'")
    for y in (10, 40, 47, 60, 80, 100, 130): js(f"day(U.date).water = Math.ceil(waterTarget(U.date) * {y / 100}); go('water')"); m(f"su %{y}", 12, "svg .wave")
    js("go('ov'); setOruc(U.date, true)"); pg.wait_for_timeout(600); m("oruç günü", 12, "#app .chip.grn"); js("go('water')"); m("oruç günü su", 12, "main > .info"); js("setOruc(U.date, false)")
    js("shiftDate(-1); go('ov')"); m("dün, hedef aşıldı", 12, ".datenav button:last-child:enabled"); js("U.date = dk(new Date()); go('meals')")
    p = lambda ad, ac, sart, n=5: (js(ac), pg.wait_for_timeout(200), m("pencere: " + ad, n, "#modal " + sart, "#modal"))
    p("besin ara", "openSearch('b')", "#sres table", 20); p("besin yok", "document.getElementById('sq').value = 'zzz'; renderSearch()", "#sres .empty"); p("elle gir", "openManual('b')", "#mn")
    p("fotoğraf", "openPhoto('b')", "#pprev + .small", 20); p("barkod", "openBarcode('b')", "#bkod"); p("barkod hatası", "bkAra('12')", "#bout .warn")
    p("barkod bağlantı yok", "bkAra('12345670')", "#bout .warn")
    p("barkod sonucu", "BK.urun = { ad: 'Yulaf', marka: 'Örnek', kcal: 370, p: 13, c: 60, f: 7, fib: 10, porsiyon: 40, al: ['g'] }; bkGoster()", "#bkc", 10)
    js("SAMPLE = { json: () => new Promise(() => {}) }; IMG_OK = true")
    p("anlatarak ekle", "openDescribe('b')", "#pnote"); p("hesaplanıyor", "document.getElementById('pnote').value = 'çorba'; runDescribe()", "#pout .info")
    p("fotoğraf analizi", "openPhoto('b')", "#pbtn"); p("analiz sonucu", ANALIZ, "#pout .photo", 15); p("analiz, yemek yok", "showAnalysis({ isFood: false })", "#pout .warn")
    js("closeModal(); go('plan')"); m("plan, hazırla düğmesi", 12, "#planbtn"); js("SAMPLE = null; IMG_OK = false")
    p("mesaj", "openMsg(S.inbox[0].id)", ".pb"); p("okunmuş mesaj", "openMsg(S.inbox[1].id)", ".pb"); p("yardım", "openHelp()", "table.fm", 20)
    p("silme onayı", "resetAsk()", ".btn[onclick='doReset()']"); p("sağlık verisi", "saglikAc()", "#sgTablo", 40)
    js("closeModal(); go('meals')"); pg.locator("main .btn.x").first.click(); pg.wait_for_timeout(400)   # "Geri al" uyarısı varsa (PR 17) o da ölçülür
    if pg.locator("#toast.show").count(): m("silinince çıkan uyarı", 1, "#toast.show", "#toast")
    p("gün raporu", "go('ov'); devam()", ".pb")
    js("closeModal(); toast('Deneme uyarısı')"); pg.wait_for_timeout(400); m("uyarı", 1, "#toast.show", "#toast"); ctx.close()


def magaza(o, b):
    ctx, pg, js, ilk = sayfa(o, b, kabuk=True); ilk(); m = lambda ad, n, sart, kok=None: o.olc(pg, "mağaza sürümü " + ad, n, sart, kok)
    p = lambda ad, ac, sart, n=4: (js(ac), pg.wait_for_timeout(200), m("pencere: " + ad, n, "#modal " + sart, "#modal"))
    m("ana menü", 8, "#bFull"); p("Tam Sürüm", "openFull()", "#fPrice", 10); p("satın alma tamamlanmadı", "buyFull()", "#fMsg")
    js("closeModal(); U.screen = 'app'; go('prof')"); m("profil", 20, "#setBuy"); js("S.full = 1; render()"); m("profil, Tam Sürüm açık", 20, "#setRestore")
    p("bildirim sorusu", "S.notifAsked = 0; notifIntro()", "ul"); p("puan sorusu", "maybeAskRate()", ".btn.g"); p("barkod", "openBarcode('b')", ".btn.o")
    for d, sart in (("sorulmadi", "#sgBir"), ("kur", "#sgIki"), ("yok", "#sgBir"), ("hata", "#sgBir"), ("soruldu", "#sgBir")): p("sağlık verisi " + d, f"SG.durum = '{d}'; saglikAc()", sart)
    ctx.close()


def gunler(o, b):
    for ad, z, sart in (("Ramazan", "2027-02-20T14:00", ".chip.grn"), ("Ramazan gecesi", "2027-02-20T21:00", ".chip.grn"), ("bayram", "2027-03-09T10:00", "main > .panel")):
        ctx, pg, js, ilk = sayfa(o, b, z + ":00+03:00"); ilk(); js("startFree(); go('ov')"); o.olc(pg, "gün: " + ad, 20, "#app " + sart); js("go('meals')"); o.olc(pg, f"gün: {ad}, öğünler", 12, "main .empty"); ctx.close()


def olcum_sinamasi():
    """Yazı gerçekte üstünde durduğu zeminle mi ölçülüyor: kaydırılan listenin dışında kalan yazı kartında, kutudan taşan konumlu yazı arkadaki sayfada."""
    liste = "<div style='background:#f2ecd6;height:100px'><div style='overflow:auto;height:100px'><p style='margin:300px 0 0;color:%s'>deneme</p></div></div>"
    tasan = "<div style='%s'><div style='background:#f2ecd6;overflow:auto;height:100px;%s'><p style='position:%s;top:300px;left:0;margin:0;color:%s'>deneme</p></div></div>"
    koyu, krem, kutu = "#222", "#f2ecd6", "position:relative"
    ornek = [(liste % koyu, 0), (liste % krem, 1)]
    for ust, ic, konum, tutar in (("", "", "absolute", False), (kutu, "", "absolute", False), ("", kutu, "absolute", True), ("", "transform:translateX(0)", "absolute", True),
                                  ("", "transform:translateX(0)", "fixed", True)):   # tutar: kaydırılan kutu yazıyı tutuyor mu
        ornek += [(tasan % (ust, ic, konum, koyu), 0 if tutar else 1), (tasan % (ust, ic, konum, krem), 1 if tutar else 0)]
    ornek += [(tasan % ("", kutu, "fixed", renk), 1) for renk in (koyu, krem)]   # ekrana bağlı, zeminsiz yazı her şeyin üstüne gelebilir: iki renk de bulgu
    with sync_playwright() as p:
        b = tarayici(p); pg = b.new_page(viewport={"width": 390, "height": 844}); yanlis = []
        for html, beklenen in ornek:
            pg.set_content("<body style='margin:0;background:#101418'>" + html); n = len(pg.evaluate(JS, None)["sorun"])
            if n != beklenen: yanlis.append(f"{n} bulgu, beklenen {beklenen}: {html}")
        b.close()
    for y in yanlis: print("  ", y)
    return not yanlis


def tarayici(p):
    yol = os.environ.get("CHROMIUM", "/opt/pw-browsers/chromium"); return p.chromium.launch(**({"executable_path": yol} if os.path.isfile(yol) else {}))


def kos(is_):
    o = Olcum(*is_)
    with sync_playwright() as p:
        b = tarayici(p)
        ana(o, b); magaza(o, b); gunler(o, b); b.close()
    return o


if __name__ == "__main__":
    if not olcum_sinamasi(): print("okunurluk: ÖLÇÜM BOZUK, yazı yanlış zeminle karşılaştırılıyor"); sys.exit(1)
    class Sessiz(SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    srv = ThreadingHTTPServer(("127.0.0.1", 0), partial(Sessiz, directory=WWW)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    ADRES = f"http://127.0.0.1:{srv.server_port}"
    toplam, gorulen = 0, set()
    with ThreadPoolExecutor(2) as h:
        for o in h.map(kos, [(d, boy) for boy in BOYLAR for d in DILLER]):
            toplam += len(o.sorun); print(f"== {o.ad}: {len(o.say)} ekranda {sum(o.say.values())} yazı ölçüldü, {len(o.sorun)} bulgu, {len(o.olculemeyen)} yazı başka öğenin altında")
            for e, y in sorted(set(o.olculemeyen)): print(f"   görünmeyen: {e}: {y}")
            for ekran, x in o.sorun:
                a = (x["yazi"], x["sinif"], x["renk"], x["zemin"], x["oran"] or ekran)
                if a not in gorulen: gorulen.add(a); print(f"   {ekran}: {x['oran']} < {x['esik']}  {x['sinif']}  \"{x['yazi']}\"  {x['renk']} / {x['zemin']}")
    print("okunurluk:", "sorun yok" if not toplam else f"{toplam} bulgu ({len(gorulen)} ayrı)")
    sys.exit(1 if toplam else 0)
