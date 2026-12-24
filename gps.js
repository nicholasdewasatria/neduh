// Cache one pixel per walkable metre. The same collision grid drives GPS.
const gps_tiles = document.createElement("canvas");
gps_tiles.width = 320;
gps_tiles.height = 570;
{
  const ctx = gps_tiles.getContext("2d");
  const image = ctx.createImageData(320, 570);
  for (let z = -170; z < 400; z++)
    for (let x = -152; x < 168; x++) {
      const open = grid[gridCell(x, z)];
      const color = open
        ? z < -71 || z > 123 || offset(x) < 4 || offset(z) < 4
          ? 0x8795a5
          : 0x515e72
        : 0x283043;
      const i = ((z + 170) * 320 + x + 152) * 4;
      image.data[i] = color >> 16;
      image.data[i + 1] = (color >> 8) & 255;
      image.data[i + 2] = color & 255;
      image.data[i + 3] = 255;
    }
  ctx.putImageData(image, 0, 0);
}
const jakalMap = new Path2D();
for (const road of roadsNorth) {
  jakalMap.moveTo(...road[0]);
  for (let i = 1; i < road.length; i++) jakalMap.lineTo(...road[i]);
}
let destination = null,
  trackRoad = [],
  routeMeters = 0,
  recheck = 0,
  missionPin = null;
