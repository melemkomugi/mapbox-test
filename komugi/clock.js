mapboxgl.accessToken =
  "pk.eyJ1IjoibWVsZW03Nzc3IiwiYSI6ImNtazNtbGh6azBzZmgzZ3ExdHZnMTZ0eGUifQ.12FLQJXOqTGUtFVS8al6Iw";

// 地図作成
const map = new mapboxgl.Map({
  container: "map",
  style: "mapbox://styles/mapbox/streets-v12",
  center: [139.767, 35.681],
  zoom: 14
});

let markers = [];

// ボタン
document.getElementById("btn").addEventListener("click", getLocation);

// 現在地取得
function getLocation() {
  navigator.geolocation.getCurrentPosition(showPosition, showError);
}

function showPosition(position) {
  const lat = position.coords.latitude;
  const lng = position.coords.longitude;

  markers.forEach(m => m.remove());
  markers = [];

  const current = new mapboxgl.Marker({ color: "red" })
    .setLngLat([lng, lat])
    .setPopup(new mapboxgl.Popup().setText("現在地"))
    .addTo(map);

  markers.push(current);

  // 先に検索
  searchParks(lat, lng);
  searchSchools(lat, lng);

  // 最後に移動（これが重要）
  map.flyTo({
    center: [lng, lat],
    zoom: 15
  });
}

  



// Overpass APIで公園を取得
function searchParks(lat, lng) {
  const radius = 700; // meters

  const query = `
    [out:json];
    (
      node["leisure"="park"](around:${radius},${lat},${lng});
      way["leisure"="park"](around:${radius},${lat},${lng});
      relation["leisure"="park"](around:${radius},${lat},${lng});
    );
    out center;
  `;

  fetch("https://overpass-api.de/api/interpreter", {
    method: "POST",
    body: query
  })
    .then(res => res.json())
    .then(data => {
      console.log("公園件数:", data.elements.length);

      data.elements.forEach(el => {
        const latlng = el.lat
          ? [el.lon, el.lat]
          : [el.center.lon, el.center.lat];

        const name = el.tags && el.tags.name
          ? el.tags.name
          : "名称不明の公園";

        const marker = new mapboxgl.Marker({ color: "green" })
          .setLngLat(latlng)
          .setPopup(new mapboxgl.Popup().setText(name))
          .addTo(map);

        markers.push(marker);
      });
    })
    .catch(err => {
      console.error("公園取得失敗", err);
    });
}

// Overpass APIで学校を取得
function searchSchools(lat, lng) {
  const radius = 1000; // meters

  const query = `
    [out:json];
    (
      node["amenity"="school"](around:${radius},${lat},${lng});
      way["amenity"="school"](around:${radius},${lat},${lng});
      relation["amenity"="school"](around:${radius},${lat},${lng});
    );
    out center;
  `;

  fetch("https://overpass-api.de/api/interpreter", {
    method: "POST",
    body: query
  })
    .then(res => res.json())
    .then(data => {
      console.log("学校件数:", data.elements.length);

      data.elements.forEach(el => {
        const latlng = el.lat
          ? [el.lon, el.lat]
          : [el.center.lon, el.center.lat];

        const name =
          el.tags && el.tags.name
            ? el.tags.name
            : "名称不明の学校";

        const marker = new mapboxgl.Marker({ color: "blue" })
          .setLngLat(latlng)
          .setPopup(new mapboxgl.Popup().setText(name))
          .addTo(map);

        markers.push(marker);
      });
    })
    .catch(err => {
      console.error("学校取得失敗", err);
    });
}



function showError() {
  alert("位置情報の取得に失敗しました");
}



