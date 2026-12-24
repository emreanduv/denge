#!/usr/bin/env python3
"""Marka ve başka oyun adı denetimi (HUKUK; Emre, 24 Aralık 2026).

Ders: CBM 4.29.10'un Google Play sürüm notuna "FM2010 hissi" yazıldı. Başka bir oyunun adı kuralımıza aykırıdır ve
kendimizi ihbar etmek demektir. Bu araç oyuncunun ve mağazanın gördüğü her metni tarar: mağaza metinleri ve sürüm
notları (store/, metadata), HTML, JS/TS/GDScript içindeki yazılar, JSON veri, bildirim paketleri.
Kodun içindeki yorumlar (// … , /* … */, # …) taranmaz: onlar iç not, oyuncu görmez.

Kullanım:
  python3 ortak/marka-denetimi.py <repo kökü> [<repo kökü>...]      bulursa çıkış 1
  python3 ortak/marka-denetimi.py --metin "<sürüm notu>"            mağazaya gidecek bir metni tek başına sınar
Liste: evren/YASAK-ADLAR.txt (yanında yoksa --liste ile verilir). İzin verilen satır için satıra (yorum olarak da olur) `marka-izinli` yazılır.
Desenler büyük/küçük harf duyarsızdır; Türkçe İ/ı ve Unicode biçimleri eşitlenir.
Gerçek veri (şirket rehberi, kanun metni, şehir adı) ve iç notlar için repo kökünde `.marka-izinli` dosyası: her satır bir
yol kalıbı (fnmatch, ör. `www/data/carsi.json`, `store/*-DURUM.md`) ve yanında # ile gerekçe. Gerekçesiz satır kabul edilmez.
"""
import fnmatch, os, re, sys, unicodedata

BURADA = os.path.dirname(os.path.abspath(__file__))
LISTE = os.path.join(BURADA, "..", "evren", "YASAK-ADLAR.txt")
if not os.path.exists(LISTE):   # ürün depolarında liste aracın yanında (araclar/YASAK-ADLAR.txt)
    LISTE = os.path.join(BURADA, "YASAK-ADLAR.txt")
UZANTI = {".html", ".htm", ".js", ".mjs", ".ts", ".json", ".gd", ".txt", ".md", ".xml", ".strings", ".tscn", ".cfg", ".yml", ".yaml", ".csv"}
ATLA_DIZIN = {".git", "node_modules", "lib", "libs", "vendor", "dist", "build", ".godot", "Pods", "DerivedData", "android", "ios",
              ".github", "araclar", "deneme", "test", "tests", "dene", "evren", "docs", "claude", "__pycache__", "addons"}
# yalnız oyuncuya/mağazaya giden md/txt/yml: store/ altındakiler ve sürüm notları
MD_IZIN = ("store", "metadata", "fastlane", "play", "release", "whatsnew", "yenilikler")
ATLA_DOSYA = re.compile(r"(\.min\.js$|LISANS|LICENSE|CLAUDE\.md$|AGENTS\.md$|README|ESLEME|RAPOR|-RAPORU|GELISIM|PAZARLAMA|package-lock)", re.I)


def liste_oku(yol):
    """Desenler büyük/küçük harf duyarsızdır ("fm2010 hissi" de yakalanır). Duyarlı olması gereken satırın başına
    `BUYUK:` yazılır (ör. davul anlamındaki "daf" yakalanmasın diye DAF)."""
    d = []
    for s in open(yol, encoding="utf-8"):
        s = s.rstrip("\n")
        if not s.strip() or s.lstrip().startswith("#"):
            continue
        if s.startswith("BUYUK:"):
            d.append(re.compile(s[6:]))
        else:
            d.append(re.compile(s, re.I))
    return d


def _dize_disi_yorum(satir, isaret):
    """Satırda dize dışındaki ilk yorum işaretinin yeri (yoksa -1). Dizenin içindeki // ya da # oyuncunun gördüğü
    yazıdır, silinmez ("Final // ...", "#1 ...")."""
    q = None; i = 0; n = len(satir)
    while i < n:
        c = satir[i]
        if q:
            if c == "\\": i += 2; continue
            if c == q: q = None
        elif c in "\"'`":
            q = c
        elif satir.startswith(isaret, i):
            if isaret != "//" or i == 0 or satir[i - 1] != ":":   # https:// yorum değil
                return i
        i += 1
    return -1


