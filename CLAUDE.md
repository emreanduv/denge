
## Test geri bildirim standardı (Mr. Anduv!, bütün oyun ve uygulamalar)

Emre'nin kuralı: Google Play kapalı testinde ücretli test ekibinin (Testers Community) ve diğer test kullanıcılarının verdiği her geri bildirim **bu repodaki oyuna/uygulamaya da, bundan sonra yapılacak her yeni oyun/uygulamaya da** uygulanır. Yeni bir geri bildirim gelince bu listeye eklenir ve bütün repolara yayılır.

**Nasıl işlenir (Emre, 9 Aralık 2026: "testerlardan gelen yorumlar, raporlar… her oyun ve uygulamamız için önem verelim, üzerine düşünelim, iyi olan her şeyi hepsine derç edelim"):** Bir rapor ya da yorum geldiği gün (1) okunur ve her öneri tek tek düşünülür: bizde zaten var mı (varsa neden görülmemiş, daha görünür yapılabilir mi), gerçekten iyileştirir mi, evren ve hukuk kurallarımıza uyar mı; kalıp öneri körü körüne alınmaz, iyi olan da atlanmaz. (2) İyi bulunan her şey Gelişim Defteri'ne satır olur ve **bütün ürünler** için durum yazılır (`⏳`/`—`); raporu getiren ürüne o gün uygulanır, öbürlerine sıradaki derlemelerinde. (3) Bu standart listeye eklenir ve bütün repoların CLAUDE.md'sine yayılır. (4) Mağaza başvurusu cevapları gerçek süreçle yazılır; yapılmamış bir şey yapılmış gibi yazılmaz. Aralık 2026 Kervan Yolu raporundan gelenler: ipucu kartında **"Rehberi atla"** (G124) ve Ayarlar'da **Tema: Sistem / Aydınlık / Koyu** (G125; Sistem cihazın açık/koyu ayarını izler, oyun sahnesinin HUD'u okunurluk için koyu kalabilir).

