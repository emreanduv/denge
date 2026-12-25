# Denge — Unreal Engine karşılığı (iskelet)

Ana oyun web/Capacitor sürümüdür; bu klasör aynı oyunun Unreal Engine 5.8 karşılığıdır. Oyun buraya adım adım taşınır.
Örnek tam proje: emreanduv/ayaz-unreal (İstanbul Turu).

- Motor dosyaları repoya girmez: Epic lisansı motor kaynağının açık repoda paylaşılmasını yasaklar. Repoda yalnız oyunun projesi durur.
- Şimdilik yalnız Blueprint/Python projesi (C++ modülü yok); gerekince `Source/` eklenir.
- Derleme: `.github/workflows/unreal.yml`. Her itişte proje dosyası denetlenir. Asıl paketleme bu açık depoda
  değil, kendi makinelerimizin bağlı olduğu özel `mranduv-studio` deposunda yapılır (açık depo makinede kod çalıştırmaz).
- Bütün evren kuralları (CLAUDE.md) bu sürüm için de geçerlidir.
