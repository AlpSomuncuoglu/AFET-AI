# AFET-AI – Sesli İhbar ve Karşılıklı Konuşma Prototipi

Türkçe konuşmayı tarayıcıda yazıya çeviren, Gemini ile tek tek takip soruları soran ve olay hafızasını yapılandırılmış biçimde güncelleyen eğitim/araştırma prototipi.

## Özellikler
- Tarayıcı mikrofonu ile Türkçe konuşma (Web Speech API; Chrome/Edge önerilir).
- AFET-AI yanıtlarını Türkçe seslendirme (tarayıcı Speech Synthesis).
- \`POST /conversation\`: son 12 mesajı ve yapılandırılmış hafızayı Gemini'ye gönderir.
- \`POST /upload\`: ses dosyasını Faster-Whisper ile metne dönüştürür.
- \`GET /health\`: barındırma sağlık kontrolü.

## Güvenlik ve gizlilik
- \`GEMINI_API_KEY\` değerini GitHub'a, kaynak dosyalarına veya istemci JavaScript'ine koymayın. Barındırma hizmetinin Environment/Secrets bölümüne ekleyin.
- Mikrofon konuşma tanıma işlemi tarayıcı sağlayıcısına bağlı olarak harici hizmet kullanabilir. Gemini'ye gönderilen metin üçüncü taraf API'ye gider. Gerçek kişisel/sağlık verileriyle test yapmayın.
- Bu prototip 112 hizmeti değildir. Gerçek olaylarda resmi acil yardım kanalları kullanılmalı; hiçbir yapay zekâ çıktısı insan doğrulaması olmadan müdahale/sevk kararı olmamalıdır.
- \`memory\` ve \`history\` şu an tarayıcı sekmesinin belleğinde tutulur; kalıcı veritabanı değildir. Sayfa yenilenince sıfırlanır.

## Yerel çalıştırma
Python 3.11 önerilir:

\`\`\`bash
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
# GEMINI_API_KEY ortam değişkenini tanımlayın
python audio_demo.py
\`\`\`

Ardından \`http://127.0.0.1:5001\` adresini açın.

## GitHub + Render dağıtımı
1. Render'da **New → Web Service** seçip GitHub deposunu bağlayın.
2. \`render.yaml\` ayarlarını kullanın; servis planı \`standard\` olarak tanımlıdır. Whisper \`small\` CPU/RAM tüketimi nedeniyle ücretsiz plan uygun olmayabilir.
3. Render servisinin **Environment** bölümüne \`GEMINI_API_KEY\` gizli değişkenini ekleyin. Anahtarı repo dosyalarına yazmayın.
4. Dağıtım tamamlanınca Render'ın verdiği HTTPS adresini açın. İlk Whisper modeli indirme/yükleme süresi uzun olabilir.

## Bilinen sınırlar
- Canlı mikrofon tanıma desteği tarayıcıya ve internet bağlantısına bağlıdır; HTTPS gerekir (localhost istisnası).
- Tarayıcı konuşma tanıma ve seslendirme farklı cihazlarda aynı kaliteyi garanti etmez.
- Ücretsiz/uyuyan barındırma planları ilk istekte gecikme yaratabilir. Whisper \`small\` için yeterli RAM/CPU tahsis edin.
- Gerçek afet operasyonlarında kullanılmadan önce güvenlik, yük, gizlilik, doğruluk ve insan denetimi test edilmelidir.
