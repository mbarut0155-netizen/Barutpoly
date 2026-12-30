# Barutpoly çevrim içi çok oyunculu kurulum

Bu dal, Barutpoly oyununu 2–4 ayrı telefondan aynı odada oynatmak için Supabase Realtime ve PostgreSQL RPC kullanır.

## Supabase
1. Proje: `mbarut0155-netizen's Project` (eu-west-1).
2. Authentication → Sign In / Providers → **Anonymous Sign-Ins** seçeneğini etkinleştir. Bu özellik etkin değilse oda oluşturma/katılma oturumu açılamaz.
3. Veritabanı `game_rooms` tablosu, RLS kuralları ve oda RPC fonksiyonları ChatGPT üzerinden kuruldu. Migration'lar: `barutpoly_multiplayer_rooms`, `tighten_room_policy_and_turn_validation`, `handle_final_bankruptcy_state`.
4. `multiplayer-config.js` dosyasında proje URL'si ve tarayıcıda kullanılabilen publishable key zaten ayarlı. Bu dosyada service-role/secret anahtarı bulunmaz.

## Oyun akışı
- Oda sahibi 6 haneli kod üretir; diğer oyuncular kendi telefonlarından bu kodla katılır.
- 2–4 oyuncu tamamlanınca oda sahibi oyunu başlatır.
- Her telefonda yalnızca sırası gelen oyuncunun zar/iflas kontrolleri etkin olur.
- Oyun durumu her hamle tamamlandığında kaydedilir ve Realtime ile diğer telefonlara gönderilir.
- Aynı tarayıcı oturumu ve oda kodu kullanılarak bağlantı yeniden kurulabilir.

## Güvenlik sınırı
RLS, oda üyeliği, oda sahibi, sıra yetkisi ve sürüm kontrolü veritabanında denetlenir. Ancak oyun durumunun tamamı halen aktif oyuncunun istemcisinden gelen JSON anlık görüntüsü olarak saklanır; bu sürümde her para/tapu/zar kuralı sunucuda tek tek yeniden hesaplanmadığından hileye karşı tam koruma iddiası yoktur. Tam rekabetçi güvenlik için oyun eylemlerini sunucu tarafındaki RPC/Edge Function'lara taşımak gerekir.

## Test durumu
JavaScript sözdizimi ve GitHub regresyon testleri kontrol edilir. Gerçek iki ayrı telefondan oda oluşturma, katılma, tur devri ve bağlantı kesilip geri gelme testi kullanıcı cihazlarında ayrıca yapılmalıdır.
