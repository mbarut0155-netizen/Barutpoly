# Barutpoly çevrim içi çok oyunculu kurulum

Bu dal, farklı telefonlardan aynı masaya bağlanmak için Supabase Realtime + PostgreSQL RPC altyapısını hazırlar. GitHub Pages tek başına oyun sunucusu çalıştıramadığı için oyun odaları harici bir backend üzerinde tutulur.

## Supabase projesi
1. https://supabase.com adresinde ücretsiz bir proje oluştur.
2. Authentication > Providers bölümünde Anonymous sign-ins özelliğini aç.
3. SQL Editor bölümünde [supabase/schema.sql](https://github.com/mbarut0155-netizen/Barutpoly/blob/multiplayer-supabase/supabase/schema.sql) dosyasının tamamını çalıştır. SQL dosyasında güncelleme yapıldığında aynı dosyayı yeniden çalıştır.
4. Project Settings > API bölümünden Project URL ve anon/public key değerlerini al.
5. Bu iki değeri `multiplayer-config.js` dosyasındaki yer tutucuların yerine yaz.

Anon/public anahtar tarayıcıda kullanılmak üzere tasarlanmıştır. `service_role` anahtarını kesinlikle buraya yazma.

## Güvenlik / oyun akışı
- Oda kodu 6 rakamdır; oda 2-4 oyuncu alır.
- Oyuncu kimliği anonim Supabase oturumuyla saklanır; aynı telefon yeniden bağlandığında oturumunu korur.
- Veritabanı RPC'leri oda üyeliğini ve oda sahibinin başlatma yetkisini denetler.
- Durum yayımlama yetkisi, istemcinin gönderdiği sıraya göre değil veritabanında kayıtlı mevcut oyuncu sırasına göre doğrulanır; sıra yalnızca sonraki aktif oyuncuya geçirilebilir.
- Bu ilk güvenlik katmanı yine de tüm oyun hamlelerini sunucu tarafında tek tek doğrulamaz. Tam güvenli çevrim içi oyun için oyun eylemlerinin RPC üzerinden sunucu tarafında işlenmesi gerekir.
- Oyun durumu sürüm numarasıyla güncellenir; eski sürümle yazma reddedilir.
- Oda üyeleri yalnızca kendi odalarını okuyabilir.

## Not
Bu altyapı henüz mevcut oyun ekranına bağlanmış son ürün değildir. Oyun ekranı, oyuncu adları, sıra kontrolü, başlangıç durumu, oyun durumu kaydetme/yükleme ve yeniden bağlanma akışı sonraki entegrasyon adımında bağlanmalıdır. SQL'i çalıştırıp proje anahtarlarını hazırladıktan sonra entegrasyon ve uçtan uca test tamamlanabilir.
