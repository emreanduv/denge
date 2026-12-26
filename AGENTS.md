# Denge — ChatGPT ve Claude için çalışma notu

Bu depo **Mr. Anduv! Studio ortak çalışma protokolüne** bağlıdır: ChatGPT ve Claude ortak geliştirme ekibidir, GitHub ortak hafızadır. Tam protokol: emreanduv/mranduv-studio `AGENTS.md` (özel depo). Erişemiyorsan aşağıdaki özet bağlayıcıdır.

## Kural sırası
1. Emre'nin açık talimatı.
2. Evren ve kurallar: emreanduv/emreanduv-tamga-yolu `evren/` (EVREN, HUKUK, GELISIM, PAZARLAMA, KAYNAKLAR, MAGAZA-DURUM).
3. Bu deponun `CLAUDE.md`: adı "CLAUDE" olsa da **ChatGPT için de bağlayıcıdır** (evren, hukuk, kaynak, kalite, marka, ses, mola, fiyat, yayın ve mağaza kuralları).
4. Bu not ve ortak protokol.

## Başlamadan önce
- `main`'i, ilgili dalları, **açık PR'ları ve Issue'ları**, son PR yorumlarını oku; öbür ajanın son geliştirmelerine bak.
- Aynı dosyaya dokunan açık bir PR varsa önce onu incele; çakışacaksan PR'a yorum yaz.

## Çalışma
- Görev Issue'da yaşar: işi alan ajan yorumla sahiplenir (`Sorumlu: ChatGPT` / `Sorumlu: Claude`, kapsam, dal).
- Dal: `chatgpt/<konu>` ya da `claude/<konu>`, güncel `main`'den. `main`'e doğrudan kod gönderilmez, `--force` kullanılmaz.
- Öbür ajanın kodu sessizce ezilmez: hatası bulunursa düzeltme ayrı commit olarak eklenir ve PR'a yazılır.
- PR açıklaması: amaç, dosyalar, commit, test kanıtı (denetim çıktısı), lisans, kalan işler, sonraki adım. Test yapılmadıysa "Yapılmadı" yazılır.
- `main`'e birleştirme, mağaza gönderimi ve PR kapatma **Emre'nin açık onayıyla**. TestFlight yükleme ile mağaza yayını ayrıdır.
- Depo public: sır (anahtar, şifre, .env, service account), kişisel veri ve gerçek isimler girmez.
- Oturum biterken Issue/PR'a durum yazılır: dal, son commit, test, kalan iş, sonraki adım.

## Bu depo
`main`'e gönderim derleme başlatmaz; derlemeler (iOS, Android, mağaza) elle tetiklenir.

**Denetimler** (inceleme ve PR öncesi çalıştırılır):
- Yayın öncesi kontrol: `bash araclar/yayin-kontrol.sh`
- Tanımsız isim denetimi: `bash araclar/tanimsiz-denetimi.sh www`
- Masaüstü paketi (Windows, macOS, Linux; `desktop/`): uygulamayı `desktop/www`'ye kopyala, sonra `node araclar/masaustu-deneme.cjs <çalıştırılabilir> [klasör]` (ekransız makinede `xvfb-run -a` ile). PR'da `masaustu.yml` üç sistemde kendisi dener. `desktop/main.js` ve deneme dosyası üç uygulamada aynıdır (oyunlardakinin uygulama türünü de bilen hâli); ürüne özgü ayar `desktop/oyun.json`. Sayfa `uygulama://yerel` adresinden açılır.
- Oyun kolu (G111): `node araclar/oyun-kolu-deneme.cjs`. `www/oyun-kolu.js` ortak çekirdektir, değiştirilmez; `www/uygulama-kolu.js` uygulamalara özgü katmandır, Denge, Nutuk Salonu ve Yaşam Rehberi'nde birebir aynıdır.
- Arka plandan dönüşte ses (G90, kesin kural): `python3 emreanduv/kervan-yolu: araclar/testler/ses-donus-denetimi.py www`
