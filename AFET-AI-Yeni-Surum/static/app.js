const $ = id => document.getElementById(id);
let chatHistory = [], memory = {}, incidents = [], selectedPoint = null;
let overviewMap, mainMap, satelliteMap, markers = [];
let lastAutoGeocodeQuery = "";
const defaultMemory = {event_type:"Belirsiz",location:"Belirsiz",injured_people:"Belirsiz",trapped_people:"Belirsiz",needs:[],hazards:[],urgency:"Belirsiz",uncertainties:[],summary:""};
const urgencyClass = value => String(value||"").toLocaleLowerCase("tr-TR").replaceAll("ı","i");
function go(view){document.querySelectorAll(".view").forEach(x=>x.classList.remove("active"));$("view-"+view).classList.add("active");document.querySelectorAll(".nav-item").forEach(x=>x.classList.toggle("active",x.dataset.view===view));$("pageName").textContent=({overview:"Genel görünüm",intake:"İhbar masası",map:"Olay haritası",incidents:"Olay kayıtları",satellite:"Uydu gözlemi"})[view];setTimeout(()=>[overviewMap,mainMap,satelliteMap].forEach(m=>m&&m.invalidateSize()),120);}
document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.view)));
document.querySelectorAll("[data-goto]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.goto)));
function initMap(id, imagery=false){
 const m=L.map(id).setView([39,35],6);
 const street=L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© OpenStreetMap"});
 const sat=L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",{maxZoom:19,attribution:"Tiles © Esri"});
 (imagery?sat:street).addTo(m);L.control.layers({"Sokak haritası":street,"Uydu görüntüsü":sat}).addTo(m);return m;
}
function markerColor(u){return ["kritik","yüksek"].includes(urgencyClass(u))?"#bd5c4c":urgencyClass(u)==="orta"?"#d4a14d":"#3b8b79";}
function drawMarkers(map, data){if(!map)return;markers.forEach(x=>map.removeLayer(x));markers=[];data.forEach(x=>{if(x.lat==null||x.lon==null)return;const mk=L.circleMarker([x.lat,x.lon],{radius:8,color:"#fff",weight:2,fillColor:markerColor(x.urgency),fillOpacity:.95}).addTo(map);mk.bindPopup(`<b>${escapeHtml(x.event_type||"Olay")}</b><br>${escapeHtml(x.location_text||"Konum belirtilmedi")}<br>Aciliyet: ${escapeHtml(x.urgency||"Belirsiz")}`);markers.push(mk);});}
function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
async function loadIncidents(){
 try{const r=await fetch("/api/incidents");incidents=await r.json();renderDashboard();renderTable();}
 catch(e){console.warn(e);}
}
function renderDashboard(){
 $("statTotal").textContent=incidents.length;$("statUrgent").textContent=incidents.filter(x=>["kritik","yüksek"].includes(urgencyClass(x.urgency))).length;
 $("statVerified").textContent=incidents.filter(x=>x.verified).length;$("statOpen").textContent=incidents.filter(x=>x.status!=="Tamamlandı").length;
 $("latestList").innerHTML=incidents.slice(0,6).map(x=>`<div class="latest-item"><i class="pin" style="background:${markerColor(x.urgency)}"></i><div><b>${escapeHtml(x.event_type||"Belirsiz olay")}</b><small>${escapeHtml(x.location_text||"Konum belirtilmedi")}</small></div><em>${escapeHtml(x.urgency||"BELİRSİZ")}</em></div>`).join("")||'<div class="empty-state">Henüz olay kaydı yok.</div>';
 drawMarkers(overviewMap,incidents);drawMarkers(mainMap,incidents);
}
function renderTable(){
 const q=($("incidentSearch").value||"").toLocaleLowerCase("tr-TR");
 const list=incidents.filter(x=>(`${x.event_type} ${x.location_text} ${x.summary}`).toLocaleLowerCase("tr-TR").includes(q));
 $("recordCount").textContent=`${list.length} kayıt`;
 $("incidentRows").innerHTML=list.map(x=>`<tr><td><b>${escapeHtml(x.event_type)}</b><br><small>${escapeHtml((x.summary||"").slice(0,75))}</small></td><td>${escapeHtml(x.location_text||"—")}</td><td><span class="urgency ${urgencyClass(x.urgency)}">${escapeHtml(x.urgency)}</span></td><td>${escapeHtml(x.status)}</td><td>${x.verified?"Doğrulandı":"Bekliyor"}</td><td><button class="small-btn" data-verify="${x.id}">${x.verified?"Geri al":"Doğrula"}</button></td></tr>`).join("")||'<tr><td colspan="6" class="empty-state">Eşleşen kayıt yok.</td></tr>';
 document.querySelectorAll("[data-verify]").forEach(b=>b.onclick=async()=>{const x=incidents.find(i=>i.id===b.dataset.verify);await fetch(`/api/incidents/${x.id}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({status:x.status,verified:!x.verified})});loadIncidents();});
}
$("incidentSearch").addEventListener("input",renderTable);
function renderMemory(m){
 const rows=[["Olay türü",m.event_type],["Konum",m.location],["Yaralı",m.injured_people],["Mahsur",m.trapped_people],["İhtiyaçlar",(m.needs||[]).join(", ")||"Belirtilmedi"],["Tehlikeler",(m.hazards||[]).join(", ")||"Belirtilmedi"]];
 $("memoryView").innerHTML=rows.map(([a,b])=>`<div class="memory-row"><span>${a}</span><b>${escapeHtml(b||"Belirsiz")}</b></div>`).join("");
 $("urgencyText").textContent=m.urgency||"Belirsiz";$("missingFields").textContent="Belirsizlikler: "+((m.uncertainties||[]).join(", ")||"Belirtilmedi");
}
function addMessage(role,text){const d=document.createElement("div");d.className="chat-message "+role;const label=document.createElement("b");label.textContent=role==="user"?"SİZ":"AFET-AI";const p=document.createElement("p");p.textContent=text;d.append(label,p);$("chat").append(d);$("chat").scrollTop=$("chat").scrollHeight;chatHistory.push({role:role==="user"?"user":"assistant",text});if(chatHistory.length>12)chatHistory.shift();}
function speak(text){if(!window.speechSynthesis)return;window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang="tr-TR";u.rate=.94;window.speechSynthesis.speak(u);}
async function sendMessage(text){
 text=text.trim();if(!text)return;addMessage("user",text);$("messageInput").value="";$("sendButton").disabled=true;$("voiceStatus").textContent="Yanıt hazırlanıyor...";
 try{const r=await fetch("/api/conversation",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:text,history:chatHistory.slice(0,-1),memory})});const d=await r.json();if(!r.ok||!d.success)throw Error(d.error||"Yanıt alınamadı.");
 memory=d.memory||memory;renderMemory(memory);autoLocateFromMemory();addMessage("assistant",d.answer);$("recommendations").innerHTML=(d.recommendations||[]).map(x=>`<li>${escapeHtml(x)}</li>`).join("");$("saveIncidentBtn").disabled=false;$("voiceStatus").textContent="Konuşma devam ediyor. Bilgileri kontrol edip kaydedebilirsin.";speak(d.answer);
 }catch(e){addMessage("assistant","Şu anda yanıt oluşturamadım. Mesajın konuşma ekranında duruyor. Hata: "+e.message);$("voiceStatus").textContent="API bağlantısı kontrol edilmeli.";}
 finally{$("sendButton").disabled=false;}
}
$("messageForm").addEventListener("submit",e=>{e.preventDefault();sendMessage($("messageInput").value);});
let recognition=null,listening=false;
function stopListening(){listening=false;if(recognition){try{recognition.stop()}catch(e){}}$("startVoice").disabled=false;$("stopVoice").disabled=true;$("voiceStatus").textContent="Dinleme durduruldu.";}
$("startVoice").onclick=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){$("voiceStatus").textContent="Canlı konuşma için Chrome/Edge deneyin veya metin kutusunu kullanın.";return;}recognition=new SR();recognition.lang="tr-TR";recognition.continuous=false;recognition.interimResults=false;recognition.onresult=e=>sendMessage(e.results[0][0].transcript);recognition.onerror=e=>$("voiceStatus").textContent="Mikrofon: "+e.error;recognition.onend=()=>{if(listening){listening=false;$("startVoice").disabled=false;$("stopVoice").disabled=true;}};listening=true;$("startVoice").disabled=true;$("stopVoice").disabled=false;$("voiceStatus").textContent="Dinleniyor...";recognition.start();};
$("stopVoice").onclick=stopListening;
$("uploadBtn").onclick=async()=>{const f=$("audioFile").files[0];if(!f){$("uploadStatus").textContent="Önce ses dosyası seçin.";return;}const fd=new FormData();fd.append("audio",f);$("uploadStatus").textContent="Whisper çözümlüyor...";try{const r=await fetch("/api/transcribe",{method:"POST",body:fd});const d=await r.json();if(!r.ok||!d.success)throw Error(d.error);$("transcript").textContent=d.transcript;$("uploadStatus").textContent=`Çözümlendi · ${d.duration||0} sn`;$("messageInput").value=d.transcript;}catch(e){$("uploadStatus").textContent="Hata: "+e.message;}};
$("saveIncidentBtn").onclick=async()=>{const payload={...memory,source:"Konuşma",status:"İnceleme bekliyor",verified:false};const loc=selectedPoint;if(loc){payload.lat=loc.lat;payload.lon=loc.lon;payload.location=loc.label||memory.location;}payload.summary=memory.summary||"Konuşma üzerinden oluşturulan olay kaydı.";try{const r=await fetch("/api/incidents",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});if(!r.ok)throw Error("Kayıt yapılamadı");$("voiceStatus").textContent="Olay kaydı oluşturuldu. İnsan doğrulaması bekliyor.";await loadIncidents();}catch(e){$("voiceStatus").textContent=e.message;}};
function setSelected(p){
 selectedPoint={...p,approximate:p.approximate!==false};
 $("selectedLocation").textContent=p.label||"Seçilen konum";
 $("coordinates").textContent=`${Number(p.lat).toFixed(5)}, ${Number(p.lon).toFixed(5)}`;
 [mainMap,overviewMap].forEach(map=>{
   if(map && window.AFETLocationMarker) window.AFETLocationMarker.show(map,selectedPoint);
   else if(map){map.setView([p.lat,p.lon],12);L.marker([p.lat,p.lon]).addTo(map).bindPopup("Yaklaşık konum — doğrulanmalı").openPopup();}
 });
}
async function autoLocateFromMemory(){
 const parts=memory.location_parts||{};
 const candidates=[
   [parts.neighborhood,parts.landmark,parts.district,parts.province].filter(Boolean).join(", "),
   [parts.district,parts.province].filter(Boolean).join(", "),
   String(memory.location_query||"").trim()
 ].filter((q,i,a)=>{
   const normalized=q.toLocaleLowerCase("tr-TR");
   const tooGeneric=/^(belirsiz|bilinmiyor|balıkesir merkez|istanbul merkez|ankara merkez|izmir merkez|merkez)$/i.test(normalized);
   return q.length>=3 && !tooGeneric && a.indexOf(q)===i;
 });
 const requestKey=candidates.join(" | ");
 if(!candidates.length || requestKey===lastAutoGeocodeQuery) return;
 $("geoStatus").textContent="Gemini'nin çıkardığı konum haritada aranıyor...";
 try{
   let result=null, matchedQuery="";
   for(const query of candidates){
     const data=window.AFETLocationMarker
       ? await window.AFETLocationMarker.search(query)
       : await (async()=>{const r=await fetch("/api/geocode",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({query})});const d=await r.json();if(!r.ok||!d.success)throw Error(d.error||"Konum servisi yanıt vermedi");return d;})();
     if(data.results && data.results.length){result=data;matchedQuery=query;break;}
   }
   if(!result){
     $("geoStatus").textContent="Konum metni alındı ancak eşleşme bulunamadı. İlçe ve il bilgisi netleşince tekrar deneyebilir veya haritadan arayabilirsiniz.";
     return;
   }
   const p=result.results[0];
   lastAutoGeocodeQuery=requestKey;
   setSelected({...p,label:p.label||matchedQuery,approximate:true,source:"Gemini konum çıkarımı"});
   $("locationQuery").value=matchedQuery;
   $("geoStatus").textContent="Yaklaşık konum işaretlendi ("+matchedQuery+"). Olay yeri olarak doğrulanmamıştır; kaydetmeden önce kontrol edin.";
 }catch(error){
   $("geoStatus").textContent="Konum otomatik bulunamadı: "+error.message+" — ilçe/il bilgisiyle tekrar deneyebilirsiniz.";
 }
}
$("locateBtn").onclick=()=>{if(!navigator.geolocation){$("geoStatus").textContent="Tarayıcı konum özelliği yok.";return;}$("geoStatus").textContent="Konum izni bekleniyor...";navigator.geolocation.getCurrentPosition(p=>{setSelected({lat:p.coords.latitude,lon:p.coords.longitude,label:"Cihaz GPS konumu (doğrulanmalı)"});$("geoStatus").textContent="GPS konumu alındı; doğruluğu cihaz sinyaline bağlı.";},e=>$("geoStatus").textContent="Konum alınamadı: "+e.message,{enableHighAccuracy:true,timeout:12000});};
$("geocodeBtn").onclick=async()=>{const q=$("locationQuery").value.trim();if(!q)return;$("geoStatus").textContent="Konum aranıyor...";try{const r=await fetch("/api/geocode",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({query:q})});const d=await r.json();if(!r.ok||!d.success)throw Error(d.error);if(!d.results.length)throw Error("Eşleşen yer bulunamadı.");const p=d.results[0];setSelected(p);$("geoStatus").textContent=d.warning;}catch(e){$("geoStatus").textContent=e.message;}};
$("useLocationBtn").onclick=()=>{if(selectedPoint){memory.location=selectedPoint.label;renderMemory(memory);$("voiceStatus").textContent="Yaklaşık konum olay kartına aktarıldı.";go("intake");}};
$("refreshBtn").onclick=loadIncidents;
$("exportBtn").onclick=()=>{const cols=["id","created_at","event_type","urgency","location_text","summary","injured","trapped","status","verified"];const csv=[cols.join(","),...incidents.map(x=>cols.map(k=>'"'+String(x[k]??"").replaceAll('"','""')+'"').join(","))].join("\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"}));a.download="afet-ai-olay-kayitlari.csv";a.click();URL.revokeObjectURL(a.href);};
async function loadSatelliteStatus(){try{const r=await fetch("/api/sentinel-status");const d=await r.json();$("sentinelStatus").textContent=d.message;}catch(e){$("sentinelStatus").textContent="Durum alınamadı.";}}
$("loadFirmsBtn").onclick=async()=>{const status=$("firmsStatus");status.textContent="NASA FIRMS verisi isteniyor...";try{const r=await fetch("/api/firms?days="+$("firmsDays").value);const d=await r.json();if(!d.configured){status.textContent=d.message;return;}if(!d.success)throw Error(d.message);status.textContent=`${d.count} algılama noktası alındı. ${d.note}`;if(satelliteMap){const layer=L.layerGroup(d.points.map(p=>L.circleMarker([p.lat,p.lon],{radius:5,color:"#b74f3e",fillOpacity:.65}).bindPopup(`Algılama · ${p.acq_date||""} ${p.acq_time||""}<br>Güven: ${p.confidence||"Belirtilmedi"}`))).addTo(satelliteMap);}}catch(e){status.textContent=e.message;}};
$("incidentSearch").value="";
window.addEventListener("DOMContentLoaded",()=>{
 overviewMap=initMap("overviewMap");mainMap=initMap("mainMap");satelliteMap=initMap("satelliteMap",true);
 // Haritaya tıklama, geocoding servisleri erişilemese bile manuel yaklaşık konum seçilmesini sağlar.
 [mainMap,satelliteMap].forEach(map=>map.on("click",e=>{
   setSelected({lat:e.latlng.lat,lon:e.latlng.lng,label:"Haritadan elle seçilen yaklaşık konum",approximate:true,source:"Manuel harita seçimi"});
   if($("geoStatus")) $("geoStatus").textContent="Haritadan yaklaşık konum seçildi. Olay yeri olarak doğrulanmalıdır.";
 }));
 loadIncidents();loadSatelliteStatus();
});