def yorum_sil(metin, uz):
    """Yorumları siler, satır sayısını korur. HTML'de düz yazının içindeki // yorum sayılmaz (yalnız <script> içi)."""
    def blok(m): return "\n" * m.group(0).count("\n")
    if uz in (".js", ".mjs", ".ts"):
        metin = re.sub(r"/\*.*?\*/", blok, metin, flags=re.S)
        metin = "\n".join(x[:k] if (k := _dize_disi_yorum(x, "//")) >= 0 else x for x in metin.split("\n"))
    elif uz in (".html", ".htm"):
        metin = re.sub(r"<!--.*?-->", blok, metin, flags=re.S)
        def betik(m):
            g = re.sub(r"/\*.*?\*/", blok, m.group(0), flags=re.S)
            return "\n".join(x[:k] if (k := _dize_disi_yorum(x, "//")) >= 0 else x for x in g.split("\n"))
        metin = re.sub(r"<script\b.*?</script>", betik, metin, flags=re.S | re.I)
    elif uz == ".gd":
        metin = "\n".join(x[:k] if (k := _dize_disi_yorum(x, "#")) >= 0 else x for x in metin.split("\n"))
    elif uz in (".yml", ".yaml", ".cfg"):
        metin = re.sub(r"(^|\s)#[^\n]*", r"\1", metin)
    return metin


def _duz(metin):
    """Unicode NFC; Türkçe İ/ı Latin I/i'ye: "FİFA", "Fıfa", ayrışık "SÜPER LİG" de yakalanır."""
    return unicodedata.normalize("NFC", metin).replace("İ", "I").replace("ı", "i").replace("\u0307", "")


def tara_metin(metin, desenler):
    metin = _duz(metin); goruldu = set(); b = []
    for d in desenler:
        for m in d.finditer(metin):
            if m.span() not in goruldu:   # aynı yere iki desen uyarsa bir kez yazılır
                goruldu.add(m.span()); b.append((d.pattern, m.group(0)))
    return b


def izinli_oku(kok):
    yol = os.path.join(kok, ".marka-izinli")
    k = []
    if os.path.exists(yol):
        for s in open(yol, encoding="utf-8"):
            s = s.strip()
            if not s or s.startswith("#"):
                continue
            kalip, _, neden = s.partition("#")
            if not kalip.strip() or not neden.strip():
                print(f"UYARI: .marka-izinli gerekçesiz satır yok sayıldı: {s}")
                continue
            k.append(kalip.strip())
    return k


def tara_repo(kok, desenler):
    bulgu = []
    izinli = izinli_oku(kok)
    for dz, alt, dosyalar in os.walk(kok):
        alt[:] = [a for a in alt if a not in ATLA_DIZIN and not a.startswith(".")]
        goreli = os.path.relpath(dz, kok)
        for ad in dosyalar:
            uz = os.path.splitext(ad)[1].lower()
            if uz not in UZANTI or ATLA_DOSYA.search(ad):
                continue
            if uz in (".md", ".txt", ".yml", ".yaml", ".csv") and not any(k in (goreli + "/" + ad).lower() for k in MD_IZIN):
                continue
            yol = os.path.join(dz, ad)
            g = os.path.normpath(os.path.join(goreli, ad))
            if any(fnmatch.fnmatch(g, k) for k in izinli):
                continue
            try:
                if os.path.getsize(yol) > 40_000_000:
                    print(f"uyarı: {g} 40 MB'tan büyük, taranmadı (gerekirse .marka-izinli'ye gerekçesiyle yazın)", file=sys.stderr)
                    continue
                ham = open(yol, encoding="utf-8", errors="ignore").read()
            except OSError:
                continue
            # satır içi muafiyet yorumda da olabilir (`// marka-izinli: gerekçe`): yorumlar silinmeden önce bakılır
            muaf = {no for no, x in enumerate(ham.split("\n"), 1) if "marka-izinli" in x}
            metin = yorum_sil(ham, uz)
            for no, satir in enumerate(metin.split("\n"), 1):
                if no in muaf:
                    continue
                for desen, eslesen in tara_metin(satir, desenler):
                    bulgu.append((os.path.relpath(yol, kok), no, eslesen, satir.strip()[:140]))
    return bulgu


def main():
    a = sys.argv[1:]
    liste = LISTE
    if "--liste" in a:
        i = a.index("--liste"); liste = a[i + 1]; del a[i:i + 2]
    desenler = liste_oku(liste)
    if a and a[0] == "--metin":
        b = tara_metin(" ".join(a[1:]), desenler)
        for _, e in b:
            print(f"YASAK AD: {e}")
        sys.exit(1 if b else 0)
    toplam = 0
    for kok in a:
        b = tara_repo(kok, desenler)
        toplam += len(b)
        for yol, no, e, s in b:
            print(f"{os.path.basename(os.path.abspath(kok))}/{yol}:{no}: [{e}]  {s}")
    print(f"\nmarka denetimi: {toplam} bulgu")
    sys.exit(1 if toplam else 0)


if __name__ == "__main__":
    main()