Kaynak rapor: Malazgirt Akıncıları, Kasım 2026 (çökme yok; aşağıdaki öneriler). Örnek uygulama: emreanduv/malazgirt-akincilari, `www/js/oyun.js` içindeki "AKINCI REHBERİ, PUAN, PAYLAŞ, GÖRÜŞ (1.6)" bölümü, `www/index.html` (#coach, #scrHelp, #rateBox, #toast), `store/surum-1.6.md`.

Her oyun/uygulamada olması gerekenler:
1. **Adım adım rehber (onboarding):** Yeni bir öğe/ekran/mekanik ilk kez karşılaşıldığında kısa bir ipucu kartı (oyunlarda bir an ağır çekim). İlk "nasıl oynanır" ipucu oyuncu gerçekten yapana kadar kalsın. Görülen ipuçları cihazda saklanır; güncellemeyle gelen eski kullanıcıya bildiği temel ipuçları gösterilmez.
2. **Yardım / "Nasıl Oynanır" ekranı:** Ana menüden, moladan ve Ayarlar'dan açılır; bütün ipuçları; "Rehberi baştan göster" düğmesi.
3. **Uygulama içi puan:** `@capacitor-community/in-app-review` (Google Play In-App Review, iOS SKStoreReview). Anlamlı bir başarıdan sonra kibarca sor ("Puan ver / Önerim var / Sonra"), en çok 2 kez, başarısızlıktan sonra asla; Ayarlar'da her zaman "★ Puan ver". Steam/Quest/web'de gizli.
4. **Paylaş:** `@capacitor/share`; ana menüde "Arkadaşına öner", başarı ekranında "…paylaş" (mağaza bağlantısıyla), yoksa navigator.share, yoksa panoya kopyala.
5. **Görüş bildir:** Ayarlar → "Bize yaz": sürüm, platform ve ilerleme bilgisiyle hazır e-posta (emreanduvart@gmail.com).
6. **Verilerimi sil:** Ayarlar'da iki dokunuşla onaylanan silme; gizlilik politikasında e-postayla silme talebi (30 gün) ve hangi verinin neden işlendiği (Meta DUC şartı).
7. **ASO:** Kısa açıklama ve uzun açıklamanın ilk 2-3 satırı aranan kelimeleri taşır (oyunun türü + konusu + öne çıkan özellik); yenilikler metni her sürümde güncellenir; App Store notlarında emoji yok.
8. **Mağaza başvurusu cevapları:** Kalıp metin değil, gerçek süreç ve testten sonra yapılan değişiklikler yazılır (örnek: malazgirt-akincilari `store/surum-1.6.md`).
9. **Fiyat ve Tam Sürüm (Emre'nin kuralı, 17 Kasım 2026; evrenin bütün ürünleri):** Yaşam Rehberi ve Nutuk Salonu hariç her ürün 1,99 $; ücretsiz indirme + oyun içinde Tam Sürüm. Oyun ve uygulamalar her mağazada aynı düzende satılır: insanlar indirip dener, ilk 38 bölüm oynanır (38 kuralı, aşağıda), devamı için uygulama içi tek seferlik **Tam Sürüm 1,99 $** (Apple IAP / Google Play Billing / Steam / Meta; "Satın alımı geri yükle" düğmesi; kilit ekranı kibar, oyunun ortasında değil bölüm sonunda). **İstisna, kamu yararı uygulamaları:** Yaşam Rehberi, Nutuk Salonu ve ileride bu türden olacak uygulamalar tamamen ücretsizdir, Tam Sürüm kilidi yoktur; onlarda amaç Mr. Anduv! adının ve markasının görünür olmasıdır. Gelişim Defteri G70.
10. **Açılış serbest modda (Emre'nin kuralı, 21 Kasım 2026; bütün oyun ve uygulamalar):** FIFA'nın ilk açılışta dostluk maçıyla açılması gibi, oyun açılınca ilk sekme/varsayılan mod **serbest mod**dur (serbest sürüş, dostluk maçı, serbest oyun): insanlar önce oyunun tadını alır, puan/akçe toplar; kariyer/bölümler/lig modu **ikinci sekme**dir, isteyen geçer. Ana düğme ilk açılışta serbest modu başlatır. Uygulamalarda karşılığı: ilk ekran en kolay, hemen kullanılabilen bölüm. Örnek: emreanduv/yokus-yolu (Serbest Sürüş → Bölümler). Gelişim Defteri G82.

Yayın sırası: incelemedeki/testteki mağazada gönderilen sürüme onay gelene kadar dokunulmaz; onay gelince güncel sürüm yüklenir. Yayında olan mağazaya güncel sürüm hemen gönderilir. Derlemeler her zaman bütün değişiklikleri içeren daldan (main) alınır.

### Yayın güvenliği (oyunlar artık mağazada; geri giden sürüm kabul edilemez)
- Mağazaya/TestFlight'a/Play'e/Steam'e/Quest'e giden her derleme **yalnız `main` dalından** alınır. Başka dalda yapılan iş önce `main`'e birleştirilir, sonra derlenir.
- Her derleme iş akışının başında bir **yayın öncesi kontrol** betiği çalışır (örnek: emreanduv/malazgirt-akincilari `araclar/yayin-kontrol.sh`): dal `main` mi, yukarıdaki standart özelliklerin hepsi kodda var mı, "Bir Mr. Anduv! yapımıdır." ana ekranda mı, sürüm numarası son yayınlanandan (`store/SON-SURUM`) küçük mü. Biri tutmazsa derleme durur. Bu repoda yoksa ilk işte eklenir.
- Derlemeden önce depoyu güncelle (`git fetch`), başka bir oturumun son değişikliklerini ezme; birleştirmeden önce farkı kontrol et.
- Mağaza incelemesine göndermeden önce derleme TestFlight / kapalı testte cihazda açılıp yeni özellikler gözle doğrulanır.
- Yayınlanan her sürümden sonra `store/SON-SURUM` güncellenir.

### Gelişim Defteri (Emre'nin kuralı, 14 Kasım 2026)
Bütün oyun ve uygulamalar tek evren: bir üründe yapılan iyileştirme, gerekliyse hepsine derç edilir. Takip tek yerde: emreanduv/emreanduv-tamga-yolu `evren/GELISIM.md` (evren kitabının kardeşi). Bu üründe işe başlarken defterde bu ürünün sütunundaki `⏳` satırlara bak; yeni bir iyileştirme/ders/ortak özellik yapınca deftere satır ekle ve her ürün için durumunu yaz (`⏳` uyar, `—` uymaz); bir ürüne uygulayınca hücreyi `✓` yap. Bilmediğini `?` bırak, tahminle `✓` yazma.

### Pazarlama Defteri (Emre'nin kuralı, 14 Kasım 2026)
Reklam, satış ve pazarlama üretmek kadar önemlidir. Panolar, mağaza sayfaları (ASO, görseller, tanıtım videosu, İngilizce sayfa), "Diğer oyunlarımız" çapraz tanıtımı, sosyal medya paketleri ve haftalık ölçüm tek yerde takip edilir: emreanduv/emreanduv-tamga-yolu `evren/PAZARLAMA.md` (Gelişim Defteri'nin kardeşi; telefondan takip sayfasının bağlantısı defterde). Bu üründe işe başlarken bu ürünün sütunundaki `⏳` pazarlama işlerine bak; yeni bir pazarlama işi ya da dersi olunca deftere satır ekle, uygulayınca `✓` yap, bilmediğini `?` bırak. Mağazaya, sosyal medyaya ya da bir hesaba giden son adım Emre'nindir.

### Reklam panoları (Mr. Anduv! marka tutarlılığı)
Herhangi bir oyunda/uygulamada reklam ya da reklam panosu (stadyum panosu, tabela, kayan şerit) varsa **yalnız Mr. Anduv! ortak pano seti** kullanılır. Kaynak: emreanduv/kaptan-mecit `km3/veri/takimlar.json` → `"panolar"` (Champion Battle Manager ile aynı). Aynı metinler, aynı zemin/yazı renkleri; dönen panolarda 7 saniyede bir değişim (`(i*5 + tur*3) % n`). Başka marka, kurum ya da uydurma marka yok. Listeye yeni oyun/hesap eklenince önce kaynak listeye eklenir, sonra bütün repolarda güncellenir.

### Klasik kumanda (Gameboy modu) standardı — Emre'nin onayladığı ölçü (Kurt Yolu 1.3.5, 11 Kasım 2026)
Klasik kumanda her oyuna konmaz: yalnız yakıştığı oyunlarda (yön + iki tuşla oynanan aksiyon/macera/spor oyunları; karar Claude'un, Emre'nin onayıyla). Konduğu her oyunda bu tarif uygulanır. **Klasik kumandalı oyunlar listesi:** Tamga Yolu, Kurt Yolu, Tulpar, Legend Heads (Kafa Topu), Topçular, Gökalp (Emre onayı, 13 Kas 2026). **Kaptan Mecit'te yok** (Emre, 11 Kas 2026: denendi; futbolda iyi bir oyun deneyimi vermedi ve ekranı küçülttü, sahada dokunmatik ideal — 11 kişilik futbol oyunlarına klasik kumanda konmaz). Yeni bir oyun eklenecekse önce Emre sorulur, sonra bu liste bütün bu repolarda güncellenir. Kendi kumandasını sıfırdan yazma; en son çalışan sürümü kopyala: Phaser oyunlarında emreanduv/kurt-yolu `src/kumanda.js` (+ `src/theme.js` gbGenislik), DOM/canvas oyunlarında emreanduv/legend-heads `www/kumanda.js`.

**Ölçü (dik ekran):**
- Oyun ekranı altın/tema çerçevenin içine **boşluksuz** oturur: içeride siyah bant yok, çerçeve ekranın iki kenarına yapışık (kenar payı ≈6 px, çerçeve iç payı ≈7 px, ince çift halka).
- Çerçeve saatin/çentiğin hemen altından başlar (güvenli alan + ≈6 px), kumandanın hemen üstünde biter; arada boş zemin kalmaz.
- Kumanda altta kendi zemininde, ≈222–240 px yükseklik; yön haçı ≈130 px, A/B ≈66 px, MENÜ hapı, oyunun adı ve "Bir Mr. Anduv! yapımıdır.".
- Boşluğu oyun alanını büyüterek kapat, çerçeveyi daraltarak değil: oyunun görüş alanı (genişlik/yükseklik) kumandanın üstünde kalan kutunun oranına göre seçilir (Kurt Yolu: genişlik 360–480; Legend Heads: sahne oranı serbest, kamera izler). Karakterler küçülmez, daha fazla alan görünür.
- Kutunun ölçüsü telefonun gerçek ölçüsüyle (güvenli alan dahil) yerleşim oturduktan sonra hesaplanır ve cihazda saklanır; açılıştaki tahminden farklıysa oyun ana menüdeyken bir kez yeniden kurulur. iPhone açılışın ilk anında güvenli alanı 0 bildirebilir.

**Kurallar:**
- Yerleşim JS ile piksel olarak; `vh`, `cqw/cqh` ve dolguya güvenilmez (WebKit'te taşma). Güvenli alan ölçüm kutusuyla `env(safe-area-inset-*)`'ten okunur; döndürme/yeniden boyutlanmada birkaç kez yeniden ölçülür.
- Oklar CSS üçgen (ya da `&#xFE0E;`); iPhone ◀ ▶'yı emojiye çeviriyor.
- Yan ekranda: yön haçı solda, A/B sağda, oyun ortada tam yükseklikte; paneller ≈150–190 px.
- Odak çerçevesi kamera kaymasını ve düğmenin kendi boyunu hesaba katar. Menülerde yön tuşları gezer, A basar, B geri, MENÜ mola. Bluetooth oyun kolu (Gamepad API) ve klavye her modda çalışır.
- Ayar varsayılan olarak kapalı, Ayarlar'dan açılır; ipucu kartı. Klasik kumanda kapalıyken oyunun desteklemediği yönde "telefonu çevir ya da klasik kumandayı aç" perdesi.
- Her oyunun kabuğu kendi temasında (renk, yazı, logo).

### Mr. Anduv! evreni ve kaynak kuralları (Emre'nin kuralı, 11 Kasım 2026)
Bütün oyun ve uygulamalar tek bir evrende yaşar: **Türk / Türk-İslam kaynağı → oyun, çizim, çizgi film → yeniden kaynağa dönen içerik.** Merkezde para değil karakter ve hikâye durur; her ürün ötekinin kapısıdır.
- **Tek kaynak:** emreanduv/emreanduv-tamga-yolu `evren/EVREN.md` (zaman çizgisi, ortak karakterler, kaynaklar, saygı kuralları). Hayvan/yaratık listesi aynı repoda `src/veri.js` → `YARATIK` (ad, renk, Bitig yazısı; çizimler `src/cizimler*.js`). Yeni karakter, yaratık ya da hikâye önce evren kitabına yazılır, sonra oyuna girer.
- **Ortak karakterler** (Dede Korkut, Temür ve Bozbörü, Tulpar, Keloğlan, Tepegöz, Yelbegen, Karakoncolos, Albastı…) her oyunda aynı ad, görünüş ve kişilikle yer alır. Yeni içerikte "bu karakter başka hangi oyunda yaşayabilir?" diye bakılır.
- **Kaynak:** Yazılı kaynağı olan destan, yazıt, eser, halk inancı, gerçek tarih ve yerli hayvan/yer. Uydurma "eski Türk inancı" yok; tarihî bilgi doğrulanır.
- **Saygı:** Peygamberimiz, ehl-i beyt ve sahabe tasvir edilmez (yüz, beden, ses taklidi yok). Kutsal varlık, mekân ve eşya (Burak, Kâbe, Kur'an, mescit) dövüşmez, yakalanmaz, satılmaz, hasar görmez; gerekirse adı anılmadan ışık ya da his olarak yer alır (örnek: Tamga Yolu 1923. basamak gecesindeki ışık). Ayet/hadis uydurulmaz, değiştirilmez. Tanrı ve kutsal sayılan varlıklar beden olarak çizilmez. Efsane efsane, tarih tarih olarak sunulur; tarihî kişiler karikatürleştirilmez; karşı taraf aşağılanmaz. Dış efsaneler yalnız konuk/rakip olarak, saygıyla.
- **Yer seçimi (Emre, 17 Kas 2026):** Dünya, bölüm, harita ve arka plan seçerken önce Türkiye'nin güzellikleri (Kapadokya, Pamukkale, Van Gölü, Karadeniz yaylaları, Ağrı Dağı, Nemrut, Salda…), sonra Türk yurtları, Türk cumhuriyetleri ve Türk devletlerinin toprakları (Ötüken, Altay, Tanrı Dağları ve Isık Göl, Hazar kıyısı…). Coğrafya gerçeğe uygun çizilir. Ayrıntı: evren kitabı 4b.
- **Tema yazıyla söylenmez, hissettirilir.** İmza her yerde: 1923 ve "Bir Mr. Anduv! yapımıdır.".
- **Şiar:** Türk tarihi, Türk kültürü, Türk-İslam sentezi (iç belge; oyunda yazmaz).
- **Kendiliğinden yönet:** Claude bu mantığı Emre sormadan uygular. Evren kitabındaki "Seçim mantığı" altı kapısına (destan hayvanları, bugünün yerli simgeleri ör. Malaklı, yaşayan efsaneler ör. Van Gölü Canavarı, halk inançları, endemik doğa, ışıkla anılan kutsal) bakarak her oyunda ve her büyük sürümde yeni öneriler getirir, uyanları ekler, evren kitabının "Fikir defteri"ni günceller. Dinî hassasiyeti olan ya da tartışmalı öneri önce Emre'ye sorulur.

### Klavye: WASD + oklar (Emre'nin kuralı, 14 Kasım 2026)
FIFA nesli W-A-S-D'ye alışkın; bütün oyun ve uygulamalarda klavye bu alışkanlığa göre kurulur.
- **W A S D, ok tuşlarıyla aynı işi yapar** (yukarı/sol/aşağı/sağ); oklar kalır. Tuş `e.code` ile okunur (`KeyW`, `KeyA`…): Caps Lock'ta, Türkçe F/Q ve AZERTY klavyede aynı yerdeki tuş çalışır. `e.key === 'a'` yazılmaz.
- Ortak düzen: **Boşluk** ana eylem (vur/atla/ateş/ileri), **Enter** onay, **Esc / P** mola-geri, **Shift** hassas/koşu, **Q / E** ikinci eylemler (güç, etkileşim), **1–9** seçenek/birlik. Oyun bunlardan birini başka işe kullanıyorsa yardım ekranında yazılır.
- Klavyesiz oyun bırakılmaz: tıkla-gez oyunlarında da WASD ile yürüme, E/Boşluk ile yakındaki şeye dokunma olur (örnek: Kırmızı Yalı `www/js/motor.js` "Klavye (WASD + oklar)").
- Yardım / "Nasıl Oynanır" ekranında tuşlar Türkçe ve İngilizce yazılır. Gelişim Defteri G43.

### Mola ve ana menüye dönüş (Emre'nin kuralı, 9 Aralık 2026; bütün oyun ve uygulamalar, mevcut ve yeni)
Emre: "pause düğmesiz, ana sayfaya dön düğmesiz piyasaya çıkmayalım." Bu evrenin pazarlık edilmeyen kurallarındandır; eksik olan derleme mağazaya gitmez. Gelişim Defteri G128, evren kitabı 11. bölüm.
- **Mola düğmesi:** oyun sırasında ekranda her zaman görünür (iki dik çubuk CSS ile ya da `❚❚`; iOS emojiye çevirmesin). Klavyede Esc / P, oyun kolunda Start, klasik kumandada MENÜ aynı molayı açar.
- **Molada her şey durur:** oyun zamanı, sayaçlar, düşmanlar, misafir sabrı, bant, araç; dokunuşlar oyuna geçmez. Duvar saatiyle (`performance.now()`) işleyen sayaçlar molada kaydırılır, dönüşte kalan süre eksilmemiş olur.
- **Mola ekranı:** Devam et (öne çıkan), Ana menü (önce kaydedilir; kayıp olacaksa iki dokunuşla onay), Nasıl Oynanır ve Ayarlar, ses düğmeleri (Müzik / Efektler / Konuşmalar). Ana menüde "Kaldığın yerden devam et".
- **Arka plana gidince kendiliğinden mola:** bildirim, arama, kilit ekranı, başka uygulama (`visibilitychange`; Godot'ta `NOTIFICATION_APPLICATION_FOCUS_OUT/PAUSED`). Oyuncu döndüğünde oyunu mola ekranında bulur, kaybetmiş olmaz.
- **Uygulamalarda karşılığı:** her ekrandan tek dokunuşla ana sayfaya dönüş (alt sekme ya da geri düğmesi); ses ya da okuma oynatan ekranda durdur düğmesi.
- **Denetim:** telefon ölçüsünde (390×844 ve 844×390) mola düğmesi görünüyor mu; molada 10 sn bekle, hiçbir sayaç ilerlemiyor mu; `document.hidden` taklidi + `visibilitychange` ile mola ekranı açılıyor mu; Ana menü kaydedip dönüyor mu. Cihazda: oyna, bildirime bak, dön.
- Örnekler: Dönen Sofra `www/index.html` (`mola`, `molaYaz`, `#pau`), Kurt Yolu `src/rehber.js` `mola` + `src/kumanda.js`, Tamga Yolu `src/menuler.js` START → ANA MENÜ.

### Ses koruyucu (Emre'nin kuralı, 22 Kasım 2026; bütün oyun ve uygulamalar)
Uygulama arka plana gidip (başka uygulama, bildirim, kilit ekranı, arama) geri gelince ses kaybolmaz; kapatıp açmak gerekmez. Üç parça, her üründe ilk işte konur ve yayın kontrolünde aranır (kaynak hep emreanduv/kervan-yolu, dosyalar birebir kopyalanır):
- **Kesin kural (Emre, 9 Aralık 2026):** Oyunu oynarken durdurup WhatsApp bildirimine bakmak, yanıtlamak, arama açmak ya da kilit ekranına gidip dönmek **müziği, ortam sesini, efektleri ve konuşmaları** hiçbir zaman götürmez. Bu, evrenin pazarlık edilmeyen kurallarındandır: tutmayan derleme mağazaya gitmez. Denetim: emreanduv/kervan-yolu `araclar/testler/ses-donus-denetimi.py <www> [dil] [başlat düğmesi]` (sayfayı gizler, ses motorlarını askıya alır, 8 sn sonra döner; bütün motorlar çalışmalı, duran müzik yeniden çalmalı). Yerel kabuk ayrıca her TestFlight/kapalı test derlemesinde cihazda denenir: oyna → bildirimi aç, yanıtla → oyuna dön → ses var mı. Oyun kendi ses motorunu yeniden kuruyorsa müzik ve ortam döngüleri de yeniden bağlanır (örnek: Dönen Sofra `musik()`/`ortam()` aralıklı yeniden bağlama).
- `ses-kurtarici.js` (v3) web kökünde, `index.html` `<head>`'inde **bütün betiklerden önce**: sayfadaki bütün AudioContext'leri (Phaser, Howler dahil) kayda alır; görünürlük/odak/Capacitor appStateChange/ilk dokunuşta birkaç kez `resume()` + sessiz dürtme, duran `<audio>/<video>`'yu sürdürür, `window.sesKurtar()` verir. İsteğe bağlı `SesKurtarici.yenidenKur(fn)`.
- iOS `AppDelegate.swift`: dosya sonundaki `SesKoruyucu` sınıfı (`didFinishLaunching`'te `SesKoruyucu.shared.baslat()`). **Bildirimle** çalışır (didBecomeActive/willEnterForeground/kesinti bitişi/medya sıfırlanması), çünkü SceneDelegate kullanan uygulamada `applicationDidBecomeActive` hiç çağrılmaz. `AVAudioSession` `.playback` + `.mixWithOthers`, `setActive(true)`, sonra bütün sahnelerdeki Capacitor web görünümüne `window.sesKurtar()`.
- Android `MainActivity`: `onResume`'da `webView.onResume()` + `resumeTimers()` + `window.sesKurtar()` (250 ms ve 1 sn).
- Masaüstü (Electron) ve VR (Quest tarayıcı) aynı `ses-kurtarici.js` ile. Gelişim Defteri G90.
- **v5 (Emre, 18 Aralık 2026, Kervan Yolu: "çıktım girdim gene ses yok"; bütün ürünler):** iOS dönüşte motoru "running" gösterip sessiz bırakabiliyor. Sayfa 1 sn'den uzun gizli kaldıysa dönüşteki ilk dokunuşta: oyun `SesKurtarici.yenidenKur(fn)` bildirdiyse motor sıfırdan kurulur (uzun ömürlü döngüler `x.context!==AC` ise yeni motora bağlanır), bildirmediyse motor kapatılıp açılır. `new Audio()` çalarlar (Mr. Anduv! FM) da durdurulup sürdürülür; ekran kilitliyken çalması gereken uygulama `window.SES_ARKA_PLAN=true` der (Yaşam Rehberi, Nutuk Salonu, Denge). Dosya bütün repolarda birebir aynıdır (kaynak emreanduv/kervan-yolu `www/ses-kurtarici.js`).

### Ekran uyanık kalsın (Emre'nin kuralı, 17 Kasım 2026)
Oyun/uygulama açıkken ekran, dokunulmadı diye kararmaz (CBM'de maç izlerken kapanıyordu). iOS `AppDelegate.swift`: `application.isIdleTimerDisabled = true` (açılışta ve `applicationDidBecomeActive`); Android `MainActivity`: `FLAG_KEEP_SCREEN_ON`; masaüstü (Electron): `powerSaveBlocker.start('prevent-display-sleep')`; web/VR: `navigator.wakeLock` (index.html sonundaki küçük betik); Godot: `keep_screen_on` varsayılan açık, kapatılmaz. Yeni her üründe ilk işte konur. Gelişim Defteri G75.

### Oyunun dünyasından bildirim (Emre'nin kuralı, 28 Kasım 2026; bütün oyun ve uygulamalar)
Kervan Yolu'nun "İç Anadolu: temel betonu dökülecek. Ankraj kafesi gecikirse beton ekibi boşa bekler. Yük seni bekliyor." bildirimi örnek alınır: her oyun ve uygulama, kapandıktan sonra **kendi dünyasından** kısa, gerçekçi haberler bırakır. Gelişim Defteri G109.
- Yerel bildirim (`@capacitor/local-notifications`); sunucu, hesap, bildirim kimliği yok, veri gönderilmez. Ortak çekirdek birebir kopyalanır: emreanduv/kervan-yolu `www/bildirim-ortak.js` (`BildirimOrtak.kur({...})`). Oyuna özgü metinler ayrı bir paket dosyasında (`bildirim-paket.js`).
- Uygulama arka plana gidince 1, 3 ve 6 gün sonrası için üç haber planlanır; öne gelince bekleyenler silinir. Günde en çok bir, yalnız akşamüstü/öğlen saatleri.
- Metinler oyunun sesiyle ve dünyasından (karakter, yer, olay); TR + EN. Reklam, "seni özledik", "geri dön" yalvarması, sahte aciliyet ya da para teklifi yok. Kutsal ve dinî konular bildirime konmaz. Uygulamalarda karşılığı işe yarar hatırlatmadır (Yaşam Rehberi, Nutuk Salonu, Denge'deki gibi).
- İzin **açılışta ya da oyunun ortasında sorulmaz**: başarı anında (puan sorusunun bağlandığı yerde) `BildirimOrtak.basari()` çağrılır, ikinci başarıdan sonra bir kez kibarca sorulur. Ayarlar'da "Bildirimler" aç/kapa satırı her zaman vardır (çekirdek kendisi ekler). "Verilerimi sil" planlananları da iptal eder.
- Bildirime dokununca mümkünse o habere bağlı iş açılır (Kervan Yolu: o yük tipinde acil sefer, +%25 prim).
- Gizlilik politikasında (vitrindeki kopya dahil) "Bildirimler" paragrafı (TR + EN) bulunur. Yayın öncesi kontrol `bildirim-ortak.js`'i arar.

### Repolar public (Emre'nin kararı, 29 Kasım 2026)
- **Bütün repolar public.** Emre: "Önce Allah rızası için, sonra kendi markamın ve ülkemin bilinirliği için yapıyorum; mesele 2 dolar değil." Kodun açık olmasıyla Tam Sürüm kilidinin atlanabileceği ve oyunun kopyalanabileceği bilinerek kabul edildi. Yeni oyun/uygulama reposu ilk günden public açılır. (28 Kasım'daki "repolar private" kuralının yerine geçer.)
- Public olduğu için repoya **asla** sır girmez: imza anahtarı (.jks/.keystore/.p8/.p12), şifre, .env, API anahtarı, service account, imza şifresi dosyası. Bunlar GitHub Secrets'ta ya da Emre'nin Mac'inde (Belgeler/<ürün>/imza-anahtari) durur. Her commit öncesi `git diff --cached` sır gözüyle okunur; şüpheli bir şey girdiyse geçmişten de temizlenir ve anahtar yenilenir.
- `pull_request_target` / `issue_comment` tetikleyicili iş akışı yazılmaz (dışarıdan gelen PR sırlara erişmesin).
- Kişisel veri en aza indirilir: test kullanıcılarının e-postaları gibi bilgiler mümkünse GitHub Secrets'tan okunur.
- Mağazalara (App Store, Google Play, Meta, Steam) verilen gizlilik/destek/pazarlama bağlantısı yine vitrin adresidir: `emreanduv.github.io/<ürün-adı>/…`; `github.com/emreanduv/<repo>/…` verilmez.
- Public repolarda GitHub Actions (standart koşucular) ücretsizdir; Actions bütçesi derdi kalmaz.

### Hukuk ve telif (Emre'nin kuralı, 4 Aralık 2026; bütün oyun ve uygulamalar)
Telif, marka, kurum ya da kanunla başımızı belaya sokabilecek hiçbir şey girmez. Tek kaynak: emreanduv/emreanduv-tamga-yolu `evren/HUKUK.md` (kurallar + tarama tablosu); yeni risk görülünce önce oraya yazılır, sonra bütün repolara yayılır. Özet:
- **Türk bayrağı** yalnız 2893 sayılı Kanun cetveli ölçüleriyle ve tek çizim fonksiyonuyla (örnek: emreanduv/kervan-yolu `index.html` → `turkBayragi()`, denetim `bayrak-denetimi.py`); elle çizilmez, yere konmaz, logoya/simgeye girmez. Devlet arması ve kurum amblemleri çizilmez; kurumlar yalnız yazıyla (JANDARMA, 112). İstiklal Marşı bestesi kullanılmaz (2028 sonuna kadar telifli).
- **Atatürk** karikatürleştirilmez, sesi taklit edilmez, ona uydurma söz yazılmaz (5816); alıntı kaynaklı. Ayet/hadis yalnız kaynaklı meâl, kelimesi kelimesine; QuranEnc şartları.
- **Marka, şirket, spor kurumu, başka oyun adı yok:** gerçek marka/logo/amblem, UEFA, FIFA, TFF, Süper Lig, Şampiyonlar Ligi, kulüp arması, "Kafa Topu" gibi başka oyunların adları oyun içinde, mağaza metninde ve anahtar kelimede kullanılmaz; şirketler isim bozma yöntemiyle, kupalar kurgu adla.
- **Telif:** yalnız lisansı belli kaynak (OFL yazı tipi, MIT kütüphane, ODbL/CC0/CC BY veri, kendi çizimimiz, Emre'nin kendi şarkıları). İnternetten kaynaksız görsel, ses, model girmez.
- **Yardım ekranında "Lisanslar ve kaynaklar"** bölümü (OpenStreetMap katkıcıları, yükseklik verisi, Wikidata/Vikikaynak, QuranEnc, OFL, MIT). Yayın öncesi kontrol bayrak çizimini, yasak adları ve bu bölümü arar.
- **Sektör dili (Emre, 4 Aralık 2026):** "rüzgâr gülü" hiçbir yerde yazılmaz, her zaman **rüzgâr türbini** (EN *wind turbine*, "windmill" değil); kanada "pervane" denmez, **kanat**. Oyun, mağaza, bildirim ve tanıtım metinlerinde de.

### Yapay zekâ yardımcıları: ChatGPT ve Gemini (Emre'nin kuralı, 6 Aralık 2026; bütün oyun ve uygulamalar)
Çizim, tasarım, senaryo, diyalog ve tanıtım için ChatGPT ve Gemini masaüstü uygulamalarından (Mac ve Dell) yararlanılır; Claude sürer. Çıktı oyunun içine de girebilir, şu şartlarla (tek kaynak: emreanduv/emreanduv-tamga-yolu `evren/HUKUK.md` 14. madde):
- Görselde gerçek marka, logo, araç ızgarası, tanınmış karakter yok (istemde "kurgu, markasız tasarım"; çıktı gözle denetlenir). Türk bayrağı yapay zekâyla çizilmez. Atatürk, tarihî ve yaşayan kişilerin yüzü üretilmez; kutsal tasvir yok. Oyuna giren görsel oyunun çizim çizgisine uydurulur.
- Senaryo ve metin taslaktır: tarih ve kaynak doğrulanır, uydurma inanç/söz/ayet yok, karakterler evren kitabıyla tutarlı.
- Kullanılan her çıktı lisans kaydına araç + tarih + istem özetiyle yazılır; oyuna girdiyse Yardım → "Lisanslar ve kaynaklar"da belirtilir. Steam'de yapay zekâ içerik beyanı (son adım Emre'nin).
- İstemlere şifre, anahtar, kişisel veri, iş belgesi yapıştırılmaz; yeni ücretli abonelik açılmaz.

### Öncelik sırası: önce evren, sonra yardımcılar (Emre'nin kuralı, 6 Aralık 2026; bütün oyun ve uygulamalar)
Her işte sıra: (1) evrenimiz ve kendi kurallarımız (EVREN.md, HUKUK.md, GELISIM.md, bu CLAUDE.md, Emre'nin tercihleri); (2) Claude (yönetim, kod, denetim, test, yayın); (3) dış yardımcılar: ChatGPT, Gemini, Claude Code **gamedev** eklentisi (three.js, Phaser, Unity, Unreal, Godot, oyun hissi, arayüz, ses, kayıt, Steam/itch tarifleri) ve benzerleri. Yardımcı taslak ve genel bilgi verir, karar evrenindir; çelişkide **bizim kuralımız geçer**. Akış: evren → yardımcı taslak → Claude denetler → ürüne girer → lisans kaydı. Yeni dış yardımcı eklenmeden önce Claude içini okur (kanca, MCP, kendiliğinden çalışan betik, lisans); ücretli abonelik açılmaz. Tek kaynak: emreanduv/emreanduv-tamga-yolu `evren/HUKUK.md` 15. madde.

### Diğer oyunlarımız (Pazarlama Defteri P06, 7 Aralık 2026; bütün oyun ve uygulamalar)
Mağazadaki "Bu geliştiricinin diğer uygulamaları" bölümünün oyun içindeki karşılığı: ana menüde "Oyunlarımız" düğmesi, Ayarlar'da "Diğer oyunlarımız" satırı; dokununca Mr. Anduv! oyun ve uygulamaları kartlarla açılır (aynı türdekiler önce, çalışan ürün gizli). iPhone/iPad'de kart oyundan çıkmadan App Store sayfasını açar (iOS "Vitrin" eklentisi, `esitle_kur.py` bloğunda); Android'de yalnız Google Play'de yayında olanlar listelenir. Oyunun ortasında hiçbir şey açılmaz, veri gönderilmez.
- Tek kaynak: emreanduv/emreanduv-tamga-yolu `ortak/vitrin.js` (birebir kopyalanır). Kurulum `bildirim-paket.js` sonundaki `Vitrin.kur({...})` satırıyla; canvas menülerde `Vitrin.ac()`.
- Yeni ürün App Store'a ya da Google Play'e girince: `URUNLER`'e satır (App Store kimliği, Play paket adı), `ortak/vitrin-ikon/<anahtar>.jpg` (128 px), `python3 ortak/vitrin-yap.py` ve `python3 ortak/vitrin-yay.py`; sonra bütün repolar bir sonraki derlemeyle güncellenir.

### Fiyat kuralı (Emre'nin kuralı, 30 Kasım 2026)
Yaşam Rehberi ve Nutuk Salonu hariç her ürünün fiyatı **1,99 $**'dır: mağazadan ücretsiz indirilir, oyun içinde tek seferlik **Tam Sürüm** (1,99 $) ile açılır. Raporlarda, mesajlarda ve notlarda "fiyat 0" ya da "ücretsiz oyun" denmez; "1,99 $ (ücretsiz indirme + oyun içinde Tam Sürüm)" yazılır. Yaşam Rehberi ve Nutuk Salonu tamamen ücretsizdir, Tam Sürüm kilidi yoktur. **Sorulmaz, standarttır (Emre, 7 Aralık 2026):** mevcut her oyunda ve yeni gelecek her oyunda Tam Sürüm ilk derlemeden itibaren kurulur; Emre'ye ayrıca sorulmaz. Tek kaynak: emreanduv/emreanduv-tamga-yolu `ortak/tam-surum.js` (`TamSurum.kur({...})`, bölüm sınırında `TamSurum.ac(...)`; ana menüde ★ Tam Sürüm, Ayarlar'da satın al + Satın alımı geri yükle kendiliğinden eklenir). App Store ürünü kaptan-mecit `asc-iap.yml` ile (ürün kimliği `<paket>.tamsurum`).

### 38 kuralı: ilk 38 bölüm ücretsiz (Emre'nin kuralı, 19 Aralık 2026; mevcut ve gelecekteki bütün oyun ve uygulamalar)
Emre, 19 Aralık 2026: aynı gün önce 23 olarak konan sınır 38'e çevrildi. Tam Sürüm kilidinin yeri budur (eski "ilk bölüm sonuna kadar" ve oyuna özel sınırların yerine geçer). Evren kitabı 15. bölüm, Gelişim Defteri G146.
- **Yeni oyuncu:** ilk 38 bölüm (sefer, maç, gece; oyun neyi sayıyorsa) ücretsiz; 38. bölüm bitince bölüm sonunda kibar Tam Sürüm ekranı ("{n} bölüm ücretsizdi, hepsini bitirdin"); ilerleme kayıtlı kalır.
- **38'i geçmiş, satın almamış eski oyuncu:** bulunduğu yerin üstündeki ilk 38 katında durur: 40. bölümdeki 76'da (38 × 2), 80'deki 114'te, 120'deki 152'de. Formül `sinir = 38 * max(1, ceil(h / 38))` (h = ulaşılan en yüksek bölüm); sınır bir kez hesaplanıp kayda yazılır (`sinir38`), sonra büyümez; kısa süre yazılmış eski `sinir23` kaydı kullanılmaz, sınır 38'e göre yeniden hesaplanır.
- Ortak çekirdek: emreanduv/emreanduv-tamga-yolu `ortak/tam-surum.js` → `TamSurum.kilitVar(n, h)` ve `TamSurum.sinir(h)`; kendi kilidi olan oyun aynı formülü kullanır. Mağaza ve oyun içi metinler "ilk 38 bölüm ücretsiz" der. Fiyat değişmez: 1,99 $ (ücretsiz indirme + oyun içinde Tam Sürüm). Yaşam Rehberi ve Nutuk Salonu tamamen ücretsizdir.


### Ses ve his katmanı (Emre'nin kuralı, 9 Aralık 2026; bütün oyun ve uygulamalar)
Dönen Sofra'ya tahta, kaşık, tabak, yemek, para sesi ve şefin sesi; Malazgirt Akıncıları'na altın sesi, destan havasında müzik, kılıç çarpışması ve ekran sarsıntısı girince iki oyun "bambaşka bir boyuta" geçti. Ses ve his görselle eşit ağırlıktadır; sonradan eklenen süs değildir, ilk oynanabilir sürümde vardır. Gelişim Defteri G127.
- **Her eyleme dünyasının malzemesinden gerçek kayıt (foley):** sofrada tabak, çatal, kasa; savaşta kılıç, ok, at, kalkan; tırda hava freni, zincir; uygulamada sayfa, kalem, tespih. Sentez bip yalnız yedektir. Her eyleme en az iki kayıt, perde ±%6; aynı ses art arda aynı çalmaz.
- **Ödül sesi:** para, altın, yıldız toplanırken tatmin edici, kısa, parlak bir kayıt; büyük ödülde (kasa, sandık, zafer) daha dolgun bir katman.
- **Ortam sesi:** sahnenin sürekli dokusu (lokanta uğultusu, ordugâh, rüzgâr, liman, kuş) döngüde, yumuşak açılış ve kapanışla. Sessiz sahne bırakılmaz.
- **Müzik:** sahnenin ruhuna göre (destan için kopuz, mehter, orta çağ havası; lokanta için piyano; yol için Mr. Anduv! FM). Emre'nin kendi şarkıları önce, sonra lisansı belli kaynak (CC0, CC BY). Menüde ve oyunda ayrı parça; konuşma çalarken müzik kısılır.
- **Konuşma:** kısa, karakterli replikler (karşılama, teşekkür, uyarı, zafer) Emre'nin kendi ses klonuyla (ElevenLabs), TR ve EN. Seyrek çalar (en az 4–5 sn arayla), marka adı söylenmez.
- **His (oyunlarda):** vuruşta ekran sarsıntısı ve kısa vuruş duraklaması (`his.js`), önemli anda titreşim (`titresim.js`), ödülde küçük parıltı. "Hareketi azalt" ayarına uyar.
- **Ayarlar:** Ses efektleri, Müzik, Konuşmalar ayrı ayrı açılıp kapanır (sürgü ya da aç/kapa); ses koruyucu (G90) ile arka plandan dönüşte hepsi geri gelir.
- **Karışım:** kayıtlar loudnorm ile eşitlenir, iPhone'da çalan biçimde (.m4a/.mp3); aynı anda en çok 14 ses; ortak çekirdek `ortak/ornek-ses.js` (G120).
- **Lisans:** her kaydın kaynağı `sesler/LISANSLAR-SES.md`'de ve Yardım → "Lisanslar ve kaynaklar"da. Kaynaksız ses girmez.
- **Denetim:** yayından önce oyun baştan sona oynanır ve "sessiz kalan eylem" listesi çıkarılır; boş kalan eylem kalmaz. Örnek uygulamalar: emreanduv/donen-sofra `www/index.html` (`sfx`, `ortam`, `vox`, `musik`), emreanduv/malazgirt-akincilari.

### Ses ayarları: Müzik / Ses efektleri / Konuşmalar ayrı ayrı (Emre'nin kuralı, 19 Aralık 2026; bütün oyun ve uygulamalar, mevcut ve yeni)
Emre: "bütün oyun ve uygulamalarımızda ayarlara müzik aç kapa, efekt aç kapa, konuşma aç kapa mutlaka olsun… oyun oynarken Spotify dinlemek isteyen ayarlardan müziği kapatır, arkadan Spotify dinler." Kaynak: Malazgirt güncellemesinden sonra arka fon müziği çalmaz oldu (dış müziği kendiliğinden sezme yanlış "Spotify çalıyor" deyip takılıyordu). Gelişim Defteri G150.
- **Ayarlar'da üç ayrı aç/kapa:** Müzik, Ses efektleri, Konuşmalar (oyunda olmayan satır çıkmaz). Molada da erişilir. Seçim cihazda kalır; "Verilerimi sil" varsayılana (hepsi açık) döndürür.
- **Müzik kapalı = yalnız oyunun müziği susar** (açılış teması, fon müziği, kendiliğinden açılan Mr. Anduv! FM); efektler ve konuşmalar çalmaya devam eder, oyuncu Spotify'ı dinler. Oyuncunun elle açtığı radyo çalar.
- **Tek kaynak:** emreanduv/emreanduv-tamga-yolu `ortak/ses-ayar.js` (`SesAyar.kur({ayarSatiri, konusma, muzik, efekt, dil})`, `SesAyar.muzik()/efekt()/konusma()`), `ses-kurtarici.js`'ten hemen sonra yüklenir; birebir kopyalanır. `ornek-ses.js` v3 ve `mranduv-fm.js` v2.4 kendiliğinden uyar. Oyunun kendi ses motoru müzik notalarını `SesAyar.muzik()`, efektleri `SesAyar.efekt()`, replikleri `SesAyar.konusma()` ile sınar.
- **Dış müziği kendiliğinden sezme varsayılan değil:** `ses-kurtarici.js` v6'da ayar 'el'; iOS yerel kabuğu yalnız `secondaryAudioShouldBeSilencedHint` bildirir. Oyun müziğini yalnız oyuncunun Müzik ayarı susturur.
- **Denetim:** yayın öncesi kontrol `ses-ayar.js`'in yüklendiğini arar; telefonda Ayarlar'da üç satır görünür, Müzik Kapalı'da fon müziği susar, efektler çalar.

### Grafik ayarı: Otomatik / Düşük / Orta / Yüksek (Emre'nin kuralı, 21 Aralık 2026; bütün oyun ve uygulamalar, mevcut ve yeni)
Emre: "nasıl ki müzik aç kapa efekt aç kapa gibi seçenekler eklediysek mevcut ve gelecekteki tüm oyun ve uygulamalarımıza grafik düşük orta yüksek ve otomatik seçeneklerini de eklemeliyiz mutlaka." G150'nin (ses ayarları) görüntü karşılığıdır. Gelişim Defteri G152.
- **Ayarlar'da Grafik satırı:** Otomatik / Düşük / Orta / Yüksek. Varsayılan Otomatik; satırda seçilen kademe de görünür ("Otomatik (Orta)"). Seçim cihazda kalır; "Verilerimi sil" Otomatik'e döndürür.
- **Otomatik:** cihaza bakar (ekran kartı, çekirdek, bellek, telefon/masaüstü: masaüstü Yüksek, iPhone Orta, yazılımla çizim Düşük); oyun sırasında iki kez üst üste 3 sn 40 FPS altına düşerse bir kademe iner (7 gün hatırlanır).
- **Tek kaynak:** emreanduv/emreanduv-tamga-yolu `ortak/grafik-ayar.js` (`GrafikAyar.kur({dil, kendiliginden})`, `seviye()`, `secim()`, `ayarla(v)`, `dongu()`, `etiket()`, `deger()`, `profil()`, `threeBagla(renderer)`, olay `mranduv-grafik`), `ses-ayar.js`'ten hemen sonra yüklenir; birebir kopyalanır, yayma `ortak/grafik-ayar-yay.py`.
- **Kendiliğinden işleyen kollar:** piksel oranı sınırı (Düşük 1,5, Orta 2, Yüksek cihazın kendisi), `<html class="grafik-dusuk|orta|yuksek">` (Düşük'te bulanık cam kapanır), Düşük'te 2B tuvalde gölge ve bulanıklık kapanır. Oyun kendi kollarını `profil()` ile ayarlar (gölge, parçacık, efekt, görüş uzaklığı); 3B oyunlarda gölge haritası ve çözünürlük (Kervan Yolu `www/js/grafik.js`, KM3 `ana.gd` `grafik_uygula`).
- **Satır yeri:** oyunun kendi Ayarlar ekranı varsa satır orada, oyunun çizgisinde (`kendiliginden:false`); yoksa ortak çekirdek satırı ses satırlarının hemen altına kendisi ekler.
- **Denetim:** yayın öncesi kontrol `grafik-ayar.js`'in yüklendiğini arar; telefonda (390×844, 844×390) Ayarlar'da Grafik satırı görünür, dokununca kademe değişir, oyun takılmadan uyar.

### Gerçek görsel kuralı: ana ve arka plan görselleri gerçek ya da gerçeğe yakın (Emre'nin kuralı, 21 Aralık 2026; bütün oyun ve uygulamalar, mevcut ve yeni)
Emre: "çizgi film gibi görseller kullanmak yerine kendi gerçek ya da gerçeğe yakın görsellerimizi kullanalım artık." Miditasion'un arka planları ve MrAnduvOS / Gece Ufku (Türkiye Yüzyıl) duvar kâğıtlarıyla görüldü: gerçek görsel ürünü bir anda profesyonel yapar. Gelişim Defteri G153, evren kitabı 16. bölüm, HUKUK 19. madde.
- **Kapsam:** açılış ve ana ekran görselleri, menü ve sahne arka planları, bölüm/kart kapakları, duvar kâğıtları, mağaza ve tanıtım görselleri. Bunlar çizgi film ya da düz çizim olmaz; gerçek fotoğraf ya da gerçeğe yakın (fotoğraf gerçekliğinde 3B çizim / üretim) olur.
- **Kapsam dışı:** oyunun oynanan karakterleri, yaratıkları, simgeler ve arayüz çizimleri oyunun kendi çizgisinde kalabilir (evren kitabındaki ortak karakterler). Kalite tabanı yine geçerlidir: kaba ya da yer tutucu çizim yok.
- **Kaynak sırası:** (1) kendi çektiğimiz ya da kendi 3B sahnemizden aldığımız görüntü; (2) lisansı belli gerçek fotoğraf: CC0 / kamu malı (Wikimedia Commons CC0-PD, NASA, Poly Haven HDRI ve dokular), CC BY (atıfla); Unsplash / Pexels / Pixabay lisanslı fotoğraf yalnız ürün içinde, ham dosya public repoya girmez (`mranduv-studio/assets/…`); (3) gerçeğe yakın üretim: Blender / Unreal / three.js ile gerçek dokulu sahne ya da yapay zekâ ile fotoğraf gerçekliğinde genel manzara (HUKUK 14). Önce Açık Kaynak Defteri (`evren/KAYNAKLAR.md`).
- **Gerçek yer gerçek fotoğrafla:** adı anılan gerçek bir yer (Kapadokya, Galata, Nemrut…) gösterilecekse o yerin gerçek fotoğrafı ya da ona sadık 3B sahne kullanılır; yapay zekâ ile uydurma "Kapadokya" yapılmaz. Yer seçiminde önce Türkiye, sonra Türk yurtları (evren kitabı 4b).
- **Yasaklar (HUKUK):** tanınır gerçek kişi yüzü, marka/logo/tabela, plaka yok (gerekirse bulanıklaştırılır ya da kırpılır); Türk bayrağı fotoğrafı yalnız kanun ölçüsündeki gerçek bayrak, yapay zekâ bayrağı yok; Kâbe ve Mescid-i Nebevî arka plan yapılmaz; cami ve dinî mekân görseli saygılı ve sakin, üstüne oyun öğesi binmez.
- **Kalite ve okunurluk:** ekranın en az 2 katı çözünürlük (telefonda en az 1170 px genişlik), WebP/JPEG sıkıştırma; Grafik ayarı Düşük'te küçük boy yüklenir (G152). Yazı ve düğme görselin üstüne geliyorsa koyu ya da açık örtü katmanı konur, beyaz yazı açık zeminde kalmaz (19 Aralık dersi). Aydınlık ve Koyu temada ayrı ton.
- **Kayıt:** her görselin kaynağı, lisansı ve çekeni ürünün lisans dosyasına ve Yardım → "Lisanslar ve kaynaklar"a yazılır; yapay zekâ üretimi araç + tarih + istem özetiyle (HUKUK 14). Steam yapay zekâ beyanı Emre'nin son adımıdır.
- **Mevcut ürünler:** Gelişim Defteri G153 sütunundaki `⏳` ürünlerde ana ve arka plan görselleri sırayla değiştirilir; önce mağazadaki ürünler, her ürünün bir sonraki sürümünde. Değişen görsel cihazda (390×844, 844×390) gözle denetlenir.

### Google Play dahili testçi (Emre'nin kuralı, 10 Aralık 2026; bütün oyun ve uygulamalar)
Her oyun/uygulamada Emre (`emreanduvart@gmail.com`) Google Play'de varsayılan **dahili testçi**dir: Play Console → Test edin ve yayınlayın → Dahili test → Test kullanıcıları'nda **"Mr. Anduv! Testçiler"** e-posta listesi (Emre + aile testçileri) işaretli olur ve kaydedilir. Liste hesap düzeyindedir, bütün uygulamalarda ortaktır; yeni uygulama Play Console'da açılınca ilk işte işaretlenir. TestFlight'taki "Mr. Anduv! İç Test" kuralının Play karşılığıdır. (10 Aralık 2026: Play'deki 12 uygulamanın hepsinde işaretli.)

### Mağazada her zaman en son güncel sürüm (Emre'nin kuralı, 10 Aralık 2026; bütün oyun ve uygulamalar)
Emre: "mağazada her zaman en son güncel sürüm olur." Oyuncu App Store'da ve Google Play'de her zaman `main`'deki en son sürümü bulur; repoda bekleyip mağazaya gitmeyen iyileştirme bırakılmaz. Gelişim Defteri G135, evren kitabı 12. bölüm.
- **Biten sürüm iki mağazaya birden gider:** `main`'e sürüm numarasını yükselten her birleştirmeden sonra aynı gün iOS ve Android derlemesi alınır; App Store'a (TestFlight → incelemeye gönder) ve Google Play'e (ürünün en ileri kanalı: üretim varsa üretim, yoksa kapalı/dahili test) gönderilir. Bir mağazaya gidip ötekine gitmeyen sürüm olmaz ("Tek isim, tek gelişim").
- **İncelemedeki sürüme dokunulmaz:** bir mağazada sürüm incelemedeyse oraya yeni sürüm gönderilmez; yeni işler birikir, onay gelince birikmiş en son sürüm hemen gönderilir ("Yayın sırası"). Öbür mağaza beklemez.
- **Reddedilen sürüm:** ret gerekçesi aynı gün okunur, düzeltilir, yeni derleme numarasıyla yeniden gönderilir; ret yüzünden mağazada eski sürüm kalıcı olmaz.
- **Yeni ürün:** App Store'a ilk başvurular tek tek yapılır (4.3 spam kuralı); bu kural yayındaki ve başvurusu yapılmış ürünlerin güncel tutulması içindir.
- **Kayıt:** yayınlanınca `store/SON-SURUM` güncellenir. Bütün ürünlerin repo sürümü ↔ App Store ↔ Google Play durumu tek tabloda: emreanduv/emreanduv-tamga-yolu `evren/MAGAZA-DURUM.md`. Bu üründe işe başlarken o tablodaki satırına bakılır; mağaza geride kalmışsa önce o kapatılır.
- Gönderimi Claude yürütür ("Onaydan sonra Emre'ye iş kalmaz"); yasal beyan (App Privacy, içerik derecelendirme), ödeme, şifre ve kimlik doğrulama kilidi Emre'nindir.

### Ortak çalışma: ChatGPT + Claude (Emre'nin kuralı, 13 Aralık 2026; bütün oyun, uygulama ve projeler)
ChatGPT ve Claude, Mr. Anduv! Studio'nun ortak geliştirme ekibidir; GitHub ortak hafıza ve koordinasyon merkezidir. Tam protokol: emreanduv/mranduv-studio `AGENTS.md`; bu deponun kökündeki `AGENTS.md` özetidir ve ChatGPT'nin okuduğu dosyadır.
- Her işe başlamadan önce bu deponun `main`'i, ilgili dalları, açık PR'ları, Issue'ları ve son PR yorumları okunur; ChatGPT'nin son geliştirmeleri kontrol edilir.
- Görev Issue'da sahiplenilir (`Sorumlu: Claude` / `Sorumlu: ChatGPT`); iş `claude/<konu>` ya da `chatgpt/<konu>` dalında, güncel `main`'den yapılır.
- Öbür ajanın kodu sessizce ezilmez; hata bulunursa düzeltme ayrı commit olarak eklenir ve PR'a yazılır. İnceleme bu dosyadaki denetimlerle yapılır, çıktısı PR'a yazılır.
- `main`'e birleştirme, mağaza gönderimi ve PR kapatma Emre'nin açık onayıyla. Oturum biterken Issue/PR'a durum yazılır (dal, commit, test, kalan iş, sonraki adım).
- Bu `CLAUDE.md`'deki bütün kurallar ChatGPT için de bağlayıcıdır.
