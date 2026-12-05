let activeContinent = "All";
let searchQuery = "";
let selectedId = null;
let markersById = {};

const map = L.map("world-map", {
  worldCopyJump: true,
  minZoom: 2
}).setView([28, 25], 2);

L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
  attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
  subdomains: "abcd",
  maxZoom: 18
}).addTo(map);

function getMarkerColor(percent) {
  if (percent >= 40) return "#f97316";
  if (percent >= 15) return "#eab308";
  return "#38bdf8";
}

function initMarkers() {
  SETTLEMENTS.forEach((item) => {
    const percent = Math.round((item.stoveHomes / item.totalHomes) * 100);
    const color = getMarkerColor(percent);

    const marker = L.circleMarker([item.lat, item.lng], {
      radius: 8,
      fillColor: color,
      color: "#ffffff",
      weight: 1.5,
      opacity: 1,
      fillOpacity: 0.9
    }).addTo(map);

    marker.bindTooltip(
      `<strong>${item.name}</strong> (${item.country})<br/>Stove Homes: ${item.stoveHomes.toLocaleString()} (${percent}%)`,
      { direction: "top" }
    );

    marker.on("click", () => {
      selectSettlement(item.id, true);
    });

    markersById[item.id] = marker;
  });
}

function selectSettlement(id, flyToMap = false) {
  const item = SETTLEMENTS.find((s) => s.id === id);
  if (!item) return;

  selectedId = id;
  const percent = ((item.stoveHomes / item.totalHomes) * 100).toFixed(1);

  document.getElementById("detail-type").textContent = `${item.continent.toUpperCase()} • ${item.type.toUpperCase()}`;
  document.getElementById("detail-name").textContent = item.name;
  document.getElementById("detail-location").textContent = item.country;
  document.getElementById("detail-stoves").textContent = item.stoveHomes.toLocaleString();
  document.getElementById("detail-total").textContent = item.totalHomes.toLocaleString();
  document.getElementById("detail-percent").textContent = `${percent}%`;
  document.getElementById("detail-bar").style.width = `${Math.min(100, percent)}%`;
  document.getElementById("detail-fuel").textContent = item.fuel;
  document.getElementById("detail-coords").textContent = `${item.lat.toFixed(4)}°, ${item.lng.toFixed(4)}°`;
  document.getElementById("detail-note").textContent = item.note;
  document.getElementById("selected-share").textContent = `${percent}%`;

  if (flyToMap) {
    map.flyTo([item.lat, item.lng], 6, { duration: 0.9 });
  }

  Object.entries(markersById).forEach(([mId, marker]) => {
    marker.setRadius(mId === id ? 12 : 8);
  });

  renderList();
}

function renderList() {
  const listEl = document.getElementById("settlement-list");
  listEl.innerHTML = "";

  const filtered = SETTLEMENTS.filter((item) => {
    const matchesContinent = activeContinent === "All" || item.continent === activeContinent;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      item.name.toLowerCase().includes(q) ||
      item.country.toLowerCase().includes(q) ||
      item.type.toLowerCase().includes(q);
    return matchesContinent && matchesSearch;
  });

  document.getElementById("monitored-count").textContent = filtered.length;

  filtered.forEach((item) => {
    const percent = Math.round((item.stoveHomes / item.totalHomes) * 100);
    const row = document.createElement("div");
    row.className = `settlement-item ${item.id === selectedId ? "active" : ""}`;
    row.innerHTML = `
      <div class="item-main">
        <strong>${item.name}</strong>
        <span>${item.country} • ${item.type}</span>
      </div>
      <div class="item-badge">${item.stoveHomes.toLocaleString()} (${percent}%)</div>
    `;
    row.addEventListener("click", () => selectSettlement(item.id, true));
    listEl.appendChild(row);
  });
}

document.getElementById("search-input").addEventListener("input", (e) => {
  searchQuery = e.target.value;
  renderList();
});

document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeContinent = btn.dataset.continent;
    renderList();
  });
});

initMarkers();
renderList();
selectSettlement("oymyakon", false);
