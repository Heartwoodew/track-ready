// Map data is embedded as JSON text in #osm-data (not an executable inline script),
// so the page CSP can omit 'unsafe-inline' from script-src.
const dataEl = document.getElementById('osm-data');
const data = JSON.parse((dataEl && dataEl.textContent) || '{}');
data.pins = data.pins || [];
data.center = data.center || { lat: -25.27, lng: 133.77 };
const map = L.map('map', { zoomControl: true }).setView([data.center.lat, data.center.lng], data.zoom);
const tiles = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
  maxZoom: 19,
  attribution: 'Esri, HERE, Garmin, &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  maxNativeZoom: 19,
  updateWhenIdle: false,
  keepBuffer: 4
}).addTo(map);
data.pins.forEach((pin) => L.marker([pin.lat, pin.lng]).addTo(map).bindPopup((pin.label||'').replace(/[&<>"']/g,function(ch){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]})));
if (data.track && data.track.length > 1) {
  for (let i = 1; i < data.track.length; i++) {
    const a = data.track[i-1], b = data.track[i];
    const kmh = b.kmh;
    const color = kmh == null || !isFinite(kmh) ? '#39FF14' : kmh < 20 ? '#3D9CFF' : kmh < 40 ? '#39FF14' : kmh < 60 ? '#F5C542' : '#FF4D4D';
    L.polyline([[a.lat,a.lng],[b.lat,b.lng]], { color, weight: 5, opacity: 0.9 }).addTo(map);
  }
}
function fit() {
  try {
    if (data.track && data.track.length > 1) {
      map.fitBounds(data.track.map((p) => [p.lat, p.lng]), { padding: [24,24] });
    } else if (data.pins.length > 1) {
      map.fitBounds(data.pins.map((p) => [p.lat, p.lng]), { padding: [24,24] });
    }
  } catch (e) {}
}
function refresh() {
  map.invalidateSize({ animate: false });
  fit();
}
map.whenReady(function() { refresh(); });
tiles.on('load', function() { map.invalidateSize({ animate: false }); });
[0, 80, 250, 700, 1500].forEach(function(ms) { setTimeout(refresh, ms); });
window.addEventListener('message', function(e) {
  if (e && e.data && e.data.type === 'invalidate-size') refresh();
});
window.addEventListener('resize', refresh);
if (data.interactive) {
  map.on('click', function(e) {
    parent.postMessage({ type: 'spot-map-click', lat: e.latlng.lat, lng: e.latlng.lng }, '*');
  });
}
