/* AFET-AI konum işaretleyici
 * Gemini'nin çıkardığı yer adını mevcut Flask /api/geocode servisine gönderir.
 * Sonuçlar yaklaşık konumdur; doğrulanmış olay yeri anlamına gelmez.
 */
(function(){
  const mapMarkers = new WeakMap();
  async function search(query){
    const response = await fetch("/api/geocode",{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({query:String(query||"").trim()})
    });
    const data = await response.json();
    if(!response.ok || !data.success) throw new Error((data.error || "Konum servisi yanıt vermedi.") + (data.detail ? " Ayrıntı: " + data.detail : ""));
    return data;
  }
  function show(map, point){
    if(!map || !point || !Number.isFinite(Number(point.lat)) || !Number.isFinite(Number(point.lon))) return;
    const previous = mapMarkers.get(map);
    if(previous) map.removeLayer(previous);
    const marker = L.marker([Number(point.lat),Number(point.lon)]).addTo(map);
    const provider = point.provider ? " · " + escapeText(point.provider) : "";
    marker.bindPopup("<b>Yaklaşık konum</b><br>"+escapeText(point.label||"Seçilen konum")+provider+"<br><small>Olay yeri olarak doğrulanmamıştır.</small>");
    mapMarkers.set(map,marker);
    map.setView([Number(point.lat),Number(point.lon)],12);
    marker.openPopup();
  }
  function escapeText(value){
    return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  }
  window.AFETLocationMarker={search,show};
})();