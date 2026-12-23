#!/usr/bin/env python3
"""Marka ve başka oyun adı denetimi (HUKUK; Emre, 24 Aralık 2026).

Ders: CBM 4.29.10'un Google Play sürüm notuna "FM2010 hissi" yazıldı. Başka bir oyunun adı kuralımıza aykırıdır ve
kendimizi ihbar etmek demektir. Bu araç oyuncunun ve mağazanın gördüğü her metni tarar: mağaza metinleri ve sürüm
notları (store/, metadata), HTML, JS/TS/GDScript içindeki yazılar, JSON veri, bildirim paketleri.
Kodun içindeki yorumlar (// … , /* … */, # …) taranmaz: onlar iç not, oyuncu görmez.

Kullanım:
  python3 ortak/marka-denetimi.py <repo kökü> [<repo kökü>...]      bulursa çıkış 1
  python3 ortak/marka-denetimi.py --metin "<sürüm notu>"            mağazaya gidecek bir metni tek başına sınar
Liste: evren/YASAK-ADLAR.txt (yanında yoksa --liste ile verilir). İzin verilen satır için satıra `marka-izinli` yazılır.
Gerçek veri (şirket rehberi, kanun metni, şehir adı) ve iç notlar için repo kökünde `.marka-izinli` dosyası: her satır bir
yol kalıbı (fnmatch, ör. `www/data/carsi.json`, `store/*-DURUM.md`) ve yanında # ile gerekçe. Gerekçesiz satır kabul edilmez.
"""
import fnmatch, os, re, sys

BURADA = os.path.dirname(os.path.abspath(__file__))
LISTE = os.path.join(BURADA, "..", "evren", "YASAK-ADLAR.txt")
UZANTI = {".html", ".htm", ".js", ".mjs", ".ts", ".json", ".gd", ".txt", ".md", ".xml", ".strings", ".tscn", ".cfg", ".yml", ".yaml", ".csv"}
ATLA_DIZIN = {".git", "node_modules", "lib", "libs", "vendor", "dist", "build", ".godot", "Pods", "DerivedData", "android", "ios",
              ".github", "araclar", "deneme", "test", "tests", "dene", "evren", "docs", "claude", "__pycache__", "addons"}
# yalnız oyuncuya/mağazaya giden md/txt/yml: store/ altındakiler ve sürüm notları
MD_IZIN = ("store", "metadata", "fastlane", "play", "release", "whatsnew", "yenilikler")
ATLA_DOSYA = re.compile(r"(\.min\.js$|LISANS|LICENSE|CLAUDE\.md$|AGENTS\.md$|README|ESLEME|RAPOR|-RAPORU|GELISIM|PAZARLAMA|package-lock)", re.I)


def liste_oku(yol):
    d = []
    for s in open(yol, encoding="utf-8"):
        s = s.rstrip("\n")
        if s.strip() and not s.lstrip().startswith("#"):
            d.append(re.compile(s))
    return d


def yorum_sil(metin, uz):
    if uz in (".js", ".mjs", ".ts", ".html", ".htm"):
        metin = re.sub(r"/\*.*?\*/", lambda m: "\n" * m.group(0).count("\n"), metin, flags=re.S)
        metin = re.sub(r"<!--.*?-->", lambda m: "\n" * m.group(0).count("\n"), metin, flags=re.S)
        metin = re.sub(r"(^|[^:\\'\"])//[^\n]*", r"\1", metin)
    elif uz == ".gd":
        metin = re.sub(r"#[^\n]*", "", metin)
    elif uz in (".yml", ".yaml", ".cfg"):
        metin = re.sub(r"(^|\s)#[^\n]*", r"\1", metin)
    return metin


def tara_metin(metin, desenler):
    return [(d.pattern, m.group(0)) for d in desenler for m in d.finditer(metin)]


def izinli_oku(kok):
    yol = os.path.join(kok, ".marka-izinli")
    k = []
    if os.path.exists(yol):
        for s in open(yol, encoding="utf-8"):
            s = s.strip()
            if not s or s.startswith("#"):
                continue
            if "#" not in s:
                print(f"UYARI: .marka-izinli gerekçesiz satır yok sayıldı: {s}")
                continue
            k.append(s.split("#", 1)[0].strip())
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
                if os.path.getsize(yol) > 3_000_000:
                    continue
                metin = yorum_sil(open(yol, encoding="utf-8", errors="ignore").read(), uz)
            except OSError:
                continue
            for no, satir in enumerate(metin.split("\n"), 1):
                if "marka-izinli" in satir:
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
