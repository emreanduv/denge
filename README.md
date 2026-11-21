# Denge — Kalori & Sağlık Takibi

Kalori, besin değeri, su, adım/egzersiz, kilo ve sağlık takibi. FM2010 menajer çizgisinde arayüz.
Capacitor (iOS + Android), tek dosya `www/index.html`. Bir Mr. Anduv! yapımıdır.

- Bundle ID: `com.anduv.denge` · Tam Sürüm ürünü: `com.anduv.denge.tamsurum` (1,99 $, tek seferlik)
- Serbest Mod ücretsiz; Program Modu (kişisel hedef, sağlık, diyet listesi) Tam Sürüm ile açılır.
- iOS derlemesi: `store/TETIK-IOS` dosyası değişip `main`'e gelince `.github/workflows/ios.yml` çalışır; bitince `testflight-test.yml` test ekibine açar.
- Bundle ID kaydı: `.github/workflows/asc-bundle-id.yml` (elle çalıştırılır).

Veri kaynakları: USDA FoodData Central ve TÜRKOMP (besin), 2011 Compendium of Physical Activities (MET), Mifflin-St Jeor, EFSA (su), DSÖ / ESC-ESH / ADA (sağlık eşikleri).
