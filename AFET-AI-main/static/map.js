
document.addEventListener("DOMContentLoaded", function () {
    const mapElement = document.getElementById("map");

    if (!mapElement || typeof L === "undefined") {
        console.error("Harita veya Leaflet yüklenemedi.");
        return;
    }

    const map = L.map("map").setView([39.0, 35.0], 6);

    const streetLayer = L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            attribution: "&copy; OpenStreetMap katkıcıları",
            maxZoom: 19
        }
    );

    const satelliteLayer = L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        {
            attribution: "Tiles &copy; Esri",
            maxZoom: 19
        }
    );

    streetLayer.addTo(map);

    L.control.layers({
        "Normal Harita": streetLayer,
        "Uydu Görüntüsü": satelliteLayer
    }).addTo(map);

    let marker = null;

    // Elle konum seçme
    map.on("click", function (event) {
        showLocation(
            event.latlng.lat,
            event.latlng.lng,
            "Elle seçilen konum",
            "Kullanıcı tarafından seçildi"
        );
    });

    // AFET-AI'nin otomatik konum işaretleme fonksiyonu
    function showLocation(lat, lng, label, confidence) {
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
        if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return;

        if (marker) {
            map.removeLayer(marker);
        }

        marker = L.marker([lat, lng]).addTo(map);

        marker.bindPopup(
            "<b>" + escapeText(label) + "</b><br>" +
            "Enlem: " + lat.toFixed(5) + "<br>" +
            "Boylam: " + lng.toFixed(5) + "<br>" +
            "Güven: " + escapeText(confidence)
        ).openPopup();

        map.setView([lat, lng], 12);

        document.getElementById("selectedCoordinates").textContent =
            "Yaklaşık koordinatlar: " +
            lat.toFixed(5) + ", " + lng.toFixed(5);

        document.getElementById("mapStatus").textContent =
            "Konum haritada işaretlendi. Bu konum doğrulanmış ihbar adresi değildir.";
    }

    function escapeText(value) {
        return String(value).replace(/[&<>"']/g, function (char) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            }[char];
        });
    }

    // Diğer JavaScript dosyalarının kullanabilmesi için açıyoruz.
    window.showIncidentLocation = showLocation;

    document.getElementById("mapStatus").textContent =
        "Harita hazır. Otomatik ihbar konumu bağlantısı bekleniyor.";
});
