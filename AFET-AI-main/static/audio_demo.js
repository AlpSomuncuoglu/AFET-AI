const chat = document.getElementById('chat');
const form = document.getElementById('messageForm');
const input = document.getElementById('messageInput');
const sendButton = document.getElementById('sendButton');
const startVoice = document.getElementById('startVoice');
const stopVoice = document.getElementById('stopVoice');
const voiceStatus = document.getElementById('voiceStatus');
const memoryView = document.getElementById('memoryView');
const missingFields = document.getElementById('missingFields');
const history = [];
let memory = {};
let lastGeocodedLocation = "";

async function updateIncidentMap(location) {
  if (!location || typeof location !== "string") return;

  const normalized = location.trim();

  if (
    !normalized ||
    normalized.toLowerCase() === "belirsiz" ||
    normalized === lastGeocodedLocation
  ) return;

  try {
    const response = await fetch("/geocode", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ location: normalized })
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      console.log("Konum bulunamadı:", data.error);
      return;
    }

    if (typeof window.showIncidentLocation === "function") {
      window.showIncidentLocation(
        data.lat,
        data.lng,
        "Yaklaşık ihbar konumu",
        "Doğrulanmamış"
      );

      lastGeocodedLocation = normalized;
    }
  } catch (error) {
    console.error("Harita konum bağlantısı:", error);
  }
}
let recognition = null;
let listening = false;
let speaking = false;

function addMessage(role, text) {
  const item = document.createElement('div');
  item.className = `chat-message ${role}`;
  const label = document.createElement('strong');
  label.textContent = role === 'user' ? 'Sen' : 'AFET-AI';
  const body = document.createElement('p'); body.textContent = text;
  item.append(label, body); chat.appendChild(item); chat.scrollTop = chat.scrollHeight;
  history.push({role, text});
  if (history.length > 12) history.shift();
}
function renderMemory(data) {
  memoryView.textContent = '';
  const labels = {event_type:'Olay türü',location:'Konum',injured_people:'Yaralılar',trapped_people:'Mahsur kişiler',needs:'İhtiyaçlar',hazards:'Tehlikeler',urgency:'Aciliyet',uncertainties:'Belirsizlikler'};
  for (const [key,label] of Object.entries(labels)) {
    const card = document.createElement('div'); card.className = 'analysis-item';
    const h = document.createElement('h3'); h.textContent = label;
    const p = document.createElement('p'); const v = data[key]; p.textContent = Array.isArray(v) ? (v.join(', ') || 'Belirtilmedi') : (v || 'Belirsiz');
    card.append(h,p); memoryView.appendChild(card);
  }
}

function speak(text) {
  if (!('speechSynthesis' in window)) return;

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'tr-TR';
  utterance.rate = 0.92;
  utterance.pitch = 1.08;
  utterance.volume = 1;

  const voices = window.speechSynthesis.getVoices();

  const turkishFemaleVoice = voices.find(voice =>
    voice.lang.toLowerCase().startsWith('tr') &&
    /female|kadın|filiz|seda|yelda/i.test(voice.name)
  );

  if (turkishFemaleVoice) {
    utterance.voice = turkishFemaleVoice;
  }

  speaking = true;

  utterance.onend = () => {
    speaking = false;
    if (listening) restartRecognition();
  };

  utterance.onerror = () => {
    speaking = false;
    if (listening) restartRecognition();
  };

  window.speechSynthesis.speak(utterance);
}

async function sendMessage(text) {
  const message = text.trim(); if (!message) return;
  addMessage('user', message); input.value = ''; sendButton.disabled = true; speaking = true;
  voiceStatus.textContent = 'AFET-AI yanıt hazırlıyor...';
  try {
    const response = await fetch('/conversation', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message,history:history.slice(0, -1),memory})});
    const result = await response.json();
    if (!response.ok || !result.success) throw new Error(result.error || 'Yanıt alınamadı.');
    memory = result.memory || memory; renderMemory(memory);
    await updateIncidentMap(memory.location);
    addMessage('assistant', result.answer);
    missingFields.textContent = 'Henüz netleşmeyen alanlar: ' + ((result.missing_fields || []).join(', ') || 'Belirtilmedi');
    voiceStatus.textContent = result.conversation_status === 'tamamlandi' ? 'Bilgi toplama tamamlandı; sonuçlar insan tarafından doğrulanmalı.' : 'Konuşma devam ediyor.';
    speak(result.answer);
  } catch (error) { speaking = false; addMessage('assistant', 'Şu anda yanıt oluşturamadım: ' + error.message); voiceStatus.textContent = 'Bağlantı veya API hatası.'; if (listening) restartRecognition(); }
  finally { sendButton.disabled = false; }
}
form.addEventListener('submit', e => { e.preventDefault(); sendMessage(input.value); });
function setupRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) { voiceStatus.textContent = 'Bu tarayıcı canlı konuşma tanımayı desteklemiyor. Chrome veya Edge kullanabilir ya da metin kutusunu kullanabilirsin.'; return null; }
  const r = new SpeechRecognition(); r.lang = 'tr-TR'; r.continuous = false; r.interimResults = false;
  r.onresult = e => { const transcript = e.results[e.results.length - 1][0].transcript; sendMessage(transcript); };
  r.onerror = e => { voiceStatus.textContent = 'Mikrofon hatası: ' + e.error; if (e.error === 'not-allowed') stopListening(); };
  r.onend = () => { if (listening && !speaking) restartRecognition(); };
  return r;
}
function restartRecognition() { if (!listening || speaking || !recognition) return; try { recognition.start(); } catch (_) {} }
function stopListening() { listening = false; if (recognition) { recognition.onend = null; try { recognition.stop(); } catch (_) {} } startVoice.disabled = false; stopVoice.disabled = true; voiceStatus.textContent = 'Dinleme durduruldu.'; }
startVoice.addEventListener('click', () => { if (!recognition) recognition = setupRecognition(); if (!recognition) return; listening = true; startVoice.disabled = true; stopVoice.disabled = false; voiceStatus.textContent = 'Dinleniyor... Tarayıcı mikrofon izni isteyebilir.'; restartRecognition(); });
stopVoice.addEventListener('click', stopListening);

const audioFile = document.getElementById('audioFile');
document.getElementById('uploadBtn').addEventListener('click', async () => {
  const file = audioFile.files[0]; const status = document.getElementById('uploadStatus'); const transcriptBox = document.getElementById('transcript');
  if (!file) { status.textContent = 'Önce ses dosyası seç.'; return; }
  const body = new FormData(); body.append('audio', file); status.textContent = 'Ses çözümleniyor...';
  try { const res = await fetch('/upload',{method:'POST',body}); const data = await res.json(); if (!res.ok || !data.success) throw new Error(data.message || 'İşlem başarısız.'); transcriptBox.textContent = data.transcript; status.textContent = data.message; }
  catch (err) { status.textContent = 'Hata: ' + err.message; }
});
