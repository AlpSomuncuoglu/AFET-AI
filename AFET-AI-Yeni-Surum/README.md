# AFET-AI — Yeni Tam Proje Paketi

Bu klasör, mevcut AFET-AI deposundan **ayrı** hazırlanmış yeni prototip sürümüdür. Eski dosyalarınızı silmez veya değiştirmez.

## İçerik

- Türkçe metin sohbeti ve Gemini ile tek tek takip soruları
- Tarayıcı mikrofonu üzerinden Web Speech API ile konuşma
- Tarayıcı üzerinden Türkçe sesli yanıt
- Faster-Whisper ile WAV/MP3/M4A/OGG/WEBM/MP4 çözümleme
- Yapılandırılmış olay hafızası: olay türü, konum tarifi, yaralı/mahsur, ihtiyaçlar, tehlikeler, aciliyet, belirsizlikler
- SQLite olay kayıtları, kayıt doğrulama işareti ve CSV dışa aktarma
- Leaflet tabanlı olay haritası, OSM sokak ve Esri uydu katmanı
- Cihaz GPS konumu ve metin tarifinden yaklaşık konum arama
- Kural tabanlı kaynak/ekip değerlendirme önerileri (otomatik sevk yapmaz)
- NASA FIRMS anahtarı girildiğinde yangın/termal algılama noktalarını getirme
- Copernicus Data Space kimlik bilgisi durum kontrolü
- Özgün, AFET-AI'ye özel Türkçe koordinasyon arayüzü

## Windows — adım adım kurulum

1. ZIP dosyasını çıkarın.
2. Çıkan `AFET-AI-Yeni-Surum` klasöründe CMD açın.
3. Şunları sırayla çalıştırın:

```bat
py -3.11 -m venv .venv
.venv\Scripts\activate
python -m pip install --upgrade pip
pip install -r requirements.txt
copy .env.example .env
```

4. `.env` dosyasını Not Defteri ile açın. `GEMINI_API_KEY` satırına kendi Gemini API anahtarınızı yazın. Anahtarı kimseyle paylaşmayın ve GitHub'a yüklemeyin.
5. Uygulamayı başlatın:

```bat
python app.py
```

6. Tarayıcıdan `http://127.0.0.1:5001` adresini açın.

İlk ses dosyası testinde Whisper modeli indirilebilir. İlk başlatma uzun sürebilir. Mevcut CATNET bilgisayarınızda Python 3.13 de kurulu; isterseniz `py -3.13 -m venv .venv` kullanabilirsiniz. Kurulumda paket uyumsuzluğu olursa hata metnini paylaşın.

## API anahtarları

- Gemini: Sohbet ve yapılandırılmış olay analizi için gereklidir.
- NASA FIRMS: Yangın algılama verileri için isteğe bağlıdır. Anahtar yoksa arayüz bunu açıkça belirtir.
- Copernicus: Bu pakette bağlantı kimlik bilgilerinin durumu gösterilir. Sentinel ürün kataloğundan görüntü arama/indirme ve değişim analizi henüz tamamlanmış bir özellik değildir; sonraki entegrasyon işidir.

## Önemli sınırlar

- Bu bir eğitim/araştırma prototipidir; 112 veya resmi acil çağrı hizmeti değildir.
- Yapay zekâ, GPS veya uydu algılaması olayın gerçekliğini tek başına doğrulamaz.
- Otomatik ekip sevki, kurtarma kararı veya gerçek kaynak tahsisi yapmaz. Öneriler yalnızca karar desteğidir; yetkili insan kontrolü gerekir.
- Konum arama yaklaşık sonuç üretir. GPS izni ve HTTPS/localhost gereklidir.
- Tarayıcı mikrofon tanıma desteği Chrome/Edge ve cihaz ayarlarına bağlıdır.
- Gemini'ye gönderilen konuşma metni üçüncü taraf hizmete aktarılır. Gerçek kişisel/sağlık verileriyle deneme yapmayın.
- Yerel SQLite veritabanı `data/afet_ai.db` içinde tutulur. Barındırma sağlayıcısının geçici diskinde kalıcı olmayabilir; dağıtım öncesi kalıcı disk/veritabanı planlayın.
- Esri/OSM/Google Fonts ve uydu servisleri internet bağlantısı gerektirir.
