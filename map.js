function getIcon(type) {
  let iconHtml;
  switch (type) {
    case "Theme Park":
      iconHtml = `
        <svg width="40" height="40" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" fill="#8e44ad">
          <rect x="24" y="32" width="16" height="20" />
          <polygon points="32,8 28,16 36,16" />
          <rect x="28" y="16" width="8" height="16" />
          <rect x="20" y="36" width="4" height="16" />
          <rect x="40" y="36" width="4" height="16" />
          <polygon points="22,30 20,36 24,36" />
          <polygon points="42,30 40,36 44,36" />
          <rect x="30" y="42" width="4" height="10" fill="#ecf0f1" />
        </svg>
      `;
      break;
    case "Corporate HQ":
    case "Regional Office":
    case "Production Office":
      iconHtml = '<i class="fa-solid fa-building fa-2x" style="color:#3498db;"></i>';
      break;
    case "Cruise Port":
      iconHtml = '<i class="fa-solid fa-ship fa-2x" style="color:#16a085;"></i>';
      break;
    case "Museum":
      iconHtml = '<i class="fa-solid fa-landmark fa-2x" style="color:#9b59b6;"></i>';
      break;
    case "Historical Site":
      iconHtml = '<i class="fa-solid fa-chess-rook fa-2x" style="color:#f39c12;"></i>';
      break;
    case "Research":
      iconHtml = '<i class="fa-solid fa-flask fa-2x" style="color:#2ecc71;"></i>';
      break;
    case "Resort":
      iconHtml = '<i class="fa-solid fa-umbrella-beach fa-2x" style="color:#e67e22;"></i>';
      break;
    default:
      iconHtml = '<i class="fa-solid fa-map-marker-alt fa-2x" style="color:#34495e;"></i>';
  }

  return L.divIcon({
    html: iconHtml,
    className: '',
    iconSize: [30, 30],
    iconAnchor: [15, 30],
    popupAnchor: [0, -30]
  });
}

const map = L.map('map').setView([30, 0], 2);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

let geojsonLayer;
const geojsonUrl = 'disney_locations.geojson';

fetch(geojsonUrl)
  .then(res => res.json())
  .then(data => {
    window.disneyData = data;
    addGeoJSONLayer(data);
    updateYearLabel(document.getElementById('yearRange').value);
  });

function addGeoJSONLayer(data, year = 2025) {
  if (geojsonLayer) {
    geojsonLayer.remove();
  }

  geojsonLayer = L.geoJSON(data, {
    filter: function (feature) {
      const openedYear = feature.properties.opened ? new Date(feature.properties.opened).getFullYear() : 0;
      const closedYear = feature.properties.closed ? new Date(feature.properties.closed).getFullYear() : Infinity;
      return (openedYear <= year && closedYear >= year);
    },
    pointToLayer: function (feature, latlng) {
      return L.marker(latlng, { icon: getIcon(feature.properties.type) });
    },
    onEachFeature: function (feature, layer) {
      const p = feature.properties;
      const opened = p.opened ? p.opened : "Unknown";
      const closed = p.closed ? p.closed : "Still Open";
      const desc = p.description ? `<br>${p.description}` : "";
      layer.bindPopup(`<b>${p.name}</b><br>Type: ${p.type}<br>Opened: ${opened}<br>Closed: ${closed}${desc}`);
    }
  }).addTo(map);
}

const slider = document.getElementById('yearRange');
const yearLabel = document.getElementById('yearLabel');

slider.addEventListener('input', e => {
  const year = parseInt(e.target.value);
  updateYearLabel(year);
  addGeoJSONLayer(window.disneyData, year);
});

function updateYearLabel(year) {
  yearLabel.textContent = year;
}
