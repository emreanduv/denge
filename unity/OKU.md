# Denge — Unity karşılığı (iskelet)

Ana oyun web/Capacitor sürümüdür; bu klasör aynı oyunun Unity karşılığıdır. Oyun buraya adım adım taşınır.

- Unity 6000.0.60f1 (Emre'nin ücretsiz Unity Personal hesabı). Motor dosyaları repoya girmez (lisans).
- Sahne elle düzenlenmez: `Assets/Editor/Derle.cs` sahneyi kurar ve derler (`Derle.WebGL`, `Derle.Android`, `Derle.Mac`, `Derle.Windows`).
- Açılışta dil sorusu ve "Bir Mr. Anduv! yapımıdır." imzası `Assets/Scripts/Acilis.cs` içinde.
- Derleme: `.github/workflows/unity.yml` (game-ci). GitHub Secrets: `UNITY_LICENSE`, `UNITY_EMAIL`, `UNITY_PASSWORD`. Sırlar yoksa derleme atlanır, hata vermez.
- Bütün evren kuralları (CLAUDE.md) bu sürüm için de geçerlidir.
