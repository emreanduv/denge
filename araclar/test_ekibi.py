"""Mr. Anduv! test ekibi: adresler depoda durmaz, App Store Connect'ten okunur. Ortak dosya, birebir kopyalanır.

Kaynak: Kervan Yolu ve Denge'nin "Mr. Anduv! Testçileri" dış grubu ile iç grubu (Emre).
Yeni bir testçi eklemek için kişi App Store Connect'te bu gruba eklenir; bütün ürünler bir sonraki çalışmada alır.
get: '/v1/...' yolunu alıp sözlük (hata olursa None) döndüren fonksiyon.
"""
import re

KAYNAK = ('com.anduv.kervanyolu', 'com.anduv.denge')
GRUP = 'Mr. Anduv! Testçileri'
_ADRES = re.compile(r'[\w.+-]+@[\w-]+(?:\.[\w-]+)+')


def gizle(s):
    """Kayıtlar herkese açık: yazılacak metindeki e-posta adreslerini kapatır."""
    return _ADRES.sub('***', str(s))


def ekip(get):
    """(dış testçiler, iç testçiler): küçük harfli, tekrarsız adres listeleri."""
    dis, ic = [], []
    for bundle in KAYNAK:
        app = (get(f'/v1/apps?filter[bundleId]={bundle}') or {}).get('data') or []
        if not app:
            continue
        for g in (get(f"/v1/apps/{app[0]['id']}/betaGroups?limit=200") or {}).get('data') or []:
            a = g['attributes']
            hedef = ic if a.get('isInternalGroup') else dis if a.get('name') == GRUP else None
            if hedef is None:
                continue
            for t in (get(f"/v1/betaGroups/{g['id']}/betaTesters?limit=200") or {}).get('data') or []:
                e = (t['attributes'].get('email') or '').lower()
                if e and e not in hedef:
                    hedef.append(e)
    print(f'test ekibi: {len(dis)} dış, {len(ic)} iç testçi (App Store Connect)')
    if not dis or not ic:
        print('::warning::Test ekibi App Store Connect\'ten okunamadı; yeni testçi eklenmeyecek, var olanlar kalır')
    return dis, ic
