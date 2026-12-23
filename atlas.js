// Additional memories follow the original six so older saves remain valid.
spots.push(
  [
    148,
    -48,
    "Prambanan",
    "Baca relief",
    "Di antara pahatan batu ada bentuk payung kecil.",
  ],
  [
    160,
    -57,
    "Pelataran timur",
    "Cari ukiran",
    "Kamu menemukan sepasang burung di sisi candi.",
  ],
  [
    136,
    -57,
    "Pelataran barat",
    "Hitung arca",
    "Satu, dua, tiga… ada seekor kucing menyamar.",
  ],
  [
    0,
    -52,
    "Jalan Utara",
    "Baca jadwal",
    "Kereta terakhir malam ini berangkat pukul 23.45.",
  ],
  [52, -48, "Terban", "Lihat petunjuk", "Ke utara menuju Jalan Kaliurang."],
  [52, -56, "Jalur timur", "Lihat jalan", "Deretan lampu menyambung ke timur."],
  [
    -52,
    -6,
    "Gang Sela",
    "Cari nomor kos",
    "Di depan kamar tujuh, sandal basah berjejer rapi.",
  ],
  [
    -38,
    7,
    "Burjo malam",
    "Pesan mi",
    "Mi rebus dengan telur. Kuahnya menghangatkan tanganmu.",
  ],
  [
    -52,
    20,
    "Gang jemuran",
    "Angkat jemuran",
    "Satu kaus kering berhasil diselamatkan.",
  ],
  [
    -38,
    50,
    "Sate keliling",
    "Pesan sate",
    "Tiga tusuk sate hangat sudah dibungkus.",
  ],
  [
    -31,
    50,
    "Gerobak kopi",
    "Seduh kopi",
    "Aroma kopi arang terbawa sampai ke jalan.",
  ],
  [-24, 50, "Pasar malam", "Ke festival", "Lampion sudah menyala."],
  [
    -17,
    50,
    "Panggung jalanan",
    "Ke konser",
    "Suara drum terdengar dari balik tenda.",
  ],
  [
    9,
    47,
    "Malioboro",
    "Buat kenangan",
    "Cahaya pertokoan memenuhi ujung jalan.",
  ],
  [
    52,
    54,
    "Gerbang neon",
    "Lewati gerbang",
    "Lentera bergoyang di atas kepalamu.",
  ],
  [
    39,
    59,
    "Kedai ramen",
    "Pesan ramen",
    "Terdengar suara mangkuk dan sendok dari dapur.",
  ],
  [
    66,
    59,
    "Papan cahaya",
    "Temukan simbol",
    "Di balik neon merah tersimpan gambar bintang.",
  ],
  [
    -52,
    78,
    "Taman barat",
    "Amati taman",
    "Tiga kupu-kupu berlindung di bawah daun.",
  ],
  [
    0,
    78,
    "Taman Selatan",
    "Bersandar",
    "Pantulan lampu terpecah oleh rintik hujan.",
  ],
  [
    52,
    78,
    "Taman timur",
    "Lihat ke utara",
    "Neon pertokoan terlihat sampai ke sini.",
  ],
  [
    -120,
    104,
    "Monas · Bonus",
    "Lihat puncak",
    "Api keemasan itu masih tampak di tengah hujan.",
  ],
  [
    -126,
    110,
    "Pelataran Monas",
    "Hitung langkah",
    "Dari Tugu ke Monas, akhirnya sampai juga.",
  ],
  [
    -14,
    97,
    "Air mancur",
    "Buat harapan",
    "Koinmu tenggelam bersama satu harapan kecil.",
  ],
  [
    36,
    -3,
    "Sudirman",
    "Amati gedung",
    "Di lantai atas, masih ada yang lembur.",
  ],
  [
    16,
    15,
    "Taman Diorama",
    "Amati Golong Gilig",
    "Bola di atas tiang mengingatkanmu pada bentuk Tugu sebelum gempa 1867.",
  ],
  [
    12,
    18,
    "Sumbu Filosofi",
    "Ikuti jalur batu",
    "Dari Tugu ke Keraton hingga Panggung Krapyak.",
  ],
  [
    -14,
    -10,
    "Kafe Ndalem",
    "Masuk kafe",
    "Dari balkon, lampu Tugu terlihat lebih dekat.",
  ],
);
spots.push(
  [
    -6,
    35,
    "Stasiun Tugu",
    "Lihat jam stasiun",
    "Hujan mereda di bawah jam keberangkatan.",
  ],
  [
    -16,
    35,
    "Lobi stasiun",
    "Cek keberangkatan",
    "Peron 1 di depan. Papan jadwal ada di atas jalur.",
  ],
);
spots.push(
  [
    8,
    51,
    "Bangku Malioboro",
    "Duduk di bangku",
    "Lampu-lampu memanjang di atas trotoar basah.",
  ],
  [
    11,
    52,
    "Etalase batik",
    "Cari motif",
    "Ada payung kecil di sela motif kawung.",
  ],
  [6, 56, "Andong", "Sapa kusir", "Kusir menunggu hujan reda."],
  [
    11,
    55,
    "Senandung gang",
    "Dengar petikan gitar",
    "Nadanya terselip di antara suara hujan.",
  ],
);
spots.push(
  [
    campusX - 5,
    campusZ,
    "Gerbang UII",
    "Pandang bulevar",
    "Dari balik pohon, kubah keemasan tampak samar.",
  ],
  [
    campusX - 17,
    campusZ - 7,
    "Selasar Jakal",
    "Berteduh sebentar",
    "Hujan mengetuk atap selasar.",
  ],
  [
    campusX - 35,
    campusZ + 3,
    "Masjid Ulil Albab",
    "Amati kubah",
    "Tenang sekali malam ini.",
  ],
);
for (const spot of platformSpots) {
  railMemory.set(spots.length, spot);
  spots.push(spot);
}
spots.push(
  [
    -117,
    -138,
    "UTY Kampus 1",
    "Lihat kampus",
    "Lampu ruang kuliah lantai tiga masih menyala.",
  ],
  [
    -140,
    -46,
    "Jalan Magelang",
    "Baca arah",
    "Lurus menuju Jombor, belok kanan ke UTY.",
  ],
  [
    -105,
    -137,
    "Burjo UTY",
    "Pesan kopi",
    "Segelas kopi hangat dan roti bakar.",
  ],
  [
    1,
    -152,
    "Ring Road Utara",
    "Amati jalan",
    "Lampu kendaraan memanjang di aspal.",
  ],
  [104, -143, "Condongcatur", "Berteduh", "Hujan turun di sepanjang jalan."],
);
spots.push(
  [
    Math.round(ridge(-216)) + 4,
    -216,
    "Warung Jakal",
    "Pesan mi",
    "Mi rebus disajikan panas.",
  ],
  [
    Math.round(ridge(-258)),
    -258,
    "Jembatan Jakal",
    "Dengar sungai",
    "Arus sungai mengalir deras di bawah jembatan.",
  ],
  [
    ridge(-1128) - 4,
    -1128,
    "Bengkel EDAN",
    "Cek ban",
    "Tekanan ban sudah pas.",
  ],
  [
    ridge(-1158) + 4,
    -1158,
    "SPBU Pakem",
    "Isi bensin",
    "Parkir EDAN di samping pompa untuk mengisi.",
  ],
  [
    311,
    -1267,
    "Pasar Pakem",
    "Beli buah",
    "Salak pondoh dibungkus untuk perjalanan.",
  ],
);
spots.push(
  [
    Math.round(ridge(-1586)) + 4,
    -1586,
    "Pos Pinus",
    "Istirahat",
    "Suara hujan teredam pohon pinus.",
  ],
  [
    Math.round(ridge(-2206)) + 4,
    -2206,
    "Vila Pinus",
    "Ketuk pintu",
    "Penjaga vila membukakan pintu.",
  ],
  [
    ridge(-2616) - 5,
    -2616,
    "Jadah tempe",
    "Pesan jadah",
    "Jadah hangat dibalut daun pisang.",
  ],
  [
    598,
    -2852,
    "Tlogo Putri",
    "Duduk di tepi telaga",
    "Hujan membentuk lingkaran di air.",
  ],
  [
    430,
    -2847,
    "Gardu Pandang",
    "Duduk melihat kota",
    "Lampu Jogja di kejauhan.",
  ],
  [
    430,
    -2857,
    "Pos Merapi",
    "Lihat Merapi",
    "Merapi terlihat di antara kabut.",
  ],
);
spots.push([
  -135,
  -60,
  "Fotokopi",
  "Tanya penjaga",
  "Flashdisk mahasiswa ada di meja kasir.",
]);
spots.push(
  [0, 164, "Titik Nol KM", "Lihat fasad", "Lampu gedung memantul di jalan."],
  [
    0,
    230,
    "Alun-alun Kidul",
    "Lewati beringin",
    "Kamu berjalan di antara dua beringin.",
  ],
  [0, 392, "Parangtritis", "Duduk di pasir", "Suara ombak di kejauhan."],
);
spots.push(
  ...studentStops.map(([x, z, n]) => [x, z, n, "Singgah", "Singgah di " + n]),
);
spots.push(
  [
    0,
    186,
    "Alun-alun Utara",
    "Lihat beringin",
    "Dua beringin mengapit jalan ke Keraton.",
  ],
  [
    0,
    191,
    "Keraton",
    "Lihat Pagelaran",
    "Tiang hijau dan ukiran emas terlihat dari pelataran.",
  ],
);
let northPage = 0;
function atlasWidth() {
  return northPage === 0 ? 330 : northPage === 1 ? 312 : 244;
}
function pageX() {
  if (northPage === 0) return 6;
  if (northPage < 1) return 0;
  if (northPage === 1) return 0;
  if (northPage === mapPages - 1) return 518;
  return ridge(mapCenter());
}
function mapCenter() {
  return northPage === -1
    ? 258
    : northPage === 0
      ? 26
      : -89 - 290 * (northPage - 1);
}
const mapPages = Math.ceil((northEnd - 245) / 290) + 2;
// East-facing landmarks are viewed from the opposite curb, looking west.
const tours = [
  ["UII Jakal", campusX + 5, campusZ, Math.PI / 2, 0.17, "#91cbff"],
  ["Tugu Jogja", 0, 17, 0, 0.2, "#ffcc72"],
  ["Stasiun Tugu", 5, 35, Math.PI / 2, 0.166, "#8ff2c7"],
  ["Malioboro", 9, 47, -Math.PI, 0.074, "#ffa993"],
  ["Peron 1", -23, 37, 0.71, 0.06, "#ffdf95"],
];
tours.push(
  ["UTY", -117, -138, Math.PI, 0.22, "#ffc97a"],
  ["Jombor", -140, -150, -Math.PI / 2, 0, "#90cbff"],
);
tours.push(
  ["Jakal Atas", Math.round(ridge(-850)), -850, 0, 0, "#8dfccc"],
  ["Pakem", 311, -1267, 0, 0, "#f7dd90"],
);
tours.push(
  ["Vila Pinus", Math.round(ridge(-2206)) + 4, -2206, -1.57, 0.08, "#e7bcfa"],
  ["Tlogo Putri", 598, -2852, -1.1, -0.13, "#8bdaff"],
  ["Gardu", 430, -2847, 1.57, -0.18, "#ffcd70"],
);
tours.push(
  ["Nol KM", 0, 164, -Math.PI / 2, 0.16, "#ffda99"],
  ["Alkid", 0, 216, Math.PI, 0.12, "#8feaaf"],
  ["Pantai", 0, 392, Math.PI, -0.14, "#a0deff"],
);
tours.push(
  ["Prambanan", 148, -39, 0, 0.33, "#ffdf95"],
  ["Keraton", 0, 181, Math.PI, 0.17, "#a6efd5"],
  ["Bonus · Monas", -112, 104, Math.PI / 2, 0.49, "#f8abed"],
);
const tourLabels = [
  [campusX + 28, campusZ],
  [0, -10],
  [-27, 31],
  [18, 64],
  [-48, 17],
  [-112, -125],
  [-140, -169],
  [ridge(-850), -850],
  [311, -1267],
  [ridge(-2206), -2206],
  [598, -2852],
  [430, -2847],
  [0, 164],
  [0, 216],
  [0, 392],
  [148, -38],
  [0, 192],
  [-126, 117],
];
function goTour(i) {
  const [, x, z, yaw, look] = tours[i];
  panel.close();
  pauseWalk();
  route(x, z);
  if (fps) {
    if (path.length) aim = Math.atan2(player.x - x, player.y - z);
    pitch = 0;
    const arrive = () => {
      const target = i === 3 && W < H ? 2.96 : yaw;
      aim += Math.atan2(Math.sin(target - aim), Math.cos(target - aim));
      pitch = look;
      zoom.value = 100;
      mirrorTick = -1;
    };
    if (path.length) path.arrive = arrive;
    else arrive();
  }
}
let running = false;
const guide = document.createElement("button");
guide.id = "guide";
guide.title = "Peta kota (Tab)";
guide.setAttribute("aria-label", "Peta kota");
guide.innerHTML = '<canvas width="228" height="186"></canvas><span></span>';
game.append(guide);
const mini = guide.firstChild.getContext("2d");
const markerGeo = new T.OctahedronGeometry(0.36);
const beacons = new T.InstancedMesh(
  markerGeo,
  new T.MeshBasicMaterial(),
  spots.length,
);
beacons.frustumCulled = false;
cityGroup.add(beacons);
function paintMap(c, big) {
  const width = c.canvas.width,
    height = c.canvas.height;
  const unit = big ? width / atlasWidth() : 2.45;
  const x0 = big ? pageX() : player.x,
    z0 = big ? mapCenter() : player.y;
  c.save();
  c.fillStyle = "#0b112a";
  c.fillRect(0, 0, width, height);
  c.translate(width / 2, height / 2);
  c.scale(unit, unit);
  c.translate(-x0, -z0);
  c.fillStyle = "#202847";
  c.fillRect(-71, -71, 142, 194);
  northMap(c);
  c.fillStyle = "#394361";
  for (let a = -52; a <= 52; a += 26) c.fillRect(a - 1, -71, 2, 194);
  for (let b = -52; b <= 104; b += 26) c.fillRect(-71, b - 1, 142, 2);
  c.fillStyle = "#245443";
  c.fillRect(-71, 72, 142, 12);
  c.fillStyle = "#526181";
  for (let a of avenues) c.fillRect(a - 4, -71, 8, 194);
  for (let b of crossroads) c.fillRect(-71, b - 4, 142, 8);
  for (const s of [-1, 1]) {
    const ns = northSouth(s),
      ew = eastWest(s);
    c.fillRect(-ns, Math.min(0, s * 24), ns * 2, 24);
    c.fillRect(Math.min(0, s * 24), -ew, 24, ew * 2);
  }
  c.beginPath();
  c.arc(0, 0, islandRadius, 0, 2 * Math.PI);
  c.fillStyle = "#245443";
  c.fill();
  c.fillStyle = "#20554f";
  c.fillRect(-44, -44, 36, 16);
  c.fillStyle = "#96846d";
  c.fillRect(-45, 25, 34, 20);
  c.fillStyle = "#15223c";
  c.fillRect(-45, 28, 26, 2);
  c.fillStyle = "#a8594d";
  c.fillRect(12, 39, 7, 31);
  c.strokeStyle = "#94d5df";
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(-40, -36);
  c.lineTo(3, -36);
  c.lineTo(3, -7);
  c.lineTo(6, 0);
  c.lineTo(3, 7);
  c.lineTo(3, 35);
  c.lineTo(-11, 35);
  c.moveTo(3, 35);
  c.lineTo(9, 48);
  c.lineTo(9, 69);
  c.stroke();
  if (path.length) {
    c.beginPath();
    c.moveTo(player.x, player.y);
    for (let i = path.length - 1; i >= 0; i--) c.lineTo(...path[i]);
    c.strokeStyle = "#61f5ef";
    c.lineWidth = 1.28;
    c.stroke();
    c.strokeRect(path[0][0] - 2, path[0][1] - 2, 4, 4);
  }
  spots.forEach(([x, z], i) => {
    c.beginPath();
    c.arc(x, z, big ? 1.65 : 1.32, 0, 7);
    c.fillStyle = found.has(i) ? "#63e9ce" : "#ffcd73";
    c.fill();
  });
  if (big) {
    c.textAlign = "center";
    c.lineWidth = 1.7;
    c.font = "bold 5.5px system-ui";
    c.lineJoin = "round";
    for (const [i, x, z] of [
      [29, -46, -62],
      [1, 146, -70],
      [27, 110, -79],
      [13, 105, -163],
      [28, 128, 9],
      [2, 34, -60],
      [3, -48, -14],

      [5, 49, 43],
      [6, 24, 80],
      [7, -126, 82],
      [36, 0, 117],
      [34, 0, 181],
      [35, 0, 204],
    ]) {
      c.strokeStyle = "#0a1026";
      c.strokeText(districts[i], x, z);
      c.fillStyle = "#fff";
      c.fillText(districts[i], x, z);
    }
  }
  if (big)
    tours.forEach(([label, x, z, , , color], i) => {
      const [cx, cz] = tourLabels[i];
      c.fillStyle = color;
      c.beginPath();
      c.roundRect(cx - 22, cz - 5, 44, 10, 2);
      c.fill();
      c.fillStyle = "#081730";
      c.fillText(label, cx, cz + 1.9);
    });
  if (mounted) rideMap(c);
  else badgeMap(c, big);
  c.translate(player.x, player.y);
  c.rotate(-angle);
  c.beginPath();
  c.moveTo(0, -4.7);
  c.lineTo(3.4, 3);
  c.lineTo(0, 2);
  c.lineTo(-3.4, 3);
  c.closePath();
  c.lineWidth = 0.8;
  c.strokeStyle = "#000";
  c.stroke();
  c.fillStyle = "#ff6680";
  c.fill();
  c.restore();
}
let lastMap = -1;
function updateGuide() {
  const active = eventMode === 2;
  switchView.hidden = !active;
  const hideMap = !active || rest;
  if (guide.hidden !== hideMap) guide.hidden = hideMap;
  beacons.visible = active && !rest && !fps;
  if (!active || rest) return;
  if (
    !hideMap &&
    !rideQuiet &&
    !faded &&
    !panel.open &&
    !drawer.open &&
    t - lastMap > 0.1
  ) {
    radarTick();
    lastMap = t;
  }
  if (!beacons.visible) return;
  let n = 0;
  spots.forEach(([x, z], i) => {
    if (found.has(i) || Math.hypot(player.x - x, player.y - z) > 34) return;
    m.makeRotationY(t);
    m.setPosition(x, elevation(z) + 1.32 + Math.sin(t * 2 + i) * 0.16, z);
    beacons.setMatrixAt(n, m);
    beacons.setColorAt(n++, new T.Color(0xffce48));
  });
  beacons.count = n;
  beacons.instanceMatrix.needsUpdate = true;
  if (beacons.instanceColor) beacons.instanceColor.needsUpdate = true;
}
function walkingAtlas() {
  northPage =
    player.y > 123
      ? -1
      : player.y < -145
        ? Math.max(1, 1 + Math.round((-player.y - 89) / 290))
        : 0;
  if (mounted) return;
  if (eventMode !== 2 || rest) return;
  pauseWalk();
  options.hidden = true;
  entries.hidden = false;
  titleText.textContent =
    "Peta · " + Math.round((found.size * 100) / spots.length) + "%";
  entries.innerHTML =
    '<button id="southZone">Selatan · Pantai</button><button id="mapZone">Peta utara</button><div id="tourKeys"></div><canvas id="atlas" width="640" height="832"></canvas><p>Ketuk peta untuk berjalan. Kuning berarti belum ditemukan. Buka buku untuk memilih lokasi.</p><button id="openList">Buku kenangan →</button>';
  tours.forEach(([label, , , , , color], i) => {
    const b = document.createElement("button");
    b.textContent = label;
    b.style.color = color;
    b.onclick = () => goTour(i);
    $("tourKeys").append(b);
  });
  const atlas = $("atlas");
  $("southZone").onclick = () => {
    northPage = northPage === -1 ? 0 : -1;
    labelMap();
    paintMap(atlas.getContext("2d"), true);
  };
  const labelMap = () =>
    ($("mapZone").textContent =
      northPage === -1 || northPage === mapPages - 1
        ? "Lihat pusat kota"
        : northPage
          ? "Lebih utara ↑ · " + (northPage + 1) + "/" + (mapPages - 1)
          : "Lihat utara · UTY");
  labelMap();
  $("mapZone").onclick = () => {
    northPage = (northPage + 1) % mapPages;
    labelMap();
    paintMap(atlas.getContext("2d"), true);
  };
  paintMap(atlas.getContext("2d"), true);
  atlas.onclick = (e) => {
    const r = atlas.getBoundingClientRect();
    const mx = pageX() + ((e.clientX - r.left) / r.width - 0.5) * atlasWidth();
    const mz =
      mapCenter() +
      ((e.clientY - r.top) / r.height - 0.5) * (atlasWidth() * 1.3);
    let mark = -1,
      nearest = 4.5;
    badges.forEach(({ x, z }, i) => {
      if (stories[i]?.hidden) return;
      if (i === activeQuest) [x, z] = objective();
      const d = Math.hypot(mx - x, mz - z);
      if (d < nearest) {
        nearest = d;
        mark = i;
      }
    });
    if (mark === 3) {
      panel.close();
      edanKey.click();
      return;
    }
    if (mark >= 0 && mark < 3) {
      panel.close();
      return showStory(mark);
    }
    const dest = tourLabels.findIndex(
      ([x, z]) => Math.abs(x - mx) <= 22 && Math.abs(z - mz) <= 5,
    );
    if (dest >= 0) return goTour(dest);
    route(mx, mz);
    panel.close();
  };
  $("openList").onclick = () => {
    panel.close();
    menu(false);
  };
  panel.showModal();
  panel.scrollTop = 0;
}
guide.onclick = mapOpen;
window.addEventListener("keydown", (e) => {
  if (
    e.key === "Tab" &&
    panel.open &&
    ($("atlas") || $("gpsMap")) &&
    !entries.hidden
  ) {
    e.preventDefault();
    panel.close();
    return;
  }
  if (
    e.key === "Tab" &&
    !document.querySelector("dialog[open]") &&
    eventMode === 2 &&
    !rest
  ) {
    e.preventDefault();
    mapOpen();
  }
});
