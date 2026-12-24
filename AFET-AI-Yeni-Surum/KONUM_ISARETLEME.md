# AFET-AI — Otomatik konum işaretleme

Bu güncelleme mevcut Gemini konuşma/analiz API'sini değiştirmez. Gemini'nin olay hafızasında döndürdüğü `memory.location` alanı, yanıt geldikten sonra Flask uygulamasındaki mevcut `/api/geocode` servisine gönderilir.

## Akış
1. Gemini konuşma yanıtında konum tarifini `memory.location` alanına yazar.
2. Tarayıcı `static/location-marker.js` aracılığıyla bu metni `/api/geocode` servisine gönderir.
3. İlk eşleşme olay haritasında ve genel görünüm haritasında yaklaşık konum olarak gösterilir.
4. Olay kaydı oluşturulurken seçili koordinatlar kayda eklenir.

## Önemli
- Harita eşleşmesi kesin olay yeri doğrulaması değildir.
- Köy/mahalle adı birden fazla yerde bulunabilir. Operatör haritayı kontrol etmelidir.
- GPS özelliği tarayıcı güvenlik kuralları nedeniyle HTTPS veya localhost gerektirir.
- Konum servisi internet erişimi ve OpenStreetMap Nominatim yanıtına bağlıdır.
- Gemini API anahtarı, model adı ve mevcut analiz akışı değiştirilmemiştir.

## Yerel kurulum
Depodaki `AFET-AI-Yeni-Surum/static/app.js`, `static/location-marker.js` ve `templates/index.html` dosyalarını aynı konumdaki yerel dosyalarla güncelleyin. `.env` dosyanızı koruyun; GitHub'a yüklemeyin. Flask sunucusunu yeniden başlatıp sayfayı Ctrl+F5 ile yenileyin.