const gps_points = [
  [148, -43, "Prambanan", "C"],
  [104, -154, "Condongcatur", "D"],
  [104, -79, "Gejayan", "G"],
  [123, -6, "Jalan Solo", "→"],
  [82, -55, "Colombo", "↗"],
  [-69, -104, "Wolter Monginsidi", "W"],
  [-140, -151, "Jombor", "J"],
  [81, -31, "Sagan", "↗"],
  [26, -27, "Simanjuntak", "↗"],
  [0, 8, "Tugu Jogja", "◆"],
  [0, -36, "AM Sangaji", "↟"],
  [52, -45, "Terban", "T"],
  [52, -154, "Kentungan", "K"],
  [0, -154, "Monjali", "M"],
  [-6, 35, "Stasiun Tugu", "▤"],
  [3, 47, "Malioboro", "M"],
  [0, 164, "Titik Nol KM", "0"],
  [0, 185, "Alun-alun Utara", "L"],
  [0, 191, "Keraton", "♜"],
  [-118, 104, "Bonus · Monas", "B"],
  [-117, -138, "UTY", "U"],
  [campusX - 5, campusZ, "UII", "U"],
  ...studentStops.map((p, i) => [...p, ["⌂", "☕", "A"][i]]),
  ...pumps.map((p) => [...p, "F"]),
  [311, -1267, "Pasar Pakem", "P"],
  [ridge(-1586) + 3, -1586, "Pos Pinus", "S"],
  [598, -2852, "Tlogo Putri", "T"],
  [430, -2847, "Gardu Pandang", "▲"],
  [0, 392, "Pantai", "≈"],
  [0, 226, "Alun-alun Kidul", "K"],
  [ridge(-1128) - 4, -1128, "Bengkel", "⚙"],
  ...hillStalls.map(({ stop: [x, z, name] }) => [x, z, name, "☕"]),
];
const distanceTo = ([x, z]) => Math.hypot(player.x - x, player.y - z);
function setGPS(pin) {
  destination = pin;
  trackRoad = pin ? (mounted ? motorRoute : findRoad)(...pin) : [];
  recheck = t + 1;
  routeMeters = 0;
  for (let i = 0; i < trackRoad.length; i++) {
    const [x, z] = trackRoad[i],
      [u, w] = trackRoad[i + 1] || [player.x, player.y];
    routeMeters += Math.hypot(u - x, w - z);
  }
}
function gpsUpdate() {
  if (!destination) return;
  if (
    distanceTo(destination) < 2.4 ||
    (mounted && !trackRoad.length && distanceTo(destination) < 5)
  ) {
    if (destination !== missionPin && !cruise)
      say("Tiba · " + destination[2], 1800);
    setGPS(null);
    return;
  }
  let n = trackRoad.length;
  for (let i = n - 1; i >= Math.max(0, n - 12); i--)
    if (distanceTo(trackRoad[i]) < 1.55) {
      while (trackRoad.length > i) {
        const [x, z] = trackRoad.pop(),
          [u, v] = trackRoad.at(-1) || [x, z];
        routeMeters -= Math.hypot(u - x, v - z);
      }
      break;
    }
  if (
    !cruise &&
    t > recheck &&
    (!trackRoad.length || distanceTo(trackRoad.at(-1)) > 5)
  )
    setGPS(destination);
}
function radarTick() {
  if (runBike?.race) return;
  gpsUpdate();
  drawStreets(
    mini,
    player.x,
    player.y,
    3.8 - Math.min(2.1, Math.abs(speedBike) * 0.18),
    mounted ? bikeYaw + Math.PI : angle,
  );
  let label = districts[region(player.x, player.y)];
  if (destination) {
    const [x, z] = trackRoad.at(-Math.min(trackRoad.length, 12)) || destination;
    const da =
      Math.atan2(x - player.x, player.y - z) +
      (mounted ? bikeYaw + Math.PI : angle);
    label =
      (Math.cos(da) < -0.45
        ? "↶"
        : Math.abs(Math.sin(da)) < 0.45
          ? "↑"
          : Math.sin(da) > 0
            ? "→"
            : "←") +
      " " +
      Math.ceil(Math.max(routeMeters, distanceTo(destination))) +
      " m";
  }
  if (guide.lastChild.textContent !== label)
    guide.lastChild.textContent = label;
}
function mapPins() {
  const list = gps_points.slice();
  if (!mounted && !introActive())
    list.push([bikePin.x, bikePin.z, activeMotor.name, "E"]);
  badges.slice(0, 3).forEach(({ x, z }, i) => {
    if (!introActive() && !stories[i].hidden) {
      if (i === activeQuest) [x, z] = objective();
      list.push([x, z, stories[i].title, "★"]);
    }
  });
  if (missionPin) list.push(missionPin);
  if (jobPin) list.push(jobPin);
  if (quest.chapter === 8) list.push([fork + 26, -1996, "Warung Bulan", "☕"]);
  return list;
}
const cityKeys = new Set([
  "Badminton Tugu",
  "Lapangan UII",
  "Street Basket",
  "GOR Jakal",
  "Tugu Jogja",
  "Prambanan",
  "Keraton",
  "Kentungan",
  "Stasiun Tugu",
  "Malioboro",
  "Titik Nol KM",
  "UTY",
  "Gejayan",
  "Jalan Solo",
  "Bonus · Monas",
]);
function drawStreets(c, x, z, k, a, selected = null, filter = "") {
  const w = c.canvas.width,
    h = c.canvas.height,
    small = c === mini;
  c.fillStyle = "#172633";
  c.fillRect(0, 0, w, h);
  c.save();
  c.translate(w / 2, h / 2);
  c.rotate(a);
  c.scale(k, k);
  c.translate(-x, -z);
  c.fillStyle = "#203838";
  c.fillRect(x - w / k, z - h / k, (2 * w) / k, (2 * h) / k);
  c.drawImage(gps_tiles, -152.5, -170.5);
  if (z - h / k < -150) {
    c.lineWidth = 11;
    c.lineJoin = "round";
    c.strokeStyle = "#8999ac";
    c.stroke(jakalMap);
    c.fillStyle = "#687c8d";
    for (const [a, b, width, height] of [
      [campusX - 36, campusZ - 8, 34, 16],
      [ridge(-642) - 15, -645, 15, 6],
      [ridge(-1996), -2000, 34, 8],
      [420, -2860, 20, 26],
      [590, -2859, 16, 14],
    ])
      c.fillRect(a, b, width, height);
  }
  if (runBike) rideMap(c);
  const trail = trackRoad.length ? trackRoad : path;
  if (trail.length && !runBike) {
    c.beginPath();
    c.moveTo(player.x, player.y);
    for (let i = trail.length - 1; i >= 0; i--) {
      c.lineTo(...trail[i]);
      if (small && distanceTo(trail[i]) > 110) break;
    }
    c.lineJoin = "round";
    c.lineCap = "round";
    c.strokeStyle = destination === missionPin ? "#724021" : "#412176";
    c.lineWidth = 11 / k;
    c.stroke();
    c.strokeStyle = destination === missionPin ? "#ffd263" : "#bf96ff";
    c.lineWidth = 7 / k;
    c.stroke();
  }
  let pins = mapPins();
  if (living && livingAllowed())
    pins.push([living.x, living.z, living.def.name, "✧"]);
  if (destination) pins.push([...destination.slice(0, 3), "●"]);
  if (selected) pins.push([...selected.slice(0, 3), "✦"]);
  const labels = [];
  // Avoid hiding key streets behind shop names at city scale. Keep the HUD cheap.
  const drawn = [];
  const overview = !small && k < 2.25 && !filter;
  if (!small) {
    pins.reverse();
    if (overview) {
      const rank = (p) =>
        p[3] === "✦" ? 4 : p[3] === "●" ? 3 : cityKeys.has(p[2]) ? 2 : 1;
      pins.sort((a, b) => rank(b) - rank(a));
      pins = pins.filter(
        (p) =>
          rank(p) > 1 ||
          p[1] < -165 ||
          ["F", "T", "D", "M", "J", "↟", "K", "W", "★", "!", "?"].includes(
            p[3],
          ),
      );
    }
    pins = pins.filter(([u, v, name, glyph]) => {
      if (filter && !filter.includes(glyph) && glyph !== "✦") return false;
      const px = (u - x) * k,
        py = (v - z) * k;
      if (Math.abs(px) > w / 2 - 13 || Math.abs(py) > h / 2 - 13) return false;
      const gap = overview && cityKeys.has(name) ? 21 : overview ? 31 : 24;
      if (drawn.some(([sx, sy]) => (px - sx) ** 2 + (py - sy) ** 2 < gap * gap))
        return false;
      drawn.push([px, py]);
      labels.push([px - 16, py - 16, 32, 32]);
      return true;
    });
    labels.push([(player.x - x) * k - 16, (player.y - z) * k - 16, 32, 32]);
  }
  for (const [u, v, name, glyph] of pins) {
    if (small && distanceTo([u, v]) < 4) continue;
    if (
      Math.abs(v - z) * k > h * 0.8 ||
      Math.abs(u - x) * k > w * 0.8 ||
      (filter && !filter.includes(glyph) && glyph !== "✦")
    )
      continue;
    const px = (u - x) * k,
      py = (v - z) * k;
    c.save();
    c.translate(u, v);
    c.scale(1 / k, 1 / k);
    c.rotate(-a);
    c.fillStyle =
      glyph === "F" || glyph === "✧"
        ? "#76e9ce"
        : glyph === "●"
          ? "#bf96ff"
          : glyph === "?"
            ? "#dfa1ff"
            : "#ffce74";
    c.beginPath();
    c.arc(0, 0, small ? 13 : overview && cityKeys.has(name) ? 11 : 15, 0, 7);
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = "#141b30";
    c.stroke();
    c.fillStyle = "#101622";
    c.textAlign = "center";
    c.font =
      overview && cityKeys.has(name)
        ? "bold 15px system-ui"
        : "bold 19px system-ui";
    c.fillText(glyph || "!", 0, overview && cityKeys.has(name) ? 5 : 7);
    if (!small) {
      c.font = "bold 20px system-ui";
      const width = c.measureText(name).width;
      for (const [dx, dy] of [
        [21, 0],
        [-21 - width, 0],
        [-width / 2, 32],
        [-width / 2, -32],
        [-34 - width, 0],
        [34, 0],
        [-21 - width, -12],
        [21, 12],
        [-21 - width, 9],
        [21, -9],
      ]) {
        const l = px + dx - 3,
          t = py + dy - 13;
        if (
          l < 4 - w / 2 ||
          l + width + 6 > w / 2 - 4 ||
          Math.abs(py + dy) > h / 2 - 16
        )
          continue;
        if (
          labels.some(
            ([a, b, r, s]) =>
              l < a + r && l + width + 6 > a && t < b + s && t + 26 > b,
          )
        )
          continue;
        labels.push([l, t, width + 6, 26]);
        c.textAlign = "left";
        c.lineWidth = 6;
        c.strokeText(name, dx, dy + 7);
        c.fillStyle = "#fff";
        c.fillText(name, dx, dy + 7);
        break;
      }
    }
    c.restore();
  }
  c.translate(player.x, player.y);
  c.scale(1 / k, 1 / k);
  c.rotate(-(mounted ? bikeYaw + Math.PI : angle));
  c.beginPath();
  c.moveTo(0, -17);
  c.lineTo(12, 11);
  c.lineTo(0, 7);
  c.lineTo(-12, 11);
  c.closePath();
  c.lineWidth = 5;
  c.strokeStyle = "#121a31";
  c.stroke();
  c.fillStyle = "white";
  c.fill();
  c.restore();
  if (small) {
    c.fillStyle = "white";
    c.font = "bold 20px monospace";
    c.textAlign = "center";
    c.lineWidth = 4;
    c.strokeStyle = "#0d1725";
    const nx = w / 2 + Math.sin(a) * 94,
      ny = h / 2 - Math.cos(a) * 72 + 6;
    c.strokeText("N", nx, ny);
    c.fillText("N", nx, ny);
  } else return pins;
}
function mapOpen() {
  if (eventMode !== 2 || rest) return;
  pauseWalk();
  gas = brake = false;
  options.hidden = true;
  entries.hidden = false;
  titleText.textContent =
    "Peta · " + Math.round((found.size * 100) / spots.length) + "%";
  entries.innerHTML =
    '<div class="gpsBar"><select id="targets" aria-label="Destinasi"></select><button id="cityMap">Kota</button><button id="outMap" aria-label="Perkecil">−</button><button id="inMap" aria-label="Perbesar">+</button><button id="meMap" aria-label="Lokasiku">◎</button></div><canvas id="gpsMap" width="640" height="650"></canvas><div class="gpsBar"><select id="filterMap" aria-label="Filter"><option value="">Semua</option><option value="◎◇">Olahraga</option><option value="F">SPBU</option><option value="★!?">Misi</option><option value="☕AS">Kuliner</option></select><button id="wayBtn">Pasang GPS</button></div><div class="gpsBar"><button id="clearGPS">Hapus GPS</button><button id="tourMap">Tur jalan kaki</button><button id="rideGPS">Auto Ride</button></div>';
  const canvas = $("gpsMap"),
    targets = $("targets"),
    pins = mapPins(),
    filter = $("filterMap");
  const inCity = player.y > -164 && player.y < 236;
  let x = inCity ? 6 : player.x,
    z = inCity ? 30 : player.y,
    k = inCity ? 1.52 : 3,
    pick = null;
  let visible;
  const draw = () =>
    (visible = drawStreets(
      canvas.getContext("2d"),
      x,
      z,
      k,
      0,
      pick,
      filter.value,
    ));
  function choose(p, center = false) {
    pick = p;
    if (center) {
      x = p[0];
      z = p[1];
      k = 3;
    }
    targets.selectedIndex = pins.indexOf(p) + 1;
    targets.options[0].textContent = p?.[2] || "Pilih tujuan";
    $("wayBtn").disabled = !p;
    const venue = !mounted && p && gyms.find((g) => g.name === p[2]);
    $("rideGPS").textContent = venue ? "Jalan ke sini" : "Auto Ride";
    $("rideGPS").hidden = !p || (!mounted && !venue) || !!runBike || !!cruise;
    $("tourMap").hidden = !!venue || mounted;
    $("rideGPS").onclick = () => {
      panel.close();
      if (venue) {
        setGPS(p);
        route(...venue.pin);
        path.arrive = () => {
          if (fps) {
            aim += yawDelta(venue.yaw - aim);
            pitch = 0.065;
          }
        };
        return;
      }
      autoTo(p);
    };
    draw();
  }
  targets.add(new Option("Pilih tujuan"));
  pins.forEach((p) => targets.add(new Option(p[2])));
  targets.onchange = () =>
    choose(pins[targets.selectedIndex - 1] || null, targets.selectedIndex > 0);
  filter.onchange = draw;
  $("wayBtn").onclick = () => {
    setGPS(pick);
    panel.close();
    say("GPS · " + pick[2]);
  };
  $("clearGPS").onclick = () => {
    setGPS(null);
    panel.close();
  };
  $("tourMap").hidden = mounted;
  $("tourMap").onclick = walkingAtlas;
  $("cityMap").onclick = () => {
    x = 6;
    z = 30;
    k = 1.52;
    draw();
  };
  $("meMap").onclick = () => {
    x = player.x;
    z = player.y;
    k = 3;
    draw();
  };
  function scale(f) {
    k = clamp(k * f, 0.12, 14);
    draw();
  }
  $("outMap").onclick = () => scale(0.55);
  $("inMap").onclick = () => scale(1.8);
  canvas.onwheel = (e) => {
    e.preventDefault();
    scale(e.deltaY < 0 ? 1.2 : 0.83);
  };
  const hands = new Map();
  let moved = false;
  const gap = () => {
    const [a, b] = hands.values();
    return Math.max(1, Math.hypot(a[0] - b[0], a[1] - b[1]));
  };
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    hands.set(e.pointerId, [e.clientX, e.clientY]);
    moved = hands.size > 1;
  };
  canvas.onpointermove = (e) => {
    if (!hands.has(e.pointerId)) return;
    const [u, v] = hands.get(e.pointerId),
      dx = e.clientX - u,
      dy = e.clientY - v;
    if (!moved && Math.hypot(dx, dy) < 5) return;
    moved = true;
    const d = hands.size === 2 ? gap() : 0;
    hands.set(e.pointerId, [e.clientX, e.clientY]);
    if (d) return scale(gap() / d);
    x = clamp(x - (dx * 640) / canvas.clientWidth / k, -152, 660);
    z = clamp(z - (dy * 650) / canvas.clientHeight / k, -northEnd, 396);
    draw();
  };
  canvas.onpointercancel = (e) => hands.delete(e.pointerId);
  canvas.onpointerup = (e) => {
    hands.delete(e.pointerId);
    if (moved) return;
    const u = x + ((e.offsetX / canvas.clientWidth - 0.5) * 640) / k,
      v = z + ((e.offsetY / canvas.clientHeight - 0.5) * 650) / k;
    let best = 38 / k,
      pick;
    for (const p of visible) {
      const d = Math.hypot(u - p[0], v - p[1]);
      if (d < best) {
        pick =
          pins.find((q) => q[0] === p[0] && q[1] === p[1] && q[2] === p[2]) ||
          p;
        best = d;
      }
    }
    if (!pick) {
      const [px, pz] = findRoad(u, v)[0] || [player.x, player.y];
      pick = [px, pz, "Pin pilihan"];
    }
    choose(pick);
  };
  choose(destination || missionPin);
  panel.showModal();
  panel.scrollTop = 0;
}
