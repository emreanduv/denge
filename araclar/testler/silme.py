#!/usr/bin/env python3
"""Verilerimi sil denetimi: bütün depolar örnek veriyle (fotoğraf dahil) doldurulur, silinir; arka plan olayları, geç yazmalar, ikinci sekme ve
yeni açılıştan sonra yalnız satın alım kalmalıdır. Mağaza kabuğu ve hesap kopyası (claude.use) sahtedir; telefondaki dosya silme burada denenmez.
Kullanım: python3 araclar/testler/silme.py   (WWW=klasör başka bir sürümü sınar)"""
import json, os, sys, threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright
WWW = os.environ.get("WWW") or os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "www")
class Sessiz(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
sunucu = ThreadingHTTPServer(("127.0.0.1", 0), partial(Sessiz, directory=WWW)); threading.Thread(target=sunucu.serve_forever, daemon=True).start()
ADRES = f"http://127.0.0.1:{sunucu.server_port}/index.html"
FOTO = "data:image/jpeg;base64,GIZLIFOTO"
def depo(tam):
    s = {"lang": "tr", "mode": "free", "profile": {"name": "Gizli Ad", "sex": "f", "age": 40, "height": 165, "goal": "keep", "act": 1.4, "allergies": [], "conds": []}, "notifAsked": 1, "reports": 3,
         "days": {"2026-12-01": {"meals": {"b": [], "l": [], "d": [], "s": []}, "water": 777, "wlog": [], "steps": 4321, "ex": [], "updatedAt": 5}},
         "weights": [{"d": "2026-12-01", "w": 71.3}], "inbox": [], "plan": None, "hlog": {"bp": [{"id": "x", "d": "2026-12-01", "s": 141, "di": 91}], "glu": [], "sleep": [], "waist": []}, "updatedAt": 5}
    if tam: s["full"] = 1
    return {"denge.v1": json.dumps(s), "_denge-foto.v1": json.dumps({"2026-12-01": [{"slot": "b", "src": FOTO}]}), "_denge-ozet": '{"kcal":999}', "denge.v1.tab": "water",
            "denge.v1.tips": '{"ov":1,"water":1,"prof":1}', "_denge-barkod": '{"8690000000000":{"ad":"Gizli urun"}}', "_denge-konum": '{"lat":41.01,"lon":28.97,"t":1}', "denge.v1·eski": "GIZLI",
            "mranduv_ses_ayar": '{"muzik":false}', "mranduv_grafik": "dusuk", "mranduv_grafik_oto": '{"s":"dusuk","t":9e15}', "mrAnduvTitresim": "0", "mranduv_yazi": "buyuk", "baska.uygulama": "kalsin"}
KABUK = """(() => { const P = {}; for (const k of ['getPending', 'cancel', 'schedule', 'removeAllDeliveredNotifications']) P[k] = (a) => bildirim(k, JSON.stringify(a || {}));
  P.checkPermissions = async () => ({ display: 'granted' }); P.requestPermissions = P.checkPermissions; P.addListener = () => {};
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', Plugins: { LocalNotifications: P, Saglik: { geciciSil: async () => { if (await bildirim('geciciSil', '{}') === 'takili') return new Promise(() => {}); } } } }; })()"""
BULUT = """window.claude = { use: async (n) => { if (n === 'user') return { id: async () => 'u' }; if (n !== 'db') return null;
  return { collection: () => ({ get: async () => { const d = await bulut('get', '', ''); if (d === null) throw { code: 'offline' }; return { docs: Object.keys(d).map((id) => ({ id, data: () => d[id] })) }; },
    doc: (id) => ({ set: (v) => bulut('set', id, JSON.stringify(v)), delete: () => bulut('delete', id, '') }) }) }; } }"""
hata = 0
def h(ok, m):
    global hata; print(("tamam  " if ok else "HATA   ") + m, flush=True); hata += not ok
OKU = "() => Object.fromEntries(Object.keys(localStorage).map((k) => [k, localStorage[k]]))"
OLAY = """(gizli) => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => gizli ? 'hidden' : 'visible' }); Object.defineProperty(document, 'hidden', { configurable: true, get: () => gizli });
  document.dispatchEvent(new Event('visibilitychange')); if (gizli) { dispatchEvent(new Event('pagehide')); dispatchEvent(new Event('beforeunload')); } }"""
GEC = """() => { const d = document; try { save(U.date); } catch (e) {} try { S.weights.push({ d: '2026-12-02', w: 70 }); save(); } catch (e) {} try { go('water'); } catch (e) {} try { tipOk('ov'); } catch (e) {}
  for (const k of ['_denge-konum', '_denge-barkod', 'mranduv_grafik_oto', 'mranduv_ses_ayar']) try { localStorage.setItem(k, 'GEC'); } catch (e) {} }"""
def kalinti(d, tam):
    """satın alımdan başka ne kaldı"""
    d = dict(d); r = [] if d.pop("baska.uygulama", None) == "kalsin" else ["başka uygulamanın kaydı da silindi"]
    s = d.pop("denge.v1", None)
    if tam and (not s or json.loads(s).get("full") != 1): r.append("satın alım kayboldu")
    if s and json.loads(s) != {"full": 1}: r.append("denge.v1=" + s[:80])
    return r + sorted(d)
def ac(ctx):
    s = ctx.new_page(); s.set_default_timeout(60000); s.goto(ADRES); s.wait_for_function("typeof resetAsk==='function'&&document.querySelector('#app').innerHTML.length>50"); return s
def gir(s): s.evaluate("() => { U.screen = 'app'; U.tab = 'prof'; render(); }")
def baglam(b, tam, kabuk, dil="tr", bulut=None):
    ctx = b.new_context(viewport={"width": 390, "height": 844}); ctx.route(lambda u: not u.startswith("http://127.0.0.1"), lambda r: r.abort())
    bil = {"bekleyen": [], "cagri": [], "bitti": 0, "takili": False}
    def f(ad, a):
        a = json.loads(a); bil["cagri"].append(ad)
        if ad == "geciciSil":
            if bil["takili"]: return "takili"
            bil["bitti"] += 1
        if ad == "getPending": return {"notifications": list(bil["bekleyen"])}
        if ad == "schedule": bil["bekleyen"] += [{"id": n["id"]} for n in a["notifications"]]
        if ad == "cancel": k = {n["id"] for n in a["notifications"]}; bil["bekleyen"] = [n for n in bil["bekleyen"] if n["id"] not in k]
        return None
    ctx.expose_function("bildirim", f)
    if kabuk: ctx.add_init_script(KABUK)
    if bulut is not None:
        def g(ad, i, v):
            if bulut.get("kopuk"): return None
            if ad == "get": return bulut["d"]
            if ad == "set": bulut["d"][i] = json.loads(v)
            if ad == "delete": bulut["d"].pop(i, None)
            return True
        ctx.expose_function("bulut", g); ctx.add_init_script(BULUT)
    s = ctx.new_page(); s.goto(ADRES.replace("index.html", "ses-ayar.js"))
    d = depo(tam); v = json.loads(d["denge.v1"]); v["lang"] = dil; d["denge.v1"] = json.dumps(v)
    s.evaluate("(d) => { for (const k in d) localStorage.setItem(k, d[k]); }", d); s.close()
    return ctx, bil
SIL = ".btn[onclick='doReset()']"
def cift(b):
    """Hızlı çift dokunuş: Verilerimi sil düğmesi açılan sorunun "Evet, sil" düğmesinin tam altına getirilir"""
    for en, by in ((360, 640), (390, 664)):
        for dil in ("tr", "en"):
            ctx, _ = baglam(b, True, False, dil); s = ac(ctx); s.set_viewport_size({"width": en, "height": by}); gir(s); s.wait_for_timeout(200)
            for ms in (80, 200, 350, 500):
                s.evaluate("() => { closeModal(); document.getElementById('altta')?.remove(); }"); s.wait_for_timeout(400); s.evaluate("() => { resetAsk(); }"); r = s.locator(SIL).bounding_box(); x, y = r["x"] + r["width"] / 2, r["y"] + r["height"] / 2
                s.evaluate("""([x, y]) => { closeModal(); const e = document.getElementById('setErase'); e.id = 'eskiSil'; const k = e.cloneNode(true); e.id = 'setErase'; k.id = 'altta'; k.style.cssText = `position:fixed;z-index:5;left:${x - 60}px;top:${y - 18}px;width:120px;height:36px`; document.body.append(k); }""", [x, y]); s.wait_for_timeout(700)
                # dokunuşlar sayfanın saatine göre: aralık makinenin yavaşlığından etkilenmez
                r = s.evaluate("""async ([x, y, ms]) => { const bas = () => document.elementFromPoint(x, y).closest('button')?.click(); const ilk = document.elementFromPoint(x, y).closest('button')?.id; bas(); const t = performance.now(); while (performance.now() - t < ms) await new Promise((r) => setTimeout(r, 4)); const hedef = document.elementFromPoint(x, y).closest('button')?.getAttribute('onclick'); bas(); await new Promise((r) => setTimeout(r, 60)); bas(); return [ilk, hedef]; }""", [x, y, ms]); s.wait_for_timeout(400)
                h(r == ["altta", "doReset()"] and FOTO in (s.evaluate(OKU).get("_denge-foto.v1") or ""), f"[{en}x{by}, {dil}] {ms} ms arayla dokunuş silmedi {r}")
            s.evaluate("() => { closeModal(); }"); s.wait_for_timeout(500); s.evaluate("() => { resetAsk(); }"); s.wait_for_timeout(800); s.locator(SIL).click(); s.wait_for_timeout(700); h(not kalinti(s.evaluate(OKU), True), f"[{en}x{by}, {dil}] sonradan bilerek dokununca silindi"); ctx.close()
DOLDUR = """() => { let t = '', n = 1 << 22; while (n >= 1) { try { localStorage.setItem('denge.dolgu', t + 'x'.repeat(n)); t += 'x'.repeat(n); } catch (e) { n >>= 1; } } try { localStorage.setItem('_denge-sil', '1'); localStorage.removeItem('_denge-sil'); return false; } catch (e) { return true; } }"""
def yarida(b, dolu=False):
    """Uygulama yerel silme bitmeden kapanır: sonraki açılış dosyaları siler, kayda yazmaz; satın alım hiçbir an eksik kalmaz. dolu: depoda tek harflik yer yokken de"""
    ad = "[yarıda, depo dolu] " if dolu else "[yarıda] "
    ctx, bil = baglam(b, True, True); bil["takili"] = True; s = ac(ctx); gir(s); s.wait_for_timeout(400)
    s.evaluate("""() => { window.iz = []; const a = Storage.prototype.setItem, r = Storage.prototype.removeItem, bak = () => { let f = 0; try { f = JSON.parse(localStorage.getItem('denge.v1')).full; } catch (e) {} iz.push(f === 1); }; Storage.prototype.removeItem = function (k) { r.call(this, k); bak(); }; resetAsk(); }""")
    if dolu: h(s.evaluate(DOLDUR), ad + "depoda yer kalmadı")
    s.wait_for_timeout(800); s.locator(SIL).click(); s.wait_for_timeout(800); iz = s.evaluate("() => iz"); h(len(iz) > 5 and all(iz), ad + f"satın alım her adımda duruyor ({len(iz)} adım)")
    n = bil["cagri"].count("geciciSil"); s.close(); bil["takili"] = False; s = ctx.new_page(); s.goto(ADRES); s.wait_for_timeout(1500); d = s.evaluate(OKU)
    h(bil["cagri"].count("geciciSil") == n + 1 and bil["bitti"] == 1, ad + "sonraki açılışta dosyalar silindi"); h(not kalinti(d, True), ad + f"işaret kalktı, kayda yazılmadı {kalinti(d, True)}")
    s.reload(); s.wait_for_timeout(1000); h(bil["cagri"].count("geciciSil") == n + 1, ad + "bitince bir daha denenmez"); ctx.close()
def sil(b, tam, kabuk, dil):
    ad = f"[{'mağaza' if kabuk else 'web'}, {'Tam Sürüm' if tam else 'satın almamış'}, {dil}] "
    ctx, bil = baglam(b, tam, kabuk, dil); s = ac(ctx); iki = ac(ctx); gir(iki); iki.evaluate("() => { window.eskiSayfa = 1; }"); gir(s); s.bring_to_front()
    h(FOTO in json.dumps(s.evaluate("() => S.days")), ad + "fotoğraf yüklendi")
    if kabuk: s.evaluate("() => scheduleNotifs()"); s.wait_for_timeout(300); h(len(bil["bekleyen"]) > 0, ad + "hatırlatıcılar kuruldu")
    acik = lambda: s.locator(SIL).count() == 1
    for y in ("Esc", "B", "geri", "Enter"):
        s.locator("#setErase").click(); h(acik() and s.evaluate("() => /^(Vazgeç|Cancel)$/.test(document.activeElement.textContent)"), ad + f"{y}: soru açık, odak Vazgeç'te")
        if y == "B": s.evaluate("() => UygulamaKolu.geri(true)")
        elif y == "geri": s.evaluate("() => { setTimeout(() => history.back(), 50); }")
        else: s.keyboard.press({"Esc": "Escape"}.get(y, y))
        s.wait_for_timeout(600)
        try: durdu = s.evaluate("() => typeof resetAsk") == "function"
        except Exception: durdu = False
        if not durdu: h(False, ad + f"{y} sayfadan çıkardı"); s.close(); s = ac(ctx); gir(s); continue
        h(not acik() and FOTO in (s.evaluate(OKU).get("_denge-foto.v1") or ""), ad + f"{y} vazgeçirdi, kayıt duruyor"); s.evaluate("() => { document.getElementById('modal').classList.contains('hidden') || closeModal(); }")
    s.locator("#setErase").click(); m = s.locator("#modal").inner_text(); arz = ["Apple", "Health Connect"] + (["photo", "location", "settings"] if dil == "en" else ["fotoğraf", "konum", "ayar"]) + ([("Full Version" if dil == "en" else "Tam Sürüm")] if tam else [])
    h(all(x in m for x in arz), ad + "soru neyin silindiğini ve kaldığını söylüyor")
    s.evaluate("() => { window.eskiSayfa = 1; }"); s.wait_for_timeout(700); s.locator(SIL).click()
    # ileti görünür görünmez, sayfa yenilenmeden: geç yazmalar ve arka plan olayları tek seferde
    r = s.evaluate("""async () => { const t = Date.now(); const m = () => (document.getElementById('silDurum') || {}).textContent || ''; while (!/silindi|deleted/.test(m()) && Date.now() - t < 6000) await new Promise((r) => setTimeout(r, 20));
      const ileti = m(); (%s)(); (%s)(true); (%s)(false); return [ileti, (%s)()]; }""" % (GEC, OLAY, OLAY, OKU))
    h("silindi." in r[0] or "deleted." in r[0], ad + "bitti iletisi: " + r[0]); k = kalinti(r[1], tam); h(not k, ad + f"silindi, geç yazmalar tutulmadı {k}")
    for x, n in ((s, "bu sekme"), (iki, "ikinci sekme")):
        try: x.wait_for_function("() => !window.eskiSayfa && typeof S === 'object'", timeout=8000); y = True
        except Exception: y = False
        h(y, ad + n + " baştan açıldı")
    for x in (iki, s): x.evaluate(OLAY, True); x.evaluate(OLAY, False)
    s.wait_for_timeout(3500); k = kalinti(s.evaluate(OKU), tam); h(not k, ad + f"arka plandan sonra da boş {k}")
    if kabuk: h(not bil["bekleyen"] and "removeAllDeliveredNotifications" in bil["cagri"] and "geciciSil" in bil["cagri"], ad + f"hatırlatıcı yok ({len(bil['bekleyen'])}), bildirim merkezi ve geçici dosyalar silindi")
    iki.evaluate("() => { gorduk = JSON.stringify(S); save(); }"); d = json.dumps(iki.evaluate(OKU)) + iki.evaluate("() => gorduk")
    h(not any(x in d for x in ("GIZLI", "Gizli", "777", "4321", "71.3")), ad + "ikinci sekme eski kaydı geri yazmadı")
    y = ac(ctx); h(y.evaluate("() => !S.profile && !Object.keys(S.days).some((k) => k === '2026-12-01') && !S.weights.length && SesAyar.muzik() && GrafikAyar.secim() === 'oto'") and (y.evaluate("() => S.full") == 1) == tam, ad + "yeni açılış temiz, satın alım doğru"); ctx.close()
def hesap(b):
    bl = {"d": {"main": {"profile": {"name": "Gizli Ad"}, "updatedAt": 5}, "d-2026-11-11": {"water": 777, "updatedAt": 3}, "d-2026-12-01": {"water": 777, "updatedAt": 5}}}
    ctx, _ = baglam(b, True, False, bulut=bl); s = ac(ctx); s.wait_for_timeout(500); gir(s)
    bl["kopuk"] = True; s.evaluate("() => resetAsk()"); s.wait_for_timeout(700); s.locator(SIL).click(); s.wait_for_timeout(1500)
    h(FOTO in (s.evaluate(OKU).get("_denge-foto.v1") or "") and "silinemedi" in s.locator("#toast").inner_text(), "[hesap] bağlantı yokken silindi denmedi, kayıt duruyor")
    bl["kopuk"] = False; s.evaluate("() => { save('2026-12-01'); resetAsk(); }"); s.wait_for_timeout(700); s.locator(SIL).click(); s.evaluate(OLAY, True); s.wait_for_timeout(4500)
    d = json.dumps(bl["d"]); h("777" not in d and "Gizli" not in d and list(bl["d"]) == ["main"] and bl["d"]["main"].get("full") == 1, f"[hesap] yalnız satın alım kaldı {d[:200]}")
    h("GIZLI" not in json.dumps(s.evaluate(OKU)), "[hesap] cihazda da silindi"); ctx.close()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROMIUM") or ("/opt/pw-browsers/chromium" if os.path.exists("/opt/pw-browsers/chromium") else None))
    for ad, f in (("mağaza", lambda: sil(b, True, True, "tr")), ("web", lambda: sil(b, False, False, "en")), ("hesap", lambda: hesap(b)), ("çift dokunuş", lambda: cift(b)), ("yarıda", lambda: yarida(b)), ("yarıda, depo dolu", lambda: yarida(b, True))):
        try: f()
        except Exception as e: h(False, f"{ad}: yarıda kaldı: {str(e).splitlines()[0]}")
    b.close()
print("Silme denetimi:", f"{hata} HATA" if hata else "geçti"); sys.exit(1 if hata else 0)
