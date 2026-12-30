# Barutpoly — mobil oyun prototipi

Barutpoly, Türkiye şehirleri ve tapu yönetimi üzerine kurulu 2–4 kişilik Monopoly tarzı mobil/web oyunudur.

## Mevcut uygulama
- 40 kutulu oyun tahtası; 22 şehir tapusu, 4 ulaşım ve 2 enerji tapusu
- Oyuncu bakiyesi, zarla ilerleme ve sıra sistemi
- Tapu satın alma, kira, ipotek, ev/otel/gökdelen geliştirmeleri
- Ortak tapu, anlaşma ve zorunlu ödeme/iflas akışları
- Şans ve Kamu Fonu kart desteleri
- Meslek teklifleri, meslek avantajları ve çırağı kartları
- Hapishane, Tarla kasası ve gelir vergisi mekanikleri
- Telefon ekranlarına uyumlu arayüz ve temel PWA önbelleği
- Supabase üzerinden oda oluşturma/katılma, 6 haneli oda kodu, 2–4 oyuncu ve farklı telefonlarda gerçek zamanlı oyun durumu senkronizasyonu
- Oyuncu oturumu, oda sahibi başlatma yetkisi, sıra doğrulama ve sunucu tarafında takas onayı

## Bilinen test sınırları
Otomatik testler oyun kurallarının seçilmiş bölümlerini ve çok oyunculu istemci çağrılarını doğrular. Gerçek telefonlar arasında uçtan uca bağlantı, uzun süreli bağlantı kopması/yeniden bağlanma ve tüm oyun akışlarının görsel testi ayrıca yapılmalıdır.

## Çalıştırma
Statik dosyaları HTTPS destekleyen web barındırma hizmetine yükleyin. Telefonda tarayıcıdan açıp ana ekrana ekleyebilirsiniz.
