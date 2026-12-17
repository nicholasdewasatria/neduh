const avenues = [-52, 0, 52],
  crossroads = [-52, 0, 52, 104];
const tiles = [];
// Half widths toward Mangkubumi, Margo Utomo, Diponegoro and Sudirman.
const northSouth = z => z < 0 ? 5 : 6.5;
const eastWest = x => x < 0 ? 8 : 9;

const offset = (q) => Math.abs(q - 52 * Math.round(q / 52));
const edge = (x, z) => Math.abs(x) > 71 || z < -71 || z > 123;
// DISTRICTS
function localTile(x, z) {
  box(x, 0, z, 40, 0.19, 40, 0x393856);
  for (let a of [-1, 1]) {
    box(x + 19.9 * a, 0.15, z, 0.2, 0.08, 40, slate);
    box(x, 0.15, z + 19.9 * a, 40, 0.08, 0.2, slate);
    for (let b of [-1, 1]) {
      const u = x + a * 12,
        v = z + b * 12;
      if (Math.abs(u) < 20 && Math.abs(v) < 20) continue;
      neighborhood(u, v);
    }
  }

  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      const u = x + a * 19,
        v = z + b * 19;
      if (Math.abs(u) < 20 && Math.abs(v) < 20) continue;
      box(u, 0.2, v, 0.24, 3.9, 0.24, 0x185044);
      box(u, 3.88, v, 0.68, 0.74, 0.68, lamp);
      box(u, 4.62, v, 0.85, 0.17, 0.85, ink);
      shine(u, 4.12, v, "#ffa439", 2.4);
    }
  const geometry = batch();
  tiles.push({ x, z, geometry });
}
for (let x = -78; x <= 78; x += 52)
  for (let z = -78; z <= 130; z += 52) localTile(x, z);
for (const x of avenues)
  for (const z of crossroads) {
    const plaza = x === 0 && z === 0;
    for (const side of [-1, 1]) {
      const ns = plaza ? northSouth(side) : 6;
      const ew = plaza ? eastWest(side) : 6;
      const crossing = (plaza ? 13.5 : 7.5) * side;
      if (plaza) {
        roadMark(-side * ns / 2, 15 * side, ns - 0.35, 0.17);
        roadMark(15 * side, side * ew / 2, 0.17, ew - 0.35);
      }
      for (let i = 1 - Math.ceil(ns); i < ns - 0.25; i++)
        roadMark(x + i, z + crossing, 0.54, 1.65);
      for (let i = 1 - ew; i < ew; i++)
        roadMark(x + crossing, z + i, 1.65, 0.54);
    }
    for (let j = 11; j <= 41; j += 3) {
      if (x !== 0 || Math.abs(z + j) > 15) roadMark(x, z + j, 0.11, 1.45);
      if (z !== 0 || Math.abs(x + j) > 15) roadMark(x + j, z, 1.45, 0.11);
    }
  }
batch();

// The northern approach narrows gradually between the two pavements.
for (const x of [-1, 1])
  for (const z of [-1, 1]) {
    for (let j = 0; j < 18; j++) {
      const u = 6.5 + j,
        extra = z < 0 ? Math.min(0.85, j * 0.11) : 0;
      const tile = j % 2 ? 0x615e71 : 0x69667a;
      box(
        x * (7.22 - extra / 2),
        0.03,
        z * u,
        2.42 + extra,
        0.171,
        0.986,
        tile,
      );
      box(x * u, 0.192, z * 7.21, 0.986, 0.011, 2.4, tile);
      box(x * (7.05 - extra * 0.5), 0.205, z * u, 0.27, 0.014, 0.97, 0xcc9941);
      box(x * u, 0.205, z * 7.05, 0.97, 0.014, 0.27, 0xd3a64b);
      const edgeColor = j % 2 ? 0x322e43 : 0xc6b9ae;
      box(x * (6 - extra), 0, z * u, 0.15, 0.208, 1, edgeColor);
      box(x * u, 0, z * 6, 0.99, 0.21, 0.15, edgeColor);
    }
    for (const i of [8, 11, 16, 19]) {
      box(6.23 * x, 0.2, i * z, 0.16, 0.57, 0.16, 0x195042);
      box(6.23 * x, 0.77, i * z, 0.17, 0.09, 0.17, gold);
    }
  }
batch();
// Legible boards use small local textures, with no remote fonts or assets.
function streetBoard(name, x, z, yaw) {
  const sheet = document.createElement("canvas");
  sheet.width = 512;
  sheet.height = 80;
  const ctx = sheet.getContext("2d");
  ctx.fillStyle = "#075342";
  ctx.fillRect(0, 0, 512, 80);
  ctx.strokeStyle = "#ffdf99";
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 504, 72);
  ctx.fillStyle = "#fff5d6";
  ctx.textAlign = "center";
  ctx.font = "bold 44px sans-serif";
  ctx.fillText(name, 256, 56, 474);
  const map = new T.CanvasTexture(sheet);
  map.colorSpace = T.SRGBColorSpace;
  const board = new T.Mesh(
    new T.PlaneGeometry(3.35, 0.525),
    new T.MeshBasicMaterial({ map }),
  );
  board.position.set(x, 3.22, z);
  board.rotation.y = yaw;
  cityGroup.add(board);
  box(x, 0.2, z, 0.12, 2.8, 0.12, 0x13583c);
  box(x, 3.49, z, 0.19, 0.13, 0.19, gold);
}
streetBoard("JL. P. MANGKUBUMI", 6.25, -10, -0.53);
streetBoard("JL. MARGO UTOMO", -6.42, 19, 2.5);
streetBoard("JL. DIPONEGORO", -10, -6.38, 0.99);
streetBoard("JL. JEND. SUDIRMAN", 10, 6.38, -2.29);
batch();
function streamCity() {
  const range = low ? 75 : 92;
  const visibleRadius = fps
    ? range
    : Math.max(
        range,
        Math.min(145, Math.hypot(cam.right, cam.top / Math.sin(tilt)) + 48),
      );

  const district = eventMode === 2 ? region(player.x, player.y) : -1;
  if (district !== -1 && place.lastChild.textContent !== districts[district]) {
    place.lastChild.textContent = districts[district];
    place.setAttribute("aria-label", districts[district] + " · Agenda malam");
  }

  for (const tile of tiles)
    tile.geometry.visible =
      Math.hypot(player.x - tile.x, player.y - tile.z) < visibleRadius;
}
